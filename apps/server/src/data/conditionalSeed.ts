import type { QuestionPayload } from '@edu-racing/shared';
import type { SeedTopicBank } from './kurmerSeedX.js';

function c(
  num: string,
  subtopic: string,
  difficulty: 'beginner' | 'intermediate',
  cognitiveLevel: 'C1' | 'C2' | 'C3' | 'C4' | 'C5',
  cognitiveTier: 'LOTS' | 'MOTS' | 'HOTS',
  weight: number,
  prompt: string,
  stimulusText: string | undefined,
  opts: [string, string, string, string],
  explanation: string
): QuestionPayload {
  return {
    id: `f0000000-0000-4000-8000-0000000000${num}`,
    questionType: 'multiple_choice',
    prompt,
    stimulusText,
    subtopic,
    difficulty,
    cognitiveLevel,
    cognitiveTier,
    weight,
    caseSensitive: false,
    options: [
      { id: 'a', label: 'A', text: opts[0], isCorrect: true },
      { id: 'b', label: 'B', text: opts[1], isCorrect: false },
      { id: 'c', label: 'C', text: opts[2], isCorrect: false },
      { id: 'd', label: 'D', text: opts[3], isCorrect: false }
    ],
    correctAnswer: 'a',
    explanation
  };
}

export const CONDITIONAL_SENTENCES_BANK: SeedTopicBank = {
  topicId: 'd0000000-0000-4000-8000-000000000001',
  bankId: 'e0000000-0000-4000-8000-000000000001',
  gradeName: 'Kelas X',
  kurmerTag: 'STARTER BANK',
  title: 'Conditional Sentences (Zero, First, Second, Third)',
  subtopic: 'Zero, First, Second, and Third Conditionals',
  description: '30 balanced questions expressing facts, real possibilities, unreal present scenarios, and past regrets.',
  recommendedTrackId: 'neon-metropolis',
  questions: [
    c('01', 'Zero Conditional', 'beginner', 'C1', 'LOTS', 1, 'If you heat water to 100 degrees Celsius, it ____.', undefined, ['boils', 'boiled', 'will boil', 'would boil'], 'Zero conditional expresses scientific facts using Simple Present in both clauses.'),
    c('02', 'Zero Conditional', 'beginner', 'C1', 'LOTS', 1, 'Plants die if they ____ enough sunlight and water.', undefined, ['do not get', 'did not get', 'will not get', 'would not get'], 'General biological truths use Zero Conditional (if + simple present).'),
    c('03', 'Zero Conditional', 'beginner', 'C2', 'LOTS', 1, 'When the traffic light turns red, every driver ____ to stop.', undefined, ['has', 'had', 'will have', 'would have'], 'Traffic rules and habitual obligations use Simple Present ("has").'),
    c('04', 'Zero Conditional', 'beginner', 'C2', 'LOTS', 1, 'If you mix blue and yellow paint, you ____ green.', undefined, ['get', 'got', 'are getting', 'would get'], 'Always-true cause and effect uses Simple Present ("get").'),
    c('05', 'Zero Conditional', 'intermediate', 'C3', 'MOTS', 1.5, 'My little brother always ____ sleepy if he drinks warm milk before bed.', undefined, ['feels', 'felt', 'will feel', 'is feeling'], 'Personal habits with "if" take Zero Conditional Simple Present ("feels").'),
    c('06', 'Zero Conditional', 'intermediate', 'C4', 'MOTS', 1.5, 'Read the lab rule: "If acid touches litmus paper, the paper turns red." What does this sentence express?', 'Chemistry Lab Safety Poster: Always wear goggles. If acid touches blue litmus paper, the paper turns red immediately.', ['A universal chemical reaction that happens every time', 'An impossible wish about the past', 'An uncertain prediction for next week', 'An imaginary situation in the present'], 'Zero conditional describes repeatable facts and general truths.'),
    c('07', 'Zero Conditional', 'intermediate', 'C4', 'MOTS', 1.5, 'Which sentence correctly uses a Zero Conditional?', undefined, ['If you press the brake pedal, the car slows down.', 'If you pressed the brake pedal, the car slows down.', 'If you press the brake pedal, the car slowed down.', 'If you will press the brake pedal, the car slows down.'], 'Both clauses in Zero Conditional must be in Simple Present tense.'),
    c('08', 'First Conditional', 'beginner', 'C2', 'LOTS', 1, 'If it rains this afternoon, our football team ____ practice inside the gym.', undefined, ['will hold', 'held', 'would hold', 'had held'], 'First Conditional: If + Simple Present, will + base verb.'),
    c('09', 'First Conditional', 'beginner', 'C2', 'LOTS', 1, 'Rina will pass the driving test if she ____ carefully every day.', undefined, ['practices', 'practiced', 'will practice', 'had practiced'], 'The if-clause in First Conditional uses Simple Present ("practices").'),
    c('10', 'First Conditional', 'beginner', 'C3', 'MOTS', 1, 'If you do not charge your tablet now, the battery ____ out during the quiz.', undefined, ['will run', 'ran', 'would run', 'runs out'], 'Likely future consequence uses "will run".'),
    c('11', 'First Conditional', 'intermediate', 'C3', 'MOTS', 1.5, 'We ____ the early train unless we leave the house within ten minutes.', undefined, ['will miss', 'missed', 'would miss', 'have missed'], '"Unless" means "if not" in a real future condition, paired with "will miss".'),
    c('12', 'First Conditional', 'intermediate', 'C3', 'MOTS', 1.5, 'If the teacher ____ the assignment deadline to Friday, more students will submit complete projects.', undefined, ['extends', 'extended', 'will extend', 'would extend'], 'Simple Present ("extends") is required in the First Conditional if-clause.'),
    c('13', 'First Conditional', 'intermediate', 'C4', 'MOTS', 1.5, 'Based on the school announcement, what will happen if the registration reaches 40 students?', 'School Robotics Club Notice: Registration closes on Wednesday. If registration reaches 40 students before Wednesday, the club will open a second workshop class.', ['A second workshop class will be opened.', 'The club will cancel all classes.', 'Students would have missed the deadline.', 'No new students could ever join.'], 'The notice states a real future condition using First Conditional.'),
    c('14', 'First Conditional', 'intermediate', 'C4', 'MOTS', 1.5, 'Choose the grammatically accurate First Conditional sentence for an everyday warning:', undefined, ['If you forget your helmet, the track marshal will not let you race.', 'If you will forget your helmet, the track marshal does not let you race.', 'If you forgot your helmet, the track marshal will not let you race.', 'If you forget your helmet, the track marshal would not let you race.'], 'First Conditional pairs Simple Present with "will + base verb".'),
    c('15', 'First Conditional', 'intermediate', 'C3', 'MOTS', 1.5, 'If the bus arrives on time, Maya ____ at the library before 8:00 a.m.', undefined, ['can study', 'studied', 'would have studied', 'had studied'], 'Modal "can" can replace "will" in First Conditional results.'),
    c('16', 'Second Conditional', 'beginner', 'C2', 'LOTS', 1, 'If I had a faster electric bike, I ____ to school in ten minutes.', undefined, ['would ride', 'will ride', 'ride', 'had ridden'], 'Second Conditional: If + Simple Past, would + base verb.'),
    c('17', 'Second Conditional', 'beginner', 'C2', 'LOTS', 1, 'If Budi ____ more free time this semester, he would join the school debate team.', undefined, ['had', 'has', 'will have', 'would have'], 'In Second Conditional, the if-clause takes Simple Past ("had").'),
    c('18', 'Second Conditional', 'intermediate', 'C3', 'MOTS', 1.5, 'If I ____ you, I would double-check the lab calculations before submitting.', undefined, ['were', 'am', 'will be', 'have been'], 'Formal Second Conditional uses "were" for all subjects ("If I were you").'),
    c('19', 'Second Conditional', 'intermediate', 'C3', 'MOTS', 1.5, 'What would our city look like if every bus ____ on clean solar electricity?', undefined, ['ran', 'runs', 'will run', 'had run'], 'Hypothetical present questions use Simple Past ("ran") in the if-clause.'),
    c('20', 'Second Conditional', 'intermediate', 'C4', 'MOTS', 1.5, 'Read the sentence: "If Dina lived closer to the stadium, she would attend every practice." What is true right now?', undefined, ['Dina does not live close to the stadium.', 'Dina attends every practice easily.', 'Dina moved closer yesterday.', 'Dina will definitely move next week.'], 'Second Conditional implies the opposite of present reality.'),
    c('21', 'Second Conditional', 'intermediate', 'C4', 'HOTS', 2, 'Which sentence best expresses an unlikely present scenario?', undefined, ['If humans could breathe underwater without gear, ocean exploration would be much easier.', 'If humans can breathe underwater, ocean exploration will be easier.', 'If humans breathed underwater yesterday, they explored the ocean.', 'If humans breathe underwater, ocean exploration was easier.'], '"Could + verb" with "would + verb" expresses an imaginary present ability.'),
    c('22', 'Second Conditional', 'intermediate', 'C3', 'MOTS', 1.5, 'They would travel across Java by train if the school holiday ____ longer.', undefined, ['were', 'is', 'will be', 'had been'], 'Subjunctive "were" expresses an unreal present condition.'),
    c('23', 'Second Conditional', 'intermediate', 'C4', 'HOTS', 2, 'Compare: (1) "If I find your notes, I will call you." vs (2) "If I found a wallet on Mars, I would show it to NASA." Why does (2) use Second Conditional?', undefined, ['Because finding a wallet on Mars is purely imaginary.', 'Because it happens every day like a scientific law.', 'Because it happened in the past and cannot change.', 'Because the speaker expects to go to Mars tomorrow.'], 'Second Conditional is chosen for imaginary or highly improbable scenarios.'),
    c('24', 'Third Conditional', 'intermediate', 'C2', 'LOTS', 1.5, 'If Tari had set her alarm last night, she ____ the morning bus.', undefined, ['would not have missed', 'will not miss', 'did not miss', 'would not miss'], 'Third Conditional: If + Past Perfect, would have + past participle.'),
    c('25', 'Third Conditional', 'intermediate', 'C3', 'MOTS', 1.5, 'If the mechanic ____ the tire pressure before the race, the car would have finished first.', undefined, ['had checked', 'checked', 'checks', 'would check'], 'Third Conditional if-clause requires Past Perfect ("had checked").'),
    c('26', 'Third Conditional', 'intermediate', 'C3', 'MOTS', 1.5, 'We would have saved two hours on the road if we ____ the coastal bridge route.', undefined, ['had taken', 'took', 'take', 'would take'], 'Past unreal condition takes Past Perfect ("had taken").'),
    c('27', 'Third Conditional', 'intermediate', 'C4', 'HOTS', 2, 'Read the diary entry: "If I had backed up my presentation, I would not have lost my slides when my laptop crashed." What actually happened?', 'Student Diary: Yesterday was stressful. If I had backed up my presentation, I would not have lost my slides when my laptop crashed before class.', ['The student did not back up the presentation and lost the slides.', 'The student backed up the presentation and saved the slides.', 'The laptop will crash tomorrow unless backed up.', 'The student never made any slides.'], 'Third Conditional reflects on an unchangeable past outcome.'),
    c('28', 'Third Conditional', 'intermediate', 'C4', 'HOTS', 2, 'Which sentence correctly expresses regret about a past exam?', undefined, ['If I had reviewed the irregular verbs earlier, I would have answered all questions.', 'If I reviewed the irregular verbs earlier, I will answer all questions.', 'If I had reviewed the irregular verbs earlier, I would answer all questions.', 'If I review the irregular verbs earlier, I would have answered all questions.'], 'Past regret requires Past Perfect + "would have + V3".'),
    c('29', 'Third Conditional', 'intermediate', 'C5', 'HOTS', 2, 'Identify the error in: "If Andi would have studied harder last month, he would have won the scholarship."', undefined, ['"would have studied" in the if-clause should be "had studied".', '"would have won" should be "will win".', '"last month" cannot be used with past tense.', 'There is no error in the sentence.'], 'In Third Conditional, the if-clause uses Past Perfect ("had studied"), not "would have".'),
    c('30', 'Third Conditional', 'intermediate', 'C5', 'HOTS', 2, 'Read the match report: "The goalkeeper slipped on the wet turf. If he had worn dry-grip cleats, he might have stopped the final penalty." Why is "might have stopped" used?', undefined, ['To show a possible—not guaranteed—past outcome had conditions been different.', 'To describe a scientific law that happens every time it rains.', 'To warn the goalkeeper about next Sunday\'s match.', 'To give present advice to another player.'], '"Might have + past participle" expresses a plausible past possibility.')
  ]
};
