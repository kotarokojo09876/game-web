import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

describe('Database migration and seed integrity', () => {
  const rootDir = resolve(process.cwd());

  it('migration 001_initial_schema.sql defines core tables and RLS', () => {
    const sql = readFileSync(resolve(rootDir, 'database/migrations/001_initial_schema.sql'), 'utf-8');
    const requiredTables = [
      'users',
      'profiles',
      'roles',
      'teacher_workspaces',
      'question_banks',
      'questions',
      'game_configurations',
      'classrooms',
      'multiplayer_rooms',
      'game_sessions',
      'match_question_snapshots',
      'student_answers',
      'assessment_results',
      'assignments',
      'certificates',
      'audit_logs'
    ];
    for (const table of requiredTables) {
      expect(sql).toContain(`CREATE TABLE IF NOT EXISTS ${table}`);
    }
    expect(sql).toContain('ENABLE ROW LEVEL SECURITY');
  });

  it('seed 002_english_x_conditional_sentences.sql contains 30 balanced Conditional Sentences items', () => {
    const seedSql = readFileSync(
      resolve(rootDir, 'database/seeds/002_english_x_conditional_sentences.sql'),
      'utf-8'
    );
    const idMatches = seedSql.match(/f0000000-0000-4000-8000-0000000000\d{2}/g) ?? [];
    const uniqueIds = new Set(idMatches);
    expect(uniqueIds.size).toBe(30);
    expect(seedSql).toContain('Zero Conditional');
    expect(seedSql).toContain('First Conditional');
    expect(seedSql).toContain('Second Conditional');
    expect(seedSql).toContain('Third Conditional');
  });
});
