import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function formatAiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID') || raw.includes('401') || raw.includes('403')) {
    return {
      status: 403,
      message: 'Please check your Gemini API key in the Settings > Secrets panel and try again.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'Gemini API rate limit reached. Please wait a moment and try again.',
    };
  }
  return {
    status: 500,
    message: raw || 'Unable to reach FestMate AI right now.',
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, aiConfigured: Boolean(getAiClient()) });
  });

  // 1. FestMate AI Chat endpoint
  app.post('/api/ai/chat', async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const { message, history, events, venues, faqs, userProfile } = req.body ?? {};
    if (typeof message !== 'string' || !message.trim()) {
      res.status(400).json({ error: 'Message is required.' });
      return;
    }

    const eventsCatalog = Array.isArray(events)
      ? events
          .map(
            (e: Record<string, unknown>) =>
              `- id:${e.id} | ${e.title} | Category: ${e.category} | Day ${e.day} (${e.date}) ${e.timeSlot} | Venue: ${e.venue} | Dept: ${e.department} | Team: ${e.teamSizeLabel} | Status: ${e.status} | Summary: ${e.shortDesc}`
          )
          .join('\n')
      : '';

    const venueList = Array.isArray(venues)
      ? venues
          .map((v: Record<string, unknown>) => `- ${v.name} (${v.block}): ${v.eventsSummary} | Access: ${v.access}`)
          .join('\n')
      : '';

    const faqList = Array.isArray(faqs)
      ? faqs.map((f: Record<string, unknown>) => `Q: ${f.question}\nA: ${f.answer}`).join('\n')
      : '';

    const priorContext = Array.isArray(history)
      ? history
          .slice(-6)
          .map((m: Record<string, unknown>) => `${m.role === 'user' ? 'Student' : 'FestMate AI'}: ${m.text}`)
          .join('\n')
      : '';

    const profileText = userProfile
      ? `Student Profile: ${userProfile.name}, ${userProfile.department}, Semester ${userProfile.semester}. Interests: ${(userProfile.interests || []).join(', ')}. Skills: ${(userProfile.skills || []).join(', ')}.`
      : '';

    const systemInstruction = `You are FestMate AI, the friendly campus festival concierge for eMUlate 2027 at Marwadi University, Rajkot, Gujarat.
Help students discover events, avoid time conflicts, locate campus venues, and answer registration/rule FAQs clearly and concisely.
Always ground your answers in the provided event catalog, venues, and FAQs. Never invent events that are not in the catalog.
Return valid JSON matching the requested schema:
- reply: concise, helpful plain-text answer (2-4 sentences or short clean lines; no markdown code blocks).
- recommendedEventIds: array of up to 3 exact event IDs from the catalog that are most relevant (or empty array if none).
- toolSummary: short label describing what you checked, e.g., "Checked 8 events and Day 1 schedule for conflicts".`;

    const prompt = `${profileText}

Festival Events Catalog:
${eventsCatalog}

Campus Venues:
${venueList}

Festival FAQs:
${faqList}

${priorContext ? `Recent conversation:\n${priorContext}\n` : ''}
Student message: ${message.trim()}`;

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: prompt,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'low' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              reply: { type: 'string' },
              recommendedEventIds: { type: 'array', items: { type: 'string' } },
              toolSummary: { type: 'string' },
            },
            required: ['reply', 'recommendedEventIds', 'toolSummary'],
          },
        },
      });

      const raw = interaction.output_text?.trim() || '{}';
      const parsed = JSON.parse(raw);
      res.json({
        reply: String(parsed.reply || 'Here is what I found for eMUlate 2027.'),
        recommendedEventIds: Array.isArray(parsed.recommendedEventIds)
          ? parsed.recommendedEventIds.map(String).slice(0, 3)
          : [],
        toolSummary: String(parsed.toolSummary || 'Checked festival catalog & schedule'),
      });
    } catch (err) {
      const formatted = formatAiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // 2. Organizer AI Copy Studio endpoint
  app.post('/api/ai/generate-copy', async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const { contentType, eventName, tone } = req.body ?? {};
    const safeName = typeof eventName === 'string' && eventName.trim() ? eventName.trim() : 'eMUlate 2027 Event';
    const safeTone = typeof tone === 'string' && tone.trim() ? tone.trim() : 'Energetic & Student-Friendly';
    const safeType =
      contentType === 'rubric'
        ? 'a concise 100-point judging rubric with 4 weighted criteria'
        : contentType === 'whatsapp'
        ? 'a punchy WhatsApp and email announcement reminder for registered students (include reporting note and FestMate QR pass reminder)'
        : 'an engaging event description with Venue, Format, and Highlights bullets';

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: `Write ${safeType} for "${safeName}" at Marwadi University's eMUlate 2027 campus festival. Tone: ${safeTone}. Use plain text with clean line breaks and bullet characters (•). Do not use markdown asterisks or hashtags. Keep it under 120 words.`,
        system_instruction: 'You are an experienced university festival copywriter for eMUlate 2027 at Marwadi University, Rajkot.',
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const output = interaction.output_text?.trim();
      if (!output) {
        res.status(502).json({ error: 'No copy was returned by Gemini. Please try again.' });
        return;
      }
      res.json({ output });
    } catch (err) {
      const formatted = formatAiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // 3. Create Event AI Autofill endpoint
  app.post('/api/ai/autofill-event', async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const { category, department } = req.body ?? {};
    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: `Suggest one fresh, realistic university festival competition or workshop for eMUlate 2027 at Marwadi University in category "${category || 'Technical & AI'}" hosted by "${department || 'Computer Engineering'}". Return JSON with title and description (2-3 sentences covering format, eligibility, and judging criteria).`,
        system_instruction: 'You help university event organizers draft clear festival event proposals.',
        generation_config: { thinking_level: 'low' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              description: { type: 'string' },
            },
            required: ['title', 'description'],
          },
        },
      });
      const parsed = JSON.parse(interaction.output_text?.trim() || '{}');
      res.json({
        title: String(parsed.title || ''),
        description: String(parsed.description || ''),
      });
    } catch (err) {
      const formatted = formatAiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // 4. AI Recommendations & Schedule Planner endpoint
  app.post('/api/ai/recommend', async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const { mode, day, availableWindow, breakPref, userProfile, events } = req.body ?? {};
    const eventsCatalog = Array.isArray(events)
      ? events
          .map(
            (e: Record<string, unknown>) =>
              `- id:${e.id} | ${e.title} | Category: ${e.category} | Day ${e.day} (${e.date}) ${e.timeSlot} | Venue: ${e.venue} | Skills/Summary: ${e.shortDesc}`
          )
          .join('\n')
      : '';

    const prompt =
      mode === 'schedule'
        ? `Build a conflict-free festival plan for Day ${day || 1} within available time "${availableWindow || '09:00 AM – 06:00 PM'}" and break preference "${breakPref || '60 min lunch break'}".
Student: ${userProfile?.name || 'Aarav Patel'}, ${userProfile?.department || 'Computer Engineering'}, Interests: ${(userProfile?.interests || []).join(', ')}, Skills: ${(userProfile?.skills || []).join(', ')}.
Catalog:
${eventsCatalog}
Return JSON with summary and slots (array of objects with timeRange, title, venue, note, eventId, isBreak). Ensure zero overlapping event times.`
        : `Recommend the best 4 events from the catalog for this student:
Student: ${userProfile?.name || 'Aarav Patel'}, ${userProfile?.department || 'Computer Engineering'}, Interests: ${(userProfile?.interests || []).join(', ')}, Skills: ${(userProfile?.skills || []).join(', ')}.
Catalog:
${eventsCatalog}
Return JSON with recommendations (array of objects with eventId, fitLabel, reason).`;

    try {
      const schema =
        mode === 'schedule'
          ? {
              type: 'object',
              properties: {
                summary: { type: 'string' },
                slots: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      timeRange: { type: 'string' },
                      title: { type: 'string' },
                      venue: { type: 'string' },
                      note: { type: 'string' },
                      eventId: { type: 'string' },
                      isBreak: { type: 'boolean' },
                    },
                    required: ['timeRange', 'title', 'venue', 'note', 'isBreak'],
                  },
                },
              },
              required: ['summary', 'slots'],
            }
          : {
              type: 'object',
              properties: {
                recommendations: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      eventId: { type: 'string' },
                      fitLabel: { type: 'string' },
                      reason: { type: 'string' },
                    },
                    required: ['eventId', 'fitLabel', 'reason'],
                  },
                },
              },
              required: ['recommendations'],
            };

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: prompt,
        system_instruction: 'You are FestMate AI, an intelligent campus festival planner for eMUlate 2027. Only reference exact event IDs from the catalog.',
        generation_config: { thinking_level: 'low' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema,
        },
      });

      const parsed = JSON.parse(interaction.output_text?.trim() || '{}');
      res.json(parsed);
    } catch (err) {
      const formatted = formatAiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FestMate AI server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
