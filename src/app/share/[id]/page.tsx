'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { ReactFlow, Background, Controls, ReactFlowProvider, useReactFlow } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { supabase } from '@/lib/supabaseClient';
import CustomNode from '@/components/flow/CustomNode';
import SmartSidebar from '@/components/ui/Sidebar';
import { useStore } from '@/store/useStore';
import clsx from 'clsx';
import { Moon, Sun } from 'lucide-react';

const nodeTypes = {
  customNode: CustomNode,
};

function SharedInternal() {
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { setNodes, setEdges, nodes, edges, setSelectedNodeId, setSelectedEdgeId, darkMode, toggleDarkMode } = useStore();
  const { fitView } = useReactFlow();

  useEffect(() => {
    const fetchGameplan = async () => {
      if (!id) return;
      
      const { data, error } = await supabase
        .from('gameplans')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        setError('Gameplan not found or private.');
        setLoading(false);
        return;
      }

      if (data) {
        setNodes(data.nodes || []);
        setEdges(data.edges || []);
        setTimeout(() => fitView({ padding: 0.2 }), 100);
      }
      setLoading(false);
    };

    fetchGameplan();
  }, [id, setNodes, setEdges, fitView]);

  if (loading) return <div className="h-screen flex items-center justify-center text-gray-500">Loading Gameplan...</div>;
  if (error) return <div className="h-screen flex items-center justify-center text-red-500">{error}</div>;

  return (
    <div className={clsx("h-screen w-screen flex flex-col", darkMode ? "bg-gray-950 dark" : "bg-gray-50")}>
       {/* SIMPLIFIED HEADER */}
      <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 p-4 flex justify-between items-center px-8 z-10 shadow-sm h-16">
        <div className="flex items-center gap-2">
           <span className="text-2xl">🥋</span>
           <div>
               <h1 className="text-xl font-bold text-gray-900 dark:text-white tracking-tight leading-none">TapMap</h1>
               <span className="text-xs text-blue-600 dark:text-blue-400 font-bold tracking-wider uppercase">Shared View</span>
           </div>
        </div>
        <button 
            onClick={toggleDarkMode}
            className="p-2 text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
        >
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>
      </div>

      <div className="flex-1 relative">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onNodeClick={(_, node) => setSelectedNodeId(node.id)}
          onEdgeClick={(_, edge) => setSelectedEdgeId(edge.id)}
          onPaneClick={() => { setSelectedNodeId(null); setSelectedEdgeId(null); }}
          fitView
          nodesDraggable={false}
          nodesConnectable={false}
          elementsSelectable={true}
          className="bg-gray-50 dark:bg-gray-950"
        >
          <Background gap={20} color={darkMode ? '#334155' : '#e2e8f0'} />
          <Controls className="dark:bg-gray-800 dark:border-gray-700 dark:text-white" />
        </ReactFlow>

        <SmartSidebar readOnly={true} />
      </div>
    </div>
  );
}

export default function SharedPage() {
  return (
    <ReactFlowProvider>
      <SharedInternal />
    </ReactFlowProvider>
  );
}
