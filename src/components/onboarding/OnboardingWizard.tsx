'use client';

import React, { useState } from 'react';
import { useStore } from '@/store/useStore';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Check, User, Map, Shield, Sword, Award, Sparkles, Edit3, BookOpen } from 'lucide-react';
import clsx from 'clsx';

export default function OnboardingWizard() {
  const { setHasCompletedOnboarding, setUserProfile, nodes, edges, userProfile, setSidebarTab, isProfileOpen, selectedEdgeId } = useStore();
  const [step, setStep] = useState(0);
  const [isMinimized, setIsMinimized] = useState(false);
  
  // Local state for profile building
  const [localProfile, setLocalProfile] = useState({
      name: '',
      belt: 'white',
      style: 'balanced'
  });

  const nextStep = () => {
    setStep(prev => prev + 1);
    setIsMinimized(false);
  };

  // Monitor for tutorial success
  React.useEffect(() => {
      // Mission 1: Add Node
      if (step === 4 && nodes.length > 1) { 
          setStep(5);
          setSidebarTab('edit');
      }
      
      // Mission 2: Connect Nodes
      if (step === 5 && edges.length > 0) {
          setStep(6);
          setSidebarTab('edit'); // Open Inspector for labeling
      }

      // Mission 3: Label Connection
      const hasLabeledEdge = edges.some(e => e.label && e.label !== 'default' && e.label !== '');
      if (step === 6 && hasLabeledEdge) {
          setStep(7);
          setSidebarTab('learn'); // Open Learn tab for explaining
      }

      // Mission 4: Explain
      if (step === 7 && (userProfile?.daily_explain_count || 0) > 0) {
          setStep(8);
          setSidebarTab('drill'); // Open Drill tab
      }

      // Mission 5: Drill
      if (step === 8 && (userProfile?.daily_drill_count || 0) > 0) {
          setStep(9);
          setSidebarTab('edit'); // Back to edit/inspector for suggestion
      }

      // Mission 6: Suggest (AI Coach)
      if (step === 9 && (userProfile?.daily_suggestion_count || 0) > 0) {
          setStep(10);
      }

      // Mission 7: Profile
      if (step === 10 && isProfileOpen) {
          setStep(11);
          setIsMinimized(false);
      }

  }, [nodes.length, edges, userProfile, step, setSidebarTab, isProfileOpen]);

  const handleTutorialStart = () => {
      setStep(4);
      setIsMinimized(true); 
      setSidebarTab('library'); 
  };

  const handleComplete = () => {
    setUserProfile({
        weight_class: 'Middle',     
        height: '180cm',
        style: 'All Rounder',
        skill_level: 'White Belt',
        tier: 'free',
        usage_date: new Date().toISOString().split('T')[0],
        daily_suggestion_count: 0,
        daily_explain_count: 0,
        daily_drill_count: 0
    });
    setHasCompletedOnboarding(true);
  };

  const steps = [
    // ... Steps 0-3 unchanged ...
    // STEP 0: WELCOME
    <div key="welcome" className="text-center space-y-6">
        <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="w-24 h-24 bg-gradient-to-br from-blue-600 to-purple-600 rounded-3xl mx-auto flex items-center justify-center shadow-xl shadow-blue-500/30"
        >
            <Map size={48} className="text-white" />
        </motion.div>
        
        <div className="space-y-2">
            <h1 className="text-4xl font-black text-gray-900 dark:text-white tracking-tight">TapMap</h1>
            <p className="text-lg text-gray-500 dark:text-gray-400">Visualize your game. Master the art.</p>
        </div>

        <button 
            onClick={nextStep}
            className="group relative px-8 py-3 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-full font-bold text-lg shadow-lg hover:shadow-xl transition-all hover:scale-105 active:scale-95"
        >
            Get Started
            <ArrowRight className="inline-block ml-2 group-hover:translate-x-1 transition-transform" size={20} />
        </button>
    </div>,

    // STEP 1: RANK
    <div key="rank" className="text-center space-y-8 max-w-sm mx-auto">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">What's your rank?</h2>
        
        <div className="grid grid-cols-1 gap-3">
            {['white', 'blue', 'purple', 'brown', 'black'].map((belt) => (
                <button
                    key={belt}
                    onClick={() => {
                        setLocalProfile(p => ({ ...p, belt }));
                        nextStep();
                    }}
                    className={clsx(
                        "flex items-center gap-4 p-4 rounded-xl border-2 transition-all hover:scale-[1.02]",
                        localProfile.belt === belt ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20" : "border-gray-200 dark:border-gray-800 hover:border-blue-300"
                    )}
                >
                    <div className={clsx("w-8 h-8 rounded-full border border-gray-300 shadow-sm", 
                        belt === 'white' && "bg-white",
                        belt === 'blue' && "bg-blue-600",
                        belt === 'purple' && "bg-purple-600",
                        belt === 'brown' && "bg-yellow-800",
                        belt === 'black' && "bg-gray-900 border-red-500 border-r-4"
                    )} />
                    <span className="font-bold capitalize text-gray-800 dark:text-gray-200">{belt} Belt</span>
                </button>
            ))}
        </div>
    </div>,

    // STEP 2: PLAYSTYLE
    <div key="style" className="text-center space-y-8 max-w-2xl mx-auto">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Define your style</h2>
        <p className="text-gray-500">How do you prefer to grapple?</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
                { id: 'guard', label: 'Guard Player', icon: Shield, desc: 'Patient, defensive, intricate.' },
                { id: 'top', label: 'Top Player', icon: Sword, desc: 'Pressure, passing, dominance.' },
                { id: 'submission', label: 'Sub Hunter', icon: Award, desc: 'Always looking for the finish.' },
                { id: 'balanced', label: 'Balanced', icon: User, desc: 'Adaptable to any situation.' },
            ].map((s) => (
                <button
                    key={s.id}
                    onClick={() => {
                        setLocalProfile(p => ({ ...p, style: s.id }));
                        nextStep(); 
                    }}
                    className="p-6 rounded-2xl border-2 border-gray-200 dark:border-gray-800 hover:border-blue-500 hover:bg-blue-50/50 dark:hover:bg-blue-900/20 transition-all text-left group"
                >
                    <s.icon className="w-8 h-8 text-gray-400 group-hover:text-blue-500 mb-4 transition-colors" />
                    <h3 className="font-bold text-lg text-gray-900 dark:text-white group-hover:text-blue-600">{s.label}</h3>
                    <p className="text-sm text-gray-500">{s.desc}</p>
                </button>
            ))}
        </div>
    </div>,

    // STEP 3: HOW IT WORKS
    <div key="how-it-works" className="text-center space-y-8 max-w-3xl mx-auto">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">How TapMap Works</h2>
        <p className="text-gray-500">Your personal BJJ roadmap and AI coach.</p>

        <div className="grid grid-cols-2 gap-4 text-left">
            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
                <div className="flex items-center gap-2 mb-2 text-blue-600 font-bold">
                    <Edit3 size={18} /> Edit Mode
                </div>
                <p className="text-xs text-gray-500">Tap nodes to edit details, change types, or delete. Drag to connect them.</p>
            </div>
            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
                <div className="flex items-center gap-2 mb-2 text-purple-600 font-bold">
                    <BookOpen size={18} /> Learn Mode
                </div>
                <p className="text-xs text-gray-500">Select any position to get instant AI breakdowns and invisible details.</p>
            </div>
            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
                <div className="flex items-center gap-2 mb-2 text-orange-600 font-bold">
                    <Sparkles size={18} /> Library
                </div>
                <p className="text-xs text-gray-500">Browse standard techniques to quickly build your game map.</p>
            </div>
            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
                <div className="flex items-center gap-2 mb-2 text-green-600 font-bold">
                    <Sparkles size={18} /> Drill Mode
                </div>
                <p className="text-xs text-gray-500">Turn your map into a timed workout session with AI focus points.</p>
            </div>
        </div>

        <button 
            onClick={handleTutorialStart}
            className="px-8 py-3 bg-blue-600 text-white rounded-full font-bold shadow-lg hover:bg-blue-700 hover:shadow-blue-500/30 transition-all hover:scale-105 active:scale-95"
        >
            Start Tutorial
        </button>
    </div>,

    // MISSIONS (Overlay Placeholders)
    <div key="m1" className="text-center"><p>Mission 1 Active</p></div>,
    <div key="m2" className="text-center"><p>Mission 2 Active</p></div>,
    <div key="m3" className="text-center"><p>Mission 3 Active</p></div>,
    <div key="m4" className="text-center"><p>Mission 4 Active</p></div>,
    <div key="m5" className="text-center"><p>Mission 5 Active</p></div>,
    <div key="m6" className="text-center"><p>Mission 6 Active</p></div>,
    <div key="m7" className="text-center"><p>Mission 7 Active</p></div>,

    // STEP 11: SUCCESS
    <div key="success" className="text-center space-y-8 max-w-md mx-auto">
        <motion.div 
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full mx-auto flex items-center justify-center"
        >
            <Check size={40} className="text-green-600 dark:text-green-400" />
        </motion.div>
        
        <h3 className="font-bold text-2xl mb-4">You're ready to roll! 🥋</h3>
        <p className="text-gray-500 mb-6">You've built a solid foundation. Keep adding moves, drilling, and refining your game map!</p>
        
        <button 
            onClick={handleComplete}
            className="w-full py-4 bg-green-600 text-white rounded-xl font-bold shadow-lg hover:bg-green-700 hover:shadow-green-500/25 transition-all"
        >
            Start Training
        </button>
    </div>
  ];
  
  // Render minimized interactive guides
  if (isMinimized) {
      return (
          <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[200] w-full max-w-md px-4">
              <AnimatePresence mode="wait">
              {step === 4 && (
                  <motion.div 
                      key="step4"
                      initial={{ y: 50, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: 50, opacity: 0 }}
                      className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-2xl border-2 border-blue-500 flex items-start gap-4"
                  >
                        <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-full animate-pulse">
                            <Sparkles className="text-blue-600 dark:text-blue-400" size={24} />
                        </div>
                        <div>
                            <h4 className="font-bold text-lg text-gray-900 dark:text-white mb-1">Mission 1: Expand</h4>
                            <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
                                Open the <strong>Library Tab</strong> (Sparkles icon) and click any technique to add it to your map.
                            </p>
                        </div>
                  </motion.div>
              )}

              {step === 5 && (
                  <motion.div 
                      key="step5"
                      initial={{ y: 50, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: 50, opacity: 0 }}
                      className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-2xl border-2 border-purple-500 flex items-start gap-4"
                  >
                        <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-full animate-pulse">
                            <ArrowRight className="text-purple-600 dark:text-purple-400" size={24} />
                        </div>
                        <div>
                            <h4 className="font-bold text-lg text-gray-900 dark:text-white mb-1">Mission 2: Connect</h4>
                            <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
                                Drag from the handle (dots) of one node to another to create a connection.
                            </p>
                        </div>
                  </motion.div>
              )}

            {step === 6 && (
                  <motion.div 
                      key="step6"
                      initial={{ y: 50, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: 50, opacity: 0 }}
                      className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-2xl border-2 border-indigo-500 flex items-start gap-4"
                  >
                        <div className="p-3 bg-indigo-100 dark:bg-indigo-900/30 rounded-full animate-pulse">
                            <Edit3 className="text-indigo-600 dark:text-indigo-400" size={24} />
                        </div>
                        <div>
                            <h4 className="font-bold text-lg text-gray-900 dark:text-white mb-1">Mission 3: Define</h4>
                            <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
                                Select the connection (edge) you created and rename it in the <strong>Inspector</strong> to describe the move (e.g. "Armbar").
                            </p>
                        </div>
                  </motion.div>
              )}

            {step === 7 && (
                  <motion.div 
                      key="step7"
                      initial={{ y: 50, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: 50, opacity: 0 }}
                      className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-2xl border-2 border-orange-500 flex items-start gap-4"
                  >
                        <div className="p-3 bg-orange-100 dark:bg-orange-900/30 rounded-full animate-pulse">
                            <BookOpen className="text-orange-600 dark:text-orange-400" size={24} />
                        </div>
                        <div>
                            <h4 className="font-bold text-lg text-gray-900 dark:text-white mb-1">Mission 4: Master</h4>
                            <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
                                Select any node and click <strong>Explain</strong> (AI Coach) to get invisible details and common mistakes.
                            </p>
                        </div>
                  </motion.div>
              )}

            {step === 8 && (
                  <motion.div 
                      key="step8"
                      initial={{ y: 50, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: 50, opacity: 0 }}
                      className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-2xl border-2 border-green-500 flex items-start gap-4"
                  >
                        <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-full animate-pulse">
                            <Sword className="text-green-600 dark:text-green-400" size={24} />
                        </div>
                        <div>
                            <h4 className="font-bold text-lg text-gray-900 dark:text-white mb-1">Mission 5: Drill</h4>
                            <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
                                Go to the <strong>Drill Tab</strong> (Dumbbell icon) and click <strong>Generate Drill Session</strong>.
                            </p>
                        </div>
                  </motion.div>
              )}


            {step === 9 && (
                  <motion.div 
                      key="step9"
                      initial={{ y: 50, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: 50, opacity: 0 }}
                      className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-2xl border-2 border-pink-500 flex items-start gap-4"
                  >
                        <div className="p-3 bg-pink-100 dark:bg-pink-900/30 rounded-full animate-pulse">
                            <Sparkles className="text-pink-600 dark:text-pink-400" size={24} />
                        </div>
                        <div>
                            <h4 className="font-bold text-lg text-gray-900 dark:text-white mb-1">Mission 6: Expand</h4>
                            <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
                                Select a position node and click <strong>Suggest Options</strong> in the <strong>Inspector</strong> to find next moves.
                            </p>
                        </div>
                  </motion.div>
              )}

             {step === 10 && (
                  <motion.div 
                      key="step10"
                      initial={{ y: 50, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: 50, opacity: 0 }}
                      className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-2xl border-2 border-cyan-500 flex items-start gap-4"
                  >
                        <div className="p-3 bg-cyan-100 dark:bg-cyan-900/30 rounded-full animate-pulse">
                            <User className="text-cyan-600 dark:text-cyan-400" size={24} />
                        </div>
                        <div>
                            <h4 className="font-bold text-lg text-gray-900 dark:text-white mb-1">Mission 7: Analyze</h4>
                            <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
                                Open your <strong>Profile</strong> (User icon) to see your Spider Chart and game analysis.
                            </p>
                        </div>
                  </motion.div>
              )}

              </AnimatePresence>
          </div>
      );
  }

  return (
    <div className="fixed inset-0 z-[200] bg-white/95 dark:bg-gray-950/95 backdrop-blur-md flex items-center justify-center p-4">
        <div className="w-full max-w-4xl">
            <AnimatePresence mode="wait">
                <motion.div
                    key={step}
                    initial={{ x: 20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: -20, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                >
                    {steps[step]}
                </motion.div>
            </AnimatePresence>
            
            {/* Progress Dots */}
            <div className="flex justify-center gap-2 mt-8">
                {steps.map((_, i) => (
                    <div 
                        key={i} 
                        className={clsx(
                            "w-2 h-2 rounded-full transition-all duration-300",
                            i === step ? "w-6 bg-blue-600" : "bg-gray-300 dark:bg-gray-700",
                            i < step && "bg-blue-400"
                        )} 
                    />
                ))}
            </div>
        </div>
    </div>
  );
}
