-- ============================================================================
-- EDU RACING CHAMPIONSHIP — INITIAL RELATIONAL SCHEMA (PostgreSQL / Supabase)
-- Migration: 001_initial_schema.sql
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. ROLES, USERS, PROFILES, TEACHER WORKSPACES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS roles (
  id SMALLINT PRIMARY KEY,
  code TEXT UNIQUE NOT NULL CHECK (code IN ('super_admin', 'teacher', 'student', 'guest')),
  description TEXT NOT NULL
);

INSERT INTO roles (id, code, description) VALUES
  (1, 'super_admin', 'Platform administrator with restricted system & moderation access'),
  (2, 'teacher', 'Educator managing question banks, games, classrooms, and reports'),
  (3, 'student', 'Learner playing solo/multiplayer races, homework, and tracking progress'),
  (4, 'guest', 'Session-scoped guest player joining permitted rooms via code/QR')
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_provider_id UUID UNIQUE, -- Maps to Supabase auth.users(id) when linked
  email TEXT UNIQUE,
  password_hash TEXT,
  role_code TEXT NOT NULL REFERENCES roles(code) DEFAULT 'student',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  is_suspended BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS profiles (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL,
  avatar_url TEXT,
  school_name TEXT,
  preferred_ui_lang TEXT NOT NULL DEFAULT 'id' CHECK (preferred_ui_lang IN ('id', 'en')),
  coins INTEGER NOT NULL DEFAULT 0 CHECK (coins >= 0),
  xp INTEGER NOT NULL DEFAULT 0 CHECK (xp >= 0),
  level INTEGER NOT NULL DEFAULT 1 CHECK (level >= 1),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS teacher_workspaces (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  school_name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (owner_user_id)
);

-- ----------------------------------------------------------------------------
-- 2. DYNAMIC CURRICULUM TAXONOMY (NO HARDCODED SUBJECTS)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS education_levels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  is_custom BOOLEAN NOT NULL DEFAULT FALSE,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS grade_levels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  education_level_id UUID NOT NULL REFERENCES education_levels(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  UNIQUE (education_level_id, name)
);

CREATE TABLE IF NOT EXISTS subjects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID REFERENCES teacher_workspaces(id) ON DELETE CASCADE, -- NULL = global catalog
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  is_custom BOOLEAN NOT NULL DEFAULT FALSE,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS topics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  grade_level_id UUID REFERENCES grade_levels(id) ON DELETE SET NULL,
  workspace_id UUID REFERENCES teacher_workspaces(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  subtopic TEXT,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS learning_objectives (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  topic_id UUID NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  code TEXT,
  description TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 3. QUESTION BANKS, VERSIONING & 16-TYPE QUESTIONS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS question_banks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID REFERENCES teacher_workspaces(id) ON DELETE CASCADE,
  author_id UUID REFERENCES users(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  education_level_id UUID REFERENCES education_levels(id) ON DELETE SET NULL,
  grade_level_id UUID REFERENCES grade_levels(id) ON DELETE SET NULL,
  subject_id UUID REFERENCES subjects(id) ON DELETE SET NULL,
  topic_id UUID REFERENCES topics(id) ON DELETE SET NULL,
  language TEXT NOT NULL DEFAULT 'id',
  visibility TEXT NOT NULL DEFAULT 'private' CHECK (visibility IN ('private', 'unlisted', 'shared', 'public')),
  current_version INTEGER NOT NULL DEFAULT 1,
  is_archived BOOLEAN NOT NULL DEFAULT FALSE,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS question_bank_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_bank_id UUID NOT NULL REFERENCES question_banks(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL,
  changelog TEXT,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (question_bank_id, version_number)
);

CREATE TABLE IF NOT EXISTS questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_bank_id UUID NOT NULL REFERENCES question_banks(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL DEFAULT 1,
  question_type TEXT NOT NULL CHECK (question_type IN (
    'multiple_choice', 'multiple_response', 'true_false', 'matching',
    'drag_and_drop', 'fill_in_blank', 'short_answer', 'sentence_arrangement',
    'picture_quiz', 'audio_listening', 'video_quiz', 'reading_comprehension',
    'math_equation', 'numerical', 'table_graph_interpretation', 'essay'
  )),
  prompt TEXT NOT NULL,
  stimulus_text TEXT,
  subtopic TEXT NOT NULL DEFAULT 'General',
  learning_objective_id UUID REFERENCES learning_objectives(id) ON DELETE SET NULL,
  difficulty TEXT NOT NULL DEFAULT 'intermediate' CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
  cognitive_level TEXT NOT NULL DEFAULT 'C2' CHECK (cognitive_level IN ('C1', 'C2', 'C3', 'C4', 'C5', 'C6')),
  cognitive_tier TEXT NOT NULL DEFAULT 'MOTS' CHECK (cognitive_tier IN ('LOTS', 'MOTS', 'HOTS')),
  is_literacy BOOLEAN NOT NULL DEFAULT FALSE,
  is_numeracy BOOLEAN NOT NULL DEFAULT FALSE,
  weight NUMERIC(6, 2) NOT NULL DEFAULT 1.00 CHECK (weight > 0),
  case_sensitive BOOLEAN NOT NULL DEFAULT FALSE,
  numerical_tolerance NUMERIC(10, 4),
  correct_answer JSONB NOT NULL,
  alternative_answers JSONB DEFAULT '[]'::jsonb,
  explanation TEXT,
  is_ai_generated BOOLEAN NOT NULL DEFAULT FALSE,
  teacher_verified BOOLEAN NOT NULL DEFAULT TRUE,
  is_archived BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS question_options (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  option_key TEXT NOT NULL, -- 'a', 'b', 'c', 'd', 'e', etc.
  label TEXT NOT NULL,      -- 'A', 'B', 'C', 'D', 'E'
  option_text TEXT NOT NULL,
  media_url TEXT,
  is_correct BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  UNIQUE (question_id, option_key)
);

CREATE TABLE IF NOT EXISTS question_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  asset_type TEXT NOT NULL CHECK (asset_type IN ('image', 'audio', 'video', 'table', 'chart')),
  storage_path TEXT NOT NULL,
  mime_type TEXT,
  alt_text TEXT,
  caption_text TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS shared_question_banks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_bank_id UUID NOT NULL REFERENCES question_banks(id) ON DELETE CASCADE,
  shared_with_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  permission TEXT NOT NULL DEFAULT 'read' CHECK (permission IN ('read', 'duplicate', 'edit')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (question_bank_id, shared_with_user_id)
);

-- ----------------------------------------------------------------------------
-- 4. VEHICLES, TRACKS, GAME TEMPLATES & CONFIGURATIONS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS vehicles (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  tagline TEXT NOT NULL,
  primary_color TEXT NOT NULL,
  accent_color TEXT NOT NULL,
  stats JSONB NOT NULL,
  is_unlocked_default BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tracks (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  biome TEXT NOT NULL,
  description TEXT NOT NULL,
  default_laps INTEGER NOT NULL DEFAULT 3,
  length_meters INTEGER NOT NULL,
  checkpoint_count INTEGER NOT NULL,
  theme_config JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS game_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  default_config JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS game_configurations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID REFERENCES teacher_workspaces(id) ON DELETE CASCADE,
  author_id UUID REFERENCES users(id) ON DELETE SET NULL,
  question_bank_id UUID REFERENCES question_banks(id) ON DELETE SET NULL,
  template_id UUID REFERENCES game_templates(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  thumbnail_url TEXT,
  track_id TEXT REFERENCES tracks(id) DEFAULT 'neon-metropolis',
  default_vehicle_id TEXT REFERENCES vehicles(id) DEFAULT 'thunder-gt',
  game_mode TEXT NOT NULL DEFAULT 'learning_race',
  quiz_mechanism TEXT NOT NULL DEFAULT 'checkpoint_challenge',
  laps INTEGER NOT NULL DEFAULT 3 CHECK (laps BETWEEN 1 AND 20),
  duration_seconds INTEGER NOT NULL DEFAULT 300 CHECK (duration_seconds >= 30),
  question_count INTEGER NOT NULL DEFAULT 10 CHECK (question_count >= 1),
  question_timer_seconds INTEGER NOT NULL DEFAULT 25 CHECK (question_timer_seconds >= 5),
  assessment_rules JSONB NOT NULL,
  visibility TEXT NOT NULL DEFAULT 'private' CHECK (visibility IN ('private', 'unlisted', 'shared', 'public')),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  current_version INTEGER NOT NULL DEFAULT 1,
  share_slug TEXT UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS game_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  game_configuration_id UUID NOT NULL REFERENCES game_configurations(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL,
  snapshot_payload JSONB NOT NULL,
  published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (game_configuration_id, version_number)
);

-- ----------------------------------------------------------------------------
-- 5. PERMANENT CLASSROOMS, TEAMS & MEMBERS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS classrooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES teacher_workspaces(id) ON DELETE CASCADE,
  teacher_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  class_code TEXT UNIQUE NOT NULL,
  education_level_id UUID REFERENCES education_levels(id) ON DELETE SET NULL,
  grade_level_id UUID REFERENCES grade_levels(id) ON DELETE SET NULL,
  is_archived BOOLEAN NOT NULL DEFAULT FALSE,
  privacy_hide_public_leaderboard BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS classroom_teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  classroom_id UUID NOT NULL REFERENCES classrooms(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  color_hex TEXT NOT NULL DEFAULT '#2563EB',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS classroom_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  classroom_id UUID NOT NULL REFERENCES classrooms(id) ON DELETE CASCADE,
  student_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  team_id UUID REFERENCES classroom_teams(id) ON DELETE SET NULL,
  student_identifier TEXT,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (classroom_id, student_user_id)
);

-- ----------------------------------------------------------------------------
-- 6. MULTIPLAYER ROOMS, GAME SESSIONS, SNAPSHOTS & ANSWERS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS multiplayer_rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_code TEXT UNIQUE NOT NULL,
  host_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  game_configuration_id UUID REFERENCES game_configurations(id) ON DELETE SET NULL,
  classroom_id UUID REFERENCES classrooms(id) ON DELETE SET NULL,
  mode TEXT NOT NULL DEFAULT 'multiplayer',
  is_public BOOLEAN NOT NULL DEFAULT FALSE,
  is_locked BOOLEAN NOT NULL DEFAULT FALSE,
  max_players INTEGER NOT NULL DEFAULT 40,
  status TEXT NOT NULL DEFAULT 'lobby' CHECK (status IN ('lobby', 'countdown', 'racing', 'paused', 'finished', 'closed')),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '6 hours'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS game_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID REFERENCES multiplayer_rooms(id) ON DELETE SET NULL,
  game_configuration_id UUID REFERENCES game_configurations(id) ON DELETE SET NULL,
  game_version INTEGER NOT NULL DEFAULT 1,
  question_bank_version INTEGER NOT NULL DEFAULT 1,
  assessment_rules_snapshot JSONB NOT NULL,
  track_id TEXT REFERENCES tracks(id),
  mode TEXT NOT NULL,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ended_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'aborted'))
);

CREATE TABLE IF NOT EXISTS match_players (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES game_sessions(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  guest_session_token_hash TEXT,
  nickname TEXT NOT NULL,
  vehicle_id TEXT REFERENCES vehicles(id) DEFAULT 'thunder-gt',
  team_id UUID REFERENCES classroom_teams(id) ON DELETE SET NULL,
  finish_rank INTEGER,
  finish_time_ms INTEGER,
  completion_ratio NUMERIC(5, 4) NOT NULL DEFAULT 0,
  connection_status TEXT NOT NULL DEFAULT 'connected' CHECK (connection_status IN ('connected', 'disconnected', 'reconnected')),
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS match_question_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES game_sessions(id) ON DELETE CASCADE,
  source_question_id UUID REFERENCES questions(id) ON DELETE SET NULL,
  sequence_order INTEGER NOT NULL,
  question_payload JSONB NOT NULL, -- Immutable snapshot of prompt, options, answer key, weight
  UNIQUE (session_id, sequence_order)
);

CREATE TABLE IF NOT EXISTS student_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES game_sessions(id) ON DELETE CASCADE,
  match_player_id UUID NOT NULL REFERENCES match_players(id) ON DELETE CASCADE,
  snapshot_question_id UUID NOT NULL REFERENCES match_question_snapshots(id) ON DELETE CASCADE,
  submitted_answer JSONB NOT NULL,
  is_correct BOOLEAN NOT NULL DEFAULT FALSE,
  credit_ratio NUMERIC(5, 4) NOT NULL DEFAULT 0,
  earned_weight NUMERIC(6, 2) NOT NULL DEFAULT 0,
  max_weight NUMERIC(6, 2) NOT NULL DEFAULT 1,
  response_time_ms INTEGER NOT NULL DEFAULT 0,
  requires_manual_review BOOLEAN NOT NULL DEFAULT FALSE,
  answered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (match_player_id, snapshot_question_id)
);

CREATE TABLE IF NOT EXISTS assessment_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES game_sessions(id) ON DELETE CASCADE,
  match_player_id UUID NOT NULL REFERENCES match_players(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  academic_score NUMERIC(6, 2) NOT NULL DEFAULT 0,
  race_score NUMERIC(6, 2) NOT NULL DEFAULT 0,
  championship_score NUMERIC(6, 2) NOT NULL DEFAULT 0,
  passed_mastery BOOLEAN NOT NULL DEFAULT FALSE,
  reward_idempotency_key TEXT UNIQUE,
  coins_awarded INTEGER NOT NULL DEFAULT 0,
  xp_awarded INTEGER NOT NULL DEFAULT 0,
  calculated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (session_id, match_player_id)
);

-- ----------------------------------------------------------------------------
-- 7. HOMEWORK & ASSIGNMENTS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES teacher_workspaces(id) ON DELETE CASCADE,
  classroom_id UUID NOT NULL REFERENCES classrooms(id) ON DELETE CASCADE,
  game_configuration_id UUID NOT NULL REFERENCES game_configurations(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  starts_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  due_at TIMESTAMPTZ NOT NULL,
  max_attempts INTEGER NOT NULL DEFAULT 3 CHECK (max_attempts >= 1),
  min_pass_score NUMERIC(5, 2) NOT NULL DEFAULT 75,
  grading_policy TEXT NOT NULL DEFAULT 'highest' CHECK (grading_policy IN ('first', 'latest', 'highest', 'average')),
  duration_limit_seconds INTEGER,
  share_code TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS assignment_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id UUID NOT NULL REFERENCES assignments(id) ON DELETE CASCADE,
  student_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  session_id UUID REFERENCES game_sessions(id) ON DELETE SET NULL,
  attempt_number INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('not_started', 'in_progress', 'submitted', 'completed', 'late', 'expired')),
  academic_score NUMERIC(6, 2),
  championship_score NUMERIC(6, 2),
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  submitted_at TIMESTAMPTZ,
  UNIQUE (assignment_id, student_user_id, attempt_number)
);

-- ----------------------------------------------------------------------------
-- 8. ACHIEVEMENTS, CERTIFICATES, SETTINGS, BRANDING & AUDIT LOGS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS achievements (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL,
  reward_coins INTEGER NOT NULL DEFAULT 50,
  reward_xp INTEGER NOT NULL DEFAULT 100
);

CREATE TABLE IF NOT EXISTS user_achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  achievement_id TEXT NOT NULL REFERENCES achievements(id) ON DELETE CASCADE,
  idempotency_key TEXT UNIQUE NOT NULL,
  unlocked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, achievement_id)
);

CREATE TABLE IF NOT EXISTS certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  certificate_code TEXT UNIQUE NOT NULL,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  session_id UUID REFERENCES game_sessions(id) ON DELETE SET NULL,
  student_name TEXT NOT NULL,
  school_name TEXT,
  teacher_name TEXT,
  subject_name TEXT NOT NULL,
  topic_name TEXT NOT NULL,
  competition_name TEXT NOT NULL,
  academic_score NUMERIC(6, 2) NOT NULL,
  championship_score NUMERIC(6, 2),
  issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_settings (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  graphics_quality TEXT NOT NULL DEFAULT 'auto',
  accessibility JSONB NOT NULL DEFAULT '{}'::jsonb,
  controls JSONB NOT NULL DEFAULT '{}'::jsonb,
  audio JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS branding_settings (
  workspace_id UUID PRIMARY KEY REFERENCES teacher_workspaces(id) ON DELETE CASCADE,
  school_name TEXT,
  teacher_display_name TEXT,
  logo_url TEXT,
  competition_title TEXT,
  banner_url TEXT,
  accent_color TEXT DEFAULT '#2563EB',
  theme_preset TEXT NOT NULL DEFAULT 'neon_racing',
  intro_text TEXT,
  outro_text TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id BIGSERIAL PRIMARY KEY,
  actor_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  ip_address INET,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 9. INDEXES
-- ----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_question_banks_workspace ON question_banks(workspace_id) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_questions_bank ON questions(question_bank_id) WHERE is_archived = FALSE;
CREATE INDEX IF NOT EXISTS idx_game_configs_workspace ON game_configurations(workspace_id);
CREATE INDEX IF NOT EXISTS idx_game_configs_public ON game_configurations(visibility, status);
CREATE INDEX IF NOT EXISTS idx_classrooms_teacher ON classrooms(teacher_id);
CREATE INDEX IF NOT EXISTS idx_rooms_code ON multiplayer_rooms(room_code);
CREATE INDEX IF NOT EXISTS idx_sessions_config ON game_sessions(game_configuration_id);
CREATE INDEX IF NOT EXISTS idx_match_players_session ON match_players(session_id);
CREATE INDEX IF NOT EXISTS idx_student_answers_player ON student_answers(match_player_id);
CREATE INDEX IF NOT EXISTS idx_assessment_results_user ON assessment_results(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_actor_time ON audit_logs(actor_user_id, created_at DESC);

-- ----------------------------------------------------------------------------
-- 10. UPDATED_AT TRIGGER & ROW LEVEL SECURITY (RLS) FOUNDATION
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_profiles_updated BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_workspaces_updated BEFORE UPDATE ON teacher_workspaces FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_question_banks_updated BEFORE UPDATE ON question_banks FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_questions_updated BEFORE UPDATE ON questions FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_game_configs_updated BEFORE UPDATE ON game_configurations FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_classrooms_updated BEFORE UPDATE ON classrooms FOR EACH ROW EXECUTE FUNCTION set_updated_at();

ALTER TABLE teacher_workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE question_banks ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE game_configurations ENABLE ROW LEVEL SECURITY;
ALTER TABLE classrooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE assessment_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE certificates ENABLE ROW LEVEL SECURITY;

-- Note: When running via Supabase Auth, auth.uid() maps to users.auth_provider_id.
-- Backend service role bypasses RLS only after enforcing RBAC & workspace checks in Express middleware.
CREATE POLICY workspace_owner_isolation ON teacher_workspaces
  USING (owner_user_id IN (SELECT id FROM users WHERE auth_provider_id = auth.uid()));

CREATE POLICY question_bank_access ON question_banks
  FOR SELECT
  USING (
    visibility = 'public'
    OR author_id IN (SELECT id FROM users WHERE auth_provider_id = auth.uid())
    OR id IN (
      SELECT question_bank_id FROM shared_question_banks
      WHERE shared_with_user_id IN (SELECT id FROM users WHERE auth_provider_id = auth.uid())
    )
  );

CREATE POLICY student_own_results ON assessment_results
  FOR SELECT
  USING (user_id IN (SELECT id FROM users WHERE auth_provider_id = auth.uid()));
