import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import {
  Connection,
  Edge,
  EdgeChange,
  Node,
  NodeChange,
  addEdge,
  OnNodesChange,
  OnEdgesChange,
  OnConnect,
  applyNodeChanges,
  applyEdgeChanges,
} from '@xyflow/react';
import { supabase } from '@/lib/supabaseClient';

export type NodeType = 'position' | 'takedown' | 'submission' | 'sweep' | 'pass';

export type UserProfile = {
  weight_class: string;
  height: string;
  style: string;
  skill_level: string;
  tier: 'free' | 'pro';
  usage_date: string;
  daily_suggestion_count: number;
  daily_explain_count: number;
  daily_drill_count: number;
  stats: UserStats;
};

export type UserStats = {
  takedowns: number;
  guard: number;
  top_game: number;
  submissions: number;
  leg_locks: number;
  total_minutes: number;
  total_sessions: number;
};

export type tapMapDrill = {
    id: string;
    name: string;
    reps: string;
    focus_points: string[];
    related_node_ids: string[];
    completed?: boolean;
    feedback?: 'good' | 'bad';
};

export type TrainingLog = {
    date: string;
    duration: number;
    notes: string;
    type: 'gi' | 'nogi' | 'wrestling' | 'judo' | 'conditioning' | 'other';
    focus_area?: 'takedowns' | 'guard' | 'top_game' | 'submissions' | 'leg_locks' | 'all_round';
};

export type DrillSession = {
    drills: tapMapDrill[];
    startTime: number;
};

export type TapMapNodeData = {
  label: string;
  type: NodeType;
  note?: string;
  videoUrl?: string;
  isDraft?: boolean; 
};

export type ToastMessage = {
  message: string;
  type: 'success' | 'info' | 'error';
};

export type TapMapNode = Node<TapMapNodeData>;

// Mock ID fallback
const DEFAULT_USER_ID = '00000000-0000-0000-0000-000000000000'; // Mock ID

interface FlowState {
  nodes: TapMapNode[];
  edges: Edge[];
  selectedNodeId: string | null;
  selectedEdgeId: string | null;
  userProfile: UserProfile | null;
  userId: string;
  activeDrillSession: DrillSession | null; 
  setDrillSession: (session: DrillSession) => void;
  completeDrill: (drillId: string) => void;
  rateDrill: (drillId: string, feedback: 'good' | 'bad') => void;
  rateTechnicalSuggestion: (name: string, type: string, feedback: 'good' | 'bad') => void;
  logSession: (data: TrainingLog) => Promise<void>;
  
  streak: number;
  lastActiveDate: string | null;
  checkStreak: () => Promise<void>;

  toast: ToastMessage | null;
  showToast: (message: string, type?: 'success' | 'info' | 'error') => void;
  hideToast: () => void;

  hasCompletedOnboarding: boolean;
  setHasCompletedOnboarding: (status: boolean) => void;

  onNodesChange: OnNodesChange<TapMapNode>;
  onEdgesChange: OnEdgesChange;
  onConnect: OnConnect;
  setNodes: (nodes: TapMapNode[]) => void;
  setEdges: (edges: Edge[]) => void;
  addNode: (node: TapMapNode) => void;
  updateNodeData: (id: string, data: Partial<TapMapNodeData>) => void;
  updateEdgeLabel: (id: string, label: string) => void;
  setSelectedNodeId: (id: string | null) => void;
  setSelectedEdgeId: (id: string | null) => void;
  setUserProfile: (profile: UserProfile) => void;
  setUserId: (id: string) => void;
  
  deleteNode: (id: string) => void;
  deleteEdge: (id: string) => void;
  clearGraph: () => void;
  markNodeAsPermanent: (id: string) => Promise<void>;
  discardNode: (id: string) => Promise<void>;
  
  darkMode: boolean;
  toggleDarkMode: () => void;

  sidebarTab: 'edit' | 'learn' | 'train' | 'library';
  setSidebarTab: (tab: 'edit' | 'learn' | 'train' | 'library') => void;

  trainTabMode: 'generator' | 'journal';
  setTrainTabMode: (mode: 'generator' | 'journal') => void;

  isSidebarOpen: boolean;
  toggleSidebar: () => void;
  setSidebarOpen: (isOpen: boolean) => void;

  isProfileOpen: boolean;
  setProfileOpen: (isOpen: boolean) => void;

  // Subscription
  checkLimit: (feature: 'nodes' | 'suggestion' | 'explain' | 'drill') => boolean;
  incrementUsage: (feature: 'suggestion' | 'explain' | 'drill') => void;
  upgradeToPro: () => void;
  setTier: (tier: 'free' | 'pro') => void; // Testing only
}

export const useStore = create<FlowState>()(
  persist(
    (set, get) => ({
      nodes: [],
      edges: [],
      selectedNodeId: null,
      selectedEdgeId: null,
      userProfile: null,
      userId: DEFAULT_USER_ID,

      onNodesChange: (changes: NodeChange<TapMapNode>[]) => {
        set({
          nodes: applyNodeChanges(changes, get().nodes),
        });
      },

      isProfileOpen: false,
      setProfileOpen: (isOpen) => set({ isProfileOpen: isOpen }),

      onEdgesChange: (changes: EdgeChange[]) => {
        set({
          edges: applyEdgeChanges(changes, get().edges),
        });
      },

      clearGraph: () => {
          set({
              nodes: [],
              edges: [],
              selectedNodeId: null,
              selectedEdgeId: null,
              activeDrillSession: null,
              sidebarTab: 'edit',
              isSidebarOpen: false
          });
          get().showToast('Graph cleared successfully', 'info');
      },

      onConnect: (connection: Connection) => {
        set({
          edges: addEdge(connection, get().edges),
        });
      },

      setNodes: (nodes) => set({ nodes }),
      setEdges: (edges) => set({ edges }),

      addNode: (node) => {
        set({ nodes: [...get().nodes, node] });
      },

      updateNodeData: (id, data) => {
        set({
          nodes: get().nodes.map((node) => {
            if (node.id === id) {
              return {
                ...node,
                data: { ...node.data, ...data },
              };
            }
            return node;
          }),
        });
      },

      updateEdgeLabel: (id, label) => {
        set({
          edges: get().edges.map((edge) => {
            if (edge.id === id) {
              return {
                ...edge,
                label,
              };
            }
            return edge;
          }),
        });
      },

      setSelectedNodeId: (id) => set({ selectedNodeId: id, selectedEdgeId: null }),
      setSelectedEdgeId: (id) => set({ selectedEdgeId: id, selectedNodeId: null }),
      
      setUserProfile: (profile) => set({ userProfile: profile }),
      setUserId: (userId) => set({ userId }),
      
      setDrillSession: (session) => set({ activeDrillSession: session }),
      completeDrill: (drillId) => {
        const session = get().activeDrillSession;
        if (session) {
            set({
                activeDrillSession: {
                    ...session,
                    drills: session.drills.map(d => d.id === drillId ? { ...d, completed: true } : d)
                }
            });
            
            // Check for streak update
            get().checkStreak();
        }
      },

      rateDrill: async (drillId, feedback) => {
        const session = get().activeDrillSession;
        if (!session) return;

        // 1. Update UI
        set({
            activeDrillSession: {
                ...session,
                drills: session.drills.map(d => d.id === drillId ? { ...d, feedback } : d)
            }
        });

        // 2. Log to DB
        const drill = session.drills.find(d => d.id === drillId);
        if (!drill) return;

        try {
            await supabase.from('suggestion_feedback').insert({
                user_id: get().userId,
                suggested_technique_name: drill.name, // Using name as technique
                suggested_technique_type: 'drill',
                feedback: feedback === 'good' ? 'accepted' : 'rejected'
            });
        } catch (err) {
            console.error('Failed to log drill feedback:', err);
        }
      },
      rateTechnicalSuggestion: async (name, type, feedback) => {
        try {
            await supabase.from('suggestion_feedback').insert({
                user_id: get().userId,
                suggested_technique_name: name,
                suggested_technique_type: type,
                feedback: feedback === 'good' ? 'accepted' : 'rejected'
            });
        } catch (err) {
            console.error('Failed to log feedback:', err);
        }
      },

      logSession: async (data: TrainingLog) => {
          const { userId, showToast, checkStreak, userProfile, setUserProfile } = get();
          try {
              const { error } = await supabase.from('training_logs').insert({
                  user_id: userId,
                  date: data.date,
                  duration_minutes: data.duration,
                  notes: data.notes,
                  type: data.type
                  // In a real app we would save 'focus_area' to DB too, ensuring the column exists.
                  // For now we simulate the stats update on client side for immediate feedback
                  // and assume we'd have a way to aggregate this from DB in production.
              });

              if (error) throw error;

              showToast('Session logged successfully! 🥋', 'success');
              
              // Update streak since they trained
              checkStreak(); 

              // Update Stats locally for immediate UI feedback
              if (userProfile) {
                  const currentStats = userProfile.stats || { 
                      takedowns: 0, guard: 0, top_game: 0, submissions: 0, leg_locks: 0, 
                      total_minutes: 0, total_sessions: 0 
                  };

                  const newStats = { ...currentStats };
                  newStats.total_minutes += data.duration;
                  newStats.total_sessions += 1;

                  // Add "XP" to attribute based on focus area
                  // 1 minute = 1 XP (simplified)
                  if (data.focus_area) {
                      if (data.focus_area === 'takedowns') newStats.takedowns += data.duration;
                      if (data.focus_area === 'guard') newStats.guard += data.duration;
                      if (data.focus_area === 'top_game') newStats.top_game += data.duration;
                      if (data.focus_area === 'submissions') newStats.submissions += data.duration;
                      if (data.focus_area === 'leg_locks') newStats.leg_locks += data.duration;
                      if (data.focus_area === 'all_round') {
                          // Split evenly
                          const split = Math.floor(data.duration / 5);
                          newStats.takedowns += split;
                          newStats.guard += split;
                          newStats.top_game += split;
                          newStats.submissions += split;
                          newStats.leg_locks += split;
                      }
                  }

                  setUserProfile({ ...userProfile, stats: newStats });
              }

          } catch (err) {
              console.error('Failed to log session:', err);
              const message = err instanceof Error ? err.message : 'Unknown error';
              showToast('Failed to log session: ' + message, 'error');
          }
      },

      activeDrillSession: null,

      deleteNode: (id) => {
        set({
          nodes: get().nodes.filter((n) => n.id !== id),
          edges: get().edges.filter((e) => e.source !== id && e.target !== id),
          selectedNodeId: get().selectedNodeId === id ? null : get().selectedNodeId,
        });
      },
      
      deleteEdge: (id) => {
        set({
          edges: get().edges.filter((e) => e.id !== id),
          selectedEdgeId: get().selectedEdgeId === id ? null : get().selectedEdgeId,
        });
      },

      markNodeAsPermanent: async (id) => {
        const node = get().nodes.find((n) => n.id === id);
        if (node) {
          // 1. Update UI immediately
          set({
            nodes: get().nodes.map((n) => 
              n.id === id ? { ...n, data: { ...n.data, isDraft: false } } : n
            ),
          });

          // 2. Log to DB
          try {
            await supabase.from('suggestion_feedback').insert({
              user_id: get().userId,
              suggested_technique_name: node.data.label,
              suggested_technique_type: node.data.type,
              feedback: 'accepted'
            });
          } catch (err) {
            console.error('Failed to log feedback:', err);
          }
        }
      },

      discardNode: async (id) => {
        const node = get().nodes.find((n) => n.id === id);
        if (node) {
          // 1. Update UI
          get().deleteNode(id);

          // 2. Log to DB
          try {
            await supabase.from('suggestion_feedback').insert({
              user_id: get().userId,
              suggested_technique_name: node.data.label,
              suggested_technique_type: node.data.type,
              feedback: 'rejected'
            });
          } catch (err) {
            console.error('Failed to log feedback:', err);
          }
        }
      },

      darkMode: false,
      toggleDarkMode: () => set((state) => ({ darkMode: !state.darkMode })),

      streak: 0,
      lastActiveDate: null,
      checkStreak: async () => {
          const now = new Date();
          const today = now.toISOString().split('T')[0];
          const { lastActiveDate, streak, userId } = get();

          // If already active today, do nothing
          if (lastActiveDate === today) return;

          let newStreak = streak;
          const yesterday = new Date(now);
          yesterday.setDate(now.getDate() - 1);
          const yesterdayString = yesterday.toISOString().split('T')[0];

          if (lastActiveDate === yesterdayString) {
              // Continued streak
              newStreak += 1;
          } else {
              // Broken streak or first time
              newStreak = 1;
          }

          set({ streak: newStreak, lastActiveDate: today });

          // Persist to DB
          try {
              // Upsert logic for mock/real DB
              await supabase.from('user_activity').upsert({
                  user_id: userId,
                  last_active_date: today,
                  current_streak: newStreak,
                  updated_at: new Date().toISOString()
              }, { onConflict: 'user_id' });
          } catch (err) {
              console.error('Failed to sync streak:', err);
          }
      },

      toast: null,
      showToast: (message, type = 'success') => set({ toast: { message, type } }),
      hideToast: () => set({ toast: null }),

      hasCompletedOnboarding: false,
      setHasCompletedOnboarding: (status) => set({ hasCompletedOnboarding: status }),
      
      sidebarTab: 'edit',
      setSidebarTab: (tab) => set({ sidebarTab: tab, isSidebarOpen: true }), // Auto-open on tab change

      trainTabMode: 'generator',
      setTrainTabMode: (mode) => set({ trainTabMode: mode }),

      isSidebarOpen: true,
      toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
      setSidebarOpen: (isOpen) => set({ isSidebarOpen: isOpen }),

      // Subscription Logic
      checkLimit: (feature) => {
          const state = get();
          const { userProfile, nodes } = state;
          
          const tier = userProfile?.tier || 'free';
          const today = new Date().toISOString().split('T')[0];
          const lastDate = userProfile?.usage_date || '';

          // 1. Reset counters if new day
          if (tier === 'free' && lastDate !== today) {
              set((s) => ({
                  userProfile: s.userProfile 
                    ? { 
                        ...s.userProfile, 
                        usage_date: today,
                        daily_suggestion_count: 0,
                        daily_explain_count: 0,
                        daily_drill_count: 0
                      } 
                    : { 
                        weight_class: '', height: '', style: '', skill_level: '', 
                        tier: 'free', 
                        usage_date: today,
                        daily_suggestion_count: 0,
                        daily_explain_count: 0,
                        daily_drill_count: 0,
                        stats: { 
                            takedowns: 0, guard: 0, top_game: 0, submissions: 0, leg_locks: 0, 
                            total_minutes: 0, total_sessions: 0 
                        }
                    }
              }));
              // Limits are reset, so check allows access.
          }

          if (tier === 'pro') return true; // Unlimited

          if (feature === 'nodes') {
              return nodes.length < 20;
          }

          if (tier === 'free' && lastDate !== today) return true; // Just reset

          const p = userProfile || { daily_suggestion_count: 0, daily_explain_count: 0, daily_drill_count: 0 };
          
          if (feature === 'suggestion') return (p.daily_suggestion_count || 0) < 3;
          if (feature === 'explain') return (p.daily_explain_count || 0) < 1;
          if (feature === 'drill') return (p.daily_drill_count || 0) < 1;

          return true;
      },

      incrementUsage: (feature) => {
          set((state) => {
              const today = new Date().toISOString().split('T')[0];
              const p = state.userProfile || { 
                  weight_class: '', height: '', style: '', skill_level: '', 
                  tier: 'free', usage_date: today, daily_suggestion_count: 0, daily_explain_count: 0, daily_drill_count: 0,
                  stats: { takedowns: 0, guard: 0, top_game: 0, submissions: 0, leg_locks: 0, total_minutes: 0, total_sessions: 0 } 
              };

              // Ensure we are on today's date
              const isNewDay = p.usage_date !== today;
              const base = isNewDay ? { 
                  ...p,
                  usage_date: today, daily_suggestion_count: 0, daily_explain_count: 0, daily_drill_count: 0 
              } : p;

              let updates = {};
              if (feature === 'suggestion') updates = { daily_suggestion_count: (base.daily_suggestion_count || 0) + 1 };
              if (feature === 'explain') updates = { daily_explain_count: (base.daily_explain_count || 0) + 1 };
              if (feature === 'drill') updates = { daily_drill_count: (base.daily_drill_count || 0) + 1 };

              return {
                  userProfile: { ...base, ...updates }
              };
          });
      },

      upgradeToPro: () => {
          set((state) => ({
              userProfile: state.userProfile ? { ...state.userProfile, tier: 'pro' } : null
          }));
          get().showToast('Upgrade Successful! You are now a Black Belt.', 'success');
      },

      setTier: (tier) => {
          set((state) => ({
              userProfile: state.userProfile 
                ? { 
                    ...state.userProfile, 
                    tier,
                    // Reset counts if going to free to force testing limits
                    daily_suggestion_count: 0,
                    daily_explain_count: 0,
                    daily_drill_count: 0,
                    // keep existing stats or reset? let's keep them if they exist, or init
                    stats: state.userProfile?.stats || { takedowns: 0, guard: 0, top_game: 0, submissions: 0, leg_locks: 0, total_minutes: 0, total_sessions: 0 }
                  } 
                : null
          }));
          get().showToast(`Switched to ${tier} tier`, 'info');
      }
    }),
    {
      name: 'tapmap-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ 
        hasCompletedOnboarding: state.hasCompletedOnboarding,
        userProfile: state.userProfile,
        darkMode: state.darkMode,
        userId: state.userId,
        streak: state.streak,
        lastActiveDate: state.lastActiveDate,
      }),
    }
  )
);
