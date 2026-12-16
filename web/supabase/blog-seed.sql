-- The blog posts that were in src/data/blog.ts before the blog moved to Admin → Blog (Dec 2026).
-- Run once after supabase/schema.sql. Safe to run again: a post whose slug already exists is left as it is.
insert into public.blog_posts (slug, title, excerpt, content, cover_image, author, category, tags, status, published_on, revised_on, sort_order)
values
  ('how-to-book-umrah-from-pakistan',
   'How to Book Umrah from Pakistan: A Step-by-Step Guide',
   'From choosing your dates and hotels to visas, payment and what to pack: how booking an Umrah package works from Pakistan.',
   '<p>Booking Umrah is simpler when you decide a few things in the right order. This guide follows the same steps our advisers use when they plan a family''s trip.</p>
<h2>1. Choose your month</h2>
<p>Your travel month affects the price more than anything else. Ramadan, especially the last ten nights, and the school holidays are the busiest and most expensive times. If your dates are flexible, ask for prices in two or three different weeks.</p>
<h2>2. Decide how many nights</h2>
<p>Most families choose 14 nights, split roughly equally between Makkah and Madinah. Seven nights suits working travellers with little leave; 21 or 28 nights suits older parents who prefer a gentle pace.</p>
<h2>3. Pick a hotel level</h2>
<p>Hotel distance from the Haram matters more than star rating, especially for elderly travellers. Economy hotels are further away and often use a shuttle; standard hotels are usually within walking distance; premium hotels are the closest.</p>
<h2>4. Check what the price includes</h2>
<ul>
  <li>Is the price per person, and for which room sharing (double, triple or quad)?</li>
  <li>Are flights included, and with how much baggage?</li>
  <li>Is the visa included?</li>
  <li>Is transport between the airport, Makkah and Madinah included?</li>
  <li>Are meals included?</li>
</ul>
<h2>5. Prepare your documents</h2>
<ul>
  <li>Passport valid for at least 6 months</li>
  <li>CNIC copy</li>
  <li>Passport-size photos on a white background</li>
  <li>Meningitis vaccination certificate</li>
  <li>Family registration certificate (FRC) or marriage certificate for families</li>
</ul>
<h2>6. Pay and receive your documents</h2>
<p>With us, you pay a deposit at our DHA Lahore office or by bank transfer, then send documents on WhatsApp. When everything is confirmed, we send your visa, tickets and hotel vouchers on WhatsApp and email.</p>
<h2>Ready to plan?</h2>
<p>Send us your month, number of nights, number of travellers and preferred hotel level on WhatsApp, and your adviser will send a written quote.</p>
<p>Compare our <a href="/umrah-packages">Umrah packages</a>, including the <a href="/umrah-packages/14-nights">14 nights Umrah package</a> most families choose.</p>',
   '/images/umrah.jpg',
   'Infinite Journey team',
   'umrah',
   array['umrah', 'makkah', 'madinah', 'umrah visa', 'documents']::text[],
   'published',
   '2026-11-29',
   null,
   0),
  ('visit-visa-documents-checklist-pakistan',
   'Visit Visa Documents Checklist for Pakistani Travellers',
   'The documents most embassies ask Pakistani visitors for, from bank statements to sponsor letters, and how to make your visit visa file strong and consistent.',
   '<p>Every country has its own rules, but most visit visa applications from Pakistan are judged on the same questions: who you are, why you are travelling, whether you can pay for the trip, and whether you will come back.</p>
<h2>The basics</h2>
<ul>
  <li>Passport valid for at least 6 months, with blank pages, plus old passports</li>
  <li>CNIC copy</li>
  <li>Recent photos that meet the country''s size rules</li>
  <li>Completed application form</li>
</ul>
<h2>Proof you can pay</h2>
<ul>
  <li>Bank statements, usually for the last 6 months, stamped by the bank</li>
  <li>Explain any large recent deposits with a letter and proof of where the money came from</li>
  <li>If someone else is paying, their statement and a sponsorship letter</li>
</ul>
<h2>Proof you will return</h2>
<ul>
  <li>Employment letter stating your job, salary and approved leave</li>
  <li>Or business documents: registration, tax returns (NTN), company bank statements</li>
  <li>Property documents or family ties in Pakistan, if relevant</li>
</ul>
<h2>Your trip</h2>
<ul>
  <li>Flight reservation and hotel bookings that match your dates</li>
  <li>A simple day-by-day plan for longer trips</li>
  <li>Invitation letter and host''s documents if visiting family</li>
  <li>Travel insurance where required (for example, Schengen)</li>
</ul>
<h2>Common mistakes</h2>
<ul>
  <li>Dates that don''t match across the form, bookings and leave letter</li>
  <li>Unexplained cash deposits just before applying</li>
  <li>Missing translations of Urdu documents</li>
  <li>Applying too late for busy seasons</li>
</ul>
<p>Our consultancy team reviews files before submission. Send us a message on WhatsApp to start.</p>
<p>For a country''s own list, see the <a href="/visa/uk-visit-visa">UK visit visa</a> and <a href="/visa/schengen-visa">Schengen visa</a> pages, or <a href="/visa">all visa services</a>.</p>',
   '/images/visa.jpg',
   'Infinite Journey team',
   'visa',
   array['visit visa', 'documents', 'bank statement', 'uk', 'schengen']::text[],
   'published',
   '2026-11-29',
   null,
   1)
on conflict (slug) do nothing;
