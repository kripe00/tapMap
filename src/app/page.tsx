'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Sparkles, Network, Timer, Library, Check, ArrowRight, User, Menu, X, Share2, Play } from 'lucide-react';

export default function LandingPage() {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);

  // Animation variants
  const fadeIn = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6 }
  };

  const stagger = {
    animate: {
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100 font-sans selection:bg-blue-500/30">
      
      {/* NAVBAR */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-gray-950/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🥋</span>
            <span className="text-xl font-bold tracking-tight">TapMap</span>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm font-medium hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Features</a>
            <a href="#pricing" className="text-sm font-medium hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Pricing</a>
            <Link 
              href="/app"
              className="px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-lg text-sm font-bold hover:opacity-90 transition-opacity"
            >
              Launch App
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <button 
            className="md:hidden p-2"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Nav */}
        {isMenuOpen && (
          <div className="md:hidden absolute top-16 left-0 right-0 bg-white dark:bg-gray-950 border-b border-gray-200 dark:border-gray-800 p-4 flex flex-col gap-4 shadow-lg text-center animate-in slide-in-from-top-5">
            <a href="#features" className="text-lg font-medium py-2" onClick={() => setIsMenuOpen(false)}>Features</a>
            <a href="#pricing" className="text-lg font-medium py-2" onClick={() => setIsMenuOpen(false)}>Pricing</a>
             <Link 
              href="/app"
              className="px-4 py-3 bg-blue-600 text-white rounded-xl text-lg font-bold"
            >
              Launch App
            </Link>
          </div>
        )}
      </nav>

      <main className="pt-16">
        
        {/* HERO SECTION */}
        <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden px-4">
          
          {/* Background Elements */}
          <div className="absolute inset-0 z-0">
            <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500/20 rounded-full blur-[100px] animate-pulse" />
            <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-500/20 rounded-full blur-[100px] animate-pulse delay-1000" />
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-tr from-blue-500/5 to-purple-500/5 rounded-full blur-3xl opacity-50" />
          </div>

          <div className="relative z-10 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            
            {/* Hero Content */}
            <motion.div 
              initial="initial"
              animate="animate"
              variants={stagger}
              className="text-center lg:text-left"
            >
              <motion.div variants={fadeIn} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-300 text-xs font-bold uppercase tracking-wider mb-6">
                <Sparkles size={12} /> AI Sensei Edition Live
              </motion.div>
              
              <motion.h1 variants={fadeIn} className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 leading-[1.1]">
                Your AI BJJ Coach. <br className="hidden md:block" />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400">
                  Map Your Game.
                </span>
              </motion.h1>

              <motion.p variants={fadeIn} className="text-lg md:text-xl text-gray-600 dark:text-gray-400 mb-8 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                Visualize your grappling system, discover gaps, and generate drilling plans with the help of artificial intelligence. Master positions, submissions, and sweeps faster.
              </motion.p>
              
              <motion.div variants={fadeIn} className="flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start">
                <Link 
                  href="/app"
                  className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white rounded-xl text-lg font-bold shadow-lg shadow-blue-500/20 transition-all hover:-translate-y-1 flex items-center justify-center gap-2"
                >
                  Start Mapping <ArrowRight size={20} />
                </Link>
                <a 
                  href="#how-it-works"
                  className="w-full sm:w-auto px-8 py-4 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-900 dark:text-white rounded-xl text-lg font-bold transition-all flex items-center justify-center gap-2"
                >
                   <Play size={20} fill="currentColor" className="opacity-50" /> Watch Demo
                </a>
              </motion.div>
              
              <motion.div variants={fadeIn} className="mt-8 flex items-center justify-center lg:justify-start gap-4 text-sm text-gray-500 dark:text-gray-500">
                <div className="flex -space-x-2">
                   {[1,2,3,4].map(i => (
                     <div key={i} className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-800 border-2 border-white dark:border-gray-900 flex items-center justify-center text-[10px] font-bold">
                       {String.fromCharCode(64 + i)}
                     </div>
                   ))}
                </div>
                <span>Trusted by 500+ grapplers</span>
              </motion.div>

            </motion.div>

            {/* Hero Visual */}
            <motion.div 
               initial={{ opacity: 0, x: 50, rotate: -5 }}
               animate={{ opacity: 1, x: 0, rotate: -2 }}
               transition={{ duration: 0.8, delay: 0.2 }}
               className="relative hidden lg:block"
            >
              <div className="relative z-10 bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-800 p-2 transform rotate-2 hover:rotate-0 transition-transform duration-500">
                  {/* Mock UI of the Graph */}
                  <div className="bg-gray-50 dark:bg-gray-950 rounded-lg overflow-hidden aspect-[4/3] relative">
                      {/* Grid Pattern */}
                      <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(#6366f1 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
                      
                      {/* Mock Nodes */}
                      <div className="absolute top-1/4 left-1/4 bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 px-4 py-2 rounded-lg text-sm font-bold border-2 border-blue-500 shadow-md">
                        De La Riva
                      </div>
                      <div className="absolute top-1/2 left-1/2 bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 px-4 py-2 rounded-lg text-sm font-bold border-2 border-purple-500 shadow-md">
                        Berimbolo
                      </div>
                      <div className="absolute bottom-1/4 right-1/4 bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300 px-4 py-2 rounded-lg text-sm font-bold border-2 border-red-500 shadow-md">
                        Back Take
                      </div>
                      
                      {/* Connecting Lines (SVG) */}
                      <svg className="absolute inset-0 w-full h-full pointer-events-none">
                          <path d="M 180 130 C 250 130, 250 200, 320 200" stroke="currentColor" className="text-gray-400 dark:text-gray-600" strokeWidth="2" fill="none" strokeDasharray="5,5" />
                          <path d="M 400 220 C 450 220, 450 280, 500 280" stroke="currentColor" className="text-gray-400 dark:text-gray-600" strokeWidth="2" fill="none" />
                      </svg>
                  </div>
              </div>
               {/* Decorators */}
               <div className="absolute -top-10 -right-10 px-4 py-2 bg-green-500 text-white font-bold rounded-lg shadow-lg rotate-12 animate-bounce">
                  New: AI Analysis!
               </div>
            </motion.div>

          </div>
        </section>

        {/* FEATURES SECTION (BENTO GRID) */}
        <section id="features" className="py-24 bg-gray-50 dark:bg-gray-900/50">
           <div className="max-w-7xl mx-auto px-4 md:px-8">
              <div className="text-center mb-16">
                 <h2 className="text-3xl md:text-5xl font-bold mb-4">Everything you need to <span className="text-blue-600 dark:text-blue-400">level up</span></h2>
                 <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">TapMap combines visualization with AI to give you a complete understanding of your Jiu Jitsu game.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                 
                 {/* Card 1: AI (Large) */}
                 <motion.div 
                    whileHover={{ y: -5 }}
                    className="md:col-span-2 bg-white dark:bg-gray-900 p-8 rounded-3xl shadow-xl shadow-gray-200/50 dark:shadow-none border border-gray-100 dark:border-gray-800 relative overflow-hidden group"
                 >
                    <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                        <Sparkles size={120} />
                    </div>
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 mb-6">
                        <Sparkles size={24} />
                    </div>
                    <h3 className="text-2xl font-bold mb-2">AI Sensei</h3>
                    <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-md">
                        Get instant feedback on your positions. The AI analyzes your map to suggest high-percentage next moves, counters, and connecting techniques you might have missed.
                    </p>
                    <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 border border-gray-100 dark:border-gray-700">
                        <div className="flex gap-2 mb-2">
                             <div className="w-2 h-2 rounded-full bg-red-500" />
                             <div className="w-2 h-2 rounded-full bg-yellow-500" />
                             <div className="w-2 h-2 rounded-full bg-green-500" />
                        </div>
                        <p className="text-xs font-mono text-gray-500">AI: Based on your De La Riva, you should consider adding a Berimbolo entry here...</p>
                    </div>
                 </motion.div>

                 {/* Card 2: Interactive Graph */}
                 <motion.div 
                    whileHover={{ y: -5 }}
                    className="bg-white dark:bg-gray-900 p-8 rounded-3xl shadow-xl shadow-gray-200/50 dark:shadow-none border border-gray-100 dark:border-gray-800"
                 >
                     <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 mb-6">
                        <Network size={24} />
                    </div>
                    <h3 className="text-xl font-bold mb-2">Interactive Graph</h3>
                    <p className="text-gray-500 dark:text-gray-400">
                        Drag, drop, and connect techniques. Build a visual mind-map of your entire gameplan.
                    </p>
                 </motion.div>

                 {/* Card 3: Drill Timer */}
                 <motion.div 
                    whileHover={{ y: -5 }}
                    className="bg-white dark:bg-gray-900 p-8 rounded-3xl shadow-xl shadow-gray-200/50 dark:shadow-none border border-gray-100 dark:border-gray-800"
                 >
                     <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 mb-6">
                        <Timer size={24} />
                    </div>
                    <h3 className="text-xl font-bold mb-2">Smart Drills</h3>
                    <p className="text-gray-500 dark:text-gray-400">
                        Turn your maps into actionable training sessions with built-in drill timers and sequence generators.
                    </p>
                 </motion.div>

                 {/* Card 4: Community (Large) */}
                 <motion.div 
                    whileHover={{ y: -5 }}
                    className="md:col-span-2 bg-gradient-to-br from-gray-900 to-gray-800 text-white p-8 rounded-3xl shadow-xl border border-gray-700 relative overflow-hidden"
                 >
                     <div className="relative z-10">
                        <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-white/10 mb-6 backdrop-blur-sm">
                            <Library size={24} />
                        </div>
                        <h3 className="text-2xl font-bold mb-2">Community Library</h3>
                        <p className="text-gray-300 mb-6 max-w-md">
                            Access 1000+ verified techniques. Don't know the name of a move? Search our library and add it to your map instantly.
                        </p>
                        <button className="text-sm font-bold underline decoration-blue-500 underline-offset-4 hover:decoration-white transition-all">Explore the Library</button>
                    </div>
                    {/* Abstract Shapes */}
                    <div className="absolute right-0 bottom-0 w-64 h-64 bg-blue-600/20 rounded-full blur-3xl" />
                 </motion.div>

              </div>
           </div>
        </section>

        {/* PRICING SECTION */}
        <section id="pricing" className="py-24 px-4 bg-white dark:bg-gray-950">
           <div className="max-w-5xl mx-auto">
              <div className="text-center mb-16">
                 <h2 className="text-3xl md:text-5xl font-bold mb-4">Simple, transparent pricing</h2>
                 <p className="text-gray-600 dark:text-gray-400">Start for free, upgrade when you're ready to master the system.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                  
                  {/* Free Plan */}
                  <div className="p-8 rounded-3xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50">
                      <h3 className="text-xl font-bold text-gray-500 dark:text-gray-400 mb-2">White Belt</h3>
                      <div className="text-4xl font-extrabold mb-6">$0 <span className="text-lg font-normal text-gray-400">/ forever</span></div>
                      <p className="text-gray-600 dark:text-gray-400 mb-8 pb-8 border-b border-gray-200 dark:border-gray-800">
                          Perfect for beginners just starting to map out their first gameplan.
                      </p>
                      <ul className="space-y-4 mb-8">
                          {[
                              'Up to 20 Nodes',
                              '3 AI Suggestions per day',
                              'Basic Map Visualization',
                              'Community Library Access'
                          ].map((f, i) => (
                              <li key={i} className="flex items-center gap-3">
                                  <Check size={18} className="text-gray-400" />
                                  <span className="text-gray-600 dark:text-gray-300">{f}</span>
                              </li>
                          ))}
                      </ul>
                      <Link href="/app" className="block w-full py-4 rounded-xl font-bold text-center bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 transition-colors">
                          Get Started Free
                      </Link>
                  </div>

                  {/* Pro Plan */}
                  <div className="p-8 rounded-3xl border-2 border-blue-500 bg-white dark:bg-gray-900 relative shadow-2xl shadow-blue-500/10">
                      <div className="absolute top-0 right-0 bg-blue-500 text-white text-xs font-bold px-3 py-1 rounded-bl-xl rounded-tr-2xl uppercase tracking-wider">
                          Most Popular
                      </div>
                      <h3 className="text-xl font-bold text-blue-600 dark:text-blue-400 mb-2">Black Belt</h3>
                      <div className="text-4xl font-extrabold mb-6">$9 <span className="text-lg font-normal text-gray-400">/ month</span></div>
                      <p className="text-gray-600 dark:text-gray-400 mb-8 pb-8 border-b border-gray-100 dark:border-gray-800">
                          For serious competitors who want unlimited access to AI coaching.
                      </p>
                      <ul className="space-y-4 mb-8">
                          {[
                              'Unlimited Nodes',
                              'Unlimited AI Suggestions',
                              'Advanced Drill Generator',
                              'Style Analysis (DNA)',
                              'Priority Support'
                          ].map((f, i) => (
                              <li key={i} className="flex items-center gap-3">
                                  <div className="p-0.5 bg-blue-100 dark:bg-blue-900/50 rounded-full text-blue-600 dark:text-blue-400">
                                      <Check size={14} strokeWidth={3} />
                                  </div>
                                  <span className="font-medium text-gray-900 dark:text-gray-100">{f}</span>
                              </li>
                          ))}
                      </ul>
                      <Link href="/app" className="block w-full py-4 rounded-xl font-bold text-center bg-blue-600 hover:bg-blue-700 text-white transition-colors shadow-lg shadow-blue-500/25">
                          Upgrade to Pro
                      </Link>
                  </div>

              </div>
           </div>
        </section>

      </main>

      {/* FOOTER */}
      <footer className="py-12 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950">
          <div className="max-w-7xl mx-auto px-4 md:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
              <div className="flex items-center gap-2">
                 <span className="text-2xl">🥋</span>
                 <span className="font-bold text-gray-900 dark:text-white">TapMap</span>
              </div>
              
              <div className="flex gap-8 text-sm text-gray-500 dark:text-gray-400">
                  <a href="#" className="hover:text-blue-600 dark:hover:text-blue-400">Privacy</a>
                  <a href="#" className="hover:text-blue-600 dark:hover:text-blue-400">Terms</a>
                  <a href="#" className="hover:text-blue-600 dark:hover:text-blue-400">Twitter</a>
              </div>

              <div className="text-sm text-gray-400">
                  &copy; {new Date().getFullYear()} TapMap AI. All rights reserved.
              </div>
          </div>
      </footer>
    </div>
  );
}
