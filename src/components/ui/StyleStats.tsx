'use client';

import React from 'react';
import { TapMapNode } from '@/store/useStore';
import { Shield, Sword, Trophy, Zap, Activity } from 'lucide-react';
import { motion } from 'framer-motion';

interface StyleStatsProps {
  nodes: TapMapNode[];
}

export default function StyleStats({ nodes }: StyleStatsProps) {
  const total = nodes.length;

  if (total === 0) {
      return (
          <div className="text-center p-8 text-gray-500">
              <Activity size={48} className="mx-auto mb-4 opacity-20" />
              <p>Add techniques to the map to see your Game DNA.</p>
          </div>
      );
  }

  // Calculate counts
  const stats = {
      position: nodes.filter(n => n.data.type === 'position').length,
      submission: nodes.filter(n => n.data.type === 'submission').length,
      takedown: nodes.filter(n => n.data.type === 'takedown').length,
      sweep: nodes.filter(n => ['sweep', 'pass'].includes(n.data.type)).length, // Inclusion of pass in 'Action/Sweep' category for now
  };

  // Calculate percentages
  const percentages = {
      control: Math.round((stats.position / total) * 100) || 0,
      finish: Math.round((stats.submission / total) * 100) || 0,
      takedown: Math.round((stats.takedown / total) * 100) || 0,
      action: Math.round((stats.sweep / total) * 100) || 0,
  };

  // Determine Insight
  let insight = "Balanced Strategist";
  const maxStat = Math.max(percentages.control, percentages.finish, percentages.takedown, percentages.action);
  
  if (percentages.finish === maxStat) insight = "Submission Hunter";
  else if (percentages.control === maxStat) insight = "Control Specialist";
  else if (percentages.takedown === maxStat) insight = "Wrestler";
  else if (percentages.action === maxStat) insight = "Scrambler";

  const StatRow = ({ label, pct, color, icon: Icon }: any) => (
      <div className="space-y-2">
          <div className="flex justify-between text-sm font-bold">
              <span className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                  <Icon size={16} className={color.text} />
                  {label}
              </span>
              <span>{pct}%</span>
          </div>
          <div className="h-3 w-full bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
              <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                  className={`h-full ${color.bg}`}
              />
          </div>
      </div>
  );

  return (
    <div className="space-y-8 p-4">
        {/* Header Insight */}
        <div className="text-center space-y-2">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Grappling DNA</h3>
            <div className="text-3xl font-black bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                {insight}
            </div>
            <p className="text-sm text-gray-500">Based on {total} techniques in your system.</p>
        </div>

        {/* Bars */}
        <div className="space-y-6">
            <StatRow 
                label="Control (Positions)" 
                pct={percentages.control} 
                icon={Shield}
                color={{ text: 'text-blue-500', bg: 'bg-blue-500' }} 
            />
            <StatRow 
                label="Finishing Ability (Subs)" 
                pct={percentages.finish} 
                icon={Sword}
                color={{ text: 'text-red-500', bg: 'bg-red-500' }} 
            />
            <StatRow 
                label="Standup (Takedowns)" 
                pct={percentages.takedown} 
                icon={Trophy}
                color={{ text: 'text-amber-500', bg: 'bg-amber-500' }} 
            />
            <StatRow 
                label="Action (Sweeps & Passes)" 
                pct={percentages.action} 
                icon={Zap}
                color={{ text: 'text-purple-500', bg: 'bg-purple-500' }} 
            />
        </div>

        <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl text-center text-xs text-gray-500 italic border border-gray-100 dark:border-gray-700">
            "Your map reflects your mind. Keep adding techniques to refine your profile."
        </div>
    </div>
  );
}
