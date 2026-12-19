-- OPTIONAL: one sample test (5 simple questions) to check the whole flow. Delete it later in Supabase.
with s as (select id from public.test_series where category = 'homi-bhabha' limit 1),
t as (
  insert into public.tests (series_id, title, question_count, marks_per_question, duration_minutes)
  select id, 'Sample Test 1 (delete later)', 5, 1, 10 from s
  returning id
)
insert into public.test_questions (test_id, subject, question, options, correct, explanation)
select t.id, v.subject, v.q, v.opts::jsonb, v.c, v.e from t, (values
 ('Science','Which gas do plants take in for photosynthesis?','["Oxygen","Carbon dioxide","Nitrogen","Hydrogen"]',1,'Plants take in carbon dioxide.'),
 ('Science','What is the SI unit of force?','["Joule","Watt","Newton","Pascal"]',2,'Force is measured in newton.'),
 ('Mathematics','What is the value of 12 x 12?','["124","144","142","154"]',1,'12 x 12 = 144.'),
 ('Mathematics','The sum of angles of a triangle is?','["90 degrees","180 degrees","270 degrees","360 degrees"]',1,'Angle sum of a triangle is 180 degrees.'),
 ('Science','Which part of the cell contains genetic material?','["Nucleus","Ribosome","Cell wall","Vacuole"]',0,'The nucleus holds DNA.')
) as v(subject,q,opts,c,e);
