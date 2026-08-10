// functions/api/ai/diagnose.ts
import { Env, json, parseBody } from '../../_helpers';

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const { machineName, makeModel, failureMode, description } = await parseBody<any>(request);

  const apiKey = env.GEMINI_API_KEY;
  if (!apiKey) {
    return json({
      success: true,
      aiProvided: false,
      rootCause: 'Standard mechanical/electrical fatigue or operational stress.',
      recommendedSteps: [
        '1. Inspect electrical power supply and safety interlocks.',
        '2. Check hydraulic/pneumatic pressure levels.',
        '3. Examine wear on drive belts, bearings, and seals.',
        '4. Verify alignment and clear debris from moving components.',
      ],
      recommendedParts: ['Standard Seal Kit', 'Replacement Drive Belt', 'Relay / Fuse'],
      preventativeTips: 'Perform weekly lubrication checks and tighten mounting bolts during PM.',
    });
  }

  try {
    const prompt = `You are an expert Senior Plant Maintenance & Reliability Engineer.
Analyze this industrial equipment breakdown and provide structured diagnostic advice:
- Machine Name: ${machineName || 'Industrial Machine'}
- Make / Model: ${makeModel || 'Standard'}
- Reported Failure Mode: ${failureMode || 'Unspecified'}
- Detailed Problem Description: ${description || 'Machine stopped operating'}

Provide a JSON object response with exact structure:
{
  "rootCause": "Most likely 1-2 sentence technical root cause hypothesis",
  "recommendedSteps": ["Step 1...", "Step 2...", "Step 3...", "Step 4..."],
  "recommendedParts": ["Part Name 1", "Part Name 2"],
  "preventativeTips": "Specific maintenance recommendation to prevent recurrence"
}
Return ONLY valid JSON.`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json' }
        }),
      }
    );

    const data = await response.json() as any;
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    const parsed = JSON.parse(text);

    return json({ success: true, aiProvided: true, ...parsed });
  } catch (e: any) {
    return json({
      success: false, aiProvided: false,
      error: 'Failed to generate AI diagnosis',
      rootCause: 'Unable to generate AI response. Please check manually.',
      recommendedSteps: ['Perform standard diagnostic procedure.'],
      recommendedParts: [],
      preventativeTips: 'Follow standard PM schedule.',
    });
  }
};

