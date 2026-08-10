// functions/api/ai/chat.ts
import { Env, json, parseBody } from '../../_helpers';

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const { message, context } = await parseBody<any>(request);

  const apiKey = env.GEMINI_API_KEY;
  if (!apiKey) {
    return json({
      reply: 'Gemini API key is not configured. Standard maintenance guidance: verify power supply, check hydraulic pressure, inspect safety interlocks, and log HMR readings regularly.'
    });
  }

  try {
    const systemText = `You are "PEMMS AI", an intelligent plant engineering and maintenance management AI assistant for manufacturing facility.
Provide concise, actionable, engineering-grade advice on machine troubleshooting, PM planning, MTTR/MTBF optimization, root cause analysis (5-Why, Fishbone), and plant safety (LOTO, EHS).
Context: ${JSON.stringify(context || {})}

User Question: ${message}`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: systemText }] }]
        }),
      }
    );

    const data = await response.json() as any;
    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || 'No response received.';

    return json({ reply });
  } catch (e: any) {
    return json({ error: 'Failed to communicate with AI assistant.', reply: 'AI service unavailable.' }, 500);
  }
};

