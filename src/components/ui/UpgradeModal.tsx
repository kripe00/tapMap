'use client';

import React from 'react';
import { Check, X, Crown, Sparkles, Map, Infinity as InfinityIcon, BookOpen, Dumbbell } from 'lucide-react';
import { motion } from 'framer-motion';

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpgrade: () => void;
}

export default function UpgradeModal({ isOpen, onClose, onUpgrade }: UpgradeModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white dark:bg-gray-900 w-full max-w-3xl rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row"
      >
        {/* Left Side: Comparison Table */}
        <div className="p-8 flex-1 bg-gray-50 dark:bg-gray-800/50 flex flex-col">
            <div className="mb-6">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">Choose your Path</h3>
                <p className="text-gray-500 text-sm">Unlock the full potential of your Jiu Jitsu map.</p>
            </div>

            <div className="space-y-4 flex-1">
                {/* Header Row */}
                <div className="grid grid-cols-3 text-xs font-bold uppercase text-gray-400 pb-2 border-b border-gray-200 dark:border-gray-700">
                    <span>Feature</span>
                    <span className="text-center">Free</span>
                    <span className="text-center text-blue-500">Pro</span>
                </div>

                {/* Features */}
                <FeatureRow 
                    icon={<Map size={16} />}
                    label="Map Nodes"
                    free="Max 20"
                    pro="Unlimited"
                />
                <FeatureRow 
                    icon={<Sparkles size={16} />}
                    label="AI Advice"
                    free="3 / Day"
                    pro="Unlimited"
                />
                <FeatureRow 
                    icon={<BookOpen size={16} />}
                    label="Deep Explain"
                    free="1 / Day"
                    pro="Unlimited"
                />
                <FeatureRow 
                    icon={<Dumbbell size={16} />}
                    label="Drill Generator"
                    free="1 / Day"
                    pro="Unlimited"
                />
            </div>
            
            <button 
                onClick={onClose}
                className="mt-8 py-3 text-gray-500 hover:text-gray-900 dark:hover:text-gray-200 font-bold text-sm"
            >
                Continue as White Belt
            </button>
        </div>

        {/* Right Side: Pro Call to Action */}
        <div className="p-8 w-full md:w-[40%] bg-gradient-to-br from-gray-900 to-black text-white relative overflow-hidden flex flex-col justify-center">
            <div className="absolute top-0 right-0 p-32 bg-blue-500 rounded-full blur-[100px] opacity-20 pointer-events-none"></div>
            
            <div className="relative z-10 text-center">
                <div className="inline-flex items-center gap-2 bg-amber-500/10 text-amber-400 px-3 py-1 rounded-full font-bold uppercase tracking-wider text-[10px] mb-4 border border-amber-500/20">
                    <Crown size={12} /> Black Belt Access
                </div>
                
                <h3 className="text-2xl font-black text-white mb-2">Go Pro</h3>
                <div className="text-4xl font-black mb-6">$9<span className="text-base text-gray-400 font-medium">/mo</span></div>
                
                <p className="text-gray-400 text-sm mb-8 leading-relaxed">
                    Get unlimited AI coaching, deep technique analysis, and generated drilling plans to accelerate your progress.
                </p>

                <button 
                    onClick={onUpgrade}
                    className="w-full py-4 bg-white text-black rounded-xl font-black text-lg hover:scale-105 transition-transform shadow-xl shadow-white/10 flex items-center justify-center gap-2"
                >
                    Unlock Everything
                </button>
            </div>
        </div>
      </motion.div>
    </div>
  );
}

function FeatureRow({ icon, label, free, pro }: { icon: React.ReactNode, label: string, free: string, pro: string }) {
    return (
        <div className="grid grid-cols-3 items-center py-2 border-b border-gray-100 dark:border-gray-800 last:border-0">
            <div className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                <span className="text-gray-400">{icon}</span>
                {label}
            </div>
            <div className="text-center text-sm font-bold text-gray-500">
                {free}
            </div>
            <div className="text-center text-sm font-bold text-blue-500 flex justify-center items-center gap-1">
                {pro === 'Unlimited' ? <InfinityIcon size={14} /> : pro}
            </div>
        </div>
    );
}
