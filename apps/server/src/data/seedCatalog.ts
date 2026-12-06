import { CONDITIONAL_SENTENCES_BANK } from './conditionalSeed.js';
import { KURMER_CLASS_X_BANKS, type SeedTopicBank } from './kurmerSeedX.js';
import { KURMER_CLASS_XI_BANKS } from './kurmerSeedXI.js';
import { KURMER_CLASS_XII_BANKS } from './kurmerSeedXII.js';

export const ALL_ENGLISH_SMA_BANKS: SeedTopicBank[] = [
  ...KURMER_CLASS_X_BANKS,
  CONDITIONAL_SENTENCES_BANK,
  ...KURMER_CLASS_XI_BANKS,
  ...KURMER_CLASS_XII_BANKS
];

export const INITIAL_EDUCATION_LEVELS = [
  { id: 'a0000000-0000-4000-8000-000000000001', code: 'PAUD', name: 'PAUD', isCustom: false },
  { id: 'a0000000-0000-4000-8000-000000000002', code: 'TK', name: 'TK', isCustom: false },
  { id: 'a0000000-0000-4000-8000-000000000003', code: 'SD', name: 'SD / MI', isCustom: false },
  { id: 'a0000000-0000-4000-8000-000000000004', code: 'SMP', name: 'SMP / MTs', isCustom: false },
  { id: 'a0000000-0000-4000-8000-000000000005', code: 'SMA', name: 'SMA / MA / SMK', isCustom: false },
  { id: 'a0000000-0000-4000-8000-000000000007', code: 'PT', name: 'Perguruan Tinggi', isCustom: false }
];

export const INITIAL_GRADE_LEVELS = [
  { id: 'b0000000-0000-4000-8000-000000000010', educationLevelId: 'a0000000-0000-4000-8000-000000000005', name: 'Kelas X', sortOrder: 10 },
  { id: 'b0000000-0000-4000-8000-000000000011', educationLevelId: 'a0000000-0000-4000-8000-000000000005', name: 'Kelas XI', sortOrder: 11 },
  { id: 'b0000000-0000-4000-8000-000000000012', educationLevelId: 'a0000000-0000-4000-8000-000000000005', name: 'Kelas XII', sortOrder: 12 }
];

export const INITIAL_SUBJECTS = [
  { id: 'c0000000-0000-4000-8000-000000000001', code: 'ENG', name: 'Bahasa Inggris', isCustom: false },
  { id: 'c0000000-0000-4000-8000-000000000002', code: 'IND', name: 'Bahasa Indonesia', isCustom: false },
  { id: 'c0000000-0000-4000-8000-000000000003', code: 'MAT', name: 'Matematika', isCustom: false },
  { id: 'c0000000-0000-4000-8000-000000000004', code: 'IPA', name: 'IPA / Fisika / Kimia / Biologi', isCustom: false },
  { id: 'c0000000-0000-4000-8000-000000000005', code: 'INF', name: 'Informatika', isCustom: false }
];
