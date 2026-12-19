# Rankholder: Complete Project Status

Last updated: 19 December 2026. This file lists everything finished so far, how it works, and what is still pending.

## 0. Links and quick summary
- **GitHub repository:** https://github.com/gsahelpgangakhed/gsa.git (account `gsahelpgangakhed`, branch `main`). Every push redeploys on Vercel.
- **Website (after domain purchase):** https://rankholder.in
- **One-command push (for a zip of changed files):** extract the zip, open cmd inside the folder, run:
```
git clone https://gsahelpgangakhed@github.com/gsahelpgangakhed/gsa.git gsa_repo && xcopy /Y /I /E *.* gsa_repo\ && cd gsa_repo && git add -A && git -c user.name="GSA" -c user.email="gsa@users.noreply.github.com" commit -m "Update" && git push origin main
```
(`/E` is needed because the zip now has an `api` folder. Delete an old `gsa_repo` folder first. Never use `--force` with only a few files: it would wipe the rest of the repository.)

## 0A. How much is complete (honest estimate, 19 December 2026)
"Built" means the code is written and syntax-checked. Most of it has **not been tested against the live Supabase, ImageKit and Razorpay accounts** (see section 10).

| Area | Status | Done |
|---|---|---|
| Public pages and design (home, Class 8 to 12, CET, NEET, updates, syllabus, about, contact, legal) | Built | 90% |
| Student login, sign-up, staff login, roles (Supabase) | Built, set up by you | 90% |
| Staff Panel upload and delete (ImageKit + Supabase), PDF, PPT, images, NEET and CET standards | Built, needs real-account test | 85% |
| PDF lock at Rs 50 with Razorpay | Built, Test mode only | 75% |
| PPT section (staff upload, class pages, `ppt.html`) | Built. Lock at Rs 100 built in the pages and Staff Panel; `api/` files need the one-time patch (section 15) | 85% |
| Quiz engine (quick quiz, 200 MCQ advanced, CET Practice Test) | Built with sample questions | 85% (real questions 5%) |
| Daily CET Cell / Board / CBSE notices (GitHub Action) | Built, not checked on live sites | 80% |
| NEET page | Built (Practice Test shows Coming soon) | 80% |
| Real content (notes, PYQs, PPTs, question banks, MCQs) | Not started | 5% |
| Real contact details, logo, domain, Live payment keys | Pending | 20% |
| Test Series with subscription (sections 14 and 15) | Built 19 Dec 2026, **not tested live**. Needs `supabase-testseries.sql` and one Vercel key | 70% |
| ImageKit usage card and Students tab in Staff Panel (sections 14 and 15) | Built 19 Dec 2026, **not tested live** | 70% |

**Overall: about 75% built, but the new Step 1 to 3 code is untested against live accounts.** The shell, login, upload and payment plumbing are in place. The largest remaining pieces are the Test Series, paid PPTs, staff dashboards and the real content.

## 1. Basics
- **Brand name:** Rankholder (written without ".in"). The domain to buy is **rankholder.in**; it appears only in links (canonical, sitemap, social tags).
- **Slogan:** Your rank, our mission.
- **Audience:** Class 8 to 12 students, Maharashtra Board, CBSE and MHT-CET. Science focus.
- **Founder page:** S.R. Chavan sir (original full-quality photo in `assets/founder.jpg`).
- **Rule:** no place name is shown anywhere on the site. The footer Location button opens Google Maps (the map search text is inside the link, not visible).
- **Hosting:** Vercel + GitHub (repository `gsahelpgangakhed/gsa`). Every push to GitHub redeploys on Vercel.
- **Design:** premium and official look: deep navy hero, white trust strip, class cards, refined buttons and footer. Works on phones with no sideways scroll. Since 12 Dec 2026 a shared UI layer (`rh-ui.css`, `rh-ui.js`, section 11) controls header, cards, empty states and footer on every page.

## 2. Pages (every page has its own CSS and JavaScript inside the HTML file)
| File | What it is |
|---|---|
| `index.html` | Home: hero, trust strip, "Choose your class" cards (8 to 12), main sections, founder, login band |
| `8class.html` to `12class.html` | One page per class: subject cards with Notes, PYQs and Quiz |
| `quiz.html` | Quiz engine (see section 4) |
| `cet.html` | MHT-CET 2027 pattern, Class 11 and 12 chapters for PCM and PCB, free official links, CET Biology mock test, daily CET Cell notices |
| `updates.html` | Exam Updates: Maharashtra Board and CBSE (Class 10 and 12) links, dates and daily notices |
| `syllabus.html` | Class 10 and 12 syllabus, CBSE and Maharashtra Board |
| `materials.html`, `notes.html`, `pyq.html`, `question-bank.html`, `answer-keys.html` | Study Material hub with exactly 4 sections: Notes, PYQs, Question Bank, Answer Bank. Each section page lists everything uploaded for it, class by class, with a class filter. (`ppt.html` is the separate PPT list, section 12.) |
| `prep.html`, `content.html`, `qualifications.html`, `about.html`, `contact.html` | Learning and prep, content process, qualifications, about, contact |
| `privacy.html`, `terms.html`, `disclaimer.html` | Legal pages (draft text) |
| `test-series.html`, `test-play.html`, `my-results.html` | Test Series list and subscription, the test player, student results (section 15). Only `test-series.html` is in the sitemap |
| `staff.html` | Staff Panel: staff-only upload page (see section 6A). Not listed in menus or sitemap |
| `404.html` | Page not found |
| `rh-ui.css`, `rh-ui.js` | Shared UI layer loaded by every page (header dropdowns, cards, Coming soon states, tables, footer). See section 11 |
| `robots.txt`, `sitemap.xml`, `vercel.json` | Search engine files and Vercel settings |

## 3. Class pages
- Each subject has: Notes, PYQs, Question Bank, Answer Bank and one Quiz button (tap it to open the quiz list).
- Class 8, 9, 10: Science and Mathematics. Class 11, 12: Physics, Chemistry, Mathematics, Biology.
- Notes and PYQs show "Coming soon" until material exists. Files uploaded from the Staff Panel appear here automatically (section 6A). You can still add a manual link in the `MAT` list near the bottom, for example `"Science":{"notes":[{"t":"Chapter 1 notes","u":"https://link"}],"pyq":[]}`.
- Class 8 to 12 pages have a PPTs banner. Class 11 and 12 also have a banner for the CET Practice Test (earlier called CET Biology mock test).

## 4. Quiz (`quiz.html`)
- **Two question files (both kept in the website folder, hard-coded, not in Supabase):** `questions.json` for the Class 8 to 12 quizzes (12 sample questions now) and `mcq-cet.json` for the MHT-CET mock test only (16 sample questions now). Replace each with the real file of up to 8,000 to 10,000 MCQs. Format in `QUESTIONS-FORMAT.md`. Both files must be listed in `scripts/build.js` (already done).
- **Class 8, 9, 10:** 10 MCQs per round, answer shown at once.
- **Class 11, 12 (advanced):** 200 MCQs per session, a different set every time. Questions the student has not seen on that phone come first. Practice mode (answer after each question) or Exam mode (answers at the end). Question palette, timer, result with subject-wise score, review of wrong answers.
- **CET Biology mock (PCB, no Mathematics):** 100 MCQs: Biology 50, Physics 25, Chemistry 25. 2 marks each, out of 200. No negative marking. Questions come only from `mcq-cet.json`. Every attempt is a new random set: questions are shuffled, and ones the student has not seen on that phone come first. Mathematics questions in that file are ignored.
- **Check a big question file before uploading:** `node scripts/check-mcq.js mcq-cet.json` (needs Node.js) shows usable questions per subject, duplicates and the exact problem lines.
- **Why not Supabase for questions:** 10,000 MCQs are only about 3 to 5 MB, which would also fit the Supabase free plan, so staff-page upload is possible later. For now the decision is to keep them hard-coded in the JSON files.
- Tested with a 9,100 question file: 200 questions per session, zero repeats between two sessions, correct scoring.

## 5. MHT-CET and daily official notices
- `cet.html` carries the MHT-CET 2027 summary: three papers of 100 marks and 90 minutes each, no negative marking, two attempts, 80% weightage Class 12 and 20% Class 11. Sources: CET Cell announcement as reported by news sites.
- The CET mock test pattern (100 MCQs, 2 marks) is the academy's own practice pattern and differs from the official Biology paper (100 questions, 1 mark each). The mock page says so.
- **Daily updates:** GitHub Action `Update exam notices` (`.github/workflows/update-notices.yml`, `scripts/update-notices.js`) runs every day at 8:00 AM IST. It reads notices and PDF links from the CET Cell, Maharashtra Board and CBSE websites and rewrites the marked blocks in `cet.html` and `updates.html`. The "Official notices last checked" label at the bottom of both pages shows the last run. It never changes a page if a site cannot be read.
- Run it by hand: GitHub > Actions > Update exam notices > Run workflow. If a permission error appears: Settings > Actions > General > Workflow permissions > Read and write.

## 6. Login (Supabase) for students and staff
- **Students:** sign up on the site (name, mobile, email, password, class, board). They always get the role `student`.
- **Staff:** accounts are created by the academy in Supabase (Authentication > Users) and marked `staff` with SQL. They log in only through **Staff login**. Student login refuses a staff account and Staff login refuses a student account.
- A student cannot make themselves staff from the website: the browser has read-only access to its own profile row.
- Forgot password sends a reset email; the link returns to the site and asks for a new password.
- **Setup done by the academy:** Supabase project, `supabase-setup.sql` run, staff account `gsahelp.07@gmail.com` marked staff, keys placed in Vercel. Steps are in `SUPABASE-SETUP.md`.
- **Keys:** Vercel Environment Variables `SB_URL` and `SB_KEY` (anon public key only). `scripts/build.js` builds the site into `dist/` at deploy time, puts the keys in every page and refuses a service_role key.

## 6A. Staff Panel and file uploads (ImageKit + Supabase)
- **Flow:** Staff login (popup on any page) now opens `staff.html` straight away. The popup also has an "Open staff panel" button. `staff.html` has its own staff login too, so it can be bookmarked.
- **Only staff:** the page checks the Supabase role. Students and logged-out visitors only see the login box.
- **Upload form:** choose Standard (8th, 9th, 10th, 11th, 12th, MHT-CET, NEET), Subject (8 to 10: Science, Mathematics. 11, 12, CET: Physics, Chemistry, Mathematics, Biology), Section (Notes, PYQs, Question Bank, Answer Bank or PPT), optional title, then pick files. Accepted: PDF, PPT, PPTX, JPG, PNG, WEBP, up to 20 MB each. Several files at once, with a progress bar.
- **Uploaded material list:** below the form, filter by standard, open a file, or delete it (deletes from ImageKit and from the website).
- **Where files show (both places):** (1) the class page of that standard, `8class.html` to `12class.html`, under the subject, in Notes, PYQs, Question Bank or Answer Bank, and the "MHT-CET study material" block in `cet.html`; (2) the matching Study Material section page (`notes.html`, `pyq.html`, `question-bank.html`, `answer-keys.html`), grouped by class and subject. One upload shows in both.
- **Organised storage:** ImageKit folders are `/rankholder/<standard>/<subject>/<section>` (for example `/rankholder/12/Physics/pyq`). PDFs go in as private files.
- **How it works:** the file goes from the browser straight to ImageKit . The ImageKit private key never reaches the browser: `api/ik-auth.js` (signs the upload) and `api/ik-delete.js` (deletes) run on Vercel and first confirm the user is staff. The list of files (standard, subject, section, title, link) is kept in the Supabase table `materials`. Everyone can read it, only staff can add or delete (row level security).
- **New files:** `staff.html`, `api/_staff.js`, `api/ik-auth.js`, `api/ik-delete.js`, `supabase-materials.sql`.
- **One-time setup (needed before uploads work):**
  1. Supabase > SQL Editor: run `supabase-materials.sql` once.
  2. ImageKit: sign up, then Developer options > copy the **Public key** and **Private key**.
  3. Vercel > Settings > Environment Variables: add `IK_PUBLIC_KEY` and `IK_PRIVATE_KEY` (all environments), then Redeploy. `SB_URL` and `SB_KEY` are reused.
  4. Log in as staff, open Staff Panel, upload a test PDF, check it on the class page.
- **Limits:** ImageKit has monthly storage and bandwidth limits on the current plan. Check the ImageKit dashboard now and then.

### 6A-2. PDF lock (free PDF and Rs 50 PDF)
- **Upload:** in the Staff Panel there is a "Free PDF" tick. Ticked = free for every logged-in student. Not ticked = locked at Rs 50. Applies to PDF files only. PPT and images stay free and open as normal links.
- **PDFs are always uploaded as private files** in ImageKit. Their plain link does not open. The staff panel does this automatically, nothing extra to do.
- **Student side:** the class pages and the Study Material sections show each PDF as a title with a button: "Download free" for free PDFs, and a lock icon with Rs 50 for locked PDFs (the price comes from `price_inr`, default 50). The real link is **not** in the page. On click the site checks the student login and `api/get-file.js` returns a 15-minute download link. Not logged in: the login popup opens. Paid PDF not bought: shows "Locked".
- **Razorpay payment is connected (Test mode ready).** Locked PDF button opens the Razorpay popup; after payment the PDF downloads. Setup: `RAZORPAY-SETUP.md`.
- **Later (payment gateway):** the webhook only has to insert one row into the Supabase table `purchases` (`user_id`, `material_id`, `payment_ref`) using the server-side service_role key. That unlocks the PDF for that student. Never put the service_role key in the website files.
- **New files:** `api/get-file.js`, `supabase-materials-pdf.sql` (run once in Supabase after `supabase-materials.sql`).
- **Old PDFs:** a PDF uploaded before this update is a public file. Delete it in the Staff Panel and upload it again so it becomes private.
- **Staff** can open any PDF from the Staff Panel list (free or locked).
- **Download link check:** before giving a link, `api/get-file.js` tests it against ImageKit (three link styles, forced download first, plain link last) and returns the first one ImageKit accepts. If ImageKit rejects all three, the student sees an error with the codes, which usually means a wrong `IK_PRIVATE_KEY` in Vercel or a deleted file.

## 7. How to upload (Windows cmd, inside the unzipped folder)
```
git init & git config user.name "GSA" & git config user.email "gsa@users.noreply.github.com" & git add -A & git commit -m "Update" & git branch -M main & git remote remove origin & git remote add origin https://gsahelpgangakhed@github.com/gsahelpgangakhed/gsa.git & git push -u origin main --force
```
Log in with the **gsahelpgangakhed** GitHub account. `--force` replaces everything in that repository.

## 8. Everyday jobs
| Job | How |
|---|---|
| Add real questions | Replace `questions.json` (Class 8 to 12 quizzes) or `mcq-cet.json` (MHT-CET mock) (GitHub > Add file > Upload files) |
| Add notes, PYQs, PPT, images | Staff Panel (`staff.html`): choose standard, subject, section, upload |
| Remove a wrong file | Staff Panel > Uploaded material > Delete |
| New logo | Replace `assets/logo.jpg` (square, same file name). The current logo is a demo |
| New staff member | Create the user in Supabase, then run the `update public.profiles set role='staff' ...` SQL |
| Check notices ran | GitHub > Actions, or the "last checked" label on `cet.html` and `updates.html` |

## 9. Pending
- [ ] Real email, phone and address. Footer and legal pages still show the placeholder `support@rankholder.example`, and the contact page details are demo.
- [ ] Real Rankholder logo (demo logo in use).
- [ ] The real `questions.json` and the real `mcq-cet.json` (Biology, Physics, Chemistry only).
- [ ] Run `supabase-materials-pdf.sql` once (PDF lock).
- [ ] Razorpay: add the 4 Vercel keys from `RAZORPAY-SETUP.md`, test in Test mode, then switch to Live keys. Price is Rs 50 per PDF for now (column `price_inr`).
- [ ] Do the one-time ImageKit setup in section 6A (SQL, two Vercel keys, test upload).
- [ ] Real notes, PYQs, question banks, answer keys, PPTs and video lectures (upload through the Staff Panel).
- [ ] Run `supabase-materials-kinds.sql` once (adds Question Bank and Answer Bank to the allowed sections). Then run `supabase-materials-ppt.sql` (adds PPT and NEET).
- [ ] Quiz: every subject on the class pages now has one "Quiz" button that opens a small list. The list holds one quiz today and says "More quizzes coming soon". Add the many quizzes later.
- [ ] Buy the domain rankholder.in and connect it in Vercel. Then set the same address in Supabase > Authentication > URL Configuration.
- [ ] Contact form is a demo (sends nothing). Connect it to an email service.
- [ ] Have the privacy, terms and disclaimer pages checked by a knowledgeable person.
- [x] Footer now shows a payment trust block (UPI, Cards, NetBanking, "100% Secure Payment") with "Payment gateway account holder: Santosh Ravsaheb Chavan". The old "bank account holder" line is removed. Confirm the spelling matches the Razorpay account before going live.
- [ ] Syllabus summaries: check against the official PDFs each year.
- [ ] **Step 1 to 3 (19 Dec 2026):** do the setup in section 15 (SQL, service key variable, `patch-api-ppt-lock.js`), then test one free PPT, one Rs 100 PPT, one subscription in Razorpay Test mode, one full test, the Students tab and the usage card.
- [ ] Add real Homi Bhabha questions through Staff Panel > Tests > Add questions (section 16), then delete the sample test.
- [x] Real contact details are in all pages (email gsa.help007@gmail.com, phone +91 85309 38716), done 20 Dec 2026. When `rankholder.in` is live, change the email to a domain address (run `set-contact.js` again with the new email).
- [ ] Replace `assets/logo.jpg`, then work through the launch checklist in section 16.
- [ ] Old public PPTs: delete and upload again so they become private.

## 10. Honest notes
- The PDF lock was tested with a mock server. The ImageKit signed-link format follows ImageKit's official documentation but has not been tried against the real account. Test one free and one locked PDF after deploy.
- Students are not expected to dig links out of the page, and the PDF links are not in the page anyway. A student who is logged in and has not paid can only get a link for a free PDF.
- The Staff Panel and the two `api/` functions were tested only with a mock server and a syntax check here, not against real ImageKit and Supabase. Check the first real upload and delete, and tell me any error text you see.
- The daily notice reader was tested on a mock website, not on the live CET Cell, Maharashtra Board and CBSE sites. Check the first real run in the Actions tab. If a site blocks it, that block simply stays unchanged.
- The staff check in the browser only decides what the screen shows. Any private data added later must be protected with Supabase row level security that checks `profiles.role`.
- The Vercel build was tested locally. Confirm the first deploy shows no error.

## 11. UI refresh (12 December 2026)
- **How it is built:** every page keeps its own inline CSS; `rh-ui.css` is linked after it and only refines. `rh-ui.js` adds dropdowns and the availability states. `scripts/build.js` now copies both files into `dist/`. Header and footer HTML are the same on every page (not `staff.html`, which has none, and the old `ppt.html`, which was skipped).
- **Header:** top bar on laptop with two dropdowns: **About** (About and Founder, Content Creation) and **Courses and Material** (Study Material, Syllabus and Guidelines, MHT-CET, Learning and Prep). Exam Updates and Contact stay single links. On phones it is a drawer with the same groups as an accordion. The current page lights up its group. **Student Login** is the one gradient button (44px tall, lift on hover); it shows "Login" on narrow phones.
- **Hero:** tighter headline (line-height 1.03, letter-spacing -0.038em), calmer subtext, and a new Class 8th to 12th bar chart (gradient bars with soft shadows, gridlines, labels on one baseline).
- **Cards:** one radius (16px), 24px padding, 20px gap, equal heights. "Read more / Open" links sit at the bottom of each card. Class pages show subjects in a two-column grid.
- **Coming soon:** grey pill instead of yellow. Rows that have nothing yet are dimmed. Rows with material (and Quiz) get a green dot. Each subject card shows "N of 5 live" with a small bar; it updates by itself when staff upload files. Learning and Prep and Content Creation cards use a muted disabled look. To show a date, add `data-eta="Jan 2027"` on that card (shows "Expected Jan 2027"). No dates are invented.
- **MHT-CET page:** pattern is now three paper cards, four rule cards (negative marking, weightage, difficulty, official site), a paper-wise table and PCM / PCB "who writes which paper" cards. Numbers are the same as before; the totals per subject in the table (Physics 50, Chemistry 50) are simple arithmetic from the earlier text. Syllabus pages got spec-style fact boxes, a highlighted summary line and chapter chips.
- **Footer:** bank wording removed. Balanced columns (Explore, Courses and Material, Legal, Contact), then a payment block. 5 columns on laptop, 4 on tablet, 2 on phones.
- **Pending checks:** payments are still in Razorpay Test mode, so the "100% Secure Payment" block should go live only after Live keys are set. Real email, phone and logo are still pending (section 9).

## 12. PPT section, CET Practice Test, CET and NEET cards (19 December 2026)
- **PPT:** new Staff Panel section "PPT" (accepts .ppt/.pptx only). `ppt.html` lists all uploaded PPTs class by class (filter, or `ppt.html?c=12`). On Class 9, 10, 11 and 12 pages a "PPTs" banner opens it (it replaced the "All subjects mixed: 200 MCQs" banner on 11 and 12). PPTs were free in this version; the Rs 100 lock replaced that on 19 Dec 2026 (section 15). **Run `supabase-materials-ppt.sql` once in Supabase** or PPT uploads will be rejected.
- **CET Practice Test:** "MHT-CET Biology mock test" is renamed "CET Practice Test" (class 11/12 banner, `cet.html`, quiz title). It still uses Biology, Physics and Chemistry MCQs only (`mcq-cet.json`).
- **Home page:** "Choose your class" now also has an MHT-CET card (all materials, PYQs, Practice Test) and a NEET card showing "Coming soon". Desktop grid is 4 per row.

## 13. PPT in every subject, CET layout, NEET live (19 December 2026)
- **Every subject card** (Class 8 to 12, CET, NEET) now has a **PPT** row. PPTs uploaded in the Staff Panel (Section: PPT) show there, and also on `ppt.html`.
- **CET page:** the MHT-CET study material block is now at the top, with an "Open all CET PPTs" button.
- **NEET:** new page `neet.html` (Physics, Chemistry, Biology; Notes, PYQs, Question Bank, Answer Bank, PPT). NEET Practice Test shows Coming soon. Staff Panel has a NEET standard. NEET is in the header menu (Courses and Material), footer, home page card and sitemap, and in every Study Material list page.
- **Run the new `supabase-materials-ppt.sql` once** (it now allows the PPT section and the NEET standard). Run it again even if you ran the earlier version.

## 14. PLAN (design). STATUS: Steps 1 to 3 were built on 19 December 2026 (see section 15). Step 4 tools were built on 19 December 2026 (section 16); the content and launch work itself is still open.
The design below is kept as the reference. Each step ends with one zip and one push command.

### Step 1: Lock PPTs at Rs 100 each
- **Rule:** every PPT is locked at **Rs 100 per PPT**, paid through the Razorpay connection that already exists. Staff can still tick "Free" on a PPT to give it away (a demo PPT). The price is stored per file in `materials.price_inr`; set the default for PPT/PPTX to 100.
- **Why code changes are needed:** today only PDFs are locked and private. `api/get-file.js`, `api/create-order.js`, `api/verify-payment.js`, `api/razorpay-webhook.js` and `staff.html` all test `file_type === "pdf"`. Change that test to "pdf, ppt or pptx".
- **Staff upload:** PPT and PPTX are uploaded as **private** ImageKit files (same as PDF). The "Free" tick applies to PPT too. Default price shown: Rs 100 for PPT, Rs 50 for PDF.
- **Student side:** `ppt.html`, class pages and CET/NEET pages show a lock with the price (Rs 100). Click: login check, Razorpay popup, then a 15-minute download link. A bought PPT stays unlocked for that student (`purchases` table, already exists).
- **Old PPTs:** PPTs already uploaded are public files. Delete and upload again so they become private.
- **Tests needed:** one free PPT and one Rs 100 PPT in Razorpay Test mode, then switch to Live keys.

### Step 2: Test Series (subscription Rs 100 per month)
- **Who can play:** only a **logged-in student with an active subscription**. Logged-out visitors see the series list and a login button, nothing else.
- **Price and time:** Rs 100 for 30 days, one Razorpay order (not auto-debit). When 30 days end, the student pays again. New file `api/create-sub-order.js`; the existing webhook adds a row in `subscriptions` after payment.
- **Daily limit:** each student can **open and play only 2 tests per day** (day counted in Indian time). Rule is enforced on the server, never in the browser.
- **First series:** **Homi Bhabha Test Series** (Class 9 first). CET and NEET practice series come later under the same Test Series page.
- **Pages:** `test-series.html` (list: Homi Bhabha card, CET and NEET shown as Coming soon), `test-play.html` (the test), `my-results.html` (student results). Add "Test Series" to the header menu.
- **Questions must not be public.** Today `questions.json` and `mcq-cet.json` are plain files anyone can open. For paid tests, store questions in Supabase (table `test_questions`, readable only by the server). The server gives a student the questions only after the checks, and **marks the answers on the server** so the answer key never reaches the browser.
- **Server APIs (Vercel):**
  - `api/test-start.js`: checks login, active subscription and today's count (less than 2), creates the attempt row, returns the questions without answers.
  - `api/test-submit.js`: receives the answers, calculates the score on the server, saves the result.
- **Supabase tables (new SQL file `supabase-testseries.sql`):**
  - `test_series` (id, title, category, class, active)
  - `tests` (id, series_id, title, question_count, marks_per_question, duration_minutes)
  - `test_questions` (id, test_id, subject, question, options, correct, explanation)
  - `subscriptions` (user_id, plan, starts_at, ends_at, payment_ref)
  - `test_attempts` (id, user_id, test_id, started_at, submitted_at, day_ist, score, total, correct, wrong, skipped, time_taken_seconds, answers jsonb)
- **Row level security:** a student reads only their own rows; only the server writes attempts and subscriptions; staff can read everything through `is_staff()`.
- **What the student sees (My Results):** today's tests and scores, the last test score, the previous one, a trend list of all attempts, subject-wise score, and subscription end date.

### Step 3: Staff Panel dashboards
1. **Every student's data.** New "Students" tab, staff only: name, mobile, email, class, board, sign-up date, subscription status and end date, PPT/PDF purchases, number of tests played, last score, previous score, today's tests (0, 1 or 2). Search box and a class filter. Open one student for the full attempt history. Data comes from Supabase through staff-only read rules; no service key in the browser.
2. **ImageKit usage.** New "Storage and bandwidth" card at the top of the Staff Panel (see the ImageKit notes below).

### ImageKit: what has to be added to read usage
- ImageKit has an account usage API: `GET https://api.imagekit.io/v1/accounts/usage?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD`. Both dates are needed, the gap must be **less than 90 days**, the end date is not counted, and the answer is refreshed by ImageKit about **every 6 hours**.
- It answers with `bandwidthBytes`, `mediaLibraryStorageBytes`, `originalCacheStorageBytes`, `videoProcessingUnitsCount` and `extensionUnitsCount`.
- It is called with the **private key** (Basic auth: the private key plus a colon, base64). The private key already exists in Vercel as `IK_PRIVATE_KEY`, so **no new key and no new ImageKit setting is needed**.
- **To add:** one new file `api/ik-usage.js` (staff only, uses `_staff.js` like the other ImageKit APIs, calls the usage API for the current month and returns the numbers). The Staff Panel shows storage used and bandwidth used this month as simple bars.
- The API does not return the plan limit. Add two Vercel variables, `IK_STORAGE_LIMIT_GB` and `IK_BANDWIDTH_LIMIT_GB`, with the numbers from the ImageKit dashboard, so the panel can show "used of total" and a percentage bar. The panel says only "Storage" and "Bandwidth this month". **The words "free" or "free limit" are not shown anywhere in this panel or on the site.**
- Optional: the `materials` table already stores `size_bytes` for each file, so the panel can also show storage per class and per section without any ImageKit call.

### Step 4: Content and launch
- Real MCQs (Biology, Physics, Chemistry for CET and NEET; Homi Bhabha question sets), notes, PYQs and PPTs through the Staff Panel.
- Real email, phone, logo; buy `rankholder.in`; Razorpay Live keys; legal pages reviewed.

### Questions to settle before Step 2 (answered by the plan defaults on 19 Dec 2026, see section 15)
- Test series price is Rs 100 per month **for all series together** or **per series**? (Plan assumes all together.)
- Is Homi Bhabha for Class 9 only on this site (Class 6 is not on the site)? (Plan assumes Class 9 first.)
- Should an unfinished test count as one of the two daily plays? (Plan: yes, it counts once it is started.)

## 15. Steps 1 to 3 built (19 December 2026). Built and syntax-checked only, NOT tested against live Supabase, ImageKit or Razorpay.

### What was added
- **Step 1, PPT lock Rs 100.** `staff.html` uploads PPT/PPTX as private ImageKit files, saves `price_inr` 100 (PDF 50) and keeps the "Free" tick for PDF and PPT. Class 8 to 12, `cet.html`, `neet.html`, `ppt.html`, `notes.html`, `pyq.html`, `question-bank.html`, `answer-keys.html` show a lock with the price for PPTs. Click: login check, Razorpay popup, then a 15-minute link (the existing PDF flow, now for `pdf`, `ppt`, `pptx`).
- **Step 2, Test Series.** Pages `test-series.html` (plan, series list), `test-play.html` (timer, question palette, auto-submit, result with subject-wise score and answer review), `my-results.html` (subscription end date, today's tests, last and previous score, trend, subject-wise, all tests). "Test Series" is in the header menu, footer and sitemap. The first series is **Homi Bhabha Test Series (Class 9)**; MHT-CET and NEET series show Coming soon.
- **Step 3, Staff Panel.** A "Storage and bandwidth" card at the top (ImageKit usage this month, plus storage per class) and a **Students** tab (name, mobile, email, class, board, joined, subscription, purchases, tests played, last and previous score, tests today; search, class filter, tap a row for the full test history).

### New files
`api/_ts.js` (shared helper), `api/create-sub-order.js`, `api/verify-sub-payment.js`, `api/test-start.js`, `api/test-submit.js`, `api/ik-usage.js`, `supabase-testseries.sql`, `supabase-testseries-sample.sql` (optional), `patch-api-ppt-lock.js` (one-time helper).

### Plan defaults used (change by telling me)
- Test Series price is **Rs 100 for 30 days for all series together**. Paying again extends the end date by 30 days.
- Homi Bhabha is **Class 9** first.
- A test **counts as one of the 2 daily plays as soon as it starts**. Opening the *same* unfinished test again the same day resumes it and does not count again. Day is counted in Indian time. The limit is also enforced inside Supabase (trigger), not only in the code.
- No negative marking. Questions are shuffled for every attempt. The answer key reaches the browser only after submitting.
- Payment is checked on the server (Razorpay signature, payment captured, amount, and the order belongs to that student) before the subscription row is added. `api/razorpay-webhook.js` is not used for subscriptions.

### One-time setup (in this order)
1. **Supabase > SQL Editor:** run `supabase-testseries.sql`. Optional: run `supabase-testseries-sample.sql` for one 5-question sample test, and delete it later.
2. **Vercel > Environment Variables:** add the Supabase **service_role** key as `SB_SERVICE_KEY` (server only, never in website files). `api/_ts.js` also accepts the names `SUPABASE_SERVICE_ROLE_KEY` or `SUPABASE_SERVICE_KEY`. Razorpay keys are read as `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` (or `RZP_KEY_ID` and `RZP_KEY_SECRET`). **If your existing Razorpay variables have other names, tell me the names or add these two.** Optional: `IK_STORAGE_LIMIT_GB` and `IK_BANDWIDTH_LIMIT_GB` (numbers from the ImageKit dashboard, to show "used of total"), `TESTSERIES_PRICE_INR` (default 100), `TESTSERIES_DAYS` (default 30). Redeploy after adding.
3. **Patch the four existing api files for PPT** (they were not in the zip I received): in the repository folder run `node patch-api-ppt-lock.js`, then `git diff`. It changes the `file_type === "pdf"` test to `["pdf","ppt","pptx"].includes(...)` in `api/get-file.js`, `api/create-order.js`, `api/verify-payment.js` and `api/razorpay-webhook.js`, and lists lines that still show a Rs 50 default. **Push the api patch before (or together with) the pages**, otherwise a locked PPT cannot be opened.
4. Push the zip (command in section 0). Then in the Staff Panel upload one free PPT and one locked PPT, and test both.
5. Add real Homi Bhabha questions: Supabase > Table Editor > `test_questions` (columns: `test_id`, `subject`, `question`, `options` as JSON like `["A","B","C","D"]`, `correct` = 0 for the first option, `explanation`). Create each test in the `tests` table (`question_count`, `marks_per_question`, `duration_minutes`). The Staff Panel question uploader is now built (section 16), so use that instead of the Table Editor.

### Notes and limits
- The Students tab reads `profiles`. It looks for the columns `full_name` or `name`, `mobile` or `phone`, `email`, `class`, `board`, `created_at`. If a column has another name or the email is only in Supabase Authentication, that cell shows "-". Tell me the real column names and it is a one-line fix.
- `api/*.js` use the CommonJS style (`module.exports`). If the existing api files use `export default`, tell me and I will convert the new ones.
- ImageKit usage numbers refresh about every 6 hours. The panel never shows the words "free" or "free limit".
- Checkout script comes from `checkout.razorpay.com`. If `vercel.json` has a Content-Security-Policy, that host must be allowed (the existing PDF payment already needs it).
- Still pending: real questions, real contact details and logo, domain, Razorpay Live keys, legal review (section 9).

## 16. Step 4 tools built (19 December 2026) and the launch checklist. Built and syntax-checked only, NOT tested live.

### What was added
- **Staff Panel > Tests tab.** Add a series, create a test (title, questions per attempt, marks per question, minutes), and **bulk-add questions** by pasting from Excel or choosing a .csv file. Column order: `subject, question, A, B, C, D, correct, explanation` (2 to 6 options; `correct` is a letter A to F or a number 1 to 6). It checks every row first and shows what will be skipped; only valid rows are imported. Tick "Delete the existing questions of this test first" to replace a test's questions. A test can hold more questions than one attempt uses (example: 200 in the bank, 50 per attempt, a different random set for each student). Each test also has Hide/Make live and Delete.
- **`refund.html` (Cancellation and Refund Policy)**, linked in every footer and in the sitemap. `privacy.html` now mentions purchase records, test scores, Razorpay and ImageKit. `terms.html` has a new "Payments and subscriptions" section. **These are drafts that I wrote from the plan defaults. The owner must read them and change anything that is not the academy's real rule** (7-day refund window, 3-working-day reply, no refund after download or use, 5 to 7 working days for the bank). Razorpay checks for these pages when it activates a live account, and no refund page existed before.
- **`set-contact.js`.** Run once in the website folder: `node set-contact.js your@email.com 9876543210`. It replaces the placeholder `support@rankholder.example` on every page and adds the phone line in the footers and on the Contact page. The phone is optional. Delete the file after use.

### Launch checklist (owner tasks, in this order)
1. **Content.** Real questions for Homi Bhabha, then MHT-CET and NEET series (Staff Panel > Tests). Real notes, PYQs, PPTs through the Upload tab. Delete the sample test and old public PPTs (upload them again so they are private).
2. **Contact and logo.** Contact details are done (see section 14 list). Replace `assets/logo.jpg` with the real logo (same file name, square image).
3. **Domain `rankholder.in`.** Buy it. Vercel > project > Settings > Domains > add it and the `www` version, then set the DNS records Vercel shows at the domain seller. Pages already use `https://rankholder.in/...` in canonical links and the sitemap.
4. **Supabase after the domain is live.** Authentication > URL Configuration: set Site URL to `https://rankholder.in` and add `https://rankholder.in/**` (and the `www` version) to Redirect URLs, so password-reset and login links come back to the real site.
5. **Razorpay Live.** Finish the Razorpay account activation (business details and bank account of the account holder shown in the footer). Create **Live** keys. In Vercel replace the Razorpay key id and key secret with the Live ones, and the webhook secret if the webhook is used, then **Redeploy**. Make a real small payment yourself on one cheap file, check that the file unlocks and the payment appears in the Razorpay dashboard, then refund it from the dashboard.
6. **Legal pages.** Read `privacy.html`, `terms.html`, `disclaimer.html`, `refund.html` once, with the real business name and address, and fix any rule that is not true for the academy. Consider a lawyer's check before heavy advertising.
7. **Final test on a phone:** sign up as a new student, buy one PPT, subscribe to Test Series, play 2 tests, try a 3rd (it must be refused), see My Results, then check the Students tab and the storage card in the Staff Panel.
