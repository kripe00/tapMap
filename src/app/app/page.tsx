'use client';

import React, { useCallback, useEffect, useState, useRef } from 'react';
import { 
  ReactFlow, 
  Background, 
  Controls, 
  ReactFlowProvider, 
  useReactFlow, 
  Panel,
  Connection,
  Edge,
  MarkerType
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useStore } from '@/store/useStore';
import CustomNode from '@/components/flow/CustomNode';
import SmartSidebar from '@/components/ui/Sidebar';
import ConfirmationModal from '@/components/ui/ConfirmationModal';
import UserDashboard from '@/components/ui/UserDashboard';
import OnboardingWizard from '@/components/onboarding/OnboardingWizard';
import { 
  Plus, 
  Share2, 
  User, 
  Menu, 
  Trash2, 
  Sun, 
  Moon,
  PanelRight,
  ArrowLeft,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import clsx from 'clsx';
import Link from 'next/link';

// Node Types
const nodeTypes = {
  customNode: CustomNode,
};

function AppInternal() {
  // Store Hooks
  const { 
    nodes, 
    edges, 
    onNodesChange, 
    onEdgesChange, 
    onConnect, 
    addNode, 
    setNodes, 
    setEdges,
    setSelectedNodeId, 
    setSelectedEdgeId,
    clearGraph,
    darkMode,
    toggleDarkMode,
    showToast,
    isSidebarOpen, // Use store state
    toggleSidebar,
    hasCompletedOnboarding,
    isProfileOpen,
    setProfileOpen,
    userId
  } = useStore();

  const { fitView, screenToFlowPosition, getZoom } = useReactFlow();
  
  // Local State
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isClearModalOpen, setIsClearModalOpen] = useState(false);
  const [nodeName, setNodeName] = useState('');
  const [isShareLoading, setIsShareLoading] = useState(false);
  
  const [isVideoOpen, setIsVideoOpen] = useState(false);
  const [currentVideoUrl, setCurrentVideoUrl] = useState('');
  
  // AI Generator State
  const [searchPrompt, setSearchPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  // Refs
  const flowWrapper = useRef(null);

  // Initial Load
  useEffect(() => {
     if (nodes.length > 0) {
       fitView({ padding: 0.2 });
     } else {
         // Add default start node if empty
         addNode({
            id: 'start-node',
            type: 'customNode',
            position: { x: window.innerWidth / 2 - 75, y: window.innerHeight / 2 - 50 },
            data: { label: 'Standing', type: 'position' },
         });
     }
  }, [fitView, addNode, nodes.length]); 

  // Handlers
  const handleAddNode = useCallback(() => {
    let position = { x: 0, y: 0 };
    try {
        position = screenToFlowPosition({ x: window.innerWidth / 2, y: window.innerHeight / 2 });
    } catch (e) {
        console.warn('screenToFlowPosition failed, using 0,0');
    }

    if (!position || isNaN(position.x)) {
        position = { x: 0, y: 0 };
    }
    
    const offset = Math.random() * 50; 
    
    addNode({
      id: crypto.randomUUID(),
      type: 'customNode',
      position: { x: position.x + offset, y: position.y + offset },
      data: { 
        label: 'New Technique', 
        type: 'position',
        isDraft: false 
      },
    });
  }, [addNode, screenToFlowPosition, nodes.length]);

  const handleClearGraph = () => {
    setIsClearModalOpen(true);
  };

  const confirmClearGraph = () => {
    clearGraph();
    setIsClearModalOpen(false);
    showToast('Graph cleared successfully', 'success');
  };

  const handleShare = async () => {
    setIsShareLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        showToast('You must be logged in to share maps', 'error');
        return;
      }

      const layout = { nodes, edges };
      
      const { data, error } = await supabase
        .from('gameplans')
        .insert([
          { 
            user_id: user.id, 
            nodes: nodes, 
            edges: edges,
            title: 'My Gameplan ' + new Date().toLocaleDateString(),
            is_public: true
          }
        ])
        .select()
        .single();

      if (error) throw error;

      const shareUrl = `${window.location.origin}/share/${data.id}`;
      await navigator.clipboard.writeText(shareUrl);
      showToast('Share link copied to clipboard!', 'success');
      
      showToast('Failed to create share link', 'error');
    } finally {
      setIsShareLoading(false);
    }
  };

  const handleGenerateFlow = async () => {
    if (!searchPrompt.trim()) return;
    setIsGenerating(true);
    
    try {
        const res = await fetch('/api/ai-coach', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                action: 'generate_scenario',
                userId, // For limits
                payload: { prompt: searchPrompt }
            })
        });

        if (!res.ok) throw new Error('Generation failed');

        const data = await res.json();
        
        // Transform API nodes to ReactFlow nodes
        const newNodes = data.nodes.map((n: any, i: number) => ({
            id: n.id,
            type: 'customNode', // Corrected from 'custom'
            position: { x: 250 * i, y: 100 + (i % 2) * 100 }, // Simple stagger layout
            data: { 
                label: n.label, 
                type: n.type || 'position',
                isDraft: true // Mark as AI generated
            }
        }));

        const newEdges = data.edges.map((e: any) => ({
            id: e.id,
            source: e.source,
            target: e.target,
            label: e.label,
            type: 'smoothstep',
            animated: true,
            style: { stroke: '#64748b', strokeWidth: 2 },
            markerEnd: { type: MarkerType.ArrowClosed }
        }));

        setNodes(newNodes);
        setEdges(newEdges);
        showToast('Gameplan generated! 🥋', 'success');
        setSearchPrompt(''); // Clear input

        // Fit view after a slight delay to allow rendering
        setTimeout(() => fitView({ padding: 0.2 }), 100);

    } catch (error) {
        console.error(error);
        showToast('Failed to generate flow. Try again.', 'error');
    } finally {
        setIsGenerating(false);
    }
  };

  return (
    <div className={clsx("h-screen w-screen flex flex-col overflow-hidden", darkMode ? "dark bg-gray-950" : "bg-gray-50")}>
      
      {/* ONBOARDING WIZARD */}
      {!hasCompletedOnboarding && <OnboardingWizard />}

      {/* REACT FLOW CANVAS */}
      <div className="flex-1 relative h-full" ref={flowWrapper}>
         <ReactFlow
           nodes={nodes}
           edges={edges}
           onNodesChange={onNodesChange}
           onEdgesChange={onEdgesChange}
           onConnect={onConnect} 
           nodeTypes={nodeTypes}
           onNodeClick={(_, node) => {
               setSelectedNodeId(node.id);
               if (!isSidebarOpen) toggleSidebar(); 
           }}
           onEdgeClick={(_, edge) => {
               setSelectedEdgeId(edge.id);
               if (!isSidebarOpen) toggleSidebar();
           }}
           onPaneClick={() => { setSelectedNodeId(null); setSelectedEdgeId(null); }}
           fitView
           className="bg-gray-50 dark:bg-gray-950"
           defaultEdgeOptions={{
             type: 'smoothstep',
             markerEnd: { type: MarkerType.ArrowClosed },
             animated: true,
             style: { stroke: '#64748b', strokeWidth: 2 }
           }}
         >
           <Background gap={24} size={1} color={darkMode ? '#334155' : '#cbd5e1'} className="opacity-50" />
           <Controls className="dark:bg-gray-800 dark:border-gray-700 dark:text-white !bottom-20 md:!bottom-4" />
           
           {/* FLOATING NAVBAR */}
           <Panel position="top-left" className="!m-0 !p-4 w-full">
              <div className="flex items-center justify-between w-full max-w-7xl mx-auto">
                  
                  {/* Left: Brand & Mobile Menu */}
                  <div className="flex items-center gap-3">
                      <Link href="/" className="flex items-center gap-2 group">
                          <div className="w-10 h-10 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md rounded-xl shadow-lg border border-white/20 dark:border-gray-700/50 flex items-center justify-center text-xl transition-transform group-hover:scale-110">
                              🥋
                          </div>
                      </Link>



                      {/* Generative Search Bar */}
                      <div className="hidden md:flex items-center gap-2 bg-gray-100 dark:bg-gray-800/50 p-1 pl-4 rounded-xl border border-transparent focus-within:border-blue-500/50 focus-within:bg-white dark:focus-within:bg-gray-900 transition-all w-96 shadow-inner">
                            <Sparkles size={16} className={clsx("text-gray-400", isGenerating && "animate-spin text-blue-500")} />
                            <input 
                                type="text"
                                value={searchPrompt}
                                onChange={(e) => setSearchPrompt(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleGenerateFlow()}
                                placeholder={isGenerating ? "Building gameplan..." : "Describe a gameplan (e.g. 'Leg lock system')..."}
                                disabled={isGenerating}
                                className="bg-transparent border-none outline-none text-sm w-full text-gray-700 dark:text-gray-200 placeholder-gray-400 h-8"
                            />
                            <button 
                                onClick={handleGenerateFlow} 
                                disabled={!searchPrompt.trim() || isGenerating}
                                className="p-2 bg-white dark:bg-gray-800 rounded-lg text-gray-400 hover:text-blue-500 disabled:opacity-50 transition-colors shadow-sm"
                            >
                                <ArrowRight size={14} />
                            </button>
                      </div>

                      <div className="h-10 px-4 flex items-center gap-3">
                          <button onClick={handleClearGraph} className="text-gray-400 hover:text-red-500 transition-colors p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg" title="Clear Map">
                              <Trash2 size={16} />
                          </button>
                      </div>
                  </div>

                  {/* Right: Actions */}
                  <div className="flex items-center gap-3">
                      
                      {/* Desktop Actions */}
                      <div className="hidden md:flex items-center gap-3">
                          <button 
                             onClick={handleAddNode}
                             className="h-10 px-4 bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/30 rounded-xl font-bold transition-all hover:scale-105 active:scale-95 flex items-center gap-2"
                          >
                             <Plus size={18} strokeWidth={3} />
                             New Node
                          </button>

                          <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-md rounded-xl shadow-lg border border-white/20 dark:border-gray-700/50 p-1 flex items-center gap-1">
                              <button onClick={handleShare} disabled={isShareLoading} className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors" title="Share">
                                  <Share2 size={18} />
                              </button>
                              <button onClick={toggleDarkMode} className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors" title="Theme">
                                  {darkMode ? <Sun size={18} /> : <Moon size={18} />}
                              </button>
                              <button onClick={() => setProfileOpen(true)} className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors" title="Profile">
                                  <User size={18} />
                              </button>
                          </div>
                          
                          <button 
                             onClick={toggleSidebar}
                             className={clsx(
                                "h-10 w-10 flex items-center justify-center rounded-xl shadow-lg transition-all border",
                                isSidebarOpen 
                                  ? "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800" 
                                  : "bg-white/80 dark:bg-gray-900/80 backdrop-blur-md text-gray-600 dark:text-gray-300 border-white/20 dark:border-gray-700/50"
                             )}
                          >
                             <PanelRight size={20} />
                          </button>
                      </div>

                      {/* Mobile Actions */}
                      <button 
                          onClick={() => setIsMobileMenuOpen(true)}
                          className="md:hidden h-10 w-10 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md rounded-xl shadow-lg flex items-center justify-center text-gray-700 dark:text-gray-200"
                      >
                          <Menu size={22} />
                      </button>
                  </div>
              </div>
           </Panel>

         </ReactFlow>
      </div>

      {/* Sidebar (Right Side) */}
      <SmartSidebar />

      {/* Mobile Floating Action Button */}
      <div className="fixed bottom-6 right-6 md:hidden z-40">
        <button 
          onClick={handleAddNode}
          className="w-14 h-14 bg-gradient-to-tr from-blue-600 to-purple-600 text-white rounded-full shadow-2xl shadow-blue-500/40 flex items-center justify-center hover:scale-110 active:scale-95 transition-all"
        >
          <Plus size={28} strokeWidth={3} />
        </button>
      </div>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm md:hidden animate-in fade-in" onClick={() => setIsMobileMenuOpen(false)}>
          <div 
            className="absolute right-0 top-0 bottom-0 w-4/5 max-w-sm bg-white dark:bg-gray-950 p-6 shadow-2xl flex flex-col gap-4 animate-in slide-in-from-right"
            onClick={e => e.stopPropagation()}
          >
             <div className="flex items-center justify-between mb-6 pb-6 border-b border-gray-100 dark:border-gray-800">
               <span className="font-bold text-xl">Menu</span>
               <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 bg-gray-100 dark:bg-gray-800 rounded-full"><Menu size={20}/></button>
             </div>
             
             <div className="space-y-2">
                 <button onClick={() => { setProfileOpen(true); setIsMobileMenuOpen(false); }} className="w-full flex items-center gap-4 p-4 rounded-2xl bg-gray-50 dark:bg-gray-900 font-bold border border-gray-100 dark:border-gray-800">
                   <div className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-lg"><User size={20} /></div>
                   Profile
                 </button>
                 
                 <button onClick={handleShare} className="w-full flex items-center gap-4 p-4 rounded-2xl bg-gray-50 dark:bg-gray-900 font-bold border border-gray-100 dark:border-gray-800">
                   <div className="p-2 bg-purple-100 dark:bg-purple-900/30 text-purple-600 rounded-lg"><Share2 size={20} /></div>
                   Share Map
                 </button>

                 <button onClick={toggleDarkMode} className="w-full flex items-center gap-4 p-4 rounded-2xl bg-gray-50 dark:bg-gray-900 font-bold border border-gray-100 dark:border-gray-800">
                    <div className="p-2 bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-lg">{darkMode ? <Sun size={20} /> : <Moon size={20} />}</div>
                    {darkMode ? 'Light Mode' : 'Dark Mode'}
                 </button>
             </div>

             <div className="mt-auto">
               <button 
                 onClick={() => { handleClearGraph(); setIsMobileMenuOpen(false); }}
                 className="w-full flex items-center justify-center gap-2 p-4 rounded-2xl bg-red-50 text-red-600 font-bold hover:bg-red-100 border border-red-100"
               >
                 <Trash2 size={20} /> Clear Everything
               </button>
             </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <ConfirmationModal 
        isOpen={isClearModalOpen}
        onClose={() => setIsClearModalOpen(false)}
        onConfirm={confirmClearGraph}
        title="Clear Entire Map?"
        message="This will permanently delete all nodes and connections. This action cannot be undone."
        confirmText="Yes, Clear It"
        isDanger={true}
      />

      <UserDashboard 
        isOpen={isProfileOpen}
        onClose={() => setProfileOpen(false)}
      />

    </div>
  );
}

// Wrap with Provider
export default function App() {
  return (
    <ReactFlowProvider>
      <AppInternal />
    </ReactFlowProvider>
  );
}
