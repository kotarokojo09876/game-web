-- ============================================================================
-- EDU RACING CHAMPIONSHIP — INITIAL QUESTION BANK SEED (30 VERIFIED ITEMS)
-- Subject: Bahasa Inggris | Level: SMA/SMK Kelas X | Topic: Conditional Sentences
-- Seed: 002_english_x_conditional_sentences.sql
-- ============================================================================

INSERT INTO topics (id, subject_id, grade_level_id, workspace_id, title, subtopic, description) VALUES
  ('d0000000-0000-4000-8000-000000000001', 'c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000010', NULL,
   'Conditional Sentences', 'Zero, First, Second, and Third Conditionals',
   'Expressing general truths, real future possibilities, unreal present situations, and past hypothetical regrets.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO question_banks (id, workspace_id, author_id, title, description, education_level_id, grade_level_id, subject_id, topic_id, language, visibility, current_version) VALUES
  ('e0000000-0000-4000-8000-000000000001', NULL, NULL,
   'Conditional Sentences — Grade X SMA/SMK (Starter Bank)',
   '30 balanced questions covering Zero, First, Second, and Third Conditionals with everyday, literacy, and analytical contexts.',
   'a0000000-0000-4000-8000-000000000005', 'b0000000-0000-4000-8000-000000000010',
   'c0000000-0000-4000-8000-000000000001', 'd0000000-0000-4000-8000-000000000001',
   'en', 'public', 1)
ON CONFLICT (id) DO NOTHING;

INSERT INTO question_bank_versions (id, question_bank_id, version_number, changelog) VALUES
  ('e1000000-0000-4000-8000-000000000001', 'e0000000-0000-4000-8000-000000000001', 1, 'Initial verified 30-item seed')
ON CONFLICT (question_bank_id, version_number) DO NOTHING;

-- Insert 30 Questions & Options via DO block for clean relational integrity
DO $$
DECLARE
  v_bank_id UUID := 'e0000000-0000-4000-8000-000000000001';
  v_qid UUID;
  v_idx INTEGER := 0;
  v_item RECORD;
BEGIN
  FOR v_item IN
    SELECT * FROM (VALUES
      -- ZERO CONDITIONAL (1-7)
      ('f0000000-0000-4000-8000-000000000001'::uuid, 'Zero Conditional', 'beginner', 'C1', 'LOTS', 1.0,
       'If you heat water to 100 degrees Celsius, it ____.', NULL,
       'boils', 'boiled', 'will boil', 'would boil', 'a',
       'Zero conditional expresses scientific facts using Simple Present in both the if-clause and main clause.'),
      ('f0000000-0000-4000-8000-000000000002'::uuid, 'Zero Conditional', 'beginner', 'C1', 'LOTS', 1.0,
       'Plants die if they ____ enough sunlight and water.', NULL,
       'do not get', 'did not get', 'will not get', 'would not get', 'a',
       'General biological truths use Zero Conditional (if + simple present).'),
      ('f0000000-0000-4000-8000-000000000003'::uuid, 'Zero Conditional', 'beginner', 'C2', 'LOTS', 1.0,
       'When the traffic light turns red, every driver ____ to stop.', NULL,
       'has', 'had', 'will have', 'would have', 'a',
       'Traffic rules and habitual obligations use Simple Present ("has") in Zero Conditional.'),
      ('f0000000-0000-4000-8000-000000000004'::uuid, 'Zero Conditional', 'beginner', 'C2', 'LOTS', 1.0,
       'If you mix blue and yellow paint, you ____ green.', NULL,
       'get', 'got', 'are getting', 'would get', 'a',
       'Always-true cause and effect uses Simple Present ("get").'),
      ('f0000000-0000-4000-8000-000000000005'::uuid, 'Zero Conditional', 'intermediate', 'C3', 'MOTS', 1.5,
       'My little brother always ____ sleepy if he drinks warm milk before bed.', NULL,
       'feels', 'felt', 'will feel', 'is feeling', 'a',
       'Personal habits ("always") with "if" take Zero Conditional Simple Present ("feels").'),
      ('f0000000-0000-4000-8000-000000000006'::uuid, 'Zero Conditional', 'intermediate', 'C4', 'MOTS', 1.5,
       'Read the lab rule: "If acid touches litmus paper, the paper turns red." What does this sentence express?',
       'Chemistry Lab Safety Poster: Always wear goggles. If acid touches blue litmus paper, the paper turns red immediately.',
       'A universal chemical reaction that happens every time', 'An impossible wish about the past', 'An uncertain prediction for next week', 'An imaginary situation in the present', 'a',
       'Zero conditional describes repeatable facts and general truths.'),
      ('f0000000-0000-4000-8000-000000000007'::uuid, 'Zero Conditional', 'intermediate', 'C4', 'MOTS', 1.5,
       'Which sentence correctly uses a Zero Conditional?', NULL,
       'If you press the brake pedal, the car slows down.', 'If you pressed the brake pedal, the car slows down.', 'If you press the brake pedal, the car slowed down.', 'If you will press the brake pedal, the car slows down.', 'a',
       'Both clauses in Zero Conditional must be in Simple Present tense.'),

      -- FIRST CONDITIONAL (8-15)
      ('f0000000-0000-4000-8000-000000000008'::uuid, 'First Conditional', 'beginner', 'C2', 'LOTS', 1.0,
       'If it rains this afternoon, our football team ____ practice inside the gym.', NULL,
       'will hold', 'held', 'would hold', 'had held', 'a',
       'First Conditional describes real future possibilities: If + Simple Present, will + base verb.'),
      ('f0000000-0000-4000-8000-000000000009'::uuid, 'First Conditional', 'beginner', 'C2', 'LOTS', 1.0,
       'Rina will pass the driving test if she ____ carefully every day.', NULL,
       'practices', 'practiced', 'will practice', 'had practiced', 'a',
       'In First Conditional, the if-clause uses Simple Present ("practices"), never "will".'),
      ('f0000000-0000-4000-8000-000000000010'::uuid, 'First Conditional', 'beginner', 'C3', 'MOTS', 1.0,
       'If you do not charge your tablet now, the battery ____ out during the quiz.', NULL,
       'will run', 'ran', 'would run', 'runs out', 'a',
       'A likely future consequence uses "will run".'),
      ('f0000000-0000-4000-8000-000000000011'::uuid, 'First Conditional', 'intermediate', 'C3', 'MOTS', 1.5,
       'We ____ the early train unless we leave the house within ten minutes.', NULL,
       'will miss', 'missed', 'would miss', 'have missed', 'a',
       '"Unless" means "if not" in a real future condition, paired with "will miss".'),
      ('f0000000-0000-4000-8000-000000000012'::uuid, 'First Conditional', 'intermediate', 'C3', 'MOTS', 1.5,
       'If the teacher ____ the assignment deadline to Friday, more students will submit complete projects.', NULL,
       'extends', 'extended', 'will extend', 'would extend', 'a',
       'Simple Present ("extends") is required in the First Conditional if-clause.'),
      ('f0000000-0000-4000-8000-000000000013'::uuid, 'First Conditional', 'intermediate', 'C4', 'MOTS', 1.5,
       'Based on the school announcement, what will happen if the registration reaches 40 students?',
       'School Robotics Club Notice: Registration closes on Wednesday. If registration reaches 40 students before Wednesday, the club will open a second workshop class.',
       'A second workshop class will be opened.', 'The club will cancel all classes.', 'Students would have missed the deadline.', 'No new students could ever join.', 'a',
       'The notice explicitly states a real future condition using First Conditional.'),
      ('f0000000-0000-4000-8000-000000000014'::uuid, 'First Conditional', 'intermediate', 'C4', 'MOTS', 1.5,
       'Choose the grammatically accurate First Conditional sentence for an everyday warning:', NULL,
       'If you forget your helmet, the track marshal will not let you race.', 'If you will forget your helmet, the track marshal does not let you race.', 'If you forgot your helmet, the track marshal will not let you race.', 'If you forget your helmet, the track marshal would not let you race.', 'a',
       'First Conditional pairs Simple Present in the condition with "will + verb" in the result.'),
      ('f0000000-0000-4000-8000-000000000015'::uuid, 'First Conditional', 'intermediate', 'C3', 'MOTS', 1.5,
       'If the bus arrives on time, Maya ____ at the library before 8:00 a.m.', NULL,
       'can study', 'studied', 'would have studied', 'had studied', 'a',
       'Modal "can" can replace "will" in First Conditional results to express future ability/possibility.'),

      -- SECOND CONDITIONAL (16-23)
      ('f0000000-0000-4000-8000-000000000016'::uuid, 'Second Conditional', 'beginner', 'C2', 'LOTS', 1.0,
       'If I had a faster electric bike, I ____ to school in ten minutes.', NULL,
       'would ride', 'will ride', 'ride', 'had ridden', 'a',
       'Second Conditional expresses unreal present/future wishes: If + Simple Past, would + base verb.'),
      ('f0000000-0000-4000-8000-000000000017'::uuid, 'Second Conditional', 'beginner', 'C2', 'LOTS', 1.0,
       'If Budi ____ more free time this semester, he would join the school debate team.', NULL,
       'had', 'has', 'will have', 'would have', 'a',
       'In Second Conditional, the if-clause takes Simple Past ("had") to show an unreal present state.'),
      ('f0000000-0000-4000-8000-000000000018'::uuid, 'Second Conditional', 'intermediate', 'C3', 'MOTS', 1.5,
       'If I ____ you, I would double-check the lab calculations before submitting.', NULL,
       'were', 'am', 'will be', 'have been', 'a',
       'Formal Second Conditional uses "were" for all subjects in hypothetical advice ("If I were you").'),
      ('f0000000-0000-4000-8000-000000000019'::uuid, 'Second Conditional', 'intermediate', 'C3', 'MOTS', 1.5,
       'What would our city look like if every bus ____ on clean solar electricity?', NULL,
       'ran', 'runs', 'will run', 'had run', 'a',
       'Hypothetical question about the present uses Simple Past ("ran") in the if-clause.'),
      ('f0000000-0000-4000-8000-000000000020'::uuid, 'Second Conditional', 'intermediate', 'C4', 'MOTS', 1.5,
       'Read the sentence: "If Dina lived closer to the stadium, she would attend every practice." What is true right now?', NULL,
       'Dina does not live close to the stadium.', 'Dina attends every practice easily.', 'Dina moved closer yesterday.', 'Dina will definitely move next week.', 'a',
       'Second Conditional implies the opposite of the present reality.'),
      ('f0000000-0000-4000-8000-000000000021'::uuid, 'Second Conditional', 'intermediate', 'C4', 'HOTS', 2.0,
       'Which sentence best expresses an unlikely present scenario?', NULL,
       'If humans could breathe underwater without gear, ocean exploration would be much easier.', 'If humans can breathe underwater, ocean exploration will be easier.', 'If humans breathed underwater yesterday, they explored the ocean.', 'If humans breathe underwater, ocean exploration was easier.', 'a',
       '"Could + base verb" in the if-clause with "would + be" expresses an imaginary present ability.'),
      ('f0000000-0000-4000-8000-000000000022'::uuid, 'Second Conditional', 'intermediate', 'C3', 'MOTS', 1.5,
       'They would travel across Java by train if the school holiday ____ longer.', NULL,
       'were', 'is', 'will be', 'had been', 'a',
       'Subjunctive "were" expresses an unreal condition in the present.'),
      ('f0000000-0000-4000-8000-000000000023'::uuid, 'Second Conditional', 'intermediate', 'C4', 'HOTS', 2.0,
       'Compare: (1) "If I find your notes, I will call you." vs (2) "If I found a wallet on Mars, I would show it to NASA." Why does (2) use Second Conditional?', NULL,
       'Because finding a wallet on Mars is purely imaginary.', 'Because it happens every day like a scientific law.', 'Because it happened in the past and cannot change.', 'Because the speaker expects to go to Mars tomorrow.', 'a',
       'Second Conditional is chosen for imaginary or highly improbable scenarios.'),

      -- THIRD CONDITIONAL (24-30)
      ('f0000000-0000-4000-8000-000000000024'::uuid, 'Third Conditional', 'intermediate', 'C2', 'LOTS', 1.5,
       'If Tari had set her alarm last night, she ____ the morning bus.', NULL,
       'would not have missed', 'will not miss', 'did not miss', 'would not miss', 'a',
       'Third Conditional describes unreal past situations: If + Past Perfect, would have + past participle.'),
      ('f0000000-0000-4000-8000-000000000025'::uuid, 'Third Conditional', 'intermediate', 'C3', 'MOTS', 1.5,
       'If the mechanic ____ the tire pressure before the race, the car would have finished first.', NULL,
       'had checked', 'checked', 'checks', 'would check', 'a',
       'The if-clause in Third Conditional requires Past Perfect ("had checked").'),
      ('f0000000-0000-4000-8000-000000000026'::uuid, 'Third Conditional', 'intermediate', 'C3', 'MOTS', 1.5,
       'We would have saved two hours on the road if we ____ the coastal bridge route.', NULL,
       'had taken', 'took', 'take', 'would take', 'a',
       'Past unreal condition takes Past Perfect ("had taken").'),
      ('f0000000-0000-4000-8000-000000000027'::uuid, 'Third Conditional', 'intermediate', 'C4', 'HOTS', 2.0,
       'Read the diary entry: "If I had backed up my presentation, I would not have lost my slides when my laptop crashed." What actually happened?',
       'Student Diary: Yesterday was stressful. If I had backed up my presentation, I would not have lost my slides when my laptop crashed before class.',
       'The student did not back up the presentation and lost the slides.', 'The student backed up the presentation and saved the slides.', 'The laptop will crash tomorrow unless backed up.', 'The student never made any slides.', 'a',
       'Third Conditional reflects on a past event that cannot be changed.'),
      ('f0000000-0000-4000-8000-000000000028'::uuid, 'Third Conditional', 'intermediate', 'C4', 'HOTS', 2.0,
       'Which sentence correctly expresses regret about a past exam?', NULL,
       'If I had reviewed the irregular verbs earlier, I would have answered all questions.', 'If I reviewed the irregular verbs earlier, I will answer all questions.', 'If I had reviewed the irregular verbs earlier, I would answer all questions.', 'If I review the irregular verbs earlier, I would have answered all questions.', 'a',
       'Past regret requires Past Perfect ("had reviewed") + "would have + V3" ("would have answered").'),
      ('f0000000-0000-4000-8000-000000000029'::uuid, 'Third Conditional', 'intermediate', 'C5', 'HOTS', 2.0,
       'Identify the error in: "If Andi would have studied harder last month, he would have won the scholarship."', NULL,
       '"would have studied" in the if-clause should be "had studied".', '"would have won" should be "will win".', '"last month" cannot be used with past tense.', 'There is no error in the sentence.', 'a',
       'In standard English Third Conditional, "would have" belongs in the main clause, while the if-clause uses Past Perfect ("had studied").'),
      ('f0000000-0000-4000-8000-000000000030'::uuid, 'Third Conditional', 'intermediate', 'C5', 'HOTS', 2.0,
       'Read the match report: "The goalkeeper slipped on the wet turf. If he had worn dry-grip cleats, he might have stopped the final penalty." Why is "might have stopped" used?', NULL,
       'To show a possible—not guaranteed—past outcome had conditions been different.', 'To describe a scientific law that happens every time it rains.', 'To warn the goalkeeper about next Sunday''s match.', 'To give present advice to another player.', 'a',
       '"Might have + past participle" expresses a plausible past possibility in Third Conditional.')
    ) AS t(qid, subtopic, diff, cog, tier, weight, prompt, stimulus, opt_a, opt_b, opt_c, opt_d, ans, expl)
  LOOP
    v_idx := v_idx + 1;
    v_qid := v_item.qid;

    INSERT INTO questions (
      id, question_bank_id, version_number, question_type, prompt, stimulus_text,
      subtopic, difficulty, cognitive_level, cognitive_tier, weight,
      correct_answer, explanation, is_ai_generated, teacher_verified
    ) VALUES (
      v_qid, v_bank_id, 1, 'multiple_choice', v_item.prompt, v_item.stimulus,
      v_item.subtopic, v_item.diff, v_item.cog, v_item.tier, v_item.weight,
      to_jsonb(v_item.ans), v_item.expl, FALSE, TRUE
    ) ON CONFLICT (id) DO NOTHING;

    INSERT INTO question_options (question_id, option_key, label, option_text, is_correct, sort_order) VALUES
      (v_qid, 'a', 'A', v_item.opt_a, v_item.ans = 'a', 1),
      (v_qid, 'b', 'B', v_item.opt_b, v_item.ans = 'b', 2),
      (v_qid, 'c', 'C', v_item.opt_c, v_item.ans = 'c', 3),
      (v_qid, 'd', 'D', v_item.opt_d, v_item.ans = 'd', 4)
    ON CONFLICT (question_id, option_key) DO NOTHING;
  END LOOP;
END $$;
