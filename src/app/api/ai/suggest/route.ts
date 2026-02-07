import { NextResponse } from 'next/server';
import OpenAI from 'openai';

// Fallback suggestions if AI fails or no key
const getFallbackSuggestions = (label: string) => {
  const lowerLabel = label.toLowerCase();
  if (lowerLabel.includes('standing') || lowerLabel.includes('start')) {
    return [
      { label: 'Pull Guard', type: 'position' },
      { label: 'Single Leg Takedown', type: 'takedown' }, // Updated type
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

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { label } = body;

    // 1. Check for API Key
    const apiKey = process.env.OPENAI_API_KEY;
    
    if (!apiKey) {
      console.log('TapMap AI: No API Key found, using fallback.');
      await new Promise((resolve) => setTimeout(resolve, 500)); // Small fake delay
      return NextResponse.json({ suggestions: getFallbackSuggestions(label) });
    }

    // 2. Real AI Call
    const openai = new OpenAI({ apiKey });

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are a BJJ (Brazilian Jiu-Jitsu) expert assistant for a gameplanning app called TapMap.
          Your task is to suggest 3 logical next moves based on the user's current position.
          
          The user is currently at: "${label}".

          Return a JSON object with a "suggestions" array.
          Each suggestion must have:
          - "label": Short name of the move (e.g. "Triangle Choke", "Pass to Side Control").
          - "type": Must be one of ["position", "submission", "sweep", "takedown", "problem"].
          
          "position" = Transition to a new stable position.
          "submission" = Attempt to finish the match.
          "sweep" = Reversal from bottom to top.
          "takedown" = From standing to ground.
          "problem" = A common danger or reaction from opponent.
          `
        },
      ],
      response_format: { type: "json_object" },
    });

    const content = completion.choices[0].message.content;
    if (!content) throw new Error('No content from OpenAI');

    const result = JSON.parse(content);
    
    // Validate result structure roughly
    if (!result.suggestions || !Array.isArray(result.suggestions)) {
      throw new Error('Invalid JSON structure from AI');
    }

    return NextResponse.json({ suggestions: result.suggestions });

  } catch (error) {
    console.error('TapMap AI Error:', error);
    // Fallback on error so user gets something
    // We need to parse body again or pass label if we can, but simplest is just return fallback if we fail later
    // In a real app we'd handle this better, here we assume body pars worked if we got to standard fallback
    return NextResponse.json({ 
      suggestions: [
        { label: 'AI Error (Fallback)', type: 'problem' },
        ...getFallbackSuggestions('generic')
      ] 
    });
  }
}
