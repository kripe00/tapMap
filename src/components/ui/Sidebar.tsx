'use client';

import React, { useState, useEffect } from 'react';
import { useStore, TapMapNode } from '@/store/useStore';
import { 
  Trash2, 
  X, 
  Sparkles, 
  Plus, 
  BookOpen, 
  Dumbbell, 
  Edit3, 
  Check, 
  Video, 
  Play, 
  CheckCircle, 
  Shield, 
  Hammer, 
  AlertTriangle, 
  StickyNote, 
  ArrowRight, 
  RefreshCw, 
  Trophy 
} from 'lucide-react';
import clsx from 'clsx';
import VideoModal from './VideoModal';
import DrillTimer from './DrillTimer';
import UpgradeModal from './UpgradeModal';
import { TECHNIQUE_LIBRARY, LibraryTechnique } from '@/data/techniqueLibrary';

interface SmartSidebarProps {
  readOnly?: boolean;
}

export default function SmartSidebar({ readOnly = false }: SmartSidebarProps) {
  const {
      nodes,
      edges,
      selectedNodeId,
      selectedEdgeId,
      updateNodeData,
      updateEdgeLabel,
      deleteNode,
      deleteEdge,
      setSelectedNodeId,
      addNode,
      onConnect,
      userProfile,
      activeDrillSession,
      setDrillSession,
      completeDrill,
      rateDrill,
      showToast,
      markNodeAsPermanent,
      discardNode,
      sidebarTab,
      setSidebarTab,
      isSidebarOpen,
      setSidebarOpen,
      checkLimit,
      incrementUsage,
      upgradeToPro,
      setHasCompletedOnboarding
  } = useStore();

  // Local state for UI
  const [activeTab, setActiveTab] = useState<'edit' | 'learn' | 'drill' | 'library' | 'journal'>('edit');
  const [loadingAi, setLoadingAi] = useState(false);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [explanation, setExplanation] = useState<any>(null);
  
  // Drill State
  const [drillPrompt, setDrillPrompt] = useState('');
  
  // Logging State
  const [isLogging, setIsLogging] = useState(false);
  const [logData, setLogData] = useState({
      date: new Date().toISOString().split('T')[0],
      duration: 60,
      type: 'gi',
      focus_area: 'all_round',
      notes: ''
  });

  const [librarySearch, setLibrarySearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isVideoOpen, setIsVideoOpen] = useState(false);
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);
  const [currentVideoUrl, setCurrentVideoUrl] = useState('');

  const selectedNode = nodes.find((n) => n.id === selectedNodeId);
  const selectedEdge = edges.find((e) => e.id === selectedEdgeId);

  // Sync with store tab
  useEffect(() => {
    setActiveTab(sidebarTab || 'edit');
  }, [sidebarTab]);

  const handleTabChange = (tab: any) => {
    setActiveTab(tab);
    setSidebarTab(tab);
  };

  const handleClose = () => {
    setSidebarOpen(false);
  };

  const openVideo = (url: string) => {
    setCurrentVideoUrl(url);
    setIsVideoOpen(true);
  };

  // AI Actions
  const handleAiAction = async (action: 'suggest_options' | 'explain_position' | 'generate_drills') => {
    if (!selectedNode && action !== 'generate_drills') return;
    
    // Check limits
    const limitKey = action === 'generate_drills' ? 'drill' : (action === 'suggest_options' ? 'suggestion' : 'explain');
    
    if (!checkLimit(limitKey)) {
       setIsUpgradeOpen(true);
       return;
    }

    setLoadingAi(true);
    try {
        // Map client actions to server actions
        let serverAction: string = action;
        if (action === 'suggest_options') serverAction = 'suggest_next_move';
        if (action === 'explain_position') serverAction = 'explain_technique';

        const response = await fetch('/api/ai-coach', {
            method: 'POST',
            body: JSON.stringify({
                action: serverAction,
                node: selectedNode,
                context: {
                   user_tier: userProfile?.tier || 'free',
                   nodes: nodes.map(n => ({ id: n.id, label: n.data.label, type: n.data.type })),
                   edges: edges.map(e => ({ source: e.source, target: e.target, label: e.label }))
                },
                payload: {
                    nodeName: selectedNode?.data.label || '',
                    prompt: action === 'generate_drills' ? drillPrompt : (selectedNode?.data.label || ''),
                    nodes: nodes.map(n => ({ id: n.id, label: n.data.label, type: n.data.type })),
                    edges: edges.map(e => ({ id: e.id, source: e.source, target: e.target, label: e.label || '' }))
                }
            })
        });

        if (!response.ok) throw new Error('AI Request Failed');
        
        const data = await response.json();
        
        if (action === 'suggest_options') {
            setSuggestions(data.suggestions);
            incrementUsage('suggestion');
        } else if (action === 'explain_position') {
            setExplanation(data); // Explanation object is returned directly or inside a property? Check route.
            incrementUsage('explain');
        } else if (action === 'generate_drills') {
            setDrillSession({
                startTime: Date.now(),
                drills: data.drills
            });
            incrementUsage('drill');
        }

    } catch (error) {
        showToast('AI failed to respond. Please try again.', 'error');
    } finally {
        setLoadingAi(false);
    }
  };

  const handleAddSuggestion = (suggestion: any) => {
    if (!selectedNode) return;
    const id = crypto.randomUUID();
    const newNode: TapMapNode = {
      id,
      type: 'customNode',
      position: { 
        x: selectedNode.position.x + (Math.random() * 200 - 50), 
        y: selectedNode.position.y + 150 
      },
      data: { label: suggestion.name, type: suggestion.type, isDraft: true },
    };
    addNode(newNode);
    onConnect({
      source: selectedNode.id,
      target: newNode.id,
      sourceHandle: null,
      targetHandle: null
    });
    
    setSelectedNodeId(id);
  };

    const handleAddFromLibrary = (tech: LibraryTechnique) => {
        const newNode: TapMapNode = {
            id: crypto.randomUUID(),
            type: 'customNode',
            position: { x: Math.random() * 400 + 100, y: Math.random() * 400 + 100 },
            data: { 
                label: tech.name, 
                type: tech.type as any,
                videoUrl: tech.videoUrl 
            },
        };

        addNode(newNode);

        if (selectedNode) {
            onConnect({
                source: selectedNode.id,
                target: newNode.id,
                sourceHandle: null,
                targetHandle: null
            });
        }
        showToast(`Added ${tech.name}!`);
    };

  // Filter Library
  const filteredLibrary = TECHNIQUE_LIBRARY.filter(t => 
      (selectedCategory === 'all' || t.type === selectedCategory) &&
      t.name.toLowerCase().includes(librarySearch.toLowerCase())
  );

  const tier = userProfile?.tier || 'free';

  const renderEditContent = () => {
    if (!selectedNode && !selectedEdge) {
        return (
            <div className="flex flex-col items-center justify-center h-64 text-center p-6 text-gray-500">
                <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
                    <Sparkles className="text-gray-400" size={24} />
                </div>
                <p className="mb-4">Select a technique on the map to edit it.</p>
                <button 
                  onClick={() => handleTabChange('library')}
                  className="text-blue-600 font-bold hover:underline"
                >
                    Or open the Library
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1 block">
                    {selectedNode ? 'Label' : 'Connection Label'}
                </label>
                <input 
                    type="text" 
                    value={selectedNode ? selectedNode.data.label : (typeof selectedEdge?.label === 'string' ? selectedEdge.label : '')}
                    onChange={(e) => selectedNode 
                        ? updateNodeData(selectedNode.id, { label: e.target.value })
                        : selectedEdge && updateEdgeLabel(selectedEdge.id, e.target.value)
                    }
                    className="w-full bg-transparent border-b border-gray-300 dark:border-gray-700 p-2 text-xl font-bold focus:border-blue-500 outline-none text-gray-900 dark:text-gray-100 placeholder-gray-400 transition-colors"
                    placeholder="Enter name..."
                />
            </div>

            {selectedNode && (
                <>
                <div>
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 block">Node Type</label>
                    <div className="grid grid-cols-3 gap-2 mb-4">
                        {[
                            { id: 'position', label: 'Position', icon: Shield, color: 'blue' },
                            { id: 'submission', label: 'Submission', icon: Trophy, color: 'red' },
                            { id: 'sweep', label: 'Sweep', icon: RefreshCw, color: 'indigo' },
                            { id: 'pass', label: 'Pass', icon: ArrowRight, color: 'teal' },
                            { id: 'takedown', label: 'Takedown', icon: Hammer, color: 'cyan' },
                            
                        ].map((type) => {
                             const colorMap: Record<string, string> = {
                                'blue': 'bg-blue-50 dark:bg-blue-900/40 border-blue-500 text-blue-600 dark:text-blue-400 ring-blue-500/30',
                                'red': 'bg-red-50 dark:bg-red-900/40 border-red-500 text-red-600 dark:text-red-400 ring-red-500/30',
                                'green': 'bg-green-50 dark:bg-green-900/40 border-green-500 text-green-600 dark:text-green-400 ring-green-500/30',
                                'cyan': 'bg-cyan-50 dark:bg-cyan-900/40 border-cyan-500 text-cyan-600 dark:text-cyan-400 ring-cyan-500/30',
                                'purple': 'bg-purple-50 dark:bg-purple-900/40 border-purple-500 text-purple-600 dark:text-purple-400 ring-purple-500/30',
                                'indigo': 'bg-indigo-50 dark:bg-indigo-900/40 border-indigo-500 text-indigo-600 dark:text-indigo-400 ring-indigo-500/30',
                                'teal': 'bg-teal-50 dark:bg-teal-900/40 border-teal-500 text-teal-600 dark:text-teal-400 ring-teal-500/30',
                             };
                             
                             const activeClass = colorMap[type.color] ? 
                                `${colorMap[type.color]} ring-1` : 
                                'bg-gray-100 dark:bg-gray-800';

                             return (
                            <button
                                key={type.id}
                                onClick={() => updateNodeData(selectedNode.id, { type: type.id as any })}
                                className={clsx(
                                    "flex flex-col items-center justify-center gap-1 p-2 rounded-lg border transition-all h-20",
                                    selectedNode.data.type === type.id
                                        ? activeClass
                                        : "bg-gray-50 dark:bg-gray-900/20 border-transparent dark:border-gray-800 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-200"
                                )}
                            >
                                <type.icon size={20} strokeWidth={2.5} />
                                <span className="text-[9px] font-bold uppercase tracking-wide">{type.label}</span>
                            </button>
                        )})}
                    </div>
                </div>
                
                {/* Draft Actions */}
                {selectedNode.data.isDraft && (
                    <div className="p-4 bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-200 dark:border-yellow-700/30 rounded-xl space-y-3">
                        <div className="flex items-center gap-2 text-yellow-800 dark:text-yellow-200">
                            <Sparkles size={16} />
                            <span className="font-bold text-sm">AI Suggestion</span>
                        </div>
                        <div className="flex gap-2">
                            <button 
                                onClick={() => markNodeAsPermanent(selectedNode.id)}
                                className="flex-1 bg-yellow-400 hover:bg-yellow-500 text-yellow-950 px-4 py-2 rounded-lg font-bold text-sm transition-colors flex items-center justify-center gap-2"
                            >
                                <CheckCircle size={16} /> Keep
                            </button>
                            <button 
                                onClick={() => discardNode(selectedNode.id)}
                                className="flex-1 bg-transparent border-2 border-yellow-400/50 hover:bg-yellow-400/10 text-yellow-800 dark:text-yellow-200 px-4 py-2 rounded-lg font-bold text-sm transition-colors flex items-center justify-center gap-2"
                            >
                                <Trash2 size={16} /> Discard
                            </button>
                        </div>
                    </div>
                )}
                
                {/* Video Link */}
                {selectedNode.data.videoUrl && (
                    <div className="p-4 bg-gray-50 dark:bg-gray-900/20 rounded-xl">
                        <div className="flex items-center justify-between mb-2">
                             <span className="font-bold text-sm text-gray-700 dark:text-gray-300">Reference Video</span>
                        </div>
                        <button 
                            onClick={() => openVideo(selectedNode.data.videoUrl!)}
                            className="w-full flex items-center gap-2 text-blue-600 dark:text-blue-400 text-sm font-medium hover:underline p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg transition-colors"
                        >
                            <Play size={16} /> Watch Tutorial
                        </button>
                    </div>
                )}
                </>
            )}

             {/* AI Actions */}
             {selectedNode && (
                 <div className="flex gap-2">
                    <button 
                        onClick={() => handleAiAction('suggest_options')}
                        disabled={loadingAi}
                        className="flex-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 p-3 rounded-xl text-sm font-bold flex flex-col items-center justify-center gap-1 hover:bg-purple-200 dark:hover:bg-purple-900/50 transition-colors disabled:opacity-50 disabled:cursor-wait"
                    >
                         {loadingAi ? (
                            <div className="flex items-center gap-2 animate-pulse">
                                <Sparkles size={16} /> Thinking...
                            </div>
                        ) : (
                            <div className="flex items-center gap-2">
                                <Sparkles size={16} /> Suggest
                            </div>
                        )}
                        {tier === 'free' && !loadingAi && (
                             <span className="text-[10px] opacity-60">
                                {userProfile?.daily_suggestion_count || 0}/3 used
                             </span>
                        )}
                    </button>
                    <button 
                         onClick={() => handleAiAction('explain_position')}
                         disabled={loadingAi}
                        className="flex-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 p-3 rounded-xl text-sm font-bold flex flex-col items-center justify-center gap-1 hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-colors disabled:opacity-50 disabled:cursor-wait"
                    >
                         {loadingAi ? (
                             <div className="flex items-center gap-2 animate-pulse">
                                <BookOpen size={16} /> Analyzing...
                            </div>
                        ) : (
                            <div className="flex items-center gap-2">
                                <BookOpen size={16} /> Explain
                            </div>
                        )}
                        {tier === 'free' && !loadingAi && (
                             <span className="text-[10px] opacity-60">
                                {userProfile?.daily_explain_count || 0}/1 used
                             </span>
                        )}
                    </button>
                </div>
             )}

             {/* AI Suggestions List */}
            {suggestions.length > 0 && selectedNode && (
                     <div className="mt-4 animate-in slide-in-from-right-4">
                        <label className="text-xs font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider mb-2 block flex items-center gap-2">
                             <Sparkles size={12} /> AI Suggestions
                        </label>
                        <div className="grid grid-cols-1 gap-2">
                            {suggestions.map((s, i) => (
                                <div key={i} className="flex gap-2">
                                    <button
                                        onClick={() => handleAddSuggestion(s)}
                                        className="flex-1 text-left p-3 rounded-lg border border-purple-200 dark:border-purple-800/30 bg-purple-50 dark:bg-purple-900/10 hover:bg-purple-100 dark:hover:bg-purple-900/20 transition-colors group relative"
                                    >
                                        <div className="font-bold text-sm text-gray-900 dark:text-white">{s.name}</div>
                                        <div className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                                             {s.reasoning}
                                        </div>
                                        
                                        {/* Quick Accept Icon */}
                                        <div className="absolute top-1/2 right-3 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity text-purple-600">
                                             <Check size={16} />
                                        </div>
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
            )}

             <div className="pt-4 border-t border-gray-200/50 dark:border-gray-800/50 mt-4">
                <button 
                    onClick={() => {
                        if(selectedNode) deleteNode(selectedNode.id);
                        if(selectedEdge) deleteEdge(selectedEdge.id);
                    }}
                    className="w-full flex items-center justify-center gap-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 p-3 rounded-xl transition-colors font-medium opacity-60 hover:opacity-100"
                >
                    <Trash2 size={16} /> Delete {selectedNode ? 'Node' : 'Connection'}
                </button>
            </div>

            {/* Testing Buttons */}
            <div className="flex justify-center gap-4 py-4 border-t border-dashed border-gray-200 dark:border-gray-800 opacity-50 hover:opacity-100 transition-opacity">
                {tier === 'free' ? (
                    <button 
                        onClick={() => useStore.getState().setTier('pro')}
                        className="text-[10px] font-bold text-blue-500 hover:text-blue-600 hover:underline flex items-center gap-1"
                    >
                        <Sparkles size={10} /> [TEST] Switch to Pro
                    </button>
                ) : (
                    <button 
                        onClick={() => useStore.getState().setTier('free')}
                        className="text-[10px] font-bold text-gray-400 hover:text-gray-600 hover:underline flex items-center gap-1"
                    >
                        <Dumbbell size={10} /> [TEST] Switch to Free
                    </button>
                )}
                    <button 
                    onClick={() => { useStore.getState().setHasCompletedOnboarding(false); window.location.reload(); }}
                    className="text-[10px] font-bold text-orange-500 hover:text-orange-600 hover:underline flex items-center gap-1 ml-4"
                >
                    <RefreshCw size={10} /> [TEST] Reset Onboarding
                </button>
            </div>
        </div>
    );
  };

  // Return null if sidebar is closed
  if (!isSidebarOpen) return null;

  return (
    <>
    <div 
      className={clsx(
        "fixed right-0 top-16 bottom-0 z-30 w-full md:w-[400px]",
        "bg-white/80 dark:bg-gray-950/80 backdrop-blur-xl border-l border-gray-200/50 dark:border-gray-800/50 shadow-2xl",
        "transform transition-transform duration-300 ease-in-out flex flex-col",
        isSidebarOpen ? "translate-x-0" : "translate-x-full"
      )}
    >
        {/* Header Tabs */}
        <div className="flex items-center border-b border-gray-200/50 dark:border-gray-800/50 px-2 pt-2 bg-transparent">
            {[
                { id: 'edit', label: 'Inspector', icon: Edit3 },
                { id: 'learn', label: 'AI Coach', icon: Sparkles },
                { id: 'drill', label: 'Drill', icon: Dumbbell },
                { id: 'journal', label: 'Journal', icon: BookOpen },
                { id: 'library', label: 'Library', icon: BookOpen },
            ].map(tab => (
                <button
                    key={tab.id}
                    onClick={() => handleTabChange(tab.id as any)}
                    className={clsx(
                        "flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium border-b-2 transition-colors",
                        activeTab === tab.id 
                            ? "border-blue-500 text-blue-600 dark:text-blue-400" 
                            : "border-transparent text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                    )}
                >
                    <tab.icon size={16} />
                    <span className="hidden sm:inline">{tab.label}</span>
                </button>
            ))}
            <button onClick={handleClose} className="p-2 ml-2 text-gray-400 hover:text-red-500 transition-colors">
                <X size={20} />
            </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 custom-scrollbar">
            
            {/* 1. EDIT TAB */}
            {activeTab === 'edit' && renderEditContent()}

            {/* 2. LIBRARY TAB */}
            {activeTab === 'library' && (
                <div className="space-y-4">
                    <input 
                        type="text" 
                        placeholder="Search technique..." 
                        value={librarySearch}
                        onChange={(e) => setLibrarySearch(e.target.value)}
                        className="w-full bg-gray-100 dark:bg-gray-900/30 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-orange-500 outline-none text-gray-900 dark:text-gray-100 placeholder-gray-400 transition-all border border-transparent focus:border-orange-500/50"
                    />
                    
                    <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                        {['all', 'position', 'submission', 'sweep', 'takedown'].map(cat => (
                            <button
                                key={cat}
                                onClick={() => setSelectedCategory(cat)}
                                className={clsx("px-3 py-1 rounded-full text-xs font-bold capitalize whitespace-nowrap transition-colors", selectedCategory === cat ? "bg-orange-100 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400" : "bg-gray-100 text-gray-500 dark:bg-gray-800/20 dark:text-gray-400")}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>

                    <div className="grid grid-cols-1 gap-2">
                        {filteredLibrary.map((tech) => (
                            <button 
                                key={tech.id}
                                onClick={() => handleAddFromLibrary(tech)}
                                className="flex items-center justify-between p-3 rounded-lg border border-gray-100 dark:border-gray-800/30 hover:border-orange-200 hover:bg-orange-50 dark:hover:bg-orange-900/10 transition-all group text-left bg-white/50 dark:bg-gray-900/10"
                            >
                                <div>
                                    <span className="font-bold text-gray-800 dark:text-gray-200 block">{tech.name}</span>
                                    <span className="text-xs text-gray-400 capitalize">{tech.type}</span>
                                </div>
                                <Plus size={18} className="text-gray-300 group-hover:text-orange-500" />
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* 3. LEARN TAB */}
            {activeTab === 'learn' && (
                <div className="space-y-4">
                    {!explanation && !selectedNode ? (
                        <div className="text-center text-gray-500 py-8">
                             <BookOpen size={48} className="mx-auto mb-4 opacity-20" />
                             <p>Select a technique and click "Explain" or "Video" to learn.</p>
                        </div>
                    ) : explanation ? (
                         <div className="prose dark:prose-invert prose-sm">
                            <h3 className="font-bold text-lg mb-4 text-gray-900 dark:text-white">Technique Analysis</h3>
                            
                            {/* Key Detail (Invisible Jiu Jitsu) */}
                            <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-xl border border-purple-100 dark:border-purple-800/50 mb-4">
                                <h4 className="flex items-center gap-2 font-bold text-purple-700 dark:text-purple-300 text-xs uppercase tracking-wider mb-2">
                                    <Sparkles size={14} /> Invisible Detail
                                </h4>
                                <p className="text-gray-800 dark:text-gray-200 font-medium italic">
                                    "{explanation.key_detail || explanation.details}"
                                </p>
                            </div>

                            {/* Steps */}
                            {explanation.steps && (
                                <div className="mb-4">
                                    <h4 className="font-bold text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wider mb-2">Execution</h4>
                                    <ol className="list-decimal pl-4 space-y-2 text-gray-700 dark:text-gray-300">
                                        {explanation.steps.map((step: string, i: number) => (
                                            <li key={i} className="pl-1">{step}</li>
                                        ))}
                                    </ol>
                                </div>
                            )}

                            {/* Common Mistakes */}
                             {explanation.common_mistakes && (
                                <div className="bg-red-50 dark:bg-red-900/10 p-4 rounded-xl border border-red-100 dark:border-red-900/30">
                                    <h4 className="font-bold text-red-600 dark:text-red-400 text-xs uppercase tracking-wider mb-2">Common Mistakes</h4>
                                    <ul className="list-disc pl-4 space-y-1 text-gray-700 dark:text-gray-300">
                                        {explanation.common_mistakes.map((m: string, i: number) => (
                                            <li key={i}>{m}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                         </div>
                    ) : (
                        <div className="text-center py-8">
                             <p className="text-gray-500 mb-4">Select a specific technique to get AI insights.</p>
                        </div>
                    )}
                </div>
            )}
            
            {/* 4. DRILL TAB */}
            {activeTab === 'drill' && (
                <div className="space-y-6">
                    {!activeDrillSession ? (
                        <div className="text-center space-y-4">
                             <Dumbbell size={48} className="mx-auto text-green-500 opacity-50" />
                             <h3 className="font-bold text-lg">AI Drill Generator</h3>
                             <p className="text-sm text-gray-500">Describe what you want to work on, and the AI will create a specific drilling plan.</p>
                             
                             <textarea 
                                value={drillPrompt}
                                onChange={(e) => setDrillPrompt(e.target.value)}
                                placeholder="Describe your session target (e.g. 'Leg lock defense', 'Passing open guard')..."
                                className="w-full h-24 p-3 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/40 text-sm resize-none focus:ring-2 focus:ring-green-500 outline-none"
                             />

                             <button
                                onClick={() => handleAiAction('generate_drills')}
                                disabled={loadingAi}
                                className="w-full py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold shadow-lg shadow-green-500/20 transition-all flex flex-col items-center justify-center gap-1"
                             >
                                <span className="flex items-center gap-2">
                                    {loadingAi ? 'Generating...' : 'Generate Session'}
                                </span>
                                {tier === 'free' && (
                                    <span className="text-[10px] opacity-70 font-normal">
                                        {userProfile?.daily_drill_count || 0}/1 used
                                    </span>
                                )}
                             </button>
                        </div>
                    ) : (
                        <DrillTimer 
                            drills={activeDrillSession.drills}
                            onComplete={(id) => completeDrill(id)}
                            onRate={(id, fb) => rateDrill(id, fb)}
                            onFinish={() => setDrillSession({ ...activeDrillSession, startTime: 0, drills: [] }) /* Simple reset */} 
                        />
                    )}
                </div>
            )}

            {/* 5. JOURNAL TAB (NEW) */}
            {activeTab === 'journal' && (
                <div className="space-y-6">
                     <div className="text-center mb-6">
                         <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-3 text-blue-600">
                             <BookOpen size={28} />
                         </div>
                         <h3 className="font-bold text-xl">Training Journal</h3>
                         <p className="text-sm text-gray-500">Log your mat time to level up your stats.</p>
                     </div>

                    <div className="space-y-3 text-left bg-gray-50 dark:bg-gray-900/40 p-4 rounded-xl border border-gray-200 dark:border-gray-800">
                        <h4 className="font-bold text-sm text-gray-900 dark:text-white mb-2">Log New Session</h4>
                        
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase">Date</label>
                            <input 
                                type="date" 
                                value={logData.date}
                                onChange={e => setLogData({...logData, date: e.target.value})}
                                className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-2 text-sm"
                            />
                        </div>

                        <div className="flex gap-2">
                            <div className="flex-1">
                                <label className="text-xs font-bold text-gray-500 uppercase">Type</label>
                                <select 
                                    value={logData.type}
                                    onChange={e => setLogData({...logData, type: e.target.value})}
                                    className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-2 text-sm"
                                >
                                    <option value="gi">Gi</option>
                                    <option value="nogi">NoGi</option>
                                    <option value="wrestling">Wrestling</option>
                                    <option value="judo">Judo</option>
                                </select>
                            </div>
                            <div className="flex-1">
                                <label className="text-xs font-bold text-gray-500 uppercase">Mins</label>
                                <input 
                                    type="number" 
                                    value={logData.duration}
                                    onChange={e => setLogData({...logData, duration: parseInt(e.target.value)})}
                                    className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-2 text-sm"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase">Main Focus</label>
                            <select 
                                value={logData.focus_area}
                                onChange={e => setLogData({...logData, focus_area: e.target.value})}
                                className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-2 text-sm"
                            >
                                <option value="all_round">All Round / Rolling</option>
                                <option value="takedowns">Wrestling / Takedowns</option>
                                <option value="guard">Guard Game</option>
                                <option value="top_game">Top Game / Passing</option>
                                <option value="submissions">Submissions</option>
                                <option value="leg_locks">Leg Locks</option>
                            </select>
                        </div>

                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase">Notes</label>
                            <textarea 
                                value={logData.notes}
                                onChange={e => setLogData({...logData, notes: e.target.value})}
                                placeholder="What did you focus on?"
                                className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-2 text-sm h-20 resize-none"
                            />
                        </div>

                        <div className="pt-2">
                             <button 
                                onClick={async () => {
                                    await useStore.getState().logSession(logData as any);
                                    setLogData({ ...logData, notes: '' });
                                }}
                                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-sm shadow-lg shadow-blue-500/20 transition-all active:scale-95"
                            >
                                Save Entry
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    </div>

    {/* Video Modal */}
    <VideoModal 
            isOpen={isVideoOpen} 
            onClose={() => setIsVideoOpen(false)} 
            videoUrl={currentVideoUrl} 
    />

    {/* Upgrade Modal */}
    <UpgradeModal 
        isOpen={isUpgradeOpen} 
        onClose={() => setIsUpgradeOpen(false)} 
        onUpgrade={() => { upgradeToPro(); setIsUpgradeOpen(false); }} 
    />
    </>
  );
}
