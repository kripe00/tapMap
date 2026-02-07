import { generateObject } from 'ai';
import { openai } from '@ai-sdk/openai';
import { z } from 'zod';
import { supabase } from '@/lib/supabaseClient';

export const maxDuration = 60;

// --- SCHEMAS ---

const NextMoveSchema = z.object({
  suggestions: z.array(z.object({
    name: z.string(),
    type: z.enum(['position', 'submission', 'sweep', 'takedown', 'problem']),
    reasoning: z.string(),
  })).length(3),
});

const ExplainTechniqueSchema = z.object({
  steps: z.array(z.string()),
  common_mistakes: z.array(z.string()),
  key_detail: z.string(),
});

const GenerateScenarioSchema = z.object({
  nodes: z.array(z.object({
    id: z.string(),
    label: z.string(),
    type: z.enum(['position', 'submission', 'sweep', 'takedown', 'problem', 'note']),
  })),
  edges: z.array(z.object({
    id: z.string(),
    source: z.string(),
    target: z.string(),
    label: z.string(),
  })),
});

const DrillSessionSchema = z.object({
  drills: z.array(z.object({
    id: z.string(),
    name: z.string(),
    reps: z.string(),
    focus_points: z.array(z.string()),
    related_node_ids: z.array(z.string()),
  })),
});

// --- HELPERS ---

const getFallbackSuggestions = (label: string) => {
  const lowerLabel = label.toLowerCase();
  if (lowerLabel.includes('standing') || lowerLabel.includes('start')) {
    return [
      { label: 'Pull Guard', type: 'position' },
      { label: 'Single Leg Takedown', type: 'takedown' },
      { label: 'Arm Drag', type: 'position' },
    ];
  } else if (lowerLabel.includes('guard')) {
    return [
      { label: 'Triangle Choke', type: 'submission' },
      { label: 'Kimura', type: 'submission' },
      { label: 'Scissor Sweep', type: 'sweep' },
    ];
  } else if (lowerLabel.includes('mount')) {
    return [
      { label: 'Armbar', type: 'submission' },
      { label: 'Cross Choke', type: 'submission' },
      { label: 'Ezekiel Choke', type: 'submission' },
    ];
  } else if (lowerLabel.includes('side control')) {
    return [
      { label: 'Mount', type: 'position' },
      { label: 'Kimura', type: 'submission' },
      { label: 'Americana', type: 'submission' },
    ];
  }
  return [
    { label: 'Improve Position', type: 'position' },
    { label: 'Submission Attempt', type: 'submission' },
    { label: 'Disengage', type: 'position' },
  ];
};

async function checkRateLimit(userId: string) {
  if (!userId || userId === '00000000-0000-0000-0000-000000000000') return true;

  const today = new Date().toISOString().split('T')[0];
  
  const { data: usage } = await supabase
    .from('user_usage')
    .select('request_count')
    .eq('user_id', userId)
    .eq('date_logged', today)
    .single();

  if (usage && usage.request_count >= 1000) {
    return false;
  }

  const newCount = (usage?.request_count || 0) + 1;
  await supabase.from('user_usage').upsert({ 
    user_id: userId, 
    date_logged: today, 
    request_count: newCount 
  });

  return true;
}

async function getCachedSuggestion(positionName: string) {
  const normName = positionName.trim().toLowerCase();
  const { data } = await supabase
    .from('cached_suggestions')
    .select('suggestions_json, created_at')
    .eq('position_name', normName)
    .single();

  if (data) {
    const age = new Date().getTime() - new Date(data.created_at).getTime();
    if (age < 24 * 60 * 60 * 1000) {
      return data.suggestions_json;
    }
  }
  return null;
}

async function cacheSuggestion(positionName: string, json: any) {
  const normName = positionName.trim().toLowerCase();
  await supabase.from('cached_suggestions').upsert({
    position_name: normName,
    suggestions_json: json,
    created_at: new Date().toISOString()
  });
}

// --- MAIN HANDLER ---

export async function POST(req: Request) {
  let action = '';
  
  try {
    const body = await req.json();
    action = body.action;
    const { payload, userProfile, userId } = body;

    // 1. Rate Limiting Check
    const allowed = await checkRateLimit(userId);
    if (!allowed) {
      return Response.json({ error: 'Daily Limit Exceeded. Upgrade to Pro!' }, { status: 429 });
    }

    // 2. Fetch Adaptive Context
    let historyContext = '';
    if (userId) {
       const { data: profile } = await supabase.from('profiles').select('ai_context').eq('id', userId).single();
       if (profile?.ai_context) historyContext += `\nPreferences: ${JSON.stringify(profile.ai_context)}`;
    }

    const profileContext = userProfile 
      ? `User Profile: ${userProfile.weight_class}, ${userProfile.height}, ${userProfile.style}, ${userProfile.skill_level} belt.${historyContext}` 
      : 'User Profile: Unknown.';

    // 3. ACTION HANDLERS

    // 3. ACTION HANDLERS

    if (action === 'generate_drills') {
        const { nodes } = payload;
        const techniques = nodes.filter((n: any) => 
            ['submission', 'sweep', 'takedown'].includes(n.type)
        ).map((n: any) => n.label).join(', ');
        const positions = nodes.filter((n: any) => n.type === 'position').map((n: any) => n.label).join(', ');

        const { object } = await generateObject({
            model: openai('gpt-4o-mini'), // Keep mini for drills (structured list)
            schema: DrillSessionSchema,
            temperature: 0.5,
            prompt: `
            ${profileContext}
            The user has a gameplan with these Positions: [${positions}] and Techniques: [${techniques}].
            
            Generate a 30-minute BJJ drilling session.
            Create 3-5 specific BJJ drills that connect these positions and techniques.
            For each drill, specify:
            - A clear BJJ drill name (e.g. "Closed Guard Armbar Drill")
            - Reps (e.g. "2 min rounds" or "10 reps each")
            - 2 key technical focus points.
            - Related node IDs if possible.
            
            CONSTRAINT: STRICTLY BJJ CONTEXT ONLY.
            `,
        });
        
        object.drills = object.drills.map(d => ({...d, id: Math.random().toString(36).substr(2, 9)}));
        return Response.json(object);
    }

    if (action === 'suggest_next_move') {
      const cached = await getCachedSuggestion(payload.nodeName);
      if (cached) {
        console.log('Cache Hit for:', payload.nodeName);
        return Response.json(cached);
      }

      // Danaher Prompt for suggestions
      const systemPrompt = `
      You are an elite BJJ tactician.
      
      GRAMMAR RULES:
      - **POSITIONS** (State): Guard, Mount, Side Control, Standing. (Shape: Box)
      - **TECHNIQUES** (Transition): Sweeps, Passes, Takedowns, Submissions. (Shape: Pill)
      - A Technique connects two Positions.
      
      When suggesting moves, prioritize:
      1. **Structure:** If in a bad spot, suggest a Move to improve position (e.g. "Hip Escape").
      2. **Connection:** If in a good spot, suggest a Submission or Transition.
      3. **Labels:** Be specific (e.g. "Scissor Sweep" (sweep) -> "Mount" (position)).
      
      Output format: JSON array as defined in schema.
      `;

      const { object } = await generateObject({
        model: openai('gpt-4o-mini'), // Speed/Cost optimized
        schema: NextMoveSchema,
        temperature: 0.2, // Consistent, high-percentage moves
        system: systemPrompt,
        prompt: `
          ${profileContext}
          Context: The user is in the BJJ position "${payload.nodeName}".
          Suggest 3 high-percentage next moves.
          CONSTRAINT: Keep 'reasoning' extremely brief (max 15 words). Save tokens.
        `,
      });
      
      await cacheSuggestion(payload.nodeName, object);
      return Response.json(object);
    }

    if (action === 'explain_technique') {
      // Professor Prompt for explanation
      const systemPrompt = `
      You are a technical BJJ professor explaining mechanics to a student.
      Focus on 'Invisible Jiu-Jitsu'—the details of weight distribution and pressure that aren't obvious.
      Structure your explanation:
      - **The Goal:** What is the mechanical purpose?
      - **The Grips:** Exact hand placements.
      - **The Fulcrum:** Where is the leverage applied?
      Avoid generic advice like 'use strength'. Focus on frames and levers.
      `;

      // WARNING: Using GPT-4o for quality (Higher Cost)
      const { object } = await generateObject({
        model: openai('gpt-4o'), 
        schema: ExplainTechniqueSchema,
        temperature: 0.4, // Balanced for clarity but accurate
        system: systemPrompt,
        prompt: `
          ${profileContext}
          Explain the BJJ technique "${payload.nodeName}".
          Provide step-by-step instructions (max 3-4 steps), common mistakes, and one "invisible" key detail.
        `,
      });
      return Response.json(object);
    }

    if (action === 'generate_scenario') {
      // creative flow
      // WARNING: Using GPT-4o for complex reasoning (Higher Cost)
      const { object } = await generateObject({
        model: openai('gpt-4o'),
        schema: GenerateScenarioSchema,
        temperature: 0.7, // Creative flow
        prompt: `
          ${profileContext}
          Create a full BJJ gameplan scenario based on this goal: "${payload.prompt}".
          Generate 5-10 nodes representing the flow (start -> transitions -> finish).
          Connect them logically with edges. 
          Each node must have a unique ID (e.g., "n1", "n2").
          Edges must reference valid node IDs.
          
          CONSTRAINT: Edge labels MUST be descriptive interaction instructions, explaining HOW to move.
          Bad: "Next", "Transition"
          Good: "Hip Escape", "Underhook Swing", "Post Hand", "Break Grip"
          
          CONSTRAINT: Node labels should specify the position/state clearly.
        `,
      });
      return Response.json(object);
    }

    return Response.json({ error: 'Invalid action' }, { status: 400 });

  } catch (error: any) {
    console.error('AI API Error:', error);
    
    // Graceful Fallback
    const errorMessage = error.message?.toLowerCase() || '';
    if (
        errorMessage.includes('quota') || 
        errorMessage.includes('billing') || 
        errorMessage.includes('exceeded') || 
        errorMessage.includes('429') || 
        error.status === 429 || 
        error.code === 'insufficient_quota'
    ) {
        console.warn('OpenAI Quota/Billing Error detected. Switching to Mock Fallback.');
        
        if (action === 'explain_technique') {
            return Response.json({
                steps: [
                    'Step 1: Control the position (Mock)',
                    'Step 2: Isolate the limb (Mock)',
                    'Step 3: Apply leverage slowly (Mock)'
                ],
                common_mistakes: ['Rushing the finish', 'Losing control'],
                key_detail: 'This is a mock explanation because OpenAI quota is exceeded.'
            });
        }

        if (action === 'generate_scenario') {
             return Response.json({
                nodes: [
                    { id: 'm1', label: 'Start (Mock)', type: 'position' },
                    { id: 'm2', label: 'Transition (Mock)', type: 'position' },
                    { id: 'm3', label: 'Finish (Mock)', type: 'submission' }
                ],
                edges: [
                    { id: 'e1', source: 'm1', target: 'm2', label: 'Move' },
                    { id: 'e2', source: 'm2', target: 'm3', label: 'Submit' }
                ]
            });
        }

        return Response.json({ 
            suggestions: getFallbackSuggestions('quota_fallback'),
            isMock: true 
        });
    }

    return Response.json({ 
      error: 'AI Generation Failed', 
      details: error.message 
    }, { status: 500 });
  }
}
