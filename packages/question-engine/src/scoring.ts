import type { AssessmentRules, QuestionPayload } from '@edu-racing/shared';

export interface AnswerEvaluationResult {
  questionId: string;
  isCorrect: boolean;
  creditRatio: number; // 0..1 (supports partial credit)
  earnedWeight: number;
  maxWeight: number;
  requiresManualReview: boolean;
}

/**
 * Strips answer keys and explanations before sending questions to students/guests.
 */
export function sanitizeQuestionForPlayer(question: QuestionPayload): QuestionPayload {
  return {
    ...question,
    correctAnswer: undefined,
    explanation: undefined,
    alternativeAnswers: undefined,
    matchingPairs: question.matchingPairs
      ? question.matchingPairs.map((p) => ({ id: p.id, left: p.left, right: '' }))
      : undefined,
    matchingRightChoices: question.matchingPairs
      ? [...question.matchingPairs.map((p) => p.right)].sort((a, b) => a.localeCompare(b))
      : question.matchingRightChoices,
    options: question.options.map((opt) => ({
      id: opt.id,
      label: opt.label,
      text: opt.text,
      mediaUrl: opt.mediaUrl
    }))
  };
}

function normalizeText(value: string, caseSensitive: boolean): string {
  const trimmed = value.trim().replace(/\s+/g, ' ');
  return caseSensitive ? trimmed : trimmed.toLowerCase();
}

export function evaluateAnswer(
  question: QuestionPayload,
  submittedAnswer: unknown
): AnswerEvaluationResult {
  const maxWeight = question.weight > 0 ? question.weight : 1;

  if (question.questionType === 'essay') {
    return {
      questionId: question.id,
      isCorrect: false,
      creditRatio: 0,
      earnedWeight: 0,
      maxWeight,
      requiresManualReview: true
    };
  }

  if (question.questionType === 'multiple_response') {
    const correctIds = new Set(
      question.options.filter((o) => o.isCorrect).map((o) => o.id)
    );
    const chosen = Array.isArray(submittedAnswer)
      ? submittedAnswer.filter((v): v is string => typeof v === 'string')
      : [];
    const chosenSet = new Set(chosen);
    if (correctIds.size === 0) {
      return {
        questionId: question.id,
        isCorrect: false,
        creditRatio: 0,
        earnedWeight: 0,
        maxWeight,
        requiresManualReview: false
      };
    }

    let truePositives = 0;
    let falsePositives = 0;
    for (const id of chosenSet) {
      if (correctIds.has(id)) truePositives++;
      else falsePositives++;
    }
    const rawRatio = Math.max(0, (truePositives - falsePositives) / correctIds.size);
    const creditRatio = Math.min(1, Math.round(rawRatio * 1000) / 1000);
    return {
      questionId: question.id,
      isCorrect: creditRatio === 1,
      creditRatio,
      earnedWeight: Math.round(maxWeight * creditRatio * 1000) / 1000,
      maxWeight,
      requiresManualReview: false
    };
  }

  if (question.questionType === 'matching' || question.questionType === 'drag_and_drop') {
    const expectedMap =
      typeof question.correctAnswer === 'object' && question.correctAnswer !== null
        ? (question.correctAnswer as Record<string, string>)
        : Object.fromEntries((question.matchingPairs ?? []).map((p) => [p.id, p.right]));
    const keys = Object.keys(expectedMap);
    if (keys.length === 0 || typeof submittedAnswer !== 'object' || submittedAnswer === null) {
      return {
        questionId: question.id,
        isCorrect: false,
        creditRatio: 0,
        earnedWeight: 0,
        maxWeight,
        requiresManualReview: false
      };
    }
    const actualMap = submittedAnswer as Record<string, unknown>;
    let hits = 0;
    for (const k of keys) {
      if (
        typeof actualMap[k] === 'string' &&
        normalizeText(actualMap[k] as string, question.caseSensitive) ===
          normalizeText(expectedMap[k]!, question.caseSensitive)
      ) {
        hits++;
      }
    }
    const creditRatio = Math.round((hits / keys.length) * 1000) / 1000;
    return {
      questionId: question.id,
      isCorrect: creditRatio === 1,
      creditRatio,
      earnedWeight: Math.round(maxWeight * creditRatio * 1000) / 1000,
      maxWeight,
      requiresManualReview: false
    };
  }

  if (question.questionType === 'sentence_arrangement') {
    const expectedOrder = Array.isArray(question.correctAnswer)
      ? question.correctAnswer.map(String)
      : question.arrangementTokens ?? [];
    const actualOrder = Array.isArray(submittedAnswer) ? submittedAnswer.map(String) : [];
    const isCorrect =
      expectedOrder.length > 0 &&
      expectedOrder.length === actualOrder.length &&
      expectedOrder.every((tok, idx) => tok === actualOrder[idx]);
    return {
      questionId: question.id,
      isCorrect,
      creditRatio: isCorrect ? 1 : 0,
      earnedWeight: isCorrect ? maxWeight : 0,
      maxWeight,
      requiresManualReview: false
    };
  }

  if (question.questionType === 'numerical') {
    const expected = Number(question.correctAnswer);
    const actual = Number(submittedAnswer);
    const tol = question.numericalTolerance ?? 0;
    const isCorrect = Number.isFinite(expected) && Number.isFinite(actual) && Math.abs(actual - expected) <= tol;
    return {
      questionId: question.id,
      isCorrect,
      creditRatio: isCorrect ? 1 : 0,
      earnedWeight: isCorrect ? maxWeight : 0,
      maxWeight,
      requiresManualReview: false
    };
  }

  if (
    question.questionType === 'fill_in_blank' ||
    question.questionType === 'short_answer'
  ) {
    if (typeof submittedAnswer !== 'string') {
      return {
        questionId: question.id,
        isCorrect: false,
        creditRatio: 0,
        earnedWeight: 0,
        maxWeight,
        requiresManualReview: false
      };
    }
    const candidate = normalizeText(submittedAnswer, question.caseSensitive);
    const accepted = [
      ...(typeof question.correctAnswer === 'string' ? [question.correctAnswer] : []),
      ...(question.alternativeAnswers ?? [])
    ].map((ans) => normalizeText(ans, question.caseSensitive));

    const isCorrect = accepted.includes(candidate);
    return {
      questionId: question.id,
      isCorrect,
      creditRatio: isCorrect ? 1 : 0,
      earnedWeight: isCorrect ? maxWeight : 0,
      maxWeight,
      requiresManualReview: false
    };
  }

  // Objective option-based types (multiple_choice, true_false, picture_quiz, etc.)
  const correctOptionIds = question.options.filter((o) => o.isCorrect).map((o) => o.id);
  const expectedId =
    typeof question.correctAnswer === 'string'
      ? question.correctAnswer
      : correctOptionIds[0];

  const isCorrect = typeof submittedAnswer === 'string' && expectedId !== undefined && submittedAnswer === expectedId;
  return {
    questionId: question.id,
    isCorrect,
    creditRatio: isCorrect ? 1 : 0,
    earnedWeight: isCorrect ? maxWeight : 0,
    maxWeight,
    requiresManualReview: false
  };
}

/**
 * Academic Score = (total earned weight / total assigned question weight) * 100
 */
export function calculateAcademicScore(
  evaluations: readonly AnswerEvaluationResult[],
  totalAssignedWeight: number
): number {
  if (totalAssignedWeight <= 0) return 0;
  const earned = evaluations.reduce((sum, item) => sum + item.earnedWeight, 0);
  const score = (earned / totalAssignedWeight) * 100;
  return Math.min(100, Math.max(0, Math.round(score * 100) / 100));
}

/**
 * Normalizes finish placement into a 0..100 Race Score.
 * Finishers receive 100 for 1st place down to 40 for last finisher;
 * DNF / disconnected players retain proportional progress credit (0..35).
 */
export function normalizeRaceScore(
  rank: number | null,
  totalRacers: number,
  completionRatio: number
): number {
  if (rank !== null && totalRacers >= 1) {
    if (totalRacers === 1) return 100;
    const clampedRank = Math.min(Math.max(1, rank), totalRacers);
    const score = 100 - ((clampedRank - 1) / (totalRacers - 1)) * 60;
    return Math.round(score * 100) / 100;
  }
  const clampedRatio = Math.min(1, Math.max(0, completionRatio));
  return Math.round(clampedRatio * 35 * 100) / 100;
}

export function calculateChampionshipScore(
  academicScore: number,
  raceScore: number,
  rules: Pick<AssessmentRules, 'academicWeight' | 'raceWeight' | 'academicOnlyMode'>
): number {
  if (rules.academicOnlyMode) {
    return Math.round(academicScore * 100) / 100;
  }
  const combined =
    (academicScore * rules.academicWeight + raceScore * rules.raceWeight) / 100;
  return Math.round(combined * 100) / 100;
}
