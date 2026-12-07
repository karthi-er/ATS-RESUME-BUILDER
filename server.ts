import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured. Please add it in Settings > Secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

type EnhanceMode = 'rewrite_bullet' | 'fix_tone';

interface EnhanceRequestBody {
  mode: EnhanceMode;
  text?: string;
  role?: string;
  company?: string;
  jobDescription?: string;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/ai/enhance', async (req, res) => {
    try {
      const body = req.body as EnhanceRequestBody;
      const { mode, text, role, company, jobDescription } = body;

      if (!mode || !['rewrite_bullet', 'fix_tone'].includes(mode)) {
        res.status(400).json({ error: 'Invalid enhancement mode specified.' });
        return;
      }

      if (!text || !text.trim()) {
        res.status(400).json({ error: 'Please provide text to enhance.' });
        return;
      }

      const ai = getGeminiClient();

      let systemInstruction = '';
      let prompt = '';

      if (mode === 'rewrite_bullet') {
        systemInstruction =
          'You are an expert ATS resume writer. Rewrite the resume bullet point using the Action Verb + Task + Quantifiable Result (XYZ / CAR) format. ' +
          'Do NOT invent or fabricate specific numbers, percentages, or dollar figures that were not in the input; if no metric exists in the input, use a clear bracketed placeholder like [X%] or [N+] so the user can fill in their real figure, or emphasize concrete scope and outcome accurately. ' +
          'Never use first-person pronouns (I, me, my, we, our). Keep it to 1 concise, punchy sentence (max 220 characters).';
        prompt = [
          role ? `Role: ${role}` : '',
          company ? `Company: ${company}` : '',
          jobDescription ? `Target Job Description Context:\n${jobDescription.slice(0, 1200)}` : '',
          `Original Bullet:\n${text}`,
        ]
          .filter(Boolean)
          .join('\n\n');
      } else {
        systemInstruction =
          'You are an expert ATS editor. Tighten the text for clarity and impact: remove all first-person pronouns (I, me, my, we, our), replace passive voice with strong active verbs, eliminate filler words, and keep meaning 100% faithful without fabricating facts.';
        prompt = `Original Text:\n${text}`;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              enhancedText: {
                type: Type.STRING,
                description: 'The improved ATS-compliant resume text.',
              },
              rationale: {
                type: Type.STRING,
                description: 'One brief sentence explaining what improved (e.g. active verb, metric structure, conciseness).',
              },
            },
            required: ['enhancedText', 'rationale'],
          },
        },
      });

      const raw = (response.text ?? '').trim();
      if (!raw) {
        res.status(502).json({ error: 'Received an empty response from the AI service.' });
        return;
      }

      const parsed = JSON.parse(raw) as { enhancedText: string; rationale: string };
      res.json({
        enhancedText: parsed.enhancedText.trim(),
        rationale: parsed.rationale.trim(),
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to enhance text with AI.';
      const status =
        message.includes('GEMINI_API_KEY') || message.includes('API_KEY')
          ? 400
          : message.includes('PERMISSION_DENIED')
            ? 403
            : 500;
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*path}', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ClearFolio server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
