import { describe, expect, it } from 'vitest';
import type { QuestionPayload } from '@edu-racing/shared';
import {
  calculateAcademicScore,
  calculateChampionshipScore,
  evaluateAnswer,
  normalizeRaceScore,
  sanitizeQuestionForPlayer
} from './index.js';

const sampleMcq: QuestionPayload = {
  id: '11111111-1111-4111-8111-111111111111',
  questionType: 'multiple_choice',
  prompt: 'If you heat ice, it ____.',
  subtopic: 'Zero Conditional',
  difficulty: 'beginner',
  cognitiveLevel: 'C1',
  cognitiveTier: 'LOTS',
  weight: 2,
  caseSensitive: false,
  options: [
    { id: 'a', label: 'A', text: 'melts', isCorrect: true },
    { id: 'b', label: 'B', text: 'melted', isCorrect: false },
    { id: 'c', label: 'C', text: 'would melt', isCorrect: false },
    { id: 'd', label: 'D', text: 'had melted', isCorrect: false }
  ],
  correctAnswer: 'a',
  explanation: 'Zero conditional uses simple present in both clauses.'
};

describe('@edu-racing/question-engine', () => {
  it('strips answer keys and explanations for player payloads', () => {
    const safe = sanitizeQuestionForPlayer(sampleMcq);
    expect(safe.correctAnswer).toBeUndefined();
    expect(safe.explanation).toBeUndefined();
    for (const opt of safe.options) {
      expect(opt.isCorrect).toBeUndefined();
    }
  });

  it('evaluates MCQ, numerical tolerance, and multiple response partial credit', () => {
    const mcqCorrect = evaluateAnswer(sampleMcq, 'a');
    expect(mcqCorrect.isCorrect).toBe(true);
    expect(mcqCorrect.earnedWeight).toBe(2);

    const numQ: QuestionPayload = {
      ...sampleMcq,
      id: '22222222-2222-4222-8222-222222222222',
      questionType: 'numerical',
      options: [],
      correctAnswer: 9.81,
      numericalTolerance: 0.05,
      weight: 2
    };
    expect(evaluateAnswer(numQ, 9.84).isCorrect).toBe(true);
    expect(evaluateAnswer(numQ, 9.95).isCorrect).toBe(false);

    const mrQ: QuestionPayload = {
      ...sampleMcq,
      id: '33333333-3333-4333-8333-333333333333',
      questionType: 'multiple_response',
      options: [
        { id: 'a', label: 'A', text: 'opt 1', isCorrect: true },
        { id: 'b', label: 'B', text: 'opt 2', isCorrect: true },
        { id: 'c', label: 'C', text: 'opt 3', isCorrect: false }
      ],
      weight: 2
    };
    const partial = evaluateAnswer(mrQ, ['a']);
    expect(partial.isCorrect).toBe(false);
    expect(partial.creditRatio).toBe(0.5);
    expect(partial.earnedWeight).toBe(1);
  });

  it('computes Academic Score, Race Score, and Championship Score accurately', () => {
    const evals = [evaluateAnswer(sampleMcq, 'a')];
    const academic = calculateAcademicScore(evals, 4); // 2 out of 4 = 50%
    expect(academic).toBe(50);

    const race = normalizeRaceScore(1, 10, 1); // 1st place = 100
    expect(race).toBe(100);

    const champ = calculateChampionshipScore(academic, race, {
      academicWeight: 70,
      raceWeight: 30,
      academicOnlyMode: false
    });
    expect(champ).toBe(65); // 50*0.7 + 100*0.3 = 65
  });
});
