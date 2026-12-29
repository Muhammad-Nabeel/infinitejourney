-- Activities (the "Things to do" cards of the homepage) and the countries of the visa consultancy page.
-- Edit them in Admin -> Activities and Admin -> Visa Consultancy.
-- Run after schema.sql, on the local database only: live gets the rows from scripts/push-db-to-live.sh.
-- Safe to run again: a row is added only when its address is not stored yet.

insert into public.activities (slug, title, label, summary, image, image_alt, tour_slug, is_active, was_live, sort_order) values
  ('dubai-desert-safari', 'Desert safari with BBQ dinner in Dubai', 'Desert', 'A dune drive and camel ride, then dinner at a desert camp.', '/images/activities/desert-safari.webp', 'Four-wheel drive on orange sand dunes', 'dubai', true, false, 1),
  ('cappadocia-hot-air-balloons', 'Hot-air balloons over Cappadocia', 'Balloon flight', 'An optional sunrise flight above the fairy chimneys of Göreme.', '/images/activities/hot-air-balloons.webp', 'Hot-air balloons over rock chimneys at sunrise', 'turkey', true, false, 2),
  ('phi-phi-islands-boat-trip', 'Phi Phi islands by boat from Phuket', 'Islands', 'A full day on the water, with a stop at Maya Bay.', '/images/activities/phi-phi-islands.webp', 'Speedboat in a green lagoon below cliffs', 'thailand', true, false, 3),
  ('langkawi-sky-bridge', 'Langkawi Sky Bridge and cable car', 'Viewpoint', 'Up to the bridge above the rainforest, then the beach at Cenang.', '/images/activities/langkawi-sky-bridge.webp', 'Curved bridge above the rainforest and the sea', 'malaysia', true, false, 4),
  ('gardens-by-the-bay', 'Gardens by the Bay and Marina Bay', 'City', 'The Merlion, Chinatown and the light show after dark.', '/images/activities/gardens-by-the-bay.webp', 'Supertrees at Gardens by the Bay at sunset', 'singapore', true, false, 5),
  ('imam-al-bukhari-mausoleum', 'Mausoleum of Imam al-Bukhari, Samarkand', 'Islamic heritage', 'A day trip to the resting place of the compiler of Sahih al-Bukhari.', '/images/uzbekistan.jpg', 'Registan square in Samarkand', 'uzbekistan', true, false, 6),
  ('thames-cruise-tower-of-london', 'Thames cruise and the Tower of London', 'River cruise', 'Tower Bridge and the river, on the day after Westminster.', '/images/london.jpg', 'Tower Bridge over the Thames in London', 'uk', true, false, 7),
  ('niagara-falls-boat-cruise', 'Toronto and a boat cruise to Niagara Falls', 'Nature', 'Sail to the foot of the falls and stay for the evening lights.', '/images/canada.jpg', 'Toronto skyline across the lake at dusk', 'canada', true, false, 8),
  ('gabala-cable-car', 'Cable car above Gabala, Azerbaijan', 'Mountains', 'The Tufandag cable car, waterfalls and Nohur Lake.', '', '', 'baku', true, false, 9)
on conflict (slug) do nothing;

insert into public.consultancy_visas (slug, name, country, visa_slug, is_active, was_live, sort_order) values
  ('uk', 'UK visa consultancy', 'UK', 'uk-visit-visa', true, false, 1),
  ('canada', 'Canada visa consultancy', 'Canada', 'canada-visit-visa', true, false, 2),
  ('schengen', 'Schengen visa consultancy', 'Schengen (Europe)', 'schengen-visa', true, false, 3),
  ('australia', 'Australia visa consultancy', 'Australia', 'australia-visit-visa', true, false, 4),
  ('japan', 'Japan visa consultancy', 'Japan', 'japan-visit-visa', true, false, 5),
  ('turkey', 'Turkey visa consultancy', 'Turkey', 'turkey-visit-visa', true, false, 6)
on conflict (slug) do nothing;
