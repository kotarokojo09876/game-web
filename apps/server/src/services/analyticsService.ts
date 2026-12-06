import type { StoredAttemptResult, StoredQuestionBank } from '../store/persistentStore.js';

export interface AnalyticsSummary {
  attemptCount: number;
  highestScore: number;
  lowestScore: number;
  meanScore: number;
  medianScore: number;
  masteryPassRate: number;
  itemAnalysis: Array<{
    questionId: string;
    prompt: string;
    subtopic: string;
    cognitiveLevel: string;
    attempts: number;
    correctRate: number;
    difficultyLabel: 'Easy' | 'Moderate' | 'Hard';
  }>;
  remedialTopics: string[];
  enrichmentTopics: string[];
}

export function computeAnalyticsSummary(
  results: readonly StoredAttemptResult[],
  bank?: StoredQuestionBank
): AnalyticsSummary {
  if (results.length === 0) {
    return {
      attemptCount: 0,
      highestScore: 0,
      lowestScore: 0,
      meanScore: 0,
      medianScore: 0,
      masteryPassRate: 0,
      itemAnalysis: [],
      remedialTopics: [],
      enrichmentTopics: []
    };
  }

  const scores = results.map((r) => r.academicScore).sort((a, b) => a - b);
  const highestScore = scores[scores.length - 1] ?? 0;
  const lowestScore = scores[0] ?? 0;
  const meanScore =
    Math.round((scores.reduce((s, v) => s + v, 0) / scores.length) * 100) / 100;
  const mid = Math.floor(scores.length / 2);
  const medianScore =
    scores.length % 2 === 1
      ? scores[mid]!
      : Math.round(((scores[mid - 1]! + scores[mid]!) / 2) * 100) / 100;
  const passedCount = results.filter((r) => r.passedMastery).length;
  const masteryPassRate = Math.round((passedCount / results.length) * 10000) / 100;

  const qStats = new Map<string, { hits: number; total: number }>();
  for (const res of results) {
    for (const ans of res.answers) {
      const curr = qStats.get(ans.questionId) ?? { hits: 0, total: 0 };
      curr.total++;
      if (ans.isCorrect) curr.hits++;
      qStats.set(ans.questionId, curr);
    }
  }

  const subtopicAcc = new Map<string, { hits: number; total: number }>();
  const itemAnalysis = Array.from(qStats.entries()).map(([questionId, stat]) => {
    const qMeta = bank?.questions.find((q) => q.id === questionId);
    const rate = Math.round((stat.hits / Math.max(1, stat.total)) * 10000) / 100;
    const subtopic = qMeta?.subtopic ?? 'General';
    const subCurr = subtopicAcc.get(subtopic) ?? { hits: 0, total: 0 };
    subCurr.hits += stat.hits;
    subCurr.total += stat.total;
    subtopicAcc.set(subtopic, subCurr);

    return {
      questionId,
      prompt: qMeta?.prompt ?? questionId,
      subtopic,
      cognitiveLevel: qMeta?.cognitiveLevel ?? 'C2',
      attempts: stat.total,
      correctRate: rate,
      difficultyLabel: (rate >= 75 ? 'Easy' : rate >= 45 ? 'Moderate' : 'Hard') as 'Easy' | 'Moderate' | 'Hard'
    };
  });

  const remedialTopics: string[] = [];
  const enrichmentTopics: string[] = [];
  for (const [sub, stat] of subtopicAcc.entries()) {
    const pct = (stat.hits / Math.max(1, stat.total)) * 100;
    if (pct < 70) remedialTopics.push(sub);
    else if (pct >= 85) enrichmentTopics.push(sub);
  }

  return {
    attemptCount: results.length,
    highestScore,
    lowestScore,
    meanScore,
    medianScore,
    masteryPassRate,
    itemAnalysis,
    remedialTopics,
    enrichmentTopics
  };
}
