import { supabase } from '@/lib/supabaseClient';

export async function analyzeUserStyle(userId: string) {
  console.log(`Analyzing style for user ${userId}...`);

  try {
    // 1. Fetch recent positive feedback
    const { data: feedback, error } = await supabase
      .from('suggestion_feedback')
      .select('suggested_technique_type, suggested_technique_name')
      .eq('user_id', userId)
      .eq('feedback', 'accepted')
      .limit(50);

    if (error || !feedback || feedback.length === 0) {
      console.log('No sufficient data for analysis.');
      return;
    }

    // 2. Simple Frequency Analysis
    const typeCounts: Record<string, number> = {};
    const nameCounts: Record<string, number> = {};

    feedback.forEach((item) => {
      typeCounts[item.suggested_technique_type] = (typeCounts[item.suggested_technique_type] || 0) + 1;
      nameCounts[item.suggested_technique_name] = (nameCounts[item.suggested_technique_name] || 0) + 1;
    });

    // 3. Determine new preferences
    const newPreferences: string[] = [];
    
    // Example rule: If > 3 leg locks, add 'Leg Locker' to preferences
    // (In a real app, map types to broader styles)
    if ((nameCounts['Heel Hook'] || 0) + (nameCounts['Ankle Lock'] || 0) > 2) {
      newPreferences.push('Leg Locker');
    }
    
    if ((typeCounts['takedown'] || 0) > 5) {
      newPreferences.push('Wrestler');
    }

    if (newPreferences.length === 0) {
      console.log('No new patterns detected.');
      return;
    }

    // 4. Update Profile Context
    // First fetch existing context to merge
    const { data: profile } = await supabase
      .from('profiles')
      .select('ai_context')
      .eq('id', userId)
      .single();

    const currentContext = profile?.ai_context || {};
    const currentStyles = currentContext.preferred_styles || [];
    
    // Merge unique styles
    const updatedStyles = Array.from(new Set([...currentStyles, ...newPreferences]));

    const { error: updateError } = await supabase
      .from('profiles')
      .update({
        ai_context: {
          ...currentContext,
          preferred_styles: updatedStyles
        }
      })
      .eq('id', userId);

    if (updateError) {
      console.error('Failed to update profile analysis:', updateError);
    } else {
      console.log('Style analysis complete. Updated preferences:', updatedStyles);
    }

  } catch (err) {
    console.error('Analysis failed:', err);
  }
}
