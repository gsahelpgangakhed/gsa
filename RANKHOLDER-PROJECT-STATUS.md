# Rankholder: Complete Project Status

Last updated: 12 December 2026. This file lists everything finished so far, how it works, and what is still pending.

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
| `materials.html`, `notes.html`, `pyq.html`, `question-bank.html`, `answer-keys.html` | Study Material hub with exactly 4 sections: Notes, PYQs, Question Bank, Answer Bank. Each section page lists everything uploaded for it, class by class, with a class filter. (`ppt.html` was removed.) |
| `prep.html`, `content.html`, `qualifications.html`, `about.html`, `contact.html` | Learning and prep, content process, qualifications, about, contact |
| `privacy.html`, `terms.html`, `disclaimer.html` | Legal pages (draft text) |
| `staff.html` | Staff Panel: staff-only upload page (see section 6A). Not listed in menus or sitemap |
| `404.html` | Page not found |
| `rh-ui.css`, `rh-ui.js` | Shared UI layer loaded by every page (header dropdowns, cards, Coming soon states, tables, footer). See section 11 |
| `robots.txt`, `sitemap.xml`, `vercel.json` | Search engine files and Vercel settings |

## 3. Class pages
- Each subject has: Notes, PYQs, Question Bank, Answer Bank and one Quiz button (tap it to open the quiz list).
- Class 8, 9, 10: Science and Mathematics. Class 11, 12: Physics, Chemistry, Mathematics, Biology.
- Notes and PYQs show "Coming soon" until material exists. Files uploaded from the Staff Panel appear here automatically (section 6A). You can still add a manual link in the `MAT` list near the bottom, for example `"Science":{"notes":[{"t":"Chapter 1 notes","u":"https://link"}],"pyq":[]}`.
- Class 11 and 12 pages also have a banner for 200 mixed MCQs and one for the CET Biology mock test.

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
- **Upload form:** choose Standard (8th, 9th, 10th, 11th, 12th, MHT-CET), Subject (8 to 10: Science, Mathematics. 11, 12, CET: Physics, Chemistry, Mathematics, Biology), Section (Notes, PYQs, Question Bank or Answer Bank), optional title, then pick files. Accepted: PDF, PPT, PPTX, JPG, PNG, WEBP, up to 20 MB each. Several files at once, with a progress bar.
- **Uploaded material list:** below the form, filter by standard, open a file, or delete it (deletes from ImageKit and from the website).
- **Where files show (both places):** (1) the class page of that standard, `8class.html` to `12class.html`, under the subject, in Notes, PYQs, Question Bank or Answer Bank, and the "MHT-CET study material" block in `cet.html`; (2) the matching Study Material section page (`notes.html`, `pyq.html`, `question-bank.html`, `answer-keys.html`), grouped by class and subject. One upload shows in both.
- **Organised storage:** ImageKit folders are `/rankholder/<standard>/<subject>/<section>` (for example `/rankholder/12/Physics/pyq`). PDFs go in as private files.
- **How it works:** the file goes from the browser straight to ImageKit (free plan). The ImageKit private key never reaches the browser: `api/ik-auth.js` (signs the upload) and `api/ik-delete.js` (deletes) run on Vercel and first confirm the user is staff. The list of files (standard, subject, section, title, link) is kept in the Supabase table `materials`. Everyone can read it, only staff can add or delete (row level security).
- **New files:** `staff.html`, `api/_staff.js`, `api/ik-auth.js`, `api/ik-delete.js`, `supabase-materials.sql`.
- **One-time setup (needed before uploads work):**
  1. Supabase > SQL Editor: run `supabase-materials.sql` once.
  2. ImageKit: sign up, then Developer options > copy the **Public key** and **Private key**.
  3. Vercel > Settings > Environment Variables: add `IK_PUBLIC_KEY` and `IK_PRIVATE_KEY` (all environments), then Redeploy. `SB_URL` and `SB_KEY` are reused.
  4. Log in as staff, open Staff Panel, upload a test PDF, check it on the class page.
- **Limits:** ImageKit free plan has monthly storage and bandwidth limits. Check the ImageKit dashboard now and then.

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
- [ ] Run `supabase-materials-kinds.sql` once (adds Question Bank and Answer Bank to the allowed sections).
- [ ] Delete the old `ppt.html` from the project folder and GitHub (no longer used).
- [ ] Quiz: every subject on the class pages now has one "Quiz" button that opens a small list. The list holds one quiz today and says "More quizzes coming soon". Add the many quizzes later.
- [ ] Buy the domain rankholder.in and connect it in Vercel. Then set the same address in Supabase > Authentication > URL Configuration.
- [ ] Contact form is a demo (sends nothing). Connect it to an email service.
- [ ] Have the privacy, terms and disclaimer pages checked by a knowledgeable person.
- [x] Footer now shows a payment trust block (UPI, Cards, NetBanking, "100% Secure Payment") with "Payment gateway account holder: Santosh Ravsaheb Chavan". The old "bank account holder" line is removed. Confirm the spelling matches the Razorpay account before going live.
- [ ] Syllabus summaries: check against the official PDFs each year.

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
- **PPT:** new Staff Panel section "PPT" (accepts .ppt/.pptx only). `ppt.html` lists all uploaded PPTs class by class (filter, or `ppt.html?c=12`). On Class 9, 10, 11 and 12 pages a "PPTs" banner opens it (it replaced the "All subjects mixed: 200 MCQs" banner on 11 and 12). PPTs are always free (no lock). **Run `supabase-materials-ppt.sql` once in Supabase** or PPT uploads will be rejected.
- **CET Practice Test:** "MHT-CET Biology mock test" is renamed "CET Practice Test" (class 11/12 banner, `cet.html`, quiz title). It still uses Biology, Physics and Chemistry MCQs only (`mcq-cet.json`).
- **Home page:** "Choose your class" now also has an MHT-CET card (all materials, PYQs, Practice Test) and a NEET card showing "Coming soon". Desktop grid is 4 per row.

## 13. PPT in every subject, CET layout, NEET live (19 December 2026)
- **Every subject card** (Class 8 to 12, CET, NEET) now has a **PPT** row. PPTs uploaded in the Staff Panel (Section: PPT) show there, and also on `ppt.html`.
- **CET page:** the MHT-CET study material block is now at the top, with an "Open all CET PPTs" button.
- **NEET:** new page `neet.html` (Physics, Chemistry, Biology; Notes, PYQs, Question Bank, Answer Bank, PPT). NEET Practice Test shows Coming soon. Staff Panel has a NEET standard. NEET is in the header menu (Courses and Material), footer, home page card and sitemap, and in every Study Material list page.
- **Run the new `supabase-materials-ppt.sql` once** (it now allows the PPT section and the NEET standard). Run it again even if you ran the earlier version.
