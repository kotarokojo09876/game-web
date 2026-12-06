import { z } from 'zod';

export const QuestionTypeSchema = z.enum([
  'multiple_choice',
  'multiple_response',
  'true_false',
  'matching',
  'drag_and_drop',
  'fill_in_blank',
  'short_answer',
  'sentence_arrangement',
  'picture_quiz',
  'audio_listening',
  'video_quiz',
  'reading_comprehension',
  'math_equation',
  'numerical',
  'table_graph_interpretation',
  'essay'
]);
export type QuestionType = z.infer<typeof QuestionTypeSchema>;

export const DifficultyLevelSchema = z.enum([
  'beginner',
  'intermediate',
  'advanced'
]);
export type DifficultyLevel = z.infer<typeof DifficultyLevelSchema>;

export const CognitiveLevelSchema = z.enum(['C1', 'C2', 'C3', 'C4', 'C5', 'C6']);
export type CognitiveLevel = z.infer<typeof CognitiveLevelSchema>;

export const CognitiveTierSchema = z.enum(['LOTS', 'MOTS', 'HOTS']);
export type CognitiveTier = z.infer<typeof CognitiveTierSchema>;

export const QuizMechanismSchema = z.enum([
  'checkpoint_challenge',
  'quiz_pit_stop',
  'nitro_question_challenge',
  'learning_gate',
  'final_question_challenge',
  'academic_only'
]);
export type QuizMechanism = z.infer<typeof QuizMechanismSchema>;

export const AssessmentRulesSchema = z
  .object({
    academicWeight: z.number().min(0).max(100).default(70),
    raceWeight: z.number().min(0).max(100).default(30),
    masteryThreshold: z.number().min(0).max(100).default(75),
    randomizeQuestions: z.boolean().default(true),
    randomizeAnswers: z.boolean().default(true),
    showFeedback: z.boolean().default(true),
    showExplanation: z.boolean().default(true),
    equalPerformanceMode: z.boolean().default(true),
    academicOnlyMode: z.boolean().default(false)
  })
  .refine(
    (data) =>
      data.academicOnlyMode
        ? data.academicWeight === 100 && data.raceWeight === 0
        : Math.abs(data.academicWeight + data.raceWeight - 100) < 0.001,
    { message: 'Academic weight and race weight must sum to 100%' }
  );

export type AssessmentRules = z.infer<typeof AssessmentRulesSchema>;

export const QuestionOptionSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1), // e.g. A, B, C, D, E
  text: z.string(),
  mediaUrl: z.string().url().optional(),
  isCorrect: z.boolean().optional() // Stripped for active student/guest payloads
});
export type QuestionOption = z.infer<typeof QuestionOptionSchema>;

export const QuestionPayloadSchema = z.object({
  id: z.string().uuid(),
  questionType: QuestionTypeSchema,
  prompt: z.string().min(1),
  stimulusText: z.string().optional(),
  mediaUrl: z.string().url().optional(),
  mediaType: z.enum(['image', 'audio', 'video']).optional(),
  mathFormula: z.string().optional(),
  tableData: z
    .object({
      headers: z.array(z.string()),
      rows: z.array(z.array(z.union([z.string(), z.number()])))
    })
    .optional(),
  matchingPairs: z
    .array(
      z.object({
        id: z.string(),
        left: z.string(),
        right: z.string()
      })
    )
    .optional(),
  matchingRightChoices: z.array(z.string()).optional(),
  arrangementTokens: z.array(z.string()).optional(),
  subtopic: z.string().min(1),
  difficulty: DifficultyLevelSchema,
  cognitiveLevel: CognitiveLevelSchema,
  cognitiveTier: CognitiveTierSchema,
  weight: z.number().positive().default(1),
  options: z.array(QuestionOptionSchema).default([]),
  caseSensitive: z.boolean().default(false),
  numericalTolerance: z.number().nonnegative().optional(),
  alternativeAnswers: z.array(z.string()).optional(),
  correctAnswer: z.unknown().optional(),
  explanation: z.string().optional()
});
export type QuestionPayload = z.infer<typeof QuestionPayloadSchema>;
