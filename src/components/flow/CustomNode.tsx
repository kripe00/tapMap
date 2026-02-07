import React, { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { Shield, Trophy, RefreshCw, ArrowRight, Video, Hammer, Check, X, StickyNote } from 'lucide-react';
import { TapMapNode, useStore } from '@/store/useStore';
import clsx from 'clsx';

const NodeIcon = ({ type }: { type: TapMapNode['data']['type'] }) => {
  switch (type) {
    case 'position':
      return <Shield className="w-4 h-4" />;
    case 'takedown':
      return <Hammer className="w-4 h-4" />;
    case 'submission':
      return <Trophy className="w-4 h-4" />;
    case 'sweep':
      return <RefreshCw className="w-4 h-4" />;
    case 'pass':
      return <ArrowRight className="w-4 h-4" />;
    default:
      return <Shield className="w-4 h-4" />;
  }
};

const getNodeColors = (type: TapMapNode['data']['type']) => {
  switch (type) {
    case 'position':
      return 'bg-blue-50/90 dark:bg-blue-900/50 border-blue-500 text-blue-700 dark:text-blue-200 shadow-blue-500/20';
    case 'takedown':
      return 'bg-cyan-50/90 dark:bg-cyan-900/50 border-cyan-500 text-cyan-700 dark:text-cyan-200 shadow-cyan-500/20';
    case 'submission':
      return 'bg-red-50/90 dark:bg-red-900/50 border-red-500 text-red-700 dark:text-red-200 shadow-red-500/20';
    case 'sweep':
      return 'bg-indigo-50/90 dark:bg-indigo-900/50 border-indigo-500 text-indigo-700 dark:text-indigo-200 shadow-indigo-500/20';
    case 'pass':
      return 'bg-teal-50/90 dark:bg-teal-900/50 border-teal-500 text-teal-700 dark:text-teal-200 shadow-teal-500/20';
    default:
      return 'bg-white/90 dark:bg-gray-800/80 border-gray-400 text-gray-700 dark:text-gray-200 shadow-gray-500/20';
  }
};

const CustomNode = ({ id, data, selected }: NodeProps<TapMapNode>) => {
  const colors = getNodeColors(data.type);
  const markNodeAsPermanent = useStore((state) => state.markNodeAsPermanent);
  const discardNode = useStore((state) => state.discardNode);

  const isDraft = data.isDraft;

  const isAction = ['sweep', 'takedown', 'pass'].includes(data.type);
  const isSubmission = data.type === 'submission';

  return (
    <div className="relative group/node">
      <div
        className={clsx(
          'transition-all duration-200 flex items-center justify-center min-w-[140px]',
          // Shape & Border Logic
          isAction ? 'rounded-full px-6 py-2 border-2' : 'px-4 py-3 rounded-xl border-2',
          isSubmission ? 'rounded-2xl border-2 ring-4 ring-red-500/10 shadow-lg shadow-red-500/10' : '',
          
          colors,
          isDraft ? 'border-dashed border-opacity-60 bg-opacity-80' : '',
          selected ? 'ring-2 ring-offset-2 ring-black/20 dark:ring-white/20' : ''
        )}
      >
        <Handle 
            type="target" 
            position={Position.Top} 
            className="!bg-gray-400 !w-3 !h-3 !-top-1.5 hover:!bg-blue-500 hover:!w-4 hover:!h-4 hover:!-top-2 transition-all cursor-crosshair" 
        />
        
        <div className="flex flex-col gap-1 items-center justify-center">
          <div className="flex items-center gap-2">
            <NodeIcon type={data.type} />
            <span className={clsx("font-bold text-sm", isDraft && "italic")}>{data.label}</span>
          </div>
          
          <div className="flex gap-1">
            {data.videoUrl && <Video size={10} className="opacity-50" />}
            {data.note && <StickyNote size={10} className="opacity-50" />}
          </div>
        </div>

        <Handle 
            type="source" 
            position={Position.Bottom} 
            className="!bg-gray-400 !w-3 !h-3 !-bottom-1.5 hover:!bg-blue-500 hover:!w-4 hover:!h-4 hover:!-bottom-2 transition-all cursor-crosshair" 
        />
      </div>

      {/* DRAFT ACTIONS */}
      {isDraft && (
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 flex gap-2 animate-in slide-in-from-bottom-2 fade-in duration-200 z-50">
            <button 
                onClick={(e) => { e.stopPropagation(); markNodeAsPermanent(id); }}
                className="bg-green-500 hover:bg-green-600 text-white p-1.5 rounded-full shadow-lg transition-transform hover:scale-110"
                title="Keep (AI learns you like this)"
            >
                <Check size={16} strokeWidth={3} />
            </button>
            <button 
                onClick={(e) => { e.stopPropagation(); discardNode(id); }}
                className="bg-red-500 hover:bg-red-600 text-white p-1.5 rounded-full shadow-lg transition-transform hover:scale-110"
                title="Discard (AI learns you dislike this)"
            >
                <X size={16} strokeWidth={3} />
            </button>
        </div>
      )}
    </div>
  );
};

export default memo(CustomNode);
