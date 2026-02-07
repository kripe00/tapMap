import React, { useState, useEffect, useMemo } from 'react';
import { useStore, UserProfile } from '@/store/useStore';
import { X, Save, Activity, Clock, Trophy, Flame } from 'lucide-react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';

export default function UserDashboard({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const userProfile = useStore((state) => state.userProfile);
  const setUserProfile = useStore((state) => state.setUserProfile);
  const streak = useStore((state) => state.streak);
  const setSidebarTab = useStore((state) => state.setSidebarTab);
  const setSidebarOpen = useStore((state) => state.setSidebarOpen);

  const [formData, setFormData] = useState<UserProfile>({
    weight_class: '',
    height: '',
    style: '',
    skill_level: '',
    tier: 'free',
    usage_date: '',
    daily_suggestion_count: 0,
    daily_explain_count: 0,
    daily_drill_count: 0,
    stats: { takedowns: 0, guard: 0, top_game: 0, submissions: 0, leg_locks: 0, total_minutes: 0, total_sessions: 0 }
  });

  useEffect(() => {
    if (isOpen && userProfile) {
      setFormData(userProfile);
    }
  }, [isOpen, userProfile]);

  const statsData = useMemo(() => {
    if (!userProfile?.stats) return [
        { subject: 'Wrestling', A: 0, fullMark: 100 },
        { subject: 'Guard', A: 0, fullMark: 100 },
        { subject: 'Top Game', A: 0, fullMark: 100 },
        { subject: 'Submissions', A: 0, fullMark: 100 },
        { subject: 'Leg Locks', A: 0, fullMark: 100 },
    ];

    const s = userProfile.stats;
    const max = Math.max(s.takedowns, s.guard, s.top_game, s.submissions, s.leg_locks) || 1;
    
    // Normalize to 100 for the chart, but maybe show raw values in tooltip?
    return [
        { subject: 'Wrestling', A: (s.takedowns / max) * 100, raw: s.takedowns },
        { subject: 'Guard', A: (s.guard / max) * 100, raw: s.guard },
        { subject: 'Top Game', A: (s.top_game / max) * 100, raw: s.top_game },
        { subject: 'Submissions', A: (s.submissions / max) * 100, raw: s.submissions },
        { subject: 'Leg Locks', A: (s.leg_locks / max) * 100, raw: s.leg_locks },
    ];
  }, [userProfile?.stats]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedProfile: UserProfile = {
        ...formData,
        // Ensure we don't overwrite stats with stale data if they changed elsewhere (though unlikely while modal open)
        stats: userProfile?.stats || formData.stats
    };

    setUserProfile(updatedProfile);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-gray-950 rounded-3xl shadow-2xl p-0 w-full max-w-2xl mx-4 relative overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-gray-50 dark:bg-gray-900/50">
             <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-xl">
                    <Activity size={24} />
                </div>
                <div>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">Sensei Dashboard</h2>
                    <p className="text-xs text-gray-500">Track your progress and mastery</p>
                </div>
             </div>
             <button 
                onClick={onClose}
                className="p-2 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-full transition-colors text-gray-400"
                >
                <X size={20} />
            </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                {/* Left: Radar Chart */}
                <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-4 shadow-sm flex flex-col justify-center items-center">
                    <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 w-full text-left">Attribute Mastery</h3>
                    <div className="h-64 w-full relative">
                        <ResponsiveContainer width="100%" height="100%">
                            <RadarChart cx="50%" cy="50%" outerRadius="70%" data={statsData}>
                                <PolarGrid stroke="#e5e7eb" strokeOpacity={0.5} />
                                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: '#9ca3af', fontWeight: 'bold' }} />
                                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                                <Radar
                                    name="Mastery"
                                    dataKey="A"
                                    stroke="#3b82f6"
                                    strokeWidth={3}
                                    fill="#3b82f6"
                                    fillOpacity={0.3}
                                />
                            </RadarChart>
                        </ResponsiveContainer>
                        
                        {/* Empty state overlay if no stats */}
                        {(!userProfile?.stats || userProfile.stats.total_minutes === 0) && (
                            <div className="absolute inset-0 flex items-center justify-center bg-white/50 dark:bg-gray-900/50 backdrop-blur-[1px]">
                                <div className="text-center p-4 bg-white dark:bg-gray-800 shadow-xl rounded-xl border border-gray-200 dark:border-gray-700">
                                    <p className="text-sm font-bold text-gray-600 dark:text-gray-300">No data yet</p>
                                    <p className="text-xs text-gray-400">Log a training session to see your stats!</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right: Lifetime Stats */}
                <div className="space-y-4">
                     <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider">Lifetime Stats</h3>
                        <button 
                            onClick={() => {
                                setSidebarTab('journal' as any);
                                setSidebarOpen(true);
                                onClose();
                            }}
                            className="text-xs font-bold text-blue-600 hover:text-blue-700 bg-blue-50 dark:bg-blue-900/20 px-3 py-1 rounded-lg transition-colors flex items-center gap-1"
                        >
                            <Clock size={12} /> Log Session
                        </button>
                     </div>
                     
                     <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-orange-50 dark:bg-orange-900/10 border border-orange-100 dark:border-orange-800/30 rounded-2xl">
                            <div className="flex items-center gap-2 mb-2 text-orange-600">
                                <Flame size={18} />
                                <span className="text-xs font-bold uppercase">Streak</span>
                            </div>
                            <div className="text-3xl font-extrabold text-gray-900 dark:text-white">
                                {streak} <span className="text-sm font-medium text-gray-400">days</span>
                            </div>
                        </div>

                        <div className="p-4 bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-800/30 rounded-2xl">
                            <div className="flex items-center gap-2 mb-2 text-blue-600">
                                <Clock size={18} />
                                <span className="text-xs font-bold uppercase">Mat Time</span>
                            </div>
                            <div className="text-3xl font-extrabold text-gray-900 dark:text-white">
                                {Math.floor((userProfile?.stats?.total_minutes || 0) / 60)} <span className="text-sm font-medium text-gray-400">hrs</span>
                            </div>
                        </div>

                        <div className="col-span-2 p-4 bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-2xl">
                             <div className="flex items-center gap-2 mb-2 text-gray-500">
                                <Trophy size={18} />
                                <span className="text-xs font-bold uppercase">Total Sessions</span>
                            </div>
                            <div className="flex items-end justify-between">
                                <div className="text-3xl font-extrabold text-gray-900 dark:text-white">
                                    {userProfile?.stats?.total_sessions || 0}
                                </div>
                                <div className="text-xs text-gray-400 text-right">
                                    Last session: <br/> {userProfile?.usage_date || 'Never'}
                                </div>
                            </div>
                        </div>
                     </div>
                </div>
            </div>

            <div className="border-t border-gray-100 dark:border-gray-800 pt-6">
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Profile Settings</h3>
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Belt Rank</label>
                        <select
                        value={formData.skill_level}
                        onChange={(e) => setFormData({ ...formData, skill_level: e.target.value })}
                        className="w-full border border-gray-200 dark:border-gray-700 rounded-xl p-3 text-sm text-gray-900 bg-gray-50 dark:bg-gray-800 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                        required
                        >
                        <option value="">Select belt...</option>
                        <option value="White Belt">White Belt</option>
                        <option value="Blue Belt">Blue Belt</option>
                        <option value="Purple Belt">Purple Belt</option>
                        <option value="Brown Belt">Brown Belt</option>
                        <option value="Black Belt">Black Belt</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Weight Class</label>
                        <select
                            value={formData.weight_class}
                            onChange={(e) => setFormData({ ...formData, weight_class: e.target.value })}
                            className="w-full border border-gray-200 dark:border-gray-700 rounded-xl p-3 text-sm text-gray-900 bg-gray-50 dark:bg-gray-800 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                            required
                        >
                            <option value="">Select...</option>
                            <option value="Rooster">Rooster</option>
                            <option value="Light Feather">Light Feather</option>
                            <option value="Feather">Feather</option>
                            <option value="Light">Light</option>
                            <option value="Middle">Middle</option>
                            <option value="Medium Heavy">Medium Heavy</option>
                            <option value="Heavy">Heavy</option>
                            <option value="Super Heavy">Super Heavy</option>
                            <option value="Ultra Heavy">Ultra Heavy</option>
                        </select>
                    </div>

                    <div className="md:col-span-2 flex justify-end">
                        <button
                            type="submit"
                            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-xl shadow-lg shadow-blue-500/20 transition-transform active:scale-95 flex items-center gap-2"
                        >
                            <Save size={18} />
                            Save Changes
                        </button>
                    </div>
                </form>
            </div>

        </div>
      </div>
    </div>
  );
}
