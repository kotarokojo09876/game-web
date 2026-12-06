import type { QuestionPayload } from '@edu-racing/shared';

export interface SeedTopicBank {
  topicId: string;
  bankId: string;
  gradeName: 'Kelas X' | 'Kelas XI' | 'Kelas XII';
  kurmerTag: string;
  title: string;
  subtopic: string;
  description: string;
  recommendedTrackId: 'tropical-coast' | 'desert-velocity' | 'neon-metropolis' | 'alpine-rush' | 'jungle-expedition' | 'space-circuit';
  questions: QuestionPayload[];
}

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

export const KURMER_CLASS_X_BANKS: SeedTopicBank[] = [
  {
    topicId: 'd0000000-0000-4000-8000-000000000101',
    bankId: 'e0000000-0000-4000-8000-000000000101',
    gradeName: 'Kelas X',
    kurmerTag: 'KURMER 2025/2026',
    title: 'Descriptive Text',
    subtopic: 'Describing People, Places & Cultural Landmarks',
    description: 'Social function, generic structure (Identification & Description), and Simple Present language features.',
    recommendedTrackId: 'tropical-coast',
    questions: [
      q(
        '10100000-0000-4000-8000-000000000001',
        'Social Function',
        'What is the main communicative purpose of a Descriptive Text?',
        [
          'To describe a specific person, place, or thing in detail',
          'To retell a chronological series of past events',
          'To persuade readers to accept a policy change',
          'To explain steps on how to assemble a device'
        ],
        0,
        'Descriptive text aims to describe a particular person, place, or object clearly so the reader can picture it.',
        { difficulty: 'beginner', cognitiveLevel: 'C1', cognitiveTier: 'LOTS' }
      ),
      q(
        '10100000-0000-4000-8000-000000000002',
        'Generic Structure',
        'Which two parts form the generic structure of a Descriptive Text?',
        [
          'Identification and Description',
          'Orientation and Reorientation',
          'Thesis and Arguments',
          'Goal and Materials'
        ],
        0,
        'Identification introduces the specific subject, while Description elaborates on its qualities, parts, and characteristics.',
        { difficulty: 'beginner', cognitiveLevel: 'C1', cognitiveTier: 'LOTS' }
      ),
      q(
        '10100000-0000-4000-8000-000000000003',
        'Language Features',
        'Raja Ampat ____ crystal-clear lagoons and over a thousand coral species.',
        ['has', 'had', 'is having', 'will having'],
        0,
        'Descriptive texts mainly use Simple Present Tense ("has") to state permanent facts and qualities.',
        { difficulty: 'beginner', cognitiveLevel: 'C2', cognitiveTier: 'LOTS' }
      ),
      q(
        '10100000-0000-4000-8000-000000000004',
        'Reading Comprehension',
        'Based on the passage, why do visitors hike to Padar Island viewpoint before sunrise?',
        [
          'To see three contrasting colored bays under soft morning light',
          'To swim across the deep ocean trench at midnight',
          'To visit a modern indoor shopping complex',
          'To watch volcanic lava flow into the city'
        ],
        0,
        'The passage highlights the three distinct colored bays visible from Padar Island summit at sunrise.',
        {
          questionType: 'reading_comprehension',
          stimulusText:
            'Padar Island stands between Komodo and Rinca in East Nusa Tenggara. Its rugged savannah hills overlook three curved bays with white, black, and faint pink sands. Hikers climb the wooden ridge trail before dawn to watch golden sunlight reveal all three bays at once.',
          cognitiveLevel: 'C3',
          weight: 1.5
        }
      ),
      q(
        '10100000-0000-4000-8000-000000000005',
        'Sensory Adjectives',
        'Which sentence uses vivid sensory adjectives appropriate for a Descriptive Text?',
        [
          'The ancient limestone cave echoes with cool, emerald-tinted water.',
          'First, boil the water for five minutes and add tea leaves.',
          'Last Sunday, we went to the museum and bought tickets.',
          'Therefore, plastic bags should be banned from supermarkets.'
        ],
        0,
        'Sensory adjectives ("ancient", "cool", "emerald-tinted") help readers visualize and feel the object described.',
        { cognitiveLevel: 'C4', cognitiveTier: 'HOTS', weight: 1.5 }
      ),
      {
        id: '10100000-0000-4000-8000-000000000006',
        questionType: 'true_false',
        prompt: 'True or False: Descriptive texts focus on general categories like "all tigers" rather than a specific object like "my school library".',
        subtopic: 'Specific Participant',
        difficulty: 'intermediate',
        cognitiveLevel: 'C2',
        cognitiveTier: 'MOTS',
        weight: 1,
        caseSensitive: false,
        options: [
          { id: 'true', label: 'A', text: 'True', isCorrect: false },
          { id: 'false', label: 'B', text: 'False', isCorrect: true }
        ],
        correctAnswer: 'false',
        explanation: 'False. Descriptive text focuses on a specific participant (e.g., my school library), whereas Report text describes general classes.'
      },
      {
        id: '10100000-0000-4000-8000-000000000007',
        questionType: 'fill_in_blank',
        prompt: 'Complete the description with the correct Simple Present linking verb: "The traditional wooden bridge ____ thirty meters long and decorated with carved lanterns."',
        subtopic: 'Linking Verbs',
        difficulty: 'beginner',
        cognitiveLevel: 'C2',
        cognitiveTier: 'LOTS',
        weight: 1,
        caseSensitive: false,
        options: [],
        correctAnswer: 'is',
        alternativeAnswers: ['is'],
        explanation: 'Singular subject "The traditional wooden bridge" takes Simple Present linking verb "is".'
      },
      q(
        '10100000-0000-4000-8000-000000000008',
        'Paragraph Analysis',
        'Which sentence belongs in the Identification paragraph rather than the Description paragraph?',
        [
          'Tanjung Puting National Park is a famous conservation reserve located in Central Kalimantan.',
          'Its dense peat swamp forest shelters wild orangutans and proboscis monkeys.',
          'Visitors often travel along the dark Sekonyer River on traditional klotok boats.',
          'At dusk, fireflies illuminate the nipa palms lining the quiet riverbanks.'
        ],
        0,
        'Identification introduces the name, category, and location of the subject being described.',
        { cognitiveLevel: 'C4', cognitiveTier: 'HOTS', weight: 1.5 }
      )
    ]
  },
  {
    topicId: 'd0000000-0000-4000-8000-000000000102',
    bankId: 'e0000000-0000-4000-8000-000000000102',
    gradeName: 'Kelas X',
    kurmerTag: 'KURMER 2025/2026',
    title: 'Recount Text',
    subtopic: 'Personal Experiences & Historical Events',
    description: 'Orientation, Events, Reorientation, Past Tense verbs, and chronological time connectives.',
    recommendedTrackId: 'desert-velocity',
    questions: [
      q(
        '10200000-0000-4000-8000-000000000001',
        'Social Function',
        'What is the social function of a Recount Text?',
        [
          'To retell past experiences or events in chronological order',
          'To instruct readers how to operate laboratory tools',
          'To argue two opposing sides of a social issue',
          'To entertain readers with an imaginary fairy conflict'
        ],
        0,
        'Recount text retells past events or personal experiences sequentially to inform or entertain.',
        { difficulty: 'beginner', cognitiveLevel: 'C1', cognitiveTier: 'LOTS' }
      ),
      q(
        '10200000-0000-4000-8000-000000000002',
        'Generic Structure',
        'Which sequence correctly represents the generic structure of a Recount Text?',
        [
          'Orientation -> Events -> Reorientation',
          'Identification -> Description',
          'Orientation -> Complication -> Resolution',
          'Thesis -> Arguments -> Recommendation'
        ],
        0,
        'Recount starts with Orientation (who, where, when), followed by sequential Events, and closes with Reorientation (personal comment/summary).',
        { difficulty: 'beginner', cognitiveLevel: 'C1', cognitiveTier: 'LOTS' }
      ),
      q(
        '10200000-0000-4000-8000-000000000003',
        'Past Tense',
        'Last Saturday, our class ____ a community beach cleanup in Surabaya.',
        ['organized', 'organizes', 'is organizing', 'will organize'],
        0,
        'Time marker "Last Saturday" requires Simple Past Tense ("organized").',
        { difficulty: 'beginner', cognitiveLevel: 'C2', cognitiveTier: 'LOTS' }
      ),
      q(
        '10200000-0000-4000-8000-000000000004',
        'Reading Comprehension',
        'What happened right after the bus arrived at the botanical garden?',
        [
          'The guide divided the students into four observation teams.',
          'The students returned straight to school because of rain.',
          'The driver forgot the tickets at the entrance gate.',
          'Everyone ate lunch inside the bus.'
        ],
        0,
        'According to the recount sequence, after arriving at 8:30 a.m., the guide formed four observation teams.',
        {
          questionType: 'reading_comprehension',
          stimulusText:
            'On Friday morning, Grade X-2 visited Bogor Botanical Garden. Our bus arrived at the main gate at 8:30 a.m. First, a park guide divided us into four observation teams. Next, each team sketched rare orchids in the greenhouse before writing field notes.',
          cognitiveLevel: 'C3',
          weight: 1.5
        }
      ),
      q(
        '10200000-0000-4000-8000-000000000005',
        'Time Connectives',
        'Choose the best connective to link two sequential past events: "We checked our bicycle brakes. ____, we started riding up the hill."',
        ['After that', 'Although', 'However', 'In contrast'],
        0,
        '"After that" shows chronological sequence in a recount text.',
        { cognitiveLevel: 'C3', cognitiveTier: 'MOTS' }
      ),
      {
        id: '10200000-0000-4000-8000-000000000006',
        questionType: 'fill_in_blank',
        prompt: 'Complete with the irregular past form of "take": "During the sports day, Maya ____ three photos of the relay finish."',
        subtopic: 'Irregular Verbs',
        difficulty: 'beginner',
        cognitiveLevel: 'C2',
        cognitiveTier: 'LOTS',
        weight: 1,
        caseSensitive: false,
        options: [],
        correctAnswer: 'took',
        alternativeAnswers: ['took'],
        explanation: 'The past simple form of "take" is "took".'
      },
      q(
        '10200000-0000-4000-8000-000000000007',
        'Reorientation',
        'Which sentence best functions as a Reorientation at the end of a Recount Text?',
        [
          'Although our shoes were muddy, the science camp taught us true teamwork.',
          'In 1945, the youth gathered at Pegangsaan Timur.',
          'First, gather two clean beakers and safety goggles.',
          'The Komodo dragon has a long, muscular tail.'
        ],
        0,
        'Reorientation summarizes the writer\'s personal impression or reflection after the events ended.',
        { cognitiveLevel: 'C4', cognitiveTier: 'HOTS', weight: 1.5 }
      )
    ]
  },
  {
    topicId: 'd0000000-0000-4000-8000-000000000103',
    bankId: 'e0000000-0000-4000-8000-000000000103',
    gradeName: 'Kelas X',
    kurmerTag: 'KURMER 2025/2026',
    title: 'Procedure Text',
    subtopic: 'Recipes, Manuals & Healthy Living Tips',
    description: 'Goal, Materials/Tools, Steps, imperative verbs, sequence adverbs, and safety notes.',
    recommendedTrackId: 'neon-metropolis',
    questions: [
      q(
        '10300000-0000-4000-8000-000000000001',
        'Social Function',
        'Why do authors write a Procedure Text?',
        [
          'To tell the reader how to make or do something step by step',
          'To narrate a traditional folklore legend',
          'To describe the scenery of a mountain valley',
          'To express personal regret about past mistakes'
        ],
        0,
        'Procedure text provides clear sequential instructions to achieve a goal safely and accurately.',
        { difficulty: 'beginner', cognitiveLevel: 'C1', cognitiveTier: 'LOTS' }
      ),
      q(
        '10300000-0000-4000-8000-000000000002',
        'Imperative Verbs',
        'Which sentence uses the correct imperative form for a Procedure Text?',
        [
          'Pour 200 ml of warm water into the mixing bowl.',
          'Pouring 200 ml of warm water into the mixing bowl yesterday.',
          'You would poured 200 ml of warm water.',
          'She pours 200 ml of warm water every week.'
        ],
        0,
        'Imperative sentences start with the base verb ("Pour") to give direct instructions.',
        { difficulty: 'beginner', cognitiveLevel: 'C2', cognitiveTier: 'LOTS' }
      ),
      q(
        '10300000-0000-4000-8000-000000000003',
        'Generic Structure',
        'What are the three standard sections of a recipe Procedure Text?',
        [
          'Goal, Ingredients/Materials, and Steps',
          'Orientation, Complication, and Resolution',
          'Issue, Arguments For, and Arguments Against',
          'Abstract, Orientation, and Coda'
        ],
        0,
        'A recipe procedure includes Goal (title), Ingredients/Materials, and sequential Steps.',
        { difficulty: 'beginner', cognitiveLevel: 'C1', cognitiveTier: 'LOTS' }
      ),
      q(
        '10300000-0000-4000-8000-000000000004',
        'Reading Comprehension',
        'According to the steps, when should you unplug the blender?',
        [
          'Before detaching the blade base for washing',
          'While blending the mango and yogurt at high speed',
          'Before plugging the cord into the outlet',
          'Only after leaving it wet overnight'
        ],
        0,
        'Step 4 explicitly instructs unplugging the blender before removing the blade base to clean it safely.',
        {
          questionType: 'reading_comprehension',
          stimulusText:
            'How to Make a Mango Yogurt Smoothie:\n1. Wash and dice one ripe mango.\n2. Place the mango cubes, 150 ml plain yogurt, and ice into the blender.\n3. Blend for 45 seconds until smooth.\n4. Unplug the blender before detaching the blade base for washing.',
          cognitiveLevel: 'C3',
          weight: 1.5
        }
      ),
      {
        id: '10300000-0000-4000-8000-000000000005',
        questionType: 'sentence_arrangement',
        prompt: 'Arrange the tokens into a logical imperative instruction for saving a document:',
        subtopic: 'Word Order',
        difficulty: 'intermediate',
        cognitiveLevel: 'C3',
        cognitiveTier: 'MOTS',
        weight: 1.5,
        caseSensitive: false,
        options: [],
        arrangementTokens: ['Click', 'the', 'Save', 'button', 'before', 'closing.'],
        correctAnswer: ['Click', 'the', 'Save', 'button', 'before', 'closing.'],
        explanation: 'Imperative instructions begin with the base verb ("Click") followed by object and time clause.'
      },
      q(
        '10300000-0000-4000-8000-000000000006',
        'Adverbs of Manner & Time',
        '"Stir the soup ____ for three minutes so the bottom does not burn."',
        ['gently', 'gentle', 'gentleness', 'gently yesterday'],
        0,
        'Adverb of manner "gently" modifies the imperative verb "Stir".',
        { cognitiveLevel: 'C2', cognitiveTier: 'MOTS' }
      ),
      q(
        '10300000-0000-4000-8000-000000000007',
        'Safety & Tips',
        'Why do many modern Procedure Texts (tips) omit the "Materials" section?',
        [
          'Because behavioral tips (e.g., how to stay hydrated) do not require physical tools',
          'Because steps are optional in procedure texts',
          'Because imperative verbs cannot be used for tips',
          'Because tips are written in past perfect tense'
        ],
        0,
        'Process/advice procedures (like digital safety or study tips) often go straight from Goal to Steps when no physical materials are needed.',
        { cognitiveLevel: 'C4', cognitiveTier: 'HOTS', weight: 1.5 }
      )
    ]
  },
  {
    topicId: 'd0000000-0000-4000-8000-000000000104',
    bankId: 'e0000000-0000-4000-8000-000000000104',
    gradeName: 'Kelas X',
    kurmerTag: 'KURMER 2025/2026',
    title: 'Analytical Exposition Text',
    subtopic: 'Persuasive Arguments on School & Tech Issues',
    description: 'Thesis, Arguments, Reiteration, internal conjunctions, causal connectors, and modal expressions.',
    recommendedTrackId: 'space-circuit',
    questions: [
      q(
        '10400000-0000-4000-8000-000000000001',
        'Social Function',
        'What is the purpose of an Analytical Exposition Text?',
        [
          'To persuade readers that an idea or phenomenon is important using logical arguments',
          'To command readers to take immediate legal action in the final paragraph',
          'To describe a tourist attraction using sensory imagery',
          'To retell an entertaining fable with animal characters'
        ],
        0,
        'Analytical Exposition convinces readers that a topic matters by presenting a Thesis, supporting Arguments, and Reiteration.',
        { difficulty: 'beginner', cognitiveLevel: 'C1', cognitiveTier: 'LOTS' }
      ),
      q(
        '10400000-0000-4000-8000-000000000002',
        'Generic Structure',
        'How does the closing paragraph (Reiteration) of an Analytical Exposition differ from Hortatory Exposition?',
        [
          'Analytical Exposition restates the thesis without issuing a direct "should" call to action',
          'Analytical Exposition introduces brand-new conflicting arguments at the end',
          'Analytical Exposition ends with a happy fairy-tale resolution',
          'Analytical Exposition lists cooking ingredients at the end'
        ],
        0,
        'Analytical Exposition closes with Reiteration (reinforcing the thesis), whereas Hortatory closes with Recommendation.',
        { cognitiveLevel: 'C4', cognitiveTier: 'HOTS', weight: 1.5 }
      ),
      q(
        '10400000-0000-4000-8000-000000000003',
        'Causal Conjunctions',
        'Regular morning reading improves vocabulary; ____, students perform better in essay writing.',
        ['consequently', 'meanwhile', 'once upon a time', 'unless'],
        0,
        '"Consequently" introduces a logical result in an analytical argument.',
        { cognitiveLevel: 'C3', cognitiveTier: 'MOTS' }
      ),
      q(
        '10400000-0000-4000-8000-000000000004',
        'Reading Comprehension',
        'Which evidence does the author give to support shaded bike parking at school?',
        [
          'It protects bicycles from rain and encourages eco-friendly commuting.',
          'It increases traffic congestion outside the school gate.',
          'It eliminates the need for helmets during road rides.',
          'It replaces all mathematics classes with cycling.'
        ],
        0,
        'The excerpt points out weather protection and lower carbon emissions from eco-friendly student commuting.',
        {
          questionType: 'reading_comprehension',
          stimulusText:
            'Providing shaded bicycle racks at high schools is essential. Firstly, sheltered racks protect bikes from sudden tropical rain and harsh sun. Secondly, safe parking encourages more students to cycle instead of using motorcycles, lowering daily campus emissions.',
          cognitiveLevel: 'C3',
          weight: 1.5
        }
      ),
      {
        id: '10400000-0000-4000-8000-000000000005',
        questionType: 'multiple_response',
        prompt: 'Select ALL internal conjunctions commonly used to sequence arguments in Analytical Exposition:',
        subtopic: 'Internal Conjunctions',
        difficulty: 'intermediate',
        cognitiveLevel: 'C3',
        cognitiveTier: 'MOTS',
        weight: 2,
        caseSensitive: false,
        options: [
          { id: 'a', label: 'A', text: 'Firstly', isCorrect: true },
          { id: 'b', label: 'B', text: 'Furthermore', isCorrect: true },
          { id: 'c', label: 'C', text: 'Once upon a time', isCorrect: false },
          { id: 'd', label: 'D', text: 'In addition', isCorrect: true }
        ],
        correctAnswer: ['a', 'b', 'd'],
        explanation: 'Firstly, Furthermore, and In addition organize logical arguments; "Once upon a time" belongs to Narrative text.'
      },
      q(
        '10400000-0000-4000-8000-000000000006',
        'Evaluating Evidence',
        'Which statement provides strong empirical support for a Thesis rather than an unsupported opinion?',
        [
          'A 2024 school survey showed 78% of students slept better when phones stayed outside the bedroom.',
          'Phones are obviously terrible for everyone in the universe.',
          'I just feel like sleeping without a phone is nice.',
          'My cousin said phones are boring at night.'
        ],
        0,
        'Quantitative survey data strengthens analytical arguments objectively.',
        { cognitiveLevel: 'C5', cognitiveTier: 'HOTS', weight: 1.5 }
      )
    ]
  },
  {
    topicId: 'd0000000-0000-4000-8000-000000000105',
    bankId: 'e0000000-0000-4000-8000-000000000105',
    gradeName: 'Kelas X',
    kurmerTag: 'KURMER 2025/2026',
    title: 'Narrative Text (Fairy Tale / Fractured Story)',
    subtopic: 'Classic Fairy Tales & Fractured Retellings',
    description: 'Orientation, Complication, Resolution, Coda, fractured perspective shifts, and action/saying verbs.',
    recommendedTrackId: 'jungle-expedition',
    questions: [
      q(
        '10500000-0000-4000-8000-000000000001',
        'Fractured Story Concept',
        'What makes a "Fractured Fairy Tale" different from a traditional fairy tale?',
        [
          'It twists the point of view, setting, characters, or ending of a familiar tale',
          'It removes all conflict and lists only factual dates',
          'It is written strictly as a laboratory procedure',
          'It avoids any dialogue or character motivation'
        ],
        0,
        'A fractured story reimagines a classic tale—for example, telling Little Red Riding Hood from the wolf\'s perspective or changing the ending.',
        { difficulty: 'beginner', cognitiveLevel: 'C2', cognitiveTier: 'LOTS' }
      ),
      q(
        '10500000-0000-4000-8000-000000000002',
        'Generic Structure',
        'In Narrative Text, which stage introduces the main problem or crisis faced by the characters?',
        ['Complication', 'Orientation', 'Identification', 'Reiteration'],
        0,
        'Complication develops the conflict/crisis before reaching the Resolution.',
        { difficulty: 'beginner', cognitiveLevel: 'C1', cognitiveTier: 'LOTS' }
      ),
      q(
        '10500000-0000-4000-8000-000000000003',
        'Reading Comprehension',
        'How is the traditional Cinderella story fractured in this excerpt?',
        [
          'Cinderella uses her mechanical skills to win an engineering grant instead of waiting to be rescued.',
          'Cinderella sleeps for a hundred years inside a tower.',
          'The glass slipper is eaten by a dragon in the first line.',
          'There is no conflict or goal in the story.'
        ],
        0,
        'The fractured version transforms Cinderella into a clockwork inventor who solves her own problem via engineering.',
        {
          questionType: 'reading_comprehension',
          stimulusText:
            'Instead of waiting for a fairy godmother, Ella spent midnight in the royal workshop repairing the palace clocktower. When the prince noticed her blueprint, he did not offer a glass slipper—he offered her the lead engineering scholarship.',
          cognitiveLevel: 'C4',
          cognitiveTier: 'HOTS',
          weight: 1.5
        }
      ),
      q(
        '10500000-0000-4000-8000-000000000004',
        'Language Features',
        '"Why are you knocking so loudly?" ____ the sleepy wolf in a polite voice.',
        ['asked', 'asks', 'asking', 'will ask'],
        0,
        'Saying verbs in narrative dialogues are written in Past Tense ("asked").',
        { difficulty: 'beginner', cognitiveLevel: 'C2', cognitiveTier: 'LOTS' }
      ),
      q(
        '10500000-0000-4000-8000-000000000005',
        'Moral Value (Coda)',
        'If a fractured story shows the "villain" explaining a misunderstanding and becoming friends with the hero, what theme is highlighted?',
        [
          'Empathy and hearing both sides before judging others',
          'Never listening to anyone outside your village',
          'Using magic spells to avoid schoolwork',
          'Ignoring safety rules in a science lab'
        ],
        0,
        'Point-of-view fractured stories often teach empathy and critical thinking about stereotypes.',
        { cognitiveLevel: 'C4', cognitiveTier: 'HOTS', weight: 1.5 }
      ),
      {
        id: '10500000-0000-4000-8000-000000000006',
        questionType: 'matching',
        prompt: 'Match each Narrative Text element with its correct role:',
        subtopic: 'Narrative Elements',
        difficulty: 'intermediate',
        cognitiveLevel: 'C3',
        cognitiveTier: 'MOTS',
        weight: 2,
        caseSensitive: false,
        options: [],
        matchingPairs: [
          { id: 'm1', left: 'Orientation', right: 'Introduces characters, time, and setting' },
          { id: 'm2', left: 'Complication', right: 'Presents the rising conflict or crisis' },
          { id: 'm3', left: 'Resolution', right: 'Shows how the main problem is solved' }
        ],
        correctAnswer: {
          m1: 'Introduces characters, time, and setting',
          m2: 'Presents the rising conflict or crisis',
          m3: 'Shows how the main problem is solved'
        },
        explanation: 'Orientation sets the scene, Complication introduces conflict, and Resolution settles the crisis.'
      }
    ]
  }
];
