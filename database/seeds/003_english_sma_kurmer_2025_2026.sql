-- ============================================================================
-- EDU RACING CHAMPIONSHIP — SMA ENGLISH KURIKULUM MERDEKA 2025/2026 SEED
-- Covers Kelas X (5 Kurmer topics), Kelas XI Wajib Kurmer (5 topics),
-- and Kelas XII Wajib Kurmer (4 topics).
-- Seed: 003_english_sma_kurmer_2025_2026.sql
-- ============================================================================

INSERT INTO topics (id, subject_id, grade_level_id, workspace_id, title, subtopic, description) VALUES
  -- Kelas X (Kurmer 2025/2026)
  ('d0000000-0000-4000-8000-000000000101', 'c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000010', NULL, 'Descriptive Text', 'Describing People, Places & Cultural Landmarks', 'Kurmer 2025/2026 Grade X'),
  ('d0000000-0000-4000-8000-000000000102', 'c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000010', NULL, 'Recount Text', 'Personal Experiences & Historical Events', 'Kurmer 2025/2026 Grade X'),
  ('d0000000-0000-4000-8000-000000000103', 'c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000010', NULL, 'Procedure Text', 'Recipes, Manuals & Healthy Living Tips', 'Kurmer 2025/2026 Grade X'),
  ('d0000000-0000-4000-8000-000000000104', 'c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000010', NULL, 'Analytical Exposition Text', 'Persuasive Arguments on School & Tech Issues', 'Kurmer 2025/2026 Grade X'),
  ('d0000000-0000-4000-8000-000000000105', 'c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000010', NULL, 'Narrative Text (Fairy Tale / Fractured Story)', 'Classic Fairy Tales & Fractured Retellings', 'Kurmer 2025/2026 Grade X'),

  -- Kelas XI (Wajib Kurmer 2025/2026)
  ('d0000000-0000-4000-8000-000000000201', 'c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000011', NULL, 'Asking and Giving Opinion; Agree / Disagree', 'Academic & Everyday Discussions', 'Wajib Kurmer 2025/2026 Grade XI'),
  ('d0000000-0000-4000-8000-000000000202', 'c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000011', NULL, 'Descriptive Text', 'Detailed Environmental & Heritage Descriptions', 'Wajib Kurmer 2025/2026 Grade XI'),
  ('d0000000-0000-4000-8000-000000000203', 'c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000011', NULL, 'Analytical Exposition', 'Digital Literacy, Health & Environmental Policy', 'Wajib Kurmer 2025/2026 Grade XI'),
  ('d0000000-0000-4000-8000-000000000204', 'c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000011', NULL, 'Narrative Text (Legend)', 'Indonesian & World Folklore Legends', 'Wajib Kurmer 2025/2026 Grade XI'),
  ('d0000000-0000-4000-8000-000000000205', 'c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000011', NULL, 'Procedure Text', 'Technical Manuals, Digital Guides & Eco-Actions', 'Wajib Kurmer 2025/2026 Grade XI'),

  -- Kelas XII (Wajib Kurmer 2025/2026)
  ('d0000000-0000-4000-8000-000000000301', 'c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000012', NULL, 'Narrative Text (Fable)', 'Animal Allegories & Moral Wisdom', 'Wajib Kurmer 2025/2026 Grade XII'),
  ('d0000000-0000-4000-8000-000000000302', 'c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000012', NULL, 'Analytical Exposition Text', 'University Readiness, AI Ethics & Sustainability', 'Wajib Kurmer 2025/2026 Grade XII'),
  ('d0000000-0000-4000-8000-000000000303', 'c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000012', NULL, 'Hortatory Exposition', 'Persuasive Advocacy & Action Recommendations', 'Wajib Kurmer 2025/2026 Grade XII'),
  ('d0000000-0000-4000-8000-000000000304', 'c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000012', NULL, 'Discussion Text', 'Balanced Two-Sided Debates on Modern Issues', 'Wajib Kurmer 2025/2026 Grade XII')
ON CONFLICT (id) DO NOTHING;

INSERT INTO question_banks (id, title, description, education_level_id, grade_level_id, subject_id, topic_id, language, visibility, current_version) VALUES
  ('e0000000-0000-4000-8000-000000000101', 'Kelas X — Descriptive Text (Kurmer 2025/2026)', 'Auto-generated bank for Grade X Descriptive Text', 'a0000000-0000-4000-8000-000000000005', 'b0000000-0000-4000-8000-000000000010', 'c0000000-0000-4000-8000-000000000001', 'd0000000-0000-4000-8000-000000000101', 'en', 'public', 1),
  ('e0000000-0000-4000-8000-000000000102', 'Kelas X — Recount Text (Kurmer 2025/2026)', 'Auto-generated bank for Grade X Recount Text', 'a0000000-0000-4000-8000-000000000005', 'b0000000-0000-4000-8000-000000000010', 'c0000000-0000-4000-8000-000000000001', 'd0000000-0000-4000-8000-000000000102', 'en', 'public', 1),
  ('e0000000-0000-4000-8000-000000000103', 'Kelas X — Procedure Text (Kurmer 2025/2026)', 'Auto-generated bank for Grade X Procedure Text', 'a0000000-0000-4000-8000-000000000005', 'b0000000-0000-4000-8000-000000000010', 'c0000000-0000-4000-8000-000000000001', 'd0000000-0000-4000-8000-000000000103', 'en', 'public', 1),
  ('e0000000-0000-4000-8000-000000000104', 'Kelas X — Analytical Exposition Text (Kurmer 2025/2026)', 'Auto-generated bank for Grade X Analytical Exposition', 'a0000000-0000-4000-8000-000000000005', 'b0000000-0000-4000-8000-000000000010', 'c0000000-0000-4000-8000-000000000001', 'd0000000-0000-4000-8000-000000000104', 'en', 'public', 1),
  ('e0000000-0000-4000-8000-000000000105', 'Kelas X — Narrative Text: Fairy Tale / Fractured Story (Kurmer 2025/2026)', 'Auto-generated bank for Grade X Narrative Fractured Story', 'a0000000-0000-4000-8000-000000000005', 'b0000000-0000-4000-8000-000000000010', 'c0000000-0000-4000-8000-000000000001', 'd0000000-0000-4000-8000-000000000105', 'en', 'public', 1),

  ('e0000000-0000-4000-8000-000000000201', 'Kelas XI — Asking & Giving Opinion; Agree/Disagree (Wajib Kurmer)', 'Auto-generated bank for Grade XI Opinion & Agreement', 'a0000000-0000-4000-8000-000000000005', 'b0000000-0000-4000-8000-000000000011', 'c0000000-0000-4000-8000-000000000001', 'd0000000-0000-4000-8000-000000000201', 'en', 'public', 1),
  ('e0000000-0000-4000-8000-000000000202', 'Kelas XI — Descriptive Text (Wajib Kurmer)', 'Auto-generated bank for Grade XI Descriptive Text', 'a0000000-0000-4000-8000-000000000005', 'b0000000-0000-4000-8000-000000000011', 'c0000000-0000-4000-8000-000000000001', 'd0000000-0000-4000-8000-000000000202', 'en', 'public', 1),
  ('e0000000-0000-4000-8000-000000000203', 'Kelas XI — Analytical Exposition (Wajib Kurmer)', 'Auto-generated bank for Grade XI Analytical Exposition', 'a0000000-0000-4000-8000-000000000005', 'b0000000-0000-4000-8000-000000000011', 'c0000000-0000-4000-8000-000000000001', 'd0000000-0000-4000-8000-000000000203', 'en', 'public', 1),
  ('e0000000-0000-4000-8000-000000000204', 'Kelas XI — Narrative Text: Legend (Wajib Kurmer)', 'Auto-generated bank for Grade XI Narrative Legend', 'a0000000-0000-4000-8000-000000000005', 'b0000000-0000-4000-8000-000000000011', 'c0000000-0000-4000-8000-000000000001', 'd0000000-0000-4000-8000-000000000204', 'en', 'public', 1),
  ('e0000000-0000-4000-8000-000000000205', 'Kelas XI — Procedure Text (Wajib Kurmer)', 'Auto-generated bank for Grade XI Procedure Text', 'a0000000-0000-4000-8000-000000000005', 'b0000000-0000-4000-8000-000000000011', 'c0000000-0000-4000-8000-000000000001', 'd0000000-0000-4000-8000-000000000205', 'en', 'public', 1),

  ('e0000000-0000-4000-8000-000000000301', 'Kelas XII — Narrative Text: Fable (Wajib Kurmer)', 'Auto-generated bank for Grade XII Narrative Fable', 'a0000000-0000-4000-8000-000000000005', 'b0000000-0000-4000-8000-000000000012', 'c0000000-0000-4000-8000-000000000001', 'd0000000-0000-4000-8000-000000000301', 'en', 'public', 1),
  ('e0000000-0000-4000-8000-000000000302', 'Kelas XII — Analytical Exposition Text (Wajib Kurmer)', 'Auto-generated bank for Grade XII Analytical Exposition', 'a0000000-0000-4000-8000-000000000005', 'b0000000-0000-4000-8000-000000000012', 'c0000000-0000-4000-8000-000000000001', 'd0000000-0000-4000-8000-000000000302', 'en', 'public', 1),
  ('e0000000-0000-4000-8000-000000000303', 'Kelas XII — Hortatory Exposition (Wajib Kurmer)', 'Auto-generated bank for Grade XII Hortatory Exposition', 'a0000000-0000-4000-8000-000000000005', 'b0000000-0000-4000-8000-000000000012', 'c0000000-0000-4000-8000-000000000001', 'd0000000-0000-4000-8000-000000000303', 'en', 'public', 1),
  ('e0000000-0000-4000-8000-000000000304', 'Kelas XII — Discussion Text (Wajib Kurmer)', 'Auto-generated bank for Grade XII Discussion Text', 'a0000000-0000-4000-8000-000000000005', 'b0000000-0000-4000-8000-000000000012', 'c0000000-0000-4000-8000-000000000001', 'd0000000-0000-4000-8000-000000000304', 'en', 'public', 1)
ON CONFLICT (id) DO NOTHING;
