import { randomUUID } from 'node:crypto';
import type { QuestionPayload } from '@edu-racing/shared';

export interface ImportIssue {
  row: number;
  severity: 'error' | 'warning';
  message: string;
}

export interface ParsedImportPreview {
  questions: QuestionPayload[];
  issues: ImportIssue[];
}

function splitCsvLine(line: string, delimiter: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i]!;
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

/**
 * Smart Import Parser supporting CSV, TSV (Excel copy-paste), and JSON.
 * Strictly flags missing prompts, empty options, duplicate questions, or missing answer keys
 * without ever fabricating missing keys.
 */
export function parseQuestionImport(rawText: string, format: 'csv' | 'tsv' | 'json' | 'txt'): ParsedImportPreview {
  const issues: ImportIssue[] = [];
  const questions: QuestionPayload[] = [];
  const seenPrompts = new Set<string>();

  if (format === 'json') {
    let arr: unknown;
    try {
      arr = JSON.parse(rawText);
    } catch {
      return {
        questions: [],
        issues: [{ row: 1, severity: 'error', message: 'Invalid JSON syntax.' }]
      };
    }
    if (!Array.isArray(arr)) {
      return {
        questions: [],
        issues: [{ row: 1, severity: 'error', message: 'JSON root must be an array of questions.' }]
      };
    }
    arr.forEach((item, idx) => {
      const row = idx + 1;
      if (typeof item !== 'object' || item === null) {
        issues.push({ row, severity: 'error', message: 'Entry must be a JSON object.' });
        return;
      }
      const obj = item as Record<string, unknown>;
      const prompt = typeof obj.prompt === 'string' ? obj.prompt.trim() : '';
      if (!prompt) {
        issues.push({ row, severity: 'error', message: 'Empty question prompt.' });
        return;
      }
      const norm = prompt.toLowerCase();
      if (seenPrompts.has(norm)) {
        issues.push({ row, severity: 'warning', message: 'Duplicate question detected.' });
      }
      seenPrompts.add(norm);

      if (obj.correctAnswer === undefined || obj.correctAnswer === null || obj.correctAnswer === '') {
        issues.push({ row, severity: 'error', message: 'Missing valid answer key (not auto-fabricated).' });
        return;
      }

      const rawOptions = Array.isArray(obj.options) ? obj.options : [];
      const keys = ['a', 'b', 'c', 'd', 'e'];
      const labels = ['A', 'B', 'C', 'D', 'E'];
      const options = rawOptions.map((o, oIdx) => {
        const text = typeof o === 'string' ? o : String((o as Record<string, unknown>)?.text ?? '');
        const key = keys[oIdx] ?? `opt-${oIdx}`;
        return {
          id: key,
          label: labels[oIdx] ?? `${oIdx + 1}`,
          text,
          isCorrect: String(obj.correctAnswer).toLowerCase() === key
        };
      });

      questions.push({
        id: randomUUID(),
        questionType: 'multiple_choice',
        prompt,
        subtopic: typeof obj.subtopic === 'string' && obj.subtopic ? obj.subtopic : 'Imported',
        difficulty: 'intermediate',
        cognitiveLevel: 'C2',
        cognitiveTier: 'MOTS',
        weight: typeof obj.weight === 'number' && obj.weight > 0 ? obj.weight : 1,
        caseSensitive: false,
        options,
        correctAnswer: String(obj.correctAnswer).toLowerCase(),
        explanation: typeof obj.explanation === 'string' ? obj.explanation : undefined
      });
    });
    return { questions, issues };
  }

  // CSV / TSV / TXT table format: prompt,optionA,optionB,optionC,optionD,correctKey(A/B/C/D),explanation,subtopic
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  const delimiter = format === 'tsv' ? '\t' : ',';

  lines.forEach((line, idx) => {
    const rowNum = idx + 1;
    // Skip header row if detected
    if (idx === 0 && line.toLowerCase().startsWith('prompt')) return;

    const cols = splitCsvLine(line, delimiter);
    const prompt = cols[0] ?? '';
    const optA = cols[1] ?? '';
    const optB = cols[2] ?? '';
    const optC = cols[3] ?? '';
    const optD = cols[4] ?? '';
    const ansRaw = (cols[5] ?? '').trim().toLowerCase();
    const explanation = cols[6] ?? '';
    const subtopic = cols[7] || 'Imported';

    if (!prompt) {
      issues.push({ row: rowNum, severity: 'error', message: 'Question prompt is empty.' });
      return;
    }

    const norm = prompt.toLowerCase();
    if (seenPrompts.has(norm)) {
      issues.push({ row: rowNum, severity: 'warning', message: 'Duplicate question detected.' });
    }
    seenPrompts.add(norm);

    const optTexts = [optA, optB, optC, optD].filter((t) => t.length > 0);
    if (optTexts.length < 2) {
      issues.push({ row: rowNum, severity: 'error', message: 'At least 2 non-empty options are required.' });
      return;
    }

    const keys = ['a', 'b', 'c', 'd'];
    const labels = ['A', 'B', 'C', 'D'];
    if (!keys.slice(0, optTexts.length).includes(ansRaw)) {
      issues.push({
        row: rowNum,
        severity: 'error',
        message: `Invalid or missing answer key "${cols[5] ?? ''}". Must match available options (A–${labels[optTexts.length - 1]}).`
      });
      return;
    }

    questions.push({
      id: randomUUID(),
      questionType: 'multiple_choice',
      prompt,
      subtopic,
      difficulty: 'intermediate',
      cognitiveLevel: 'C2',
      cognitiveTier: 'MOTS',
      weight: 1,
      caseSensitive: false,
      options: optTexts.map((text, oIdx) => ({
        id: keys[oIdx]!,
        label: labels[oIdx]!,
        text,
        isCorrect: keys[oIdx] === ansRaw
      })),
      correctAnswer: ansRaw,
      explanation: explanation || undefined
    });
  });

  return { questions, issues };
}
