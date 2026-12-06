import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import type {
  AssessmentRules,
  GameMode,
  QuestionPayload,
  QuizMechanism,
  TrackId,
  UserRole,
  VehicleId
} from '@edu-racing/shared';
import { hashPassword } from '../auth/cryptoAuth.js';
import {
  ALL_ENGLISH_SMA_BANKS,
  INITIAL_EDUCATION_LEVELS,
  INITIAL_GRADE_LEVELS,
  INITIAL_SUBJECTS
} from '../data/seedCatalog.js';

export interface StoredUser {
  id: string;
  email: string;
  passwordHash: string;
  displayName: string;
  role: UserRole;
  workspaceId: string | null;
  isSuspended: boolean;
  coins: number;
  xp: number;
  unlockedAchievements: string[];
  createdAt: string;
}

export interface StoredTopic {
  id: string;
  subjectId: string;
  gradeLevelId: string;
  workspaceId: string | null;
  title: string;
  subtopic: string;
  description: string;
  kurmerTag: string;
}

export interface StoredQuestionBank {
  id: string;
  workspaceId: string | null;
  authorId: string | null;
  title: string;
  description: string;
  educationLevelId: string;
  gradeLevelId: string;
  subjectId: string;
  topicId: string;
  language: 'id' | 'en';
  visibility: 'private' | 'unlisted' | 'shared' | 'public';
  version: number;
  isArchived: boolean;
  questions: QuestionPayload[];
  createdAt: string;
  updatedAt: string;
}

export interface StoredGameConfig {
  id: string;
  workspaceId: string | null;
  authorId: string | null;
  authorName: string;
  title: string;
  description: string;
  educationLevelId: string;
  gradeLevelId: string;
  subjectId: string;
  topicId: string;
  questionBankId: string;
  trackId: TrackId;
  vehicleId: VehicleId;
  gameMode: GameMode;
  quizMechanism: QuizMechanism;
  laps: number;
  durationSeconds: number;
  questionCount: number;
  questionTimerSeconds: number;
  assessmentRules: AssessmentRules;
  visibility: 'private' | 'unlisted' | 'shared' | 'public';
  status: 'draft' | 'published' | 'archived';
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface StoredClassroom {
  id: string;
  workspaceId: string;
  teacherId: string;
  name: string;
  classCode: string;
  gradeName: string;
  studentIds: string[];
  teams: Array<{ id: string; name: string; colorHex: string; memberIds: string[] }>;
  hidePublicLeaderboard: boolean;
  isArchived: boolean;
  createdAt: string;
}

export interface StoredAssignment {
  id: string;
  workspaceId: string;
  classroomId: string;
  gameConfigId: string;
  title: string;
  startsAt: string;
  dueAt: string;
  maxAttempts: number;
  minPassScore: number;
  gradingPolicy: 'first' | 'latest' | 'highest' | 'average';
  shareCode: string;
  createdAt: string;
}

export interface StoredAttemptResult {
  id: string;
  sessionId: string;
  assignmentId: string | null;
  gameConfigId: string;
  classroomId: string | null;
  userId: string | null;
  nickname: string;
  teamId: string | null;
  academicScore: number;
  raceScore: number;
  championshipScore: number;
  finishRank: number | null;
  passedMastery: boolean;
  answers: Array<{
    questionId: string;
    isCorrect: boolean;
    creditRatio: number;
    earnedWeight: number;
    maxWeight: number;
    responseTimeMs: number;
    submittedOptionId?: string;
  }>;
  recordedAt: string;
}

export interface StoredCertificate {
  id: string;
  certificateCode: string;
  userId: string | null;
  studentName: string;
  schoolName: string;
  teacherName: string;
  subjectName: string;
  topicName: string;
  competitionName: string;
  academicScore: number;
  championshipScore: number;
  issuedAt: string;
}

export interface BrandingConfig {
  workspaceId: string;
  schoolName: string;
  teacherDisplayName: string;
  competitionTitle: string;
  accentColor: string;
  themePreset: string;
  introText: string;
  outroText: string;
}

export interface AuditLogEntry {
  id: string;
  actorUserId: string | null;
  action: string;
  resourceType: string;
  resourceId: string;
  createdAt: string;
}

export interface PersistedDatabase {
  schemaVersion: number;
  users: StoredUser[];
  educationLevels: Array<{ id: string; code: string; name: string; isCustom: boolean }>;
  gradeLevels: Array<{ id: string; educationLevelId: string; name: string; sortOrder: number }>;
  subjects: Array<{ id: string; code: string; name: string; isCustom: boolean; workspaceId?: string | null }>;
  topics: StoredTopic[];
  questionBanks: StoredQuestionBank[];
  gameConfigs: StoredGameConfig[];
  classrooms: StoredClassroom[];
  assignments: StoredAssignment[];
  matchResults: StoredAttemptResult[];
  certificates: StoredCertificate[];
  brandings: BrandingConfig[];
  auditLogs: AuditLogEntry[];
  maintenanceMode: boolean;
}

function buildInitialSeedStore(): PersistedDatabase {
  const now = new Date().toISOString();
  const demoTeacherId = '10000000-0000-4000-8000-000000000001';
  const demoTeacherWorkspace = '20000000-0000-4000-8000-000000000001';
  const demoStudentId = '10000000-0000-4000-8000-000000000002';
  const demoAdminId = '10000000-0000-4000-8000-000000000003';

  const gradeIdMap: Record<string, string> = {
    'Kelas X': 'b0000000-0000-4000-8000-000000000010',
    'Kelas XI': 'b0000000-0000-4000-8000-000000000011',
    'Kelas XII': 'b0000000-0000-4000-8000-000000000012'
  };

  const topics: StoredTopic[] = [];
  const questionBanks: StoredQuestionBank[] = [];
  const gameConfigs: StoredGameConfig[] = [];

  for (const bank of ALL_ENGLISH_SMA_BANKS) {
    const gradeLevelId = gradeIdMap[bank.gradeName]!;
    topics.push({
      id: bank.topicId,
      subjectId: 'c0000000-0000-4000-8000-000000000001',
      gradeLevelId,
      workspaceId: null,
      title: bank.title,
      subtopic: bank.subtopic,
      description: bank.description,
      kurmerTag: bank.kurmerTag
    });

    questionBanks.push({
      id: bank.bankId,
      workspaceId: null,
      authorId: demoTeacherId,
      title: `${bank.gradeName} — ${bank.title}`,
      description: bank.description,
      educationLevelId: 'a0000000-0000-4000-8000-000000000005',
      gradeLevelId,
      subjectId: 'c0000000-0000-4000-8000-000000000001',
      topicId: bank.topicId,
      language: 'en',
      visibility: 'public',
      version: 1,
      isArchived: false,
      questions: bank.questions,
      createdAt: now,
      updatedAt: now
    });

    gameConfigs.push({
      id: bank.bankId.replace(/^e/, 'a'),
      workspaceId: null,
      authorId: demoTeacherId,
      authorName: 'English Kurmer Curriculum Team',
      title: `${bank.gradeName}: ${bank.title}`,
      description: bank.description,
      educationLevelId: 'a0000000-0000-4000-8000-000000000005',
      gradeLevelId,
      subjectId: 'c0000000-0000-4000-8000-000000000001',
      topicId: bank.topicId,
      questionBankId: bank.bankId,
      trackId: bank.recommendedTrackId,
      vehicleId: 'thunder-gt',
      gameMode: 'learning_race',
      quizMechanism: 'checkpoint_challenge',
      laps: 2,
      durationSeconds: 300,
      questionCount: bank.questions.length,
      questionTimerSeconds: 25,
      assessmentRules: {
        academicWeight: 70,
        raceWeight: 30,
        masteryThreshold: 75,
        randomizeQuestions: true,
        randomizeAnswers: true,
        showFeedback: true,
        showExplanation: true,
        equalPerformanceMode: true,
        academicOnlyMode: false
      },
      visibility: 'public',
      status: 'published',
      version: 1,
      createdAt: now,
      updatedAt: now
    });
  }

  return {
    schemaVersion: 1,
    users: [
      {
        id: demoTeacherId,
        email: 'teacher@eduracing.local',
        passwordHash: hashPassword('Teacher123!'),
        displayName: 'Guru Bahasa Inggris',
        role: 'teacher',
        workspaceId: demoTeacherWorkspace,
        isSuspended: false,
        coins: 500,
        xp: 1200,
        unlockedAchievements: [],
        createdAt: now
      },
      {
        id: demoStudentId,
        email: 'student@eduracing.local',
        passwordHash: hashPassword('Student123!'),
        displayName: 'Siswa Juara X-1',
        role: 'student',
        workspaceId: null,
        isSuspended: false,
        coins: 150,
        xp: 300,
        unlockedAchievements: [],
        createdAt: now
      },
      {
        id: demoAdminId,
        email: 'admin@eduracing.local',
        passwordHash: hashPassword('Admin123!'),
        displayName: 'Super Administrator',
        role: 'super_admin',
        workspaceId: null,
        isSuspended: false,
        coins: 0,
        xp: 0,
        unlockedAchievements: [],
        createdAt: now
      }
    ],
    educationLevels: [...INITIAL_EDUCATION_LEVELS],
    gradeLevels: [...INITIAL_GRADE_LEVELS],
    subjects: [...INITIAL_SUBJECTS],
    topics,
    questionBanks,
    gameConfigs,
    classrooms: [
      {
        id: '40000000-0000-4000-8000-000000000001',
        workspaceId: demoTeacherWorkspace,
        teacherId: demoTeacherId,
        name: 'X-Merdeka 1 (Bahasa Inggris)',
        classCode: 'ENG-X1',
        gradeName: 'Kelas X',
        studentIds: [demoStudentId],
        teams: [
          { id: 'team-alpha', name: 'Tim Alpha', colorHex: '#2563EB', memberIds: [demoStudentId] },
          { id: 'team-cyan', name: 'Tim Cyan', colorHex: '#06B6D4', memberIds: [] }
        ],
        hidePublicLeaderboard: false,
        isArchived: false,
        createdAt: now
      }
    ],
    assignments: [],
    matchResults: [],
    certificates: [],
    brandings: [
      {
        workspaceId: demoTeacherWorkspace,
        schoolName: 'SMA Merdeka Nusantara',
        teacherDisplayName: 'Guru Bahasa Inggris',
        competitionTitle: 'English Kurmer Championship 2025/2026',
        accentColor: '#2563EB',
        themePreset: 'neon_racing',
        introText: 'Jawab soal dengan cermat untuk melaju dengan Nitro!',
        outroText: 'Terima kasih telah berkompetisi dengan jujur dan sportif.'
      }
    ],
    auditLogs: [],
    maintenanceMode: false
  };
}

export class PersistentStore {
  private readonly filePath: string;
  private data: PersistedDatabase;

  constructor(customFilePath?: string) {
    this.filePath =
      customFilePath ?? resolve(process.cwd(), 'data/edu-racing-store.json');
    this.data = this.loadOrInit();
  }

  private loadOrInit(): PersistedDatabase {
    if (existsSync(this.filePath)) {
      try {
        const raw = readFileSync(this.filePath, 'utf8');
        const parsed = JSON.parse(raw) as PersistedDatabase;
        if (parsed && typeof parsed.schemaVersion === 'number' && Array.isArray(parsed.questionBanks)) {
          return parsed;
        }
      } catch {
        // Fallback to fresh seed if corrupted
      }
    }
    const seeded = buildInitialSeedStore();
    this.persist(seeded);
    return seeded;
  }

  private persist(target: PersistedDatabase = this.data): void {
    const dir = dirname(this.filePath);
    if (!existsSync(dir)) {
      mkdirSync(dir, { recursive: true });
    }
    const tmp = `${this.filePath}.${randomUUID()}.tmp`;
    writeFileSync(tmp, JSON.stringify(target, null, 2), 'utf8');
    renameSync(tmp, this.filePath);
  }

  get state(): PersistedDatabase {
    return this.data;
  }

  save(): void {
    this.persist();
  }

  replaceAllForRestore(next: PersistedDatabase): void {
    this.data = next;
    this.persist();
  }

  appendAudit(actorUserId: string | null, action: string, resourceType: string, resourceId: string): void {
    this.data.auditLogs.unshift({
      id: randomUUID(),
      actorUserId,
      action,
      resourceType,
      resourceId,
      createdAt: new Date().toISOString()
    });
    if (this.data.auditLogs.length > 500) {
      this.data.auditLogs.length = 500;
    }
    this.persist();
  }
}
