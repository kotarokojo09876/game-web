import type { QuestionPayload } from '@edu-racing/shared';
import type { SeedTopicBank } from './kurmerSeedX.js';

function q(
  id: string,
  subtopic: string,
  prompt: string,
  opts: [string, string, string, string],
  correctIdx: 0 | 1 | 2 | 3,
  explanation: string,
  extras?: Partial<QuestionPayload>
): QuestionPayload {
  const keys = ['a', 'b', 'c', 'd'] as const;
  const labels = ['A', 'B', 'C', 'D'] as const;
  return {
    id,
    questionType: extras?.questionType ?? 'multiple_choice',
    prompt,
    stimulusText: extras?.stimulusText,
    subtopic,
    difficulty: extras?.difficulty ?? 'intermediate',
    cognitiveLevel: extras?.cognitiveLevel ?? 'C2',
    cognitiveTier: extras?.cognitiveTier ?? 'MOTS',
    weight: extras?.weight ?? 1,
    caseSensitive: false,
    options: opts.map((text, idx) => ({
      id: keys[idx]!,
      label: labels[idx]!,
      text,
      isCorrect: idx === correctIdx
    })),
    correctAnswer: keys[correctIdx],
    explanation,
    ...extras
  };
}

export const KURMER_CLASS_XI_BANKS: SeedTopicBank[] = [
  {
    topicId: 'd0000000-0000-4000-8000-000000000201',
    bankId: 'e0000000-0000-4000-8000-000000000201',
    gradeName: 'Kelas XI',
    kurmerTag: 'WAJIB KURMER 2025/2026',
    title: 'Asking and Giving Opinion; Agree / Disagree',
    subtopic: 'Academic & Everyday Discussions',
    description: 'Polite expressions for asking opinions, stating viewpoints, and agreeing or disagreeing respectfully.',
    recommendedTrackId: 'neon-metropolis',
    questions: [
      q(
        '20100000-0000-4000-8000-000000000001',
        'Asking for Opinion',
        'Which expression is most appropriate for politely asking a classmate\'s opinion during a group discussion?',
        [
          'What is your perspective on using solar panels for the school roof?',
          'You must obey my plan without talking.',
          'First, plug in the charger and wait.',
          'Once upon a time, there was a solar roof.'
        ],
        0,
        '"What is your perspective on..." invites another speaker\'s viewpoint politely.',
        { difficulty: 'beginner', cognitiveLevel: 'C1', cognitiveTier: 'LOTS' }
      ),
      q(
        '20100000-0000-4000-8000-000000000002',
        'Giving Opinion',
        'Rafi: "How do you feel about extending library hours until 5 p.m.?"\nSinta: "____, it would give students a quiet place to finish homework."',
        ['In my opinion', 'I disagree completely', 'Do you agree with', 'Step one is'],
        0,
        '"In my opinion" introduces a personal stance followed by a supporting reason.',
        { difficulty: 'beginner', cognitiveLevel: 'C2', cognitiveTier: 'LOTS' }
      ),
      q(
        '20100000-0000-4000-8000-000000000003',
        'Polite Disagreement',
        'Which response shows polite partial disagreement in an academic debate?',
        [
          'I see your point about cost, yet investing now saves electricity long term.',
          'That idea is completely stupid and useless.',
          'I am not listening to anyone today.',
          'Yes, I agree 100% and have nothing different to add.'
        ],
        0,
        'Acknowledging the other person\'s point ("I see your point, yet...") maintains respect while presenting a counterview.',
        { cognitiveLevel: 'C4', cognitiveTier: 'HOTS', weight: 1.5 }
      ),
      q(
        '20100000-0000-4000-8000-000000000004',
        'Reading Dialogue',
        'Based on the dialogue, what is Dina\'s stance?',
        [
          'She agrees with the digital magazine idea because it saves paper.',
          'She refuses to join any school publication team.',
          'She insists on printing 2,000 extra paper copies.',
          'She asks to cancel the school magazine completely.'
        ],
        0,
        'Dina says "I couldn\'t agree more" and mentions saving paper and reaching readers faster.',
        {
          questionType: 'reading_comprehension',
          stimulusText:
            'Bima: "I reckon our school magazine should shift to an interactive digital edition."\nDina: "I couldn\'t agree more! That way we save paper and reach students faster on their phones."',
          cognitiveLevel: 'C3',
          weight: 1.5
        }
      ),
      {
        id: '20100000-0000-4000-8000-000000000005',
        questionType: 'multiple_response',
        prompt: 'Select ALL expressions that signal AGREEMENT:',
        subtopic: 'Agreement Expressions',
        difficulty: 'beginner',
        cognitiveLevel: 'C2',
        cognitiveTier: 'LOTS',
        weight: 2,
        caseSensitive: false,
        options: [
          { id: 'a', label: 'A', text: 'I totally agree with you.', isCorrect: true },
          { id: 'b', label: 'B', text: 'That makes a lot of sense.', isCorrect: true },
          { id: 'c', label: 'C', text: 'I am afraid I have to disagree.', isCorrect: false },
          { id: 'd', label: 'D', text: 'You are absolutely right.', isCorrect: true }
        ],
        correctAnswer: ['a', 'b', 'd'],
        explanation: '"I am afraid I have to disagree" expresses polite disagreement; the other three express agreement.'
      },
      q(
        '20100000-0000-4000-8000-000000000006',
        'Supporting Reasons',
        'Why should a strong opinion statement always include a clause starting with "because" or "since"?',
        [
          'To justify the stance with logical reasoning or evidence',
          'To change the topic into a fairy tale',
          'To avoid answering the question directly',
          'To replace all punctuation marks'
        ],
        0,
        'In Kurikulum Merdeka speaking/writing tasks, opinions are expected to be supported by clear reasons.',
        { cognitiveLevel: 'C3', cognitiveTier: 'MOTS' }
      )
    ]
  },
  {
    topicId: 'd0000000-0000-4000-8000-000000000202',
    bankId: 'e0000000-0000-4000-8000-000000000202',
    gradeName: 'Kelas XI',
    kurmerTag: 'WAJIB KURMER 2025/2026',
    title: 'Descriptive Text',
    subtopic: 'Detailed Environmental & Heritage Descriptions',
    description: 'Complex noun phrases, passive voice in descriptions, spatial order, and environmental imagery.',
    recommendedTrackId: 'alpine-rush',
    questions: [
      q(
        '20200000-0000-4000-8000-000000000001',
        'Complex Noun Phrases',
        'Which noun phrase uses natural English adjective ordering for a heritage building?',
        [
          'a magnificent century-old Javanese stone temple',
          'a stone magnificent Javanese century-old temple',
          'a temple stone old magnificent Javanese',
          'a Javanese magnificent stone old temple'
        ],
        0,
        'Standard English adjective order: opinion ("magnificent") -> age ("century-old") -> origin ("Javanese") -> material ("stone").',
        { cognitiveLevel: 'C3', cognitiveTier: 'MOTS' }
      ),
      q(
        '20200000-0000-4000-8000-000000000002',
        'Passive in Description',
        'Prambanan Temple ____ by three tall main shrines dedicated to Trimurti.',
        ['is dominated', 'dominates yesterday', 'was dominating', 'dominating'],
        0,
        'Present passive ("is dominated") is commonly used in Grade XI descriptions of architectural landmarks.',
        { cognitiveLevel: 'C3', cognitiveTier: 'MOTS' }
      ),
      q(
        '20200000-0000-4000-8000-000000000003',
        'Reading Comprehension',
        'What natural feature protects the coastal village in the passage from high waves?',
        [
          'A dense belt of salt-tolerant mangrove roots',
          'A concrete wall painted neon purple',
          'Tall alpine pine trees covered in snow',
          'An underground desert subway tunnel'
        ],
        0,
        'The passage describes how tangled mangrove roots absorb wave energy and protect the village.',
        {
          questionType: 'reading_comprehension',
          stimulusText:
            'Along the northern edge of Kampung Laut stretches a two-kilometer mangrove sanctuary. Its arching, salt-tolerant roots form a living lattice above the muddy tide, sheltering juvenile crabs and slowing down harsh ocean waves before they reach the wooden houses.',
          cognitiveLevel: 'C3',
          weight: 1.5
        }
      ),
      q(
        '20200000-0000-4000-8000-000000000004',
        'Spatial Prepositions',
        'Which spatial phrase best guides the reader\'s eye across a landscape description?',
        [
          'Beyond the terraced rice fields rises a mist-covered volcano.',
          'First, click the upload icon twice.',
          'On the other hand, some experts disagree.',
          'If I had studied, I would have passed.'
        ],
        0,
        '"Beyond the terraced rice fields..." establishes clear spatial perspective.',
        { cognitiveLevel: 'C4', cognitiveTier: 'HOTS', weight: 1.5 }
      ),
      {
        id: '20200000-0000-4000-8000-000000000005',
        questionType: 'fill_in_blank',
        prompt: 'Fill in the blank with the correct present verb: "From the top deck, the city skyline ____ with thousands of golden reflections."',
        subtopic: 'Descriptive Action Verbs',
        difficulty: 'intermediate',
        cognitiveLevel: 'C2',
        cognitiveTier: 'MOTS',
        weight: 1,
        caseSensitive: false,
        options: [],
        correctAnswer: 'shimmers',
        alternativeAnswers: ['shines', 'glows', 'sparkles'],
        explanation: 'Singular subject "city skyline" requires a Simple Present verb ending in -s (e.g., shimmers/shines/glows).'
      }
    ]
  },
  {
    topicId: 'd0000000-0000-4000-8000-000000000203',
    bankId: 'e0000000-0000-4000-8000-000000000203',
    gradeName: 'Kelas XI',
    kurmerTag: 'WAJIB KURMER 2025/2026',
    title: 'Analytical Exposition',
    subtopic: 'Digital Literacy, Health & Environmental Policy',
    description: 'Evaluating thesis claims, evidence quality, passive reporting verbs, and logical coherence.',
    recommendedTrackId: 'space-circuit',
    questions: [
      q(
        '20300000-0000-4000-8000-000000000001',
        'Thesis Statement',
        'Which sentence functions best as a clear Thesis Statement in an Analytical Exposition?',
        [
          'Teaching media literacy in senior high school is crucial to curb online misinformation.',
          'Last month our class watched a documentary about journalism.',
          'Open your browser and type the website URL.',
          'The ancient castle stood on a rocky cliff.'
        ],
        0,
        'A thesis statement clearly declares the writer\'s position and central topic.',
        { difficulty: 'beginner', cognitiveLevel: 'C2', cognitiveTier: 'LOTS' }
      ),
      q(
        '20300000-0000-4000-8000-000000000002',
        'Mental & Relational Verbs',
        '"Researchers ____ that balanced sleep improves long-term memory consolidation."',
        ['conclude', 'boiling', 'swam', 'once upon'],
        0,
        'Mental/reporting verbs in Present Simple ("conclude") support analytical exposition claims.',
        { cognitiveLevel: 'C2', cognitiveTier: 'MOTS' }
      ),
      q(
        '20300000-0000-4000-8000-000000000003',
        'Reading Comprehension',
        'Why does the author mention single-use plastic bottles in the second argument?',
        [
          'To illustrate how campus refill stations measurably cut plastic waste',
          'To encourage students to buy more bottled drinks daily',
          'To describe how plastic bottles are manufactured in factories',
          'To argue that water fountains are unhealthy'
        ],
        0,
        'The passage contrasts refill stations against single-use plastic bottle waste.',
        {
          questionType: 'reading_comprehension',
          stimulusText:
            'Installing filtered water refill stations across schools significantly reduces campus waste. First, students save money by refilling reusable tumblers. Second, a pilot program at three schools cut discarded single-use plastic bottles by 60% within one semester.',
          cognitiveLevel: 'C4',
          cognitiveTier: 'HOTS',
          weight: 1.5
        }
      ),
      q(
        '20300000-0000-4000-8000-000000000004',
        'Reiteration Identification',
        'Which sentence is a Reiteration rather than a new Argument?',
        [
          'Therefore, integrating financial literacy early prepares teenagers for wiser adult decisions.',
          'First, teenagers encounter online payment apps as early as age fifteen.',
          'Second, budgeting exercises build math confidence.',
          'For example, saving 10% of allowance teaches compound growth.'
        ],
        0,
        '"Therefore..." summarizes and reinforces the thesis at the end of the text.',
        { cognitiveLevel: 'C4', cognitiveTier: 'HOTS', weight: 1.5 }
      ),
      q(
        '20300000-0000-4000-8000-000000000005',
        'Logical Fallacy Check',
        'Which argument weakens an Analytical Exposition because it relies on overgeneralization?',
        [
          'Every single teenager who plays video games fails all school exams.',
          'Excessive late-night gaming can reduce sleep duration on school days.',
          'Setting a 60-minute screen limit helps balance study and leisure.',
          'Educational simulations can reinforce spatial problem-solving.'
        ],
        0,
        'Absolute claims like "Every single teenager... fails all exams" are unsupported generalizations.',
        { cognitiveLevel: 'C5', cognitiveTier: 'HOTS', weight: 1.5 }
      )
    ]
  },
  {
    topicId: 'd0000000-0000-4000-8000-000000000204',
    bankId: 'e0000000-0000-4000-8000-000000000204',
    gradeName: 'Kelas XI',
    kurmerTag: 'WAJIB KURMER 2025/2026',
    title: 'Narrative Text (Legend)',
    subtopic: 'Indonesian & World Folklore Legends',
    description: 'Origin legends, character traits, conflict resolution, and moral values in traditional legends.',
    recommendedTrackId: 'jungle-expedition',
    questions: [
      q(
        '20400000-0000-4000-8000-000000000001',
        'Definition of Legend',
        'What distinguishes a Legend from other narrative texts?',
        [
          'It is a traditional story often linked to the origin of a real place or historical figure',
          'It always uses talking animals to explain short proverbs only',
          'It is a modern user manual for electronic gadgets',
          'It presents statistical tables comparing two countries'
        ],
        0,
        'Legends explain cultural origins of places or heroic figures (e.g., Lake Toba, Malin Kundang, Situ Bagendit).',
        { difficulty: 'beginner', cognitiveLevel: 'C1', cognitiveTier: 'LOTS' }
      ),
      q(
        '20400000-0000-4000-8000-000000000002',
        'Reading Comprehension',
        'What lesson can be inferred from the legend excerpt?',
        [
          'Keeping promises and respecting family dignity prevents tragic regret.',
          'Breaking promises always brings instant wealth.',
          'Never help fishermen when they are tired.',
          'Mountains are formed by building wooden boats.'
        ],
        0,
        'The excerpt centers on the consequence of breaking a solemn promise out of anger.',
        {
          questionType: 'reading_comprehension',
          stimulusText:
            'Long ago in North Sumatra, a farmer promised his wife never to reveal her secret origin to anyone. Years later, angry at their son\'s mistake, the farmer broke his vow aloud. Heavy rain began to fall for days until the valley filled into a vast lake.',
          cognitiveLevel: 'C4',
          cognitiveTier: 'HOTS',
          weight: 1.5
        }
      ),
      q(
        '20400000-0000-4000-8000-000000000003',
        'Past Continuous & Past Simple',
        'While the villagers ____ across the river, a sudden storm broke the wooden bridge.',
        ['were crossing', 'are crossing', 'cross', 'will cross'],
        0,
        'An ongoing past action ("were crossing") interrupted by a sudden past event ("broke") uses Past Continuous.',
        { cognitiveLevel: 'C3', cognitiveTier: 'MOTS' }
      ),
      q(
        '20400000-0000-4000-8000-000000000004',
        'Character Analysis',
        'In the legend of Malin Kundang, what tragic flaw leads to the main complication?',
        [
          'Arrogance and shame toward his impoverished mother',
          'Excessive generosity to strangers',
          'Fear of sailing across calm water',
          'Refusal to learn navigation skills'
        ],
        0,
        'Malin Kundang\'s pride and denial of his mother create the climax and moral warning.',
        { cognitiveLevel: 'C3', cognitiveTier: 'MOTS' }
      ),
      {
        id: '20400000-0000-4000-8000-000000000005',
        questionType: 'true_false',
        prompt: 'True or False: Direct speech inside a Legend (inside quotation marks) may use Present or Future tense even though the narration uses Past Tense.',
        subtopic: 'Direct Speech Tense',
        difficulty: 'intermediate',
        cognitiveLevel: 'C4',
        cognitiveTier: 'HOTS',
        weight: 1.5,
        caseSensitive: false,
        options: [
          { id: 'true', label: 'A', text: 'True', isCorrect: true },
          { id: 'false', label: 'B', text: 'False', isCorrect: false }
        ],
        correctAnswer: 'true',
        explanation: 'True. Quoted dialogue reflects what the character says at that moment (e.g., "I will return soon," promised the sailor).'
      }
    ]
  },
  {
    topicId: 'd0000000-0000-4000-8000-000000000205',
    bankId: 'e0000000-0000-4000-8000-000000000205',
    gradeName: 'Kelas XI',
    kurmerTag: 'WAJIB KURMER 2025/2026',
    title: 'Procedure Text',
    subtopic: 'Technical Manuals, Digital Guides & Eco-Actions',
    description: 'Complex conditional steps, troubleshooting tips, precision quantifiers, and safety warnings.',
    recommendedTrackId: 'tropical-coast',
    questions: [
      q(
        '20500000-0000-4000-8000-000000000001',
        'Technical Instructions',
        'Which instruction is clearest for setting up two-factor authentication?',
        [
          'Scan the QR code with your authenticator app, then enter the six-digit verification code.',
          'Just make your account safe somehow with passwords.',
          'Yesterday I scanned a QR code and felt happy.',
          'Two-factor authentication is popular among experts.'
        ],
        0,
        'Grade XI technical procedures require clear, actionable imperative verbs and exact details.',
        { difficulty: 'beginner', cognitiveLevel: 'C2', cognitiveTier: 'LOTS' }
      ),
      q(
        '20500000-0000-4000-8000-000000000002',
        'Conditional Warnings',
        '"____ the battery indicator blinks red, connect the charger immediately to prevent data loss."',
        ['If', 'Although', 'Because of', 'Once upon'],
        0,
        'Conditional "If" handles branching instructions in technical manuals.',
        { cognitiveLevel: 'C3', cognitiveTier: 'MOTS' }
      ),
      q(
        '20500000-0000-4000-8000-000000000003',
        'Reading Comprehension',
        'Why must you layer dry brown leaves over wet kitchen scraps in the compost bin?',
        [
          'To balance moisture and prevent foul odors during decomposition',
          'To freeze the compost completely solid',
          'To stop oxygen from reaching the bin forever',
          'To turn plastic wrappers into soil'
        ],
        0,
        'The guide notes that dry brown leaves absorb excess moisture and keep airflow balanced.',
        {
          questionType: 'reading_comprehension',
          stimulusText:
            'How to Start a School Compost Bin:\n1. Place a ventilated bin in partial shade.\n2. Add chopped fruit peels and vegetable scraps.\n3. Cover each wet layer with dry brown leaves to absorb excess moisture and prevent odors.\n4. Turn the pile weekly with a garden fork.',
          cognitiveLevel: 'C3',
          weight: 1.5
        }
      ),
      q(
        '20500000-0000-4000-8000-000000000004',
        'Prepositional Precision',
        '"Wait ____ the green LED stops flashing before ejecting the USB drive."',
        ['until', 'during', 'between', 'since yesterday'],
        0,
        '"Wait until..." specifies the exact completion condition before the next step.',
        { cognitiveLevel: 'C2', cognitiveTier: 'MOTS' }
      ),
      q(
        '20500000-0000-4000-8000-000000000005',
        'Evaluating Clarity',
        'A student wrote: "Put enough glue and stick it." How can this step be improved to meet Grade XI Procedure standards?',
        [
          'Apply a thin 2 mm layer of wood glue along the edge, then press firmly for 30 seconds.',
          'Glue is sticky and used by carpenters.',
          'Why did we need glue in the first place?',
          'Put glue anywhere you want later.'
        ],
        0,
        'Effective procedural writing specifies measurements, placement, and duration.',
        { cognitiveLevel: 'C5', cognitiveTier: 'HOTS', weight: 1.5 }
      )
    ]
  }
];
