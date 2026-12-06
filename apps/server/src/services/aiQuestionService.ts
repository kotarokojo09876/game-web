import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import type { QuestionPayload } from '@edu-racing/shared';
import type { ServerEnv } from '../config/env.js';

export const AiGenerateRequestSchema = z.object({
  educationLevel: z.string().min(1).max(60),
  grade: z.string().min(1).max(40),
  subject: z.string().min(1).max(80),
  topic: z.string().min(1).max(120),
  subtopic: z.string().max(120).optional(),
  learningObjective: z.string().max(300).optional(),
  referenceMaterial: z.string().max(4000).optional(),
  count: z.number().int().min(1).max(15).default(5),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']).default('intermediate'),
  cognitiveLevel: z.enum(['C1', 'C2', 'C3', 'C4', 'C5', 'C6']).default('C3'),
  cognitiveTier: z.enum(['LOTS', 'MOTS', 'HOTS']).default('MOTS'),
  language: z.enum(['id', 'en']).default('en'),
  optionCount: z.number().int().min(2).max(5).default(4)
});

export type AiGenerateRequest = z.infer<typeof AiGenerateRequestSchema>;

const teacherQuotaTracker = new Map<string, { date: string; count: number }>();

const GeneratedItemSchema = z.object({
  prompt: z.string().min(5),
  stimulusText: z.string().optional(),
  options: z.array(z.string().min(1)).min(2).max(5),
  correctIndex: z.number().int().min(0).max(4),
  explanation: z.string().min(3),
  subtopic: z.string().min(1)
});

const GeneratedArraySchema = z.array(GeneratedItemSchema).min(1);

export class AiServiceError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly statusCode: number
  ) {
    super(message);
  }
}

export async function generateQuestionsWithAI(
  teacherId: string,
  req: AiGenerateRequest,
  env: ServerEnv
): Promise<QuestionPayload[]> {
  if (!env.GEMINI_API_KEY) {
    throw new AiServiceError(
      'AI_UNAVAILABLE',
      'GEMINI_API_KEY is not configured on the backend. Manual editor and Smart Import remain fully operational.',
      503
    );
  }

  const today = new Date().toISOString().slice(0, 10);
  const tracker = teacherQuotaTracker.get(teacherId);
  if (tracker && tracker.date === today && tracker.count + req.count > env.AI_DAILY_QUOTA_PER_TEACHER) {
    throw new AiServiceError(
      'AI_QUOTA_EXCEEDED',
      `Daily AI question quota (${env.AI_DAILY_QUOTA_PER_TEACHER}) exceeded for today.`,
      429
    );
  }

  const instruction = [
    `Generate ${req.count} multiple-choice educational questions in ${req.language === 'id' ? 'Indonesian' : 'English'}.`,
    `Level: ${req.educationLevel}, Grade: ${req.grade}, Subject: ${req.subject}, Topic: ${req.topic}.`,
    req.subtopic ? `Subtopic: ${req.subtopic}.` : '',
    req.learningObjective ? `Learning objective: ${req.learningObjective}.` : '',
    req.referenceMaterial ? `Reference material (do not include personal data): ${req.referenceMaterial}` : '',
    `Difficulty: ${req.difficulty}, Cognitive level: ${req.cognitiveLevel} (${req.cognitiveTier}), Options per question: ${req.optionCount}.`,
    `Return ONLY a JSON array of objects with fields: prompt, stimulusText (optional), options (string[]), correctIndex (0-based integer), explanation, subtopic.`
  ]
    .filter(Boolean)
    .join('\n');

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`;
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: instruction }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.4
      }
    })
  });

  if (!response.ok) {
    throw new AiServiceError('AI_PROVIDER_ERROR', `AI provider returned status ${response.status}.`, 502);
  }

  const json = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new AiServiceError('AI_EMPTY_RESPONSE', 'AI service returned no structured content.', 502);
  }

  let parsedRaw: unknown;
  try {
    parsedRaw = JSON.parse(rawText);
  } catch {
    throw new AiServiceError('AI_INVALID_JSON', 'AI response was not valid JSON.', 502);
  }

  const validated = GeneratedArraySchema.safeParse(parsedRaw);
  if (!validated.success) {
    throw new AiServiceError('AI_SCHEMA_MISMATCH', 'AI output did not match question schema.', 502);
  }

  const nextCount = (tracker && tracker.date === today ? tracker.count : 0) + validated.data.length;
  teacherQuotaTracker.set(teacherId, { date: today, count: nextCount });

  const keys = ['a', 'b', 'c', 'd', 'e'] as const;
  const labels = ['A', 'B', 'C', 'D', 'E'] as const;

  return validated.data.map((item) => {
    const safeCorrectIdx = Math.min(item.correctIndex, item.options.length - 1);
    return {
      id: randomUUID(),
      questionType: 'multiple_choice',
      prompt: item.prompt,
      stimulusText: item.stimulusText,
      subtopic: item.subtopic,
      difficulty: req.difficulty,
      cognitiveLevel: req.cognitiveLevel,
      cognitiveTier: req.cognitiveTier,
      weight: 1,
      caseSensitive: false,
      options: item.options.map((optText, idx) => ({
        id: keys[idx] ?? `o${idx}`,
        label: labels[idx] ?? `${idx + 1}`,
        text: optText,
        isCorrect: idx === safeCorrectIdx
      })),
      correctAnswer: keys[safeCorrectIdx] ?? 'a',
      explanation: item.explanation
    };
  });
}
