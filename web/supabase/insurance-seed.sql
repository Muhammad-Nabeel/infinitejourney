-- Travel insurance: the plans on the United Insurance price sheet (Aug 2023) and the starting list of countries.
-- Run after schema.sql. Safe to run again: plans are added only while the table is empty, countries only when
-- their code is not stored yet. Prices are PKR; ages 66-75 +50%, 76-80 +75%, 81-85 +100% on individual plans.
-- Generated; edit plans and countries in Admin -> Insurance Plans / Insurance Countries afterwards.

insert into public.insurance_plans (insurer, name, regions, coverage, currency, prices, features, age_loadings, note, sort_order)
select * from (values
  ('United Insurance', 'Diamond', array['schengen']::text[], 'USD 50,000', 'PKR', '[{"duration":"7D","individual":3105,"family":4830},{"duration":"10D","individual":3508,"family":5175},{"duration":"15D","individual":4025,"family":6095},{"duration":"21D","individual":4830,"family":7015},{"duration":"31D","individual":5980,"family":8395},{"duration":"62D","individual":9488,"family":13800},{"duration":"92D","individual":11500,"family":17825},{"duration":"180D","individual":15525,"family":23115},{"duration":"1Y","individual":22425,"family":35075}]'::jsonb, '[{"label":"Medical cover","value":"Up to USD 50,000"},{"label":"COVID-19","value":"Covered under hospitalisation (and quarantine or isolation within hospital premises only)"},{"label":"Family plan","value":"Husband, wife and up to 3 children under 18"}]'::jsonb, '{"66-75":50,"76-80":75,"81-85":100}'::jsonb, 'Schengen countries & Turkey', 1),
  ('United Insurance', 'Gold', array['schengen']::text[], 'USD 50,000', 'PKR', '[{"duration":"7D","individual":1725,"family":2933},{"duration":"10D","individual":2185,"family":3450},{"duration":"15D","individual":2530,"family":3910},{"duration":"21D","individual":2875,"family":4600},{"duration":"31D","individual":3450,"family":5520},{"duration":"62D","individual":5233,"family":9200},{"duration":"92D","individual":6095,"family":11500},{"duration":"180D","individual":8625,"family":13800},{"duration":"1Y","individual":13225,"family":20700},{"duration":"2Y","individual":26450,"family":43700}]'::jsonb, '[{"label":"Medical cover","value":"Up to USD 50,000"},{"label":"COVID-19","value":"Covered under hospitalisation (and quarantine or isolation within hospital premises only)"},{"label":"Family plan","value":"Husband, wife and up to 3 children under 18"}]'::jsonb, '{"66-75":50,"76-80":75,"81-85":100}'::jsonb, 'Schengen countries & Turkey', 2),
  ('United Insurance', 'Silver', array['world']::text[], 'USD 25,000', 'PKR', '[{"duration":"7D","individual":1610,"family":2760},{"duration":"10D","individual":2013,"family":3393},{"duration":"15D","individual":2473,"family":3795},{"duration":"21D","individual":2990,"family":5031},{"duration":"31D","individual":3738,"family":6555},{"duration":"62D","individual":5060,"family":10120},{"duration":"92D","individual":6555,"family":12075},{"duration":"180D","individual":8855,"family":16963},{"duration":"1Y","individual":13685,"family":31625}]'::jsonb, '[{"label":"Medical cover","value":"Up to USD 25,000"},{"label":"COVID-19","value":"Covered under hospitalisation (and quarantine or isolation within hospital premises only)"},{"label":"Family plan","value":"Husband, wife and up to 3 children under 18"}]'::jsonb, '{"66-75":50,"76-80":75,"81-85":100}'::jsonb, 'Rest of the world (not USA, Canada, Turkey or Australia)', 3),
  ('United Insurance', 'Standard', array['world']::text[], 'USD 10,000', 'PKR', '[{"duration":"7D","individual":805,"family":1288},{"duration":"10D","individual":966,"family":1449},{"duration":"15D","individual":1127,"family":1610},{"duration":"21D","individual":1771,"family":2254},{"duration":"31D","individual":1944,"family":2737},{"duration":"62D","individual":3542,"family":4991},{"duration":"92D","individual":4629,"family":8372},{"duration":"180D","individual":7728,"family":15640},{"duration":"1Y","individual":10506,"family":17710}]'::jsonb, '[{"label":"Medical cover","value":"Up to USD 10,000"},{"label":"COVID-19","value":"Covered under hospitalisation (and quarantine or isolation within hospital premises only)"},{"label":"Family plan","value":"Husband, wife and up to 3 children under 18"}]'::jsonb, '{"66-75":50,"76-80":75,"81-85":100}'::jsonb, 'Rest of the world (not USA, Canada, Turkey or Australia)', 4),
  ('United Insurance', 'Platinum', array['schengen', 'world', 'usa']::text[], 'USD 100,000', 'PKR', '[{"duration":"7D","individual":5175,"family":10350},{"duration":"10D","individual":5980,"family":11960},{"duration":"15D","individual":7475,"family":14950},{"duration":"21D","individual":8625,"family":17250},{"duration":"31D","individual":10580,"family":21160},{"duration":"62D","individual":16445,"family":32890},{"duration":"92D","individual":18975,"family":37950},{"duration":"180D","individual":26450,"family":52900},{"duration":"1Y","individual":40250,"family":80500}]'::jsonb, '[{"label":"Medical cover","value":"Up to USD 100,000"},{"label":"COVID-19","value":"Covered under hospitalisation (and quarantine or isolation within hospital premises only)"},{"label":"Family plan","value":"Husband, wife and up to 3 children under 18"}]'::jsonb, '{"66-75":50,"76-80":75,"81-85":100}'::jsonb, 'Worldwide', 5),
  ('United Insurance', 'Gold Plus', array['schengen', 'world', 'usa']::text[], 'USD 50,000', 'PKR', '[{"duration":"7D","individual":2530,"family":5060},{"duration":"10D","individual":3163,"family":6325},{"duration":"15D","individual":3853,"family":7705},{"duration":"21D","individual":4658,"family":9315},{"duration":"31D","individual":6181,"family":12363},{"duration":"62D","individual":7820,"family":16675},{"duration":"92D","individual":11270,"family":20700},{"duration":"180D","individual":16675,"family":25300},{"duration":"1Y","individual":21275,"family":32200},{"duration":"2Y","individual":34500,"family":51750}]'::jsonb, '[{"label":"Medical cover","value":"Up to USD 50,000"},{"label":"COVID-19","value":"Covered under hospitalisation (and quarantine or isolation within hospital premises only)"},{"label":"Family plan","value":"Husband, wife and up to 3 children under 18"}]'::jsonb, '{"66-75":50,"76-80":75,"81-85":100}'::jsonb, 'Worldwide', 6)
) as v(insurer, name, regions, coverage, currency, prices, features, age_loadings, note, sort_order)
where not exists (select 1 from public.insurance_plans);

-- Countries start as noindex: each page goes into Google once it has its own intro (below, or Admin -> Insurance Countries).
insert into public.insurance_countries (code, name, slug, region, is_popular) values
  ('AF', 'Afghanistan', 'afghanistan', 'world', false),
  ('AL', 'Albania', 'albania', 'world', false),
  ('DZ', 'Algeria', 'algeria', 'world', false),
  ('AO', 'Angola', 'angola', 'world', false),
  ('AR', 'Argentina', 'argentina', 'world', false),
  ('AM', 'Armenia', 'armenia', 'world', false),
  ('AU', 'Australia', 'australia', 'usa', true),
  ('AT', 'Austria', 'austria', 'schengen', false),
  ('AZ', 'Azerbaijan', 'azerbaijan', 'world', false),
  ('BS', 'Bahamas', 'bahamas', 'world', false),
  ('BH', 'Bahrain', 'bahrain', 'world', false),
  ('BD', 'Bangladesh', 'bangladesh', 'world', false),
  ('BB', 'Barbados', 'barbados', 'world', false),
  ('BY', 'Belarus', 'belarus', 'world', false),
  ('BE', 'Belgium', 'belgium', 'schengen', false),
  ('BZ', 'Belize', 'belize', 'world', false),
  ('BT', 'Bhutan', 'bhutan', 'world', false),
  ('BO', 'Bolivia', 'bolivia', 'world', false),
  ('BA', 'Bosnia and Herzegovina', 'bosnia-and-herzegovina', 'world', false),
  ('BW', 'Botswana', 'botswana', 'world', false),
  ('BR', 'Brazil', 'brazil', 'world', false),
  ('BN', 'Brunei', 'brunei', 'world', false),
  ('BG', 'Bulgaria', 'bulgaria', 'schengen', false),
  ('KH', 'Cambodia', 'cambodia', 'world', false),
  ('CM', 'Cameroon', 'cameroon', 'world', false),
  ('CA', 'Canada', 'canada', 'usa', true),
  ('CL', 'Chile', 'chile', 'world', false),
  ('CN', 'China', 'china', 'world', false),
  ('CO', 'Colombia', 'colombia', 'world', false),
  ('CR', 'Costa Rica', 'costa-rica', 'world', false),
  ('HR', 'Croatia', 'croatia', 'schengen', false),
  ('CU', 'Cuba', 'cuba', 'world', false),
  ('CY', 'Cyprus', 'cyprus', 'world', false),
  ('CZ', 'Czech Republic', 'czech-republic', 'schengen', false),
  ('DK', 'Denmark', 'denmark', 'schengen', false),
  ('DJ', 'Djibouti', 'djibouti', 'world', false),
  ('DO', 'Dominican Republic', 'dominican-republic', 'world', false),
  ('CD', 'DR Congo', 'dr-congo', 'world', false),
  ('EC', 'Ecuador', 'ecuador', 'world', false),
  ('EG', 'Egypt', 'egypt', 'world', false),
  ('SV', 'El Salvador', 'el-salvador', 'world', false),
  ('ER', 'Eritrea', 'eritrea', 'world', false),
  ('EE', 'Estonia', 'estonia', 'schengen', false),
  ('ET', 'Ethiopia', 'ethiopia', 'world', false),
  ('FJ', 'Fiji', 'fiji', 'world', false),
  ('FI', 'Finland', 'finland', 'schengen', false),
  ('FR', 'France', 'france', 'schengen', true),
  ('GA', 'Gabon', 'gabon', 'world', false),
  ('GM', 'Gambia', 'gambia', 'world', false),
  ('GE', 'Georgia', 'georgia', 'world', false),
  ('DE', 'Germany', 'germany', 'schengen', true),
  ('GH', 'Ghana', 'ghana', 'world', false),
  ('GR', 'Greece', 'greece', 'schengen', false),
  ('GT', 'Guatemala', 'guatemala', 'world', false),
  ('GY', 'Guyana', 'guyana', 'world', false),
  ('HT', 'Haiti', 'haiti', 'world', false),
  ('HN', 'Honduras', 'honduras', 'world', false),
  ('HK', 'Hong Kong', 'hong-kong', 'world', false),
  ('HU', 'Hungary', 'hungary', 'schengen', false),
  ('IS', 'Iceland', 'iceland', 'schengen', false),
  ('IN', 'India', 'india', 'world', false),
  ('ID', 'Indonesia', 'indonesia', 'world', false),
  ('IR', 'Iran', 'iran', 'world', false),
  ('IQ', 'Iraq', 'iraq', 'world', false),
  ('IE', 'Ireland', 'ireland', 'world', false),
  ('IT', 'Italy', 'italy', 'schengen', true),
  ('CI', 'Ivory Coast', 'ivory-coast', 'world', false),
  ('JM', 'Jamaica', 'jamaica', 'world', false),
  ('JP', 'Japan', 'japan', 'world', false),
  ('JO', 'Jordan', 'jordan', 'world', false),
  ('KZ', 'Kazakhstan', 'kazakhstan', 'world', false),
  ('KE', 'Kenya', 'kenya', 'world', false),
  ('KW', 'Kuwait', 'kuwait', 'world', false),
  ('KG', 'Kyrgyzstan', 'kyrgyzstan', 'world', false),
  ('LA', 'Laos', 'laos', 'world', false),
  ('LV', 'Latvia', 'latvia', 'schengen', false),
  ('LB', 'Lebanon', 'lebanon', 'world', false),
  ('LY', 'Libya', 'libya', 'world', false),
  ('LI', 'Liechtenstein', 'liechtenstein', 'schengen', false),
  ('LT', 'Lithuania', 'lithuania', 'schengen', false),
  ('LU', 'Luxembourg', 'luxembourg', 'schengen', false),
  ('MO', 'Macau', 'macau', 'world', false),
  ('MG', 'Madagascar', 'madagascar', 'world', false),
  ('MW', 'Malawi', 'malawi', 'world', false),
  ('MY', 'Malaysia', 'malaysia', 'world', true),
  ('MV', 'Maldives', 'maldives', 'world', false),
  ('ML', 'Mali', 'mali', 'world', false),
  ('MT', 'Malta', 'malta', 'schengen', false),
  ('MR', 'Mauritania', 'mauritania', 'world', false),
  ('MU', 'Mauritius', 'mauritius', 'world', false),
  ('MX', 'Mexico', 'mexico', 'world', false),
  ('MD', 'Moldova', 'moldova', 'world', false),
  ('MC', 'Monaco', 'monaco', 'world', false),
  ('MN', 'Mongolia', 'mongolia', 'world', false),
  ('ME', 'Montenegro', 'montenegro', 'world', false),
  ('MA', 'Morocco', 'morocco', 'world', false),
  ('MZ', 'Mozambique', 'mozambique', 'world', false),
  ('MM', 'Myanmar', 'myanmar', 'world', false),
  ('NA', 'Namibia', 'namibia', 'world', false),
  ('NP', 'Nepal', 'nepal', 'world', false),
  ('NL', 'Netherlands', 'netherlands', 'schengen', false),
  ('NZ', 'New Zealand', 'new-zealand', 'world', false),
  ('NI', 'Nicaragua', 'nicaragua', 'world', false),
  ('NE', 'Niger', 'niger', 'world', false),
  ('NG', 'Nigeria', 'nigeria', 'world', false),
  ('MK', 'North Macedonia', 'north-macedonia', 'world', false),
  ('NO', 'Norway', 'norway', 'schengen', false),
  ('OM', 'Oman', 'oman', 'world', false),
  ('PA', 'Panama', 'panama', 'world', false),
  ('PG', 'Papua New Guinea', 'papua-new-guinea', 'world', false),
  ('PY', 'Paraguay', 'paraguay', 'world', false),
  ('PE', 'Peru', 'peru', 'world', false),
  ('PH', 'Philippines', 'philippines', 'world', false),
  ('PL', 'Poland', 'poland', 'schengen', false),
  ('PT', 'Portugal', 'portugal', 'schengen', false),
  ('PR', 'Puerto Rico', 'puerto-rico', 'world', false),
  ('QA', 'Qatar', 'qatar', 'world', false),
  ('RO', 'Romania', 'romania', 'schengen', false),
  ('RU', 'Russia', 'russia', 'world', false),
  ('RW', 'Rwanda', 'rwanda', 'world', false),
  ('SA', 'Saudi Arabia', 'saudi-arabia', 'world', true),
  ('SN', 'Senegal', 'senegal', 'world', false),
  ('RS', 'Serbia', 'serbia', 'world', false),
  ('SC', 'Seychelles', 'seychelles', 'world', false),
  ('SL', 'Sierra Leone', 'sierra-leone', 'world', false),
  ('SG', 'Singapore', 'singapore', 'world', false),
  ('SK', 'Slovakia', 'slovakia', 'schengen', false),
  ('SI', 'Slovenia', 'slovenia', 'schengen', false),
  ('SO', 'Somalia', 'somalia', 'world', false),
  ('ZA', 'South Africa', 'south-africa', 'world', false),
  ('KR', 'South Korea', 'south-korea', 'world', false),
  ('SS', 'South Sudan', 'south-sudan', 'world', false),
  ('ES', 'Spain', 'spain', 'schengen', true),
  ('LK', 'Sri Lanka', 'sri-lanka', 'world', false),
  ('SD', 'Sudan', 'sudan', 'world', false),
  ('SR', 'Suriname', 'suriname', 'world', false),
  ('SE', 'Sweden', 'sweden', 'schengen', false),
  ('CH', 'Switzerland', 'switzerland', 'schengen', false),
  ('SY', 'Syria', 'syria', 'world', false),
  ('TW', 'Taiwan', 'taiwan', 'world', false),
  ('TJ', 'Tajikistan', 'tajikistan', 'world', false),
  ('TZ', 'Tanzania', 'tanzania', 'world', false),
  ('TH', 'Thailand', 'thailand', 'world', false),
  ('TG', 'Togo', 'togo', 'world', false),
  ('TT', 'Trinidad & Tobago', 'trinidad-and-tobago', 'world', false),
  ('TN', 'Tunisia', 'tunisia', 'world', false),
  ('TR', 'Turkey', 'turkey', 'schengen', true),
  ('TM', 'Turkmenistan', 'turkmenistan', 'world', false),
  ('AE', 'UAE', 'uae', 'world', true),
  ('UG', 'Uganda', 'uganda', 'world', false),
  ('UA', 'Ukraine', 'ukraine', 'world', false),
  ('GB', 'United Kingdom', 'united-kingdom', 'world', true),
  ('UY', 'Uruguay', 'uruguay', 'world', false),
  ('US', 'USA', 'usa', 'usa', true),
  ('UZ', 'Uzbekistan', 'uzbekistan', 'world', false),
  ('VE', 'Venezuela', 'venezuela', 'world', false),
  ('VN', 'Vietnam', 'vietnam', 'world', false),
  ('YE', 'Yemen', 'yemen', 'world', false),
  ('ZM', 'Zambia', 'zambia', 'world', false),
  ('ZW', 'Zimbabwe', 'zimbabwe', 'world', false)
on conflict (code) do nothing;

-- Texts of the 12 popular countries (2026-12-28), which also puts their pages into Google. Written only while a country
-- has no intro of its own, so texts edited in Admin -> Insurance Countries stay. {price} = the current starting price.
update public.insurance_countries c
set indexable = true, seo_title = v.seo_title, seo_description = v.seo_description, intro = v.intro, requirements = v.requirements,
    details = v.details, faqs = v.faqs, revised_at = now(), updated_at = now()
from (values
  ('germany', 'Germany Travel Insurance for Schengen Visa from Pakistan', 'Germany visa insurance in Pakistan from {price}: over EUR 30,000 of cover in all Schengen countries, for visits, trade fairs and students'' first weeks.', 'Travel insurance for a German visit visa: medical cover above the EUR 30,000 minimum, valid in Germany and every other Schengen country. Choose your travel date, compare the plans by number of days, and get the policy with a letter for your visa file from our office in Lahore.', 'The German mission in Pakistan asks for a policy with at least EUR 30,000 of cover that is valid in all Schengen countries, not only in Germany. It must run from the day you enter to the day you leave and include emergency treatment, hospital stays and repatriation.

The mission also publishes a list of insurance companies in Pakistan whose policies meet the Schengen standard. Ask your adviser to check the insurer against that list before you pay.

If you visit several countries and stay longest in Germany, you apply to Germany, and one policy covers the whole trip.', '## Students, researchers and job seekers

A national visa has another rule. The German mission asks for travel health insurance from the travel date until your German statutory or private health insurance begins. For students that is normally the enrolment at the university. A travel plan can cover these weeks, but it does not replace German health insurance for the studies themselves.

## Trade fairs and business trips

Exporters travel to Heimtextil and Ambiente in Frankfurt or to Medica in Düsseldorf. Flights and hotels change often in those weeks, so choose a policy a few days longer than the fair. If you go to Germany more than once a year, ask us how a longer policy treats several trips.

## If the visa is refused

You need the policy before the appointment, so ask about the insurer''s refund rule before you pay. Keep the refusal letter: the insurer will want to see it.', '[{"q":"Is travel insurance compulsory for a German visit visa?","a":"Yes. Germany is a Schengen country, and the policy belongs in the visa file. Without it the application is not complete."},{"q":"How much cover does the German embassy ask for?","a":"At least EUR 30,000 for medical costs and repatriation, valid in all Schengen countries for the whole stay. The plans for the Schengen region on this page are above that amount."},{"q":"Is travel insurance enough for a student visa for Germany?","a":"Only for the first weeks, from your travel date until your German health insurance starts. For the studies you need statutory or private health insurance in Germany."},{"q":"Can my parents over 65 get insurance for Germany?","a":"Yes, on individual plans up to the age of 85. From 66 the price rises with age, and the booking form shows the exact amount when you enter the date of birth."},{"q":"Which dates should I choose for a 12-day trip to Germany?","a":"Start on your travel date and take the next longer plan, here 15 days. Then a changed flight or an extra night does not leave you without cover."},{"q":"Does the policy cover side trips to Switzerland or Austria?","a":"Yes. A Schengen policy is valid in all member countries, including Switzerland and Austria. It does not cover the UK."}]'::jsonb),
  ('france', 'France Travel Insurance for Schengen Visa from Pakistan', 'France Schengen visa insurance from {price}: over EUR 30,000 of cover for tourism, family visits with an attestation d''accueil, and students. Book online.', 'Travel insurance for France from Pakistan, for a holiday in Paris, a family visit or the first weeks of your studies. The Schengen plans here are above the EUR 30,000 that France asks for. Choose your starting date to see the price for one person or a family.', 'France is in the Schengen area, so a short-stay visa needs travel medical insurance of at least EUR 30,000. The policy must cover urgent treatment, hospital care and repatriation.

If you stay with relatives or friends, your host needs an attestation d''accueil from the town hall (mairie). French rules let either the visitor or the host take out the insurance. Agree on this before the appointment, so the file does not give two different answers.

The insurance has to cover the real days of your stay, not the whole period in which the visa can be used.', '## Visiting family in France

Your host applies for the attestation at the town hall of the place where you will stay and pays a tax stamp of EUR 30. Ask them to start early, because busy town halls give appointments weeks ahead. The dates on the attestation, the flight reservation and the policy should be the same.

## Studying in France

Students on a long-stay visa register with the French health system after they arrive and enrol. The registration is free but takes time. A travel plan can cover emergencies in the first weeks, and your university tells you when you are insured in France.

## Beyond Paris

With a French visa and this policy you can add Belgium, Italy or Spain to the same trip. French territories overseas, such as Réunion and Martinique, are outside the Schengen area and have their own visa rules, so tell us if you plan to go there.', '[{"q":"Do I need insurance for a France visa if I stay with family?","a":"Yes. The attestation d''accueil proves where you stay. The medical insurance of at least EUR 30,000 is a separate paper, and both go into the file."},{"q":"Who should buy the insurance, the host in France or the visitor?","a":"Either is allowed. Buying it in Pakistan is usually simpler, because the policy carries your passport details and you can put it straight into your file."},{"q":"How many days must the insurance for France cover?","a":"Every day from arrival to departure. If the visa gives you a longer period to travel, you only need cover for the days you are really there."},{"q":"Do children need their own insurance for France?","a":"Each child must be named on a policy. A family plan covers a husband, wife and up to 3 children under 18 for one price."},{"q":"Can I go from Paris to London with the same policy?","a":"No. The United Kingdom is not in the Schengen area. You need a UK visa and a plan that covers the UK for those days."},{"q":"Is this insurance valid for a French student visa?","a":"It can cover the first weeks in France. After enrolment you register with the French health system, which is the cover the university expects."}]'::jsonb),
  ('italy', 'Italy Travel Insurance for Schengen Visa from Pakistan', 'Italy visa insurance in Pakistan from {price}: over EUR 30,000 of medical cover for Rome and Venice trips or family visits to Brescia, Milan and Bologna.', 'Travel insurance for Italy from Pakistan, whether you go to see Rome and Venice or to visit relatives in Brescia, Bologna or Milan. The Schengen plans here are above the EUR 30,000 Italy asks for. Pick your starting date and compare the price for the days you need.', 'Italy asks short-stay visa applicants for health insurance of at least EUR 30,000 for medical costs and repatriation, valid in the whole Schengen area. The certificate should show your name as in the passport, the dates and the amount.

Italian consulates differ in the details. Some want the certificate signed and stamped by the insurer, and some ask for extra days after the planned return. Read the checklist of the office where you apply and tell us what it says before you choose the length.

If a relative invites you, the file also needs a signed letter of invitation and a copy of their ID or residence permit.', '## Visiting relatives in Lombardy and Emilia-Romagna

Parents often stay for two or three months with their children in Brescia, Bergamo, Modena or Bologna. A Schengen visit cannot be longer than 90 days in any 180 days. For the full three months choose the 92-day plan, for seven or eight weeks the 62-day plan.

## Work and family reunion visas

Visas for seasonal work (decreto flussi), family reunion and study follow national rules. The health cover then depends on the contract, the permit of stay or the Italian health service. A travel plan helps only with the journey and the first days, so ask us before you buy one for such a visa.

## One policy for the whole tour

Many first trips combine Italy with Switzerland, Austria or France. One Schengen policy covers them all. What matters is that the first and last day of the tour are inside its dates.', '[{"q":"What insurance does Italy require for a visit visa?","a":"Medical cover of at least EUR 30,000, including repatriation, valid in all Schengen countries for the full stay."},{"q":"Should my insurance be longer than my trip to Italy?","a":"A few extra days are wise, and some Italian offices ask for them. A plan for the next longer duration usually costs little more."},{"q":"Can my parents get insurance for three months in Italy?","a":"Yes, with a 92-day plan. Up to the age of 65 they pay the plan price; from 66 to 85 an individual plan costs more with age."},{"q":"Is travel insurance valid for a work visa under the decreto flussi?","a":"No. Work visas follow other rules, and your health cover comes with the job and the permit of stay. A travel plan can cover the journey only."},{"q":"Can I get a signed and stamped insurance certificate?","a":"Tell us when you book that your consulate asks for it. We tell you what the insurer can issue before you pay."},{"q":"When does the policy for Italy start?","a":"On the travel date you choose, not on the day you buy it. You can buy it weeks before the trip without losing a day."}]'::jsonb),
  ('spain', 'Spain Travel Insurance for Schengen Visa from Pakistan', 'Spain Schengen visa insurance in Pakistan from {price}: over EUR 30,000 of medical cover for Barcelona, Madrid and family visits. Compare and book online.', 'Travel insurance for Spain from Pakistan: for a holiday in Barcelona, Madrid and Andalusia, or a visit to relatives in Catalonia. Compare Schengen plans above the EUR 30,000 minimum, choose individual or family cover, and book with your passport details.', 'A Spanish short-stay visa needs travel medical insurance with at least EUR 30,000 of cover. It must be valid in all Schengen countries for the whole stay and include emergency hospital care and repatriation.

The names and passport numbers on the policy have to match the application form letter by letter. Check the spelling before you book, because a wrong letter can delay the file.

Long stays are different. For a student or residence visa, Spain asks for health insurance from a company authorised to work in Spain, for the whole stay and without co-payments. Travel insurance is not accepted for that.', '## Visiting relatives in Barcelona and Badalona

Catalonia has one of the largest Pakistani communities in Europe, and many visits are to family. Your host applies for a carta de invitación at the National Police. It can take several weeks, so wait for its dates before you fix the policy.

## Islands and side trips

The Canary Islands, Mallorca and Ibiza are part of Spain, so the policy is valid there. It also covers Portugal and France. The ferry from Tarifa or Algeciras to Morocco takes only an hour or two, but Morocco is not in the Schengen area: it needs its own visa and a plan for the rest of the world.

## Short language courses

For a course of up to 90 days you travel on a Schengen visa, and a travel plan is the right cover. For anything longer you need the Spanish health insurance described above.', '[{"q":"Is insurance compulsory for a Spain tourist visa from Pakistan?","a":"Yes. The visa centre checks the policy with the other papers. It needs at least EUR 30,000 of cover for the whole Schengen area."},{"q":"Can I use travel insurance for a Spanish student visa?","a":"Not for a course longer than 90 days. Spain then asks for health insurance from a company authorised in Spain, with no co-payments and for the whole stay."},{"q":"Does the policy cover the Canary Islands and Ibiza?","a":"Yes. Both belong to Spain and to the Schengen area, so nothing extra is needed."},{"q":"Can I visit Morocco with the same policy?","a":"No. Morocco is outside the Schengen area. You need a Moroccan visa and a plan that covers the rest of the world for those days."},{"q":"What happens to my insurance if the Spanish visa is refused?","a":"It depends on the insurer''s rule, which your adviser explains before you pay. Keep the refusal letter, because it is needed for any refund or change."},{"q":"How early should I buy insurance for my Spain appointment?","a":"As soon as your travel dates are fixed, and at least a few days before the appointment, so there is time to correct a spelling mistake."}]'::jsonb),
  ('turkey', 'Turkey Travel Insurance from Pakistan: E-Visa & Sticker', 'Turkey travel insurance from {price} for e-visa trips from Pakistan. For a sticker visa only the visa centre''s own policy is accepted: read this first.', 'Travel insurance for Turkey from Pakistan, for holidays in Istanbul and Cappadocia and for older parents. One rule first: for a sticker visa, the Turkish visa centre accepts only the insurance it sells itself. Our plans are for e-visa travellers and for anyone who wants more medical cover.', 'Sticker visa: since January 2023 the Turkish missions in Pakistan ask for a travel health insurance that you buy at the visa application centre. It is issued for 3 months, 6 months or 1 year and counts from the day you hand in the file. A policy from another company is not accepted, so do not buy one of our plans for a sticker visa.

E-visa: if you qualify through a valid Schengen, UK, US or Irish visa, the e-visa form does not ask for insurance. You can choose your own plan, and hospital bills are a good reason to have one.

Residence permit: a longer stay needs health insurance that the Turkish migration office accepts. Travel insurance does not replace it.', '## When one of our plans makes sense

- You travel on an e-visa and have no other cover
- You want a higher medical limit than the policy from the visa centre
- You combine Turkey with a Schengen country, because the same plans cover both

## Hospitals in Istanbul and Antalya

Private hospitals in the big cities are modern, and most ask for a payment or a guarantee before treatment. Save the helpline number from your policy in your phone. If you can, call it before you are admitted, so the insurer and the hospital can agree on the costs.

## Why Turkey is priced with Europe

Turkey is not a Schengen country, but the insurer puts it in the same price region. Cheaper plans for the rest of the world do not include it, so check the region before you compare prices with a friend''s policy for Dubai.', '[{"q":"Can I use my own travel insurance for a Turkey sticker visa?","a":"No. The Turkish missions in Pakistan accept only the travel health insurance sold at the visa application centre. We tell you its cost together with the visa fee."},{"q":"Does the Turkey e-visa require travel insurance?","a":"No, the e-visa form does not ask for it. It is still sensible, because visitors pay Turkish hospitals themselves."},{"q":"Which plans cover Turkey?","a":"The plans for Schengen countries and Turkey, and the worldwide plans. Plans for the rest of the world leave Turkey out."},{"q":"Does travel insurance pay for a hair transplant in Istanbul?","a":"No. Travel insurance is for sudden illness and accidents. A planned treatment, such as a hair transplant or dental work, is not covered."},{"q":"Do I need insurance if I only change planes in Istanbul?","a":"Not for the airport. Choose the plan for your final country, and check that it starts on the day you leave Pakistan."},{"q":"Is Turkey in the Schengen area?","a":"No. A Turkish visa does not let you enter Europe, and a Schengen policy covers Turkey only because the insurer includes it in that region."}]'::jsonb),
  ('united-kingdom', 'UK Travel Insurance from Pakistan for Visitors & Parents', 'UK travel insurance for visitors from Pakistan, from {price}: medical cover for tourists and parents staying up to 6 months, with NHS charges explained.', 'Travel insurance for the UK from Pakistan, for short visits, business trips and parents who stay up to six months. A UK visit visa does not ask for insurance, but the NHS charges visitors for hospital care at 150% of its normal rate. Compare plans by days and medical limit.', 'Insurance is not on the document list for the UK Standard Visitor visa. It is your own protection: visitors from Pakistan pay for most hospital treatment in England at 150% of the NHS rate.

Unpaid NHS bills of GBP 500 or more are reported to the Home Office after two months, and they can lead to the refusal of a later visa. That makes cover worthwhile even for a short stay.

People who move to the UK for more than six months pay the Immigration Health Surcharge with the visa and can then use the NHS. For them a travel plan covers only the journey and the first days.', '## Parents visiting children in the UK

The visit visa allows up to six months at a time, and the 180-day plan is made for such a stay. For a wedding or a new baby, 62 or 92 days are often enough. Tell us about heart, kidney or diabetes treatment before you buy, because existing illnesses are usually limited or excluded.

## What visitors get without a bill

In England, seeing a family doctor (GP) and treatment in an accident and emergency department are not charged. The bill starts when a patient is admitted to a ward or sent to a hospital specialist. Medicines on prescription and dentists cost extra. Scotland, Wales and Northern Ireland have their own rules.

## London and Paris in one trip

The UK is in the rest-of-the-world price region, and a plan for it is not valid for a Schengen visa. If you add Paris or Amsterdam, take a Schengen plan for that part or one worldwide plan for the whole journey.', '[{"q":"Is travel insurance mandatory for a UK visit visa?","a":"No. It is not a condition of the Standard Visitor visa. It protects you from hospital charges, which visitors have to pay themselves."},{"q":"How much does the NHS charge visitors from Pakistan?","a":"150% of the normal NHS rate for hospital treatment in England, unless an exemption applies. A few services, such as seeing a GP, are free for everyone."},{"q":"Can my parents get six months of insurance for the UK?","a":"Yes, with a 180-day plan. Travellers from 66 to 85 pay more on an individual plan, and over 85 no cover is possible."},{"q":"Can an unpaid NHS bill affect my next UK visa?","a":"Yes. Debts of GBP 500 or more that stay unpaid for two months are reported to the Home Office, and a later application can be refused. Paying the debt or agreeing on instalments solves it."},{"q":"Do students need travel insurance for the UK?","a":"Not for NHS care, because students on longer visas pay the Immigration Health Surcharge. A short plan is useful for the journey, the baggage and the first days."},{"q":"Does a UK plan cover a side trip to Paris?","a":"No. France needs a Schengen visa and a policy with at least EUR 30,000 of cover that is valid in the Schengen area."}]'::jsonb),
  ('usa', 'USA Travel Insurance from Pakistan: Visitors & Parents', 'USA travel insurance for visitors from Pakistan, from {price}: medical cover for B1/B2 holders, parents and business trips. See which plans include America.', 'Travel insurance for the USA from Pakistan, for B1/B2 visitors, parents staying with their children and business travellers. The visa does not ask for it, but American hospitals are among the most expensive in the world. Only worldwide plans cover the USA, so compare their medical limits here.', 'The US embassy does not ask B1/B2 applicants for travel insurance, and a policy does not improve your chances at the interview. It protects you after you land: visitors have no public health service and pay the full bill.

Exchange visitors on a J-1 visa have a legal minimum: USD 100,000 for each accident or illness, USD 50,000 for medical evacuation, USD 25,000 for repatriation and a deductible of no more than USD 500. Compare the policy wording with your sponsor''s list before you buy.

F-1 students usually join the health plan of their university or show an equal one. A travel plan can fill the days before it starts.', '## How long should parents be covered?

Buy for the days you plan to stay, not for the length of the visa. A B1/B2 visa can be valid for years and for many trips, but the border officer decides how long each visit may last, often up to six months. If the stay becomes longer, ask us before the policy ends, because a gap cannot be repaired afterwards.

## When you need a doctor in America

In danger call 911. In all other cases call the helpline on your policy first. For a fever or a small injury, an urgent care clinic costs a fraction of a hospital emergency room. Keep every bill, report and receipt, because the claim depends on them.

## Adding Canada or Mexico

Worldwide plans cover both neighbours, so one policy is enough for the whole trip. Each country has its own visa rules, and you need permission to return to the USA.', '[{"q":"Do I need travel insurance for a US visit visa?","a":"No, it is not a requirement for a B1/B2 visa. It is strongly recommended, because one night in an American hospital can cost thousands of dollars."},{"q":"How much medical cover should I take for the USA?","a":"The highest limit you can afford. Costs are far above those in Europe or the Gulf, so the difference in price between two plans is small compared with the extra cover."},{"q":"Can my parents over 70 get insurance for the USA?","a":"Yes, on an individual worldwide plan up to the age of 85. The price rises from 66, and the booking form shows it when you enter the date of birth."},{"q":"Does travel insurance cover childbirth in the USA?","a":"Normally not. A planned birth and routine pregnancy care are not emergencies. Ask us for the exact wording if you travel during a pregnancy."},{"q":"Can I buy the insurance after I arrive in the USA?","a":"Buy it before you leave Pakistan. The policy starts on your travel date, and one bought after departure may not be valid."},{"q":"Which plans cover the USA?","a":"Only the worldwide plans. Plans for Europe or for the rest of the world leave out the USA, Canada and Australia because of their medical costs."}]'::jsonb),
  ('canada', 'Canada Travel Insurance from Pakistan & Super Visa Rules', 'Canada travel insurance from {price} for visitors from Pakistan, and what the Super Visa needs: CAD 100,000 of cover for a year from an approved insurer.', 'Travel insurance for Canada from Pakistan, for visitor visa holders, students in their first weeks and new immigrants waiting for provincial health care. Only worldwide plans include Canada. Read the Super Visa rule below before you buy, because it has its own list of insurers.', 'A Canadian visitor visa does not require insurance. Hospitals charge visitors the full cost, so cover is worth having even for two weeks.

The Super Visa for parents and grandparents is different. It needs at least CAD 100,000 of emergency medical cover for one year from the day of entry, and a quote is not enough: the policy must be paid, in full or in instalments. The insurer has to be Canadian or, since January 2025, a foreign company authorised by the Canadian regulator OSFI. Our travel plans are for visitor visas, not for the Super Visa.

Students need cover until the plan of their university or province starts.', '## New immigrants: the gap before provincial health care

Health care in Canada is run by the provinces, and some make newcomers wait. In British Columbia and Quebec the wait can be up to three months, while Ontario has none at present. Look at the rule of your province. A 92-day travel plan covers emergencies in that time.

## Visitor visa or Super Visa for parents

A visitor visa usually allows six months per visit and has no insurance rule. The Super Visa allows much longer stays, but it asks for the one-year policy and for an income level of the child in Canada. If your parents want to stay for one season only, the visitor visa with a travel plan is the simpler way.

## Winter trips

Falls on ice are common from December to March. If you want to ski or snowboard, ask first whether the plan covers winter sports, because many do not.', '[{"q":"Is travel insurance required for a Canada visitor visa?","a":"No. It is recommended, because a visitor pays the full price of hospital care in every province."},{"q":"Can I use this insurance for a Super Visa?","a":"No. The Super Visa needs a policy from a Canadian insurer, or a foreign one authorised by OSFI, with at least CAD 100,000 of cover for one year."},{"q":"How long must Super Visa insurance be valid?","a":"At least one year from the day of entry into Canada. If the parent stays longer, it has to be renewed."},{"q":"I am moving to Canada as a permanent resident. Do I need insurance?","a":"For the first weeks, yes, if your province has a waiting period. British Columbia and Quebec do; check the rule of your province before you fly."},{"q":"Which plans include Canada?","a":"Only the worldwide plans. They also cover the USA, which is useful for a trip to Niagara Falls or New York."},{"q":"Does the policy cover my parents'' existing illnesses?","a":"Existing illnesses are usually limited or excluded. Tell us about them before you buy, and we ask the insurer what is covered."}]'::jsonb),
  ('australia', 'Australia Travel Insurance from Pakistan: Condition 8501', 'Australia travel insurance for visitors and parents from Pakistan, from {price}. What visa condition 8501 and student cover (OSHC) mean before you buy.', 'Travel insurance for Australia from Pakistan, for holidays, family visits and the days before a course starts. Pakistan has no health agreement with Australia, so Medicare does not pay for you. Look at your visa grant letter first: condition 8501 makes health insurance compulsory.', 'Read the conditions on the visa grant letter. Condition 8501 means that you must keep adequate health insurance for your whole stay. It is often placed on longer tourist visas, for example for parents. If the letter does not show it, insurance is your own choice.

The Department of Home Affairs publishes what counts as adequate. Compare the plan with that list before you pay. Some visitors need Overseas Visitor Health Cover from an Australian insurer instead of a travel plan, and we tell you if we think you are one of them.

Students must hold Overseas Student Health Cover (OSHC) for the whole visa. Travel insurance cannot replace it.', '## Parents on a long visit

Three to six months with the grandchildren is a common plan. Choose the 92 or 180-day length and keep the policy letter with the grant letter, because an officer may ask for both. From 66 an individual plan costs more, and over 85 no cover is possible.

## Ambulances and long distances

An ambulance is not free for visitors, and in a large country transport is expensive. If you plan the Great Barrier Reef, Uluru or a drive through the outback, look closely at the cover for medical evacuation.

## Australia with New Zealand or Singapore

Australia is only in the worldwide plans. These also cover New Zealand and a stop in Singapore or Kuala Lumpur, so you need one policy for the whole journey.', '[{"q":"What is visa condition 8501?","a":"It says that the visa holder must keep adequate health insurance while in Australia. You find it, if it applies to you, in the visa grant letter."},{"q":"Do I need travel insurance for an Australian visitor visa?","a":"Only if the grant letter shows condition 8501. Without it, insurance is recommended, because visitors pay for all treatment."},{"q":"Does Medicare cover visitors from Pakistan?","a":"No. Medicare is open to visitors only from countries with a reciprocal health agreement, and Pakistan does not have one."},{"q":"Can I use travel insurance instead of OSHC?","a":"No. Student visa holders need OSHC for the whole stay. A travel plan can cover the days of travel before it starts."},{"q":"Which of the plans cover Australia?","a":"The worldwide plans. Plans for Europe or the rest of the world leave Australia out because treatment there is so expensive."},{"q":"What if my parents extend their stay in Australia?","a":"Ask us before the policy ends. If the visa is extended and has condition 8501, there must be no gap, and an Australian insurer may be the better choice."}]'::jsonb),
  ('saudi-arabia', 'Saudi Arabia Travel Insurance for Umrah & Visit Visa', 'Saudi Arabia travel insurance from {price} for Umrah pilgrims, family visits and work trips from Pakistan. What the visa already covers and what it does not.', 'Extra travel insurance for Umrah and visits to Saudi Arabia from Pakistan. Your visa already includes a Saudi health policy for emergencies. A plan bought in Pakistan adds a second limit and cover for the journey and the way home, which matters most for older pilgrims.', 'You do not have to buy extra insurance for an Umrah or a tourist visa. Both come with compulsory health insurance from a Saudi company, paid with the visa. For tourists it covers emergencies up to SAR 100,000 in total.

That policy is for sudden illness and accidents inside Saudi Arabia. It is not made for existing illnesses, for the flight or for costs at home.

Family and business visit visas also need medical insurance for the stay, and it is normally arranged with the visa. If you extend a visit, the insurance has to be extended first.', '## Umrah with older parents

Heat, crowds and long walks are hard on the heart and the joints. Take medicines for the whole stay in the hand baggage, with the prescription, and carry a short medical summary in English. Write the policy number and your hotel on a card for each parent, in case you lose each other near the Haram.

## In an emergency in Makkah or Madinah

Call 997 for a Saudi Red Crescent ambulance; in Makkah and Madinah 911 works too. Hospitals look up the visa insurance by the passport number, so keep the passport or a photo of it with you. For the plan from Pakistan, call its helpline as early as possible and collect every report and receipt.

## How many days to choose

Count from the day you leave home to the day you are back, not the hotel nights. A 14-night Umrah is at least 15 days, and 16 if you fly out on the evening before. When it is that close, take the 21-day plan.', '[{"q":"Does the Umrah visa include health insurance?","a":"Yes. Health insurance from a Saudi company is part of the Umrah visa. It covers medical emergencies during the stay in Saudi Arabia."},{"q":"Why buy travel insurance if the visa already has one?","a":"For the parts the visa policy leaves out: the journey, the return to Pakistan on medical grounds and a second limit when treatment is expensive. For a healthy traveller on a short trip the visa policy may be enough."},{"q":"What does the Saudi visitor insurance pay?","a":"For tourist visas the limit is SAR 100,000 for the whole stay, for emergencies such as hospital treatment."},{"q":"Can pilgrims with diabetes or heart disease be insured?","a":"They can buy a plan, but existing illnesses are usually limited or excluded. Tell your adviser about them first, and ask for the wording."},{"q":"Is one family plan enough for Umrah?","a":"For a husband, wife and up to 3 children under 18, yes. Your parents or a brother need individual plans."},{"q":"Does travel insurance work for a job in Saudi Arabia?","a":"Only for the journey and the first days. Employers in Saudi Arabia have to provide health insurance for their staff."}]'::jsonb),
  ('uae', 'UAE Travel Insurance from Pakistan: Dubai Visit Visa', 'Dubai and UAE travel insurance for Pakistanis, from {price}: what the visit visa already includes, the rule for multiple-entry visas, and family plans.', 'Travel insurance for Dubai, Abu Dhabi and Sharjah from Pakistan. Some UAE visit visas already include a basic local health policy. A plan of your own covers the whole journey, and it matters most for multiple-entry visas, whose holders need valid insurance for every trip.', '30 and 60-day visit visas: some are issued with a basic health insurance that is part of the visa cost. Ask us what is in yours before you buy a second plan.

Multiple-entry and five-year tourist visas: the UAE immigration authority says that the holder and the family need health insurance valid in the UAE for each trip.

Residence visas: health insurance is compulsory for residents in all seven emirates, through the employer or the sponsor. A travel plan does not meet that rule.', '## Doctors and hospitals in Dubai

Private clinics are good, open late and expensive. They ask visitors for a card or a deposit before treatment. Use a clinic for small problems, keep the invoice and the medical report, and call the helpline on your policy before a hospital stay.

## Desert safari, jet ski and quad bikes

These are the usual reasons for a holiday accident. Many policies limit or exclude motor and water sports, so ask us before you book the activity. Wear the helmet, and do not ride without a licence where one is needed.

## A stop in Dubai on the way to Europe or America

Choose the plan by your final country, not by the stopover. A worldwide plan also covers two days in Dubai. A Schengen plan does not name the UAE, so ask us before you turn a change of planes into a holiday.', '[{"q":"Is travel insurance required for a Dubai visit visa from Pakistan?","a":"For a single visit it is often part of the visa already or not asked for. Multiple-entry visa holders need their own valid insurance for each trip. We tell you which case is yours."},{"q":"Does my Dubai visa already include insurance?","a":"Some do, for emergencies in the UAE only. Look at the visa papers or ask us, and buy a separate plan if there is none or if you want more cover."},{"q":"What insurance does the five-year UAE tourist visa need?","a":"Health insurance that is valid in the UAE for every visit, also for family members who travel with you."},{"q":"Which plan is the cheapest for a week in Dubai?","a":"The first line of the price table on this page shows the lowest price for 7 days. The cheapest plan also has the lowest medical limit, so compare both numbers."},{"q":"Can one policy cover my family in Dubai?","a":"Yes. A family plan is for a husband, wife and up to 3 children under 18. Other relatives need individual plans."},{"q":"Can I use travel insurance for a job in the UAE?","a":"No. Your employer has to arrange health insurance with your residence visa. A travel plan covers the flight and the first days."}]'::jsonb),
  ('malaysia', 'Malaysia Travel Insurance from Pakistan for eVISA Trips', 'Malaysia travel insurance for eVISA holidays, families and new students from Pakistan: from {price}, with cover for Kuala Lumpur, Langkawi and Penang.', 'Travel insurance for Malaysia from Pakistan: for a holiday on the eVISA, a family trip to Langkawi or the first weeks of a degree. It is not compulsory for tourists, but private hospitals ask visitors to pay first, and the price for one or two weeks is small.', 'The Malaysian eVISA for tourists does not ask for travel insurance. The application needs your passport, photo, return ticket, hotel booking and bank statement.

International students are different. Medical insurance is compulsory for the whole student pass and must come from an insurer approved by Education Malaysia (EMGS). Many universities arrange it. A travel plan can cover the journey and the days before the pass is issued.

People with a work pass are insured by their employer. For them, too, a travel plan is only for the first days.', '## What goes wrong on a Malaysian holiday

Dengue fever, stomach infections and scooter accidents are common reasons to see a doctor there. Use mosquito spray, drink bottled water, and remember that a policy normally does not pay when you ride a motorbike without a valid licence or helmet.

## Langkawi, Penang and the small islands

Langkawi and Penang have hospitals of their own. On Perhentian or Tioman the next one is a boat trip away, and the boats stop in bad weather. If you want to dive, ask whether the plan covers it and to which depth.

## One plan for Malaysia, Singapore, Thailand and Bali

All four are in the same price region, so a single policy covers a round trip through South East Asia. Count all travel days, including the night flight from Lahore or Karachi.', '[{"q":"Is travel insurance compulsory for Malaysia?","a":"Not for tourists with an eVISA. It is recommended, because private hospitals in Kuala Lumpur ask visitors for a payment before treatment."},{"q":"Can I use one policy for Malaysia, Singapore and Thailand?","a":"Yes. They belong to the same region, so one plan covers all three if the dates include the whole trip."},{"q":"Does travel insurance cover dengue fever?","a":"Treatment for a sudden illness during the trip is covered up to the limit of the plan. Call the helpline before you are admitted, and keep the test results."},{"q":"Do students need this insurance for Malaysia?","a":"Not for the student pass. That needs a policy from an insurer approved by EMGS, often arranged by the university. A short travel plan is useful for the journey and the first weeks."},{"q":"Which plan suits a family of five going to Malaysia?","a":"A family plan, if the three children are under 18. One price covers both parents and the children, usually for much less than five individual plans."},{"q":"Are motorbike accidents covered?","a":"Only if you have a licence that is valid in Malaysia, wear a helmet and the plan does not exclude motorbikes. Ask us before you rent one."}]'::jsonb)
) as v(slug, seo_title, seo_description, intro, requirements, details, faqs)
where c.slug = v.slug and c.intro = '';
