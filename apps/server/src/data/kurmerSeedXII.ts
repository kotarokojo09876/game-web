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
    cognitiveLevel: extras?.cognitiveLevel ?? 'C3',
    cognitiveTier: extras?.cognitiveTier ?? 'MOTS',
    weight: extras?.weight ?? 1.5,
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

export const KURMER_CLASS_XII_BANKS: SeedTopicBank[] = [
  {
    topicId: 'd0000000-0000-4000-8000-000000000301',
    bankId: 'e0000000-0000-4000-8000-000000000301',
    gradeName: 'Kelas XII',
    kurmerTag: 'WAJIB KURMER 2025/2026',
    title: 'Narrative Text (Fable)',
    subtopic: 'Animal Allegories & Moral Wisdom',
    description: 'Fable characterization, personification, conflict-resolution arcs, and explicit/implicit moral lessons.',
    recommendedTrackId: 'jungle-expedition',
    questions: [
      q(
        '30100000-0000-4000-8000-000000000001',
        'Characteristics of Fable',
        'What is the defining feature of a Fable compared to other Narrative subgenres?',
        [
          'Anthropomorphic animals or natural objects act like humans to convey a moral lesson',
          'It documents verified biographies of modern scientists',
          'It debates government tax legislation from two viewpoints',
          'It lists chemical formulas in chronological steps'
        ],
        0,
        'Fables use personified animals (e.g., Mouse Deer / Kancil, Tortoise and Hare) to illustrate ethical truths.',
        { difficulty: 'beginner', cognitiveLevel: 'C1', cognitiveTier: 'LOTS' }
      ),
      q(
        '30100000-0000-4000-8000-000000000002',
        'Reading Comprehension',
        'Why did the small weaverbird refuse to stop gathering twigs during the dry season?',
        [
          'She anticipated the monsoon winds and strengthened her nest ahead of time.',
          'She wanted to sell the twigs to the forest king.',
          'She forgot where her tree was located.',
          'She enjoyed waking the lazy squirrel every noon.'
        ],
        0,
        'The weaverbird prepared early for the upcoming storm while others procrastinated.',
        {
          questionType: 'reading_comprehension',
          stimulusText:
            'While the hornbills sang on sunny branches, a small weaverbird spent every afternoon weaving tough grass fibers into a hanging nest. "Why work so hard when the sky is clear?" laughed the hornbill. Weeks later, when sudden monsoon gusts shook the canopy, only the weaverbird\'s woven dome stayed dry.',
          cognitiveLevel: 'C3'
        }
      ),
      q(
        '30100000-0000-4000-8000-000000000003',
        'Implicit Moral (Coda)',
        'Which proverb best matches the weaverbird fable above?',
        [
          'Preparation in calm times prevents crisis in stormy times.',
          'Never build a nest near tall trees.',
          'Singing is forbidden during sunny weather.',
          'Strength always defeats patience.'
        ],
        0,
        'The contrast between clear-sky preparation and monsoon survival teaches foresight.',
        { cognitiveLevel: 'C4', cognitiveTier: 'HOTS' }
      ),
      q(
        '30100000-0000-4000-8000-000000000004',
        'Personification',
        'Which line demonstrates personification in a Fable?',
        [
          'The proud stag admired his antlers in the stream and boasted of his speed.',
          'Deer belong to the mammal family Cervidae.',
          'Rivers flow downhill due to gravity.',
          'First, rinse the glass jar with clean water.'
        ],
        0,
        'Attributing human pride and speech ("admired", "boasted") to a stag is personification.',
        { cognitiveLevel: 'C3' }
      ),
      q(
        '30100000-0000-4000-8000-000000000005',
        'Tone & Irony',
        'In a fable where a boastful fox loses his dinner because he stops to flatter himself in a mirror, what literary device drives the ending?',
        ['Situational irony', 'Numerical tolerance', 'Imperative command', 'Causal thesis'],
        0,
        'The fox\'s vanity causes the exact opposite outcome of what he expected—situational irony.',
        { cognitiveLevel: 'C5', cognitiveTier: 'HOTS', weight: 2 }
      )
    ]
  },
  {
    topicId: 'd0000000-0000-4000-8000-000000000302',
    bankId: 'e0000000-0000-4000-8000-000000000302',
    gradeName: 'Kelas XII',
    kurmerTag: 'WAJIB KURMER 2025/2026',
    title: 'Analytical Exposition Text',
    subtopic: 'University Readiness, AI Ethics & Sustainability',
    description: 'Advanced analytical argumentation, counter-claim anticipation, nominalization, and academic register.',
    recommendedTrackId: 'space-circuit',
    questions: [
      q(
        '30200000-0000-4000-8000-000000000001',
        'Academic Register & Nominalization',
        'Which sentence uses formal nominalization typical of Grade XII Analytical Exposition?',
        [
          'The rapid adoption of renewable microgrids accelerates rural energy independence.',
          'People quickly using solar stuff makes villages get power fast.',
          'We really like green electricity a whole bunch.',
          'Turn on the solar switch right now!'
        ],
        0,
        'Nominalization ("rapid adoption", "energy independence") elevates academic precision.',
        { cognitiveLevel: 'C4', cognitiveTier: 'HOTS' }
      ),
      q(
        '30200000-0000-4000-8000-000000000002',
        'Cohesion & Connectors',
        'Automated grading tools save teachers hours of routine scoring; ____, human judgment remains indispensable for nuanced essays.',
        ['nonetheless', 'therefore', 'for instance', 'similarly'],
        0,
        '"Nonetheless" introduces a nuanced concession/contrast within an analytical paragraph.',
        { cognitiveLevel: 'C4', cognitiveTier: 'HOTS' }
      ),
      q(
        '30200000-0000-4000-8000-000000000003',
        'Reading Comprehension',
        'What central claim is defended in the passage?',
        [
          'Critical thinking skills remain essential even when AI tools assist students.',
          'Students should stop verifying facts from automated summaries.',
          'AI systems never produce hallucinated citations.',
          'Libraries should delete all digital databases.'
        ],
        0,
        'The text argues that critical source verification is indispensable alongside AI productivity.',
        {
          questionType: 'reading_comprehension',
          stimulusText:
            'Generative AI tools can draft outlines in seconds, yet critical source verification remains non-negotiable in senior high research. Because probabilistic models occasionally fabricate citations, students who master primary-source evaluation produce far more reliable scholarship.',
          cognitiveLevel: 'C4',
          cognitiveTier: 'HOTS'
        }
      ),
      q(
        '30200000-0000-4000-8000-000000000004',
        'Analytical vs Hortatory',
        'If an essay proves why urban bike lanes lower respiratory illness without telling the mayor what law to pass, which genre is it?',
        ['Analytical Exposition', 'Hortatory Exposition', 'Procedure Text', 'Recount Text'],
        0,
        'Analytical Exposition argues that something IS the case (Reiteration), without a "should/must" Recommendation.',
        { cognitiveLevel: 'C4', cognitiveTier: 'HOTS' }
      ),
      q(
        '30200000-0000-4000-8000-000000000005',
        'Evaluating Thesis Strength',
        'Which thesis is strongest for an Analytical Exposition essay?',
        [
          'Integrating vocational internships into Grade XII curricula bridges classroom theory and workplace readiness.',
          'Internships are something that schools have.',
          'Last summer I worked at a repair shop for two weeks.',
          'Students should immediately demand paid internships tomorrow.'
        ],
        0,
        'It states a clear, debatable analytical claim ("bridges classroom theory and workplace readiness") without being a pure command or anecdote.',
        { cognitiveLevel: 'C5', cognitiveTier: 'HOTS', weight: 2 }
      )
    ]
  },
  {
    topicId: 'd0000000-0000-4000-8000-000000000303',
    bankId: 'e0000000-0000-4000-8000-000000000303',
    gradeName: 'Kelas XII',
    kurmerTag: 'WAJIB KURMER 2025/2026',
    title: 'Hortatory Exposition',
    subtopic: 'Persuasive Advocacy & Action Recommendations',
    description: 'Thesis, Arguments, Recommendation, strong modality (should, ought to, must), and persuasive call to action.',
    recommendedTrackId: 'neon-metropolis',
    questions: [
      q(
        '30300000-0000-4000-8000-000000000001',
        'Social Function',
        'What is the primary social function of a Hortatory Exposition Text?',
        [
          'To persuade the reader or listener that something should or should not be done',
          'To describe a historical monument without taking any stance',
          'To balance pros and cons neutrally without giving a recommendation',
          'To narrate an animal fable from folklore'
        ],
        0,
        'Hortatory Exposition urges the audience to adopt a recommended course of action.',
        { difficulty: 'beginner', cognitiveLevel: 'C1', cognitiveTier: 'LOTS' }
      ),
      q(
        '30300000-0000-4000-8000-000000000002',
        'Generic Structure',
        'Which generic structure belongs to Hortatory Exposition?',
        [
          'Thesis -> Arguments -> Recommendation',
          'Thesis -> Arguments -> Reiteration',
          'Issue -> Arguments For -> Arguments Against -> Conclusion',
          'Orientation -> Events -> Reorientation'
        ],
        0,
        'Hortatory Exposition ends with a Recommendation stating what ought to be done.',
        { difficulty: 'beginner', cognitiveLevel: 'C1', cognitiveTier: 'LOTS' }
      ),
      q(
        '30300000-0000-4000-8000-000000000003',
        'Modality in Recommendations',
        'Which sentence best fits the Recommendation paragraph of a Hortatory Exposition on road safety?',
        [
          'Municipal authorities should enforce illuminated pedestrian crossings near every school zone.',
          'Pedestrian crossings are painted with white stripes.',
          'Yesterday a student crossed the road safely.',
          'Some drivers like fast cars, while others prefer bicycles.'
        ],
        0,
        'Modal "should" + action verb clearly expresses a policy recommendation.',
        { cognitiveLevel: 'C3' }
      ),
      q(
        '30300000-0000-4000-8000-000000000004',
        'Reading Comprehension',
        'Who is the target audience of the Recommendation in this excerpt?',
        [
          'School administrators and student councils',
          'Airline pilots and weather forecasters',
          'Deep-sea divers in Antarctica',
          'Classic fairy-tale characters'
        ],
        0,
        'The closing recommendation directly addresses school leaders and student councils.',
        {
          questionType: 'reading_comprehension',
          stimulusText:
            'Food waste in school cafeterias costs money and produces avoidable methane emissions. Students often discard untouched rice because portions are uniform. Therefore, school administrators and student councils ought to introduce customizable portion sizes and share surplus food safely.',
          cognitiveLevel: 'C3'
        }
      ),
      {
        id: '30300000-0000-4000-8000-000000000005',
        questionType: 'multiple_response',
        prompt: 'Select ALL modal expressions typically used in Hortatory Recommendations:',
        subtopic: 'Modality',
        difficulty: 'intermediate',
        cognitiveLevel: 'C2',
        cognitiveTier: 'MOTS',
        weight: 2,
        caseSensitive: false,
        options: [
          { id: 'a', label: 'A', text: 'ought to', isCorrect: true },
          { id: 'b', label: 'B', text: 'should', isCorrect: true },
          { id: 'c', label: 'C', text: 'must', isCorrect: true },
          { id: 'd', label: 'D', text: 'used to (past habit)', isCorrect: false }
        ],
        correctAnswer: ['a', 'b', 'c'],
        explanation: 'Ought to, should, and must express obligation/recommendation; "used to" expresses past habits.'
      }
    ]
  },
  {
    topicId: 'd0000000-0000-4000-8000-000000000304',
    bankId: 'e0000000-0000-4000-8000-000000000304',
    gradeName: 'Kelas XII',
    kurmerTag: 'WAJIB KURMER 2025/2026',
    title: 'Discussion Text',
    subtopic: 'Balanced Two-Sided Debates on Modern Issues',
    description: 'Issue, Arguments For, Arguments Against, Conclusion/Recommendation, and contrastive conjunctions.',
    recommendedTrackId: 'alpine-rush',
    questions: [
      q(
        '30400000-0000-4000-8000-000000000001',
        'Social Function',
        'How does a Discussion Text differ from an Exposition Text?',
        [
          'Discussion Text presents at least two contrasting viewpoints (pros and cons) before concluding',
          'Discussion Text defends only one side from start to finish',
          'Discussion Text tells a chronological personal vacation story',
          'Discussion Text gives step-by-step cooking instructions'
        ],
        0,
        'Discussion Text explores multiple perspectives (Supporting & Opposing arguments) on a controversial issue.',
        { difficulty: 'beginner', cognitiveLevel: 'C2', cognitiveTier: 'LOTS' }
      ),
      q(
        '30400000-0000-4000-8000-000000000002',
        'Generic Structure',
        'What are the four structural elements of a Discussion Text?',
        [
          'Issue, Arguments For (Supporting), Arguments Against (Opposing), Conclusion/Recommendation',
          'Orientation, Complication, Resolution, Coda',
          'Identification, Description, Summary',
          'Goal, Ingredients, Method'
        ],
        0,
        'Discussion Text introduces the Issue, examines Arguments For and Against, and ends with a balanced Conclusion.',
        { difficulty: 'beginner', cognitiveLevel: 'C1', cognitiveTier: 'LOTS' }
      ),
      q(
        '30400000-0000-4000-8000-000000000003',
        'Contrastive Connectors',
        'Proponents argue that four-day school weeks reduce commuting stress. ____, critics warn that longer daily hours tire younger learners.',
        ['On the other hand', 'As a result', 'First of all', 'Once upon a time'],
        0,
        '"On the other hand" signals the transition from supporting points to opposing arguments.',
        { cognitiveLevel: 'C3' }
      ),
      q(
        '30400000-0000-4000-8000-000000000004',
        'Reading Comprehension',
        'What is the main concern raised by the opposing viewpoint in the excerpt?',
        [
          'Unequal home internet access could widen learning gaps.',
          'Digital textbooks weigh too much inside backpacks.',
          'Teachers cannot read printed paper books.',
          'Schools have too many spare tablets.'
        ],
        0,
        'The second sentence highlights internet equity concerns for students without reliable home connectivity.',
        {
          questionType: 'reading_comprehension',
          stimulusText:
            'Many schools debate replacing printed textbooks with digital tablets. Supporters emphasize lighter backpacks and instant content updates. Conversely, opponents caution that unequal home internet access and screen fatigue could widen learning gaps.',
          cognitiveLevel: 'C4',
          cognitiveTier: 'HOTS'
        }
      ),
      q(
        '30400000-0000-4000-8000-000000000005',
        'Balanced Conclusion',
        'Which conclusion best reflects the fair, synthesized tone of a Discussion Text?',
        [
          'Schools can adopt hybrid e-textbooks while keeping offline printed copies available for students who need them.',
          'Anyone who likes paper books understands nothing about technology.',
          'Tablets must be banned forever without exception.',
          'First, plug in the tablet and press power.'
        ],
        0,
        'A strong Discussion conclusion synthesizes insights from both sides into a practical middle ground.',
        { cognitiveLevel: 'C5', cognitiveTier: 'HOTS', weight: 2 }
      )
    ]
  }
];
