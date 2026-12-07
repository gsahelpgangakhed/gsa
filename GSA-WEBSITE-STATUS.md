# Rankholder: Website Status

Single-file website: `index.html` (HTML + CSS + JS in one file, logo and founder photo embedded as base64).

## Academy details
- **Name:** Rankholder
- **Founder:** S.R. Chavan sir (M.Sc., Shivaji Institute of Education Society, Parbhani)
- **Slogan:** Your rank, our mission.
- **Logo tagline:** Maharashtra Board · CBSE · MHT-CET
- **Audience:** Students of Class 8th to 12th

## Pages (hash routing, no page reload)
| Route | Content | Status |
|---|---|---|
| `#home` | Hero (logo, name, slogan, rank steps), 4 section cards, Student Login band | Done |
| `#about` | Mission, founder photo, role, education | Done |
| `#materials` | PYQs, Question Banks, Answer Keys, Notes, PPTs | UI done, content "Coming soon" |
| `#syllabus` | Class 10 and Class 12 science syllabus: CBSE and Maharashtra Board (class and board switch, subject-wise chapters, exam pattern) + preparation guidelines | Done |
| `#prep` | Video Lectures, Exam Preparation, Quizzes | UI done, content "Coming soon" |
| `#content` | 5-step content process (Plan, Write, Record, Review, Publish) + "In progress" items | Done |
| `#contact` | Email, address, phone, contact form | UI done, details are demo |

## UI changes made
- All emojis replaced with inline SVG line icons (sprite at top of `<body>`).
- Palette from the logo: navy `#0a2540`, sky blue `#1e90d6`, green `#0e7a57`, gold accent `#f2b01e`. Dark mode supported through `prefers-color-scheme`.
- Hero with orbit pattern (like the logo's globe) and animated rank steps for Class 8 to 12.
- Cards with colored icon tiles and top border, hover lift on clickable cards.
- "Already a student here?" band on the home page.

## Navbar
- **All screen sizes:** logo and name on the left, gold-free clean white bar, Student Login button and hamburger (3 lines, turns into X) on the right.
- The hamburger opens a dropdown card with all links (right-aligned on laptop, near full width on phone). Closes on link click, outside click or Esc.

## Student Login
- Button opens a login dialog (email / student ID + password).
- **Working with Firebase** (see Update 6). Needs the Firebase config pasted into `index.html`.

## Footer
- 4 columns: brand, Explore, Legal, Contact.
- Privacy Policy, Terms of Use, Disclaimer: marked **Coming soon** (click shows a toast).

## Pending / to do
- [ ] Replace demo email (`support@globalscienceacademy.example`), phone (`+91 00000 00000`) and address with real details.
- [ ] Paste Firebase config into `index.html` (`var FB={...}`) and set up Firebase (steps in Update 6).
- [ ] Connect the contact form to a backend or email service (currently demo).
- [ ] Add real study material (PYQs, question banks, answer keys, notes, PPTs) and video lectures.
- [ ] Verify syllabus chapter lists against the official PDFs each year (cbseacademic.nic.in, mahahsscboard.in). Add Class 8 and 9 later.
- [ ] Confirm spelling of the account holder surname in the footer (dictated as "Chauhan", site uses "Chavan").
- [ ] Write Privacy Policy, Terms of Use, Disclaimer.
- [ ] Test on real phone and laptop browsers.

## Update 2 (Syllabus, scrolling, footer)
- New **Syllabus & Guidelines** page (`#syllabus`) with Class 10 / Class 12 and CBSE / Maharashtra Board switches. Each subject opens as an accordion with numbered chapter list, marks pattern and official website. Subjects: Class 10 Science and Maths (both boards), Class 12 Physics, Chemistry, Maths, Biology (both boards).
- Guidelines block: official syllabus first, right textbook (NCERT / Balbharati), internal marks, MHT-CET 2027 weightage (about 80% Class 12, 20% Class 11).
- Syllabus added to navbar, home cards and footer Explore column. Navbar switches to hamburger at 1060px and below because of the extra link.
- Scrolling: top progress bar, smooth reveal of cards and headings while scrolling, back-to-top button.
- Footer: "Razorpay account holder and bank account holder: **Santosh Rao Saheb Chavan**". Surname was dictated as "Chauhan"; site uses "Chavan" (S.R. Chavan sir). Confirm and change if needed.
- Sources used for syllabus summary: official board sites plus education portals (Careers360, PW, Vedantu, Allen, Collegedunia). Chapter lists are a planning summary, not the official document.

## Update 3 (Bold colorful redesign)
- Look changed to bold and colorful for students: electric blue, violet, coral, mint and sunny yellow on a light background, with ink-navy `#12143a` borders.
- Font: Baloo 2 for headings (friendly, supports Hindi too), Mukta for body.
- Hero: blue-violet gradient with yellow and coral shapes, sticker-style tagline, colorful rank steps (Class 8 to 12) and a rounded bottom edge.
- Cards: chunky outlines with colored offset shadow and tilted colored icon tiles; hover lifts the card. Buttons use the same style.
- Navbar: white bar with ink outline, yellow pill for the active page, blue Student Login button, yellow hamburger on mobile.
- Page headers rounded and colorful; dotted pastel background on alternate sections; dark footer with yellow top stripe; colorful syllabus accordions.
- Dark mode removed so the colors stay the same for every student. No content or script changes.

## Update 4 (More mature look for Class 8 to 12)
- Feedback: colors, layout and animation were liked, but the look felt too childish.
- Kept: color palette, layout, all animations (rank steps, scroll reveal, hover lift), content.
- Removed: tilted icons, thick outlines with hard offset shadows, rotated sticker tagline, big round blobs, heavy text shadows, Baloo 2 font.
- Changed to: Plus Jakarta Sans headings, thin borders with soft shadows, colored top-border cards with tinted icon tiles, deep indigo hero with subtle grid and color glows, gradient headline accent, rank steps in refined gradients, gradient buttons, clean white navbar with soft blue active state, dark footer with gradient top line.
- Implementation: one `<style id="pro">` override block placed after the main styles (easy to remove to go back to the previous look).

## Update 5 (Navbar: hamburger on laptop too)
- Request: laptop view should use the same 3-line hamburger menu as mobile, because the full link row looked crowded.
- Hamburger menu is now used at every screen size. On laptop the menu opens as a neat dropdown card on the right; on phone it fits the screen width.
- Added: menu closes when clicking outside it. Removed: the resize rule that auto-closed the menu.
- Final zip: `Global-Science-Academy-Website.zip` (contains `index.html`).

## Update 6 (Student login and registration)
**What students see**
- Navbar button opens a dialog with two tabs: **Login** (email + password) and **New student** (register).
- Register asks: full name, mobile number (10-digit Indian), email, password (min 6), standard (Class 8 to 12).
- After a standard is chosen, an optional **Board** field appears: CBSE or Maharashtra. If left empty, **Maharashtra Board** is saved.
- **Stream** is fixed to Science (shown, not editable).
- After login, the navbar button shows the student's first name; clicking it shows account details and Log out.

**How it is built**
- Firebase Authentication (email + password) and Cloud Firestore, loaded from the Firebase CDN (v10.12.2) only when config is present.
- Profile saved in Firestore collection `students`, document id = user uid: `name, mobile, email, standard, board, stream, uid, createdAt`.
- Password is handled only by Firebase Auth, never stored by the site.
- Until the config is added, the form validates and shows: "Student login is not connected yet."

**Setup steps (one time)**
1. Firebase console: create a project, add a **Web app**, copy the config.
2. Authentication > Sign-in method: enable **Email/Password**.
3. Firestore Database: create database, then set these rules:
```
rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    match /students/{uid} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```
4. Authentication > Settings > Authorized domains: add the live website domain.
5. In `index.html`, search for `var FB=` and fill `apiKey`, `authDomain`, `projectId`, `appId`.

**Not done yet**
- Email verification.
- Logged-in student content (study material access) is still "Coming soon".
- Admin view of registered students (can be read in the Firestore console for now).

## Update 7 (Login overlay polish)
- **Laptop:** two-panel overlay. Left panel shows logo, slogan and benefits; right panel has the Login / New student tabs and forms. Smooth pop-in animation, blurred backdrop.
- **Phone:** the overlay slides up as a bottom sheet with a single column.
- Close button on the top-right; also closes on Esc or click outside.
- Password fields: Show / Hide button; register password has a strength bar.
- Mobile number field has a fixed +91 prefix.
- Register form is arranged in rows: name + mobile, email + password, standard + stream, then optional board.
- Invalid field gets a red outline and focus, with a clear message.
- Submit buttons show "Please wait..." and are disabled while the request runs (no double submit).
- **Forgot password:** enter email, tap the link, Firebase sends a reset email.
- Cursor goes to the first field when the overlay or a tab opens.

## Update 8 (Login polish, sharp corners, logo fit, MHT-CET page)
- **Login overlay:** stronger background blur (18px with saturation), sharper dialog, left panel with grid pattern and tile-style benefit ticks, full-width Login / New student tabs, 48px inputs with blue focus ring, blue-violet full-width submit button, red ring on invalid fields.
- **Corners:** sharp corners were tried and reverted. Rounded corners are kept (cards 18px, buttons and inputs 12 to 13px, pills fully round, dialog 26px) with slightly softer layered card shadows. Block: `<style id="sharp">`.
- **Logos:** circle crop removed (it cut the logo text). Logo now sits in a square white tile with padding in navbar, hero, footer and login panel.
- **New page `#cet` (MHT-CET Maharashtra):** PCB group facts (Physics 50, Chemistry 50, Biology 100 questions, 200 marks, no negative marking, 80% Class 12 and 20% Class 11), Biology Class 12 (15 chapters), Biology Class 11 (Biomolecules, Respiration and Energy Transfer, Human Nutrition, Excretion and Osmoregulation), Physics and Chemistry note, preparation cards. Added to navbar menu, home cards and footer.
- **To verify:** confirm pattern, marks and dates against the official CET Cell brochure (cetcell.mahacet.org) each year. Add PCM group and Physics/Chemistry Class 11 chapter lists later if needed.

## Update 9 (Scroll lock, Staff login)
- **Scroll lock:** while the login overlay is open, the page behind cannot scroll (class `lock` on `<html>`, removed on close, Esc or outside click). No layout shift.
- **Staff login:** small "Staff login" button under the student Log in button. Opens a staff form (email + password) with "Back to student login". After login it shows staff email and role, and the navbar button shows "Staff".
- **Staff accounts are not created on the website.** Create staff IDs directly in Supabase / backend. Role is read from `user_metadata.role` or `app_metadata.role` if set.
- **Setup:** in `index.html`, search `var SB=` and paste Supabase Project URL and anon public key. Until then it shows: "Staff login is not connected yet."
- Planned stack (nothing added for these yet): Supabase, Firebase, Cloudinary, ImageKit, Vercel, GitHub. Render backend is not planned yet, so nothing was added for it.

## Update 10 (Founder qualifications)
- About page: single "M.Sc." card replaced by a **Qualifications** list: M.Sc. Microbiology (Shivaji Institute of Education Society, Parbhani), SET (Qualified), B.Ed. Each row and "View full details" opens the new page `#qualifications`.
- New page `#qualifications`: plain-language details of M.Sc. Microbiology, MH-SET (conducted by Savitribai Phule Pune University) and B.Ed, with what each means for students. About stays highlighted in the navbar.
- **To confirm:** B.Ed completion, college and year are not verified. Add SET year/subject and B.Ed college when available.

## Update 11 (B.Ed wording, MHT-CET in registration)
- B.Ed is listed as a plain qualification with no "Pursuing" or "Completed" claim, on the About page and the `#qualifications` page.
- Registration form: **Standard** now has an **MHT-CET** option after Class 12th. For MHT-CET the Board field is hidden and Maharashtra is saved. Account details show "MHT-CET" instead of "Class ...". Login panel text updated.

## Update 12 (Paid study material pages, CET card)
- Study Material hub: PYQs, Question Banks, Answer Keys, Notes and PPTs each show a **₹100** price tag with "Coming soon". Each opens its own page: `#pyqs`, `#qbank`, `#keys`, `#notes`, `#ppts` (description, price box, "Buy for ₹100" button). Study Material stays highlighted in the navbar.
- New **MHT-CET Biology** card in the hub (next to PPTs), opens `#cet`.
- **Payment is not connected.** The Buy button only shows a "coming soon" message. Real payment (Razorpay) and access after payment still need to be built. Whether ₹100 is per item, per subject or per class is not decided yet, so the pages only say "₹100".

## Update 13 (Separate page files)
- The single `index.html` with hash routing is now a **multi-file static site**. Every page has its own HTML file: `index.html` (home), `about.html`, `qualifications.html`, `materials.html`, `pyq.html`, `question-bank.html`, `answer-keys.html`, `notes.html`, `ppt.html`, `syllabus.html`, `cet.html`, `prep.html`, `content.html`, `contact.html`.
- Shared files: `css/style.css` (all styles), `js/main.js` (menu, login, staff login, toast, scroll effects), `js/syllabus-data.js` and `js/syllabus.js` (syllabus page), `assets/logo.jpg`, `assets/founder.jpg` (images are now real files, not base64).
- Keep this folder structure when uploading to GitHub / Vercel. Firebase config is in `js/main.js` (`var FB=`), Supabase config in `js/main.js` (`var SB=`).
- Each page has its own title and the correct navbar item highlighted. Links use file names like `pyq.html`.
- Bug fixed: the contact form message was not showing (id clash with an icon). Now works.

## Update 12 (Single-file pages)
- Every page now has its CSS and JavaScript inside the HTML file. No `css/` or `js/` folder. `index (2).html` is now `index.html`. Logo and founder photo are in `assets/`.

## Update 13 (MHT-CET 2027, exam updates, auto notices)
- `cet.html`: MHT-CET 2027 pattern (3 papers of 100 marks, 90 minutes each, no negative marking; PCM: Paper I and II, PCB: Paper II and III; two attempts), Class 11 and Class 12 chapters for all four subjects, free official links.
- New `updates.html` (Exam Updates): Maharashtra Board and CBSE Class 10 and 12 links and dates.
- `scripts/update-notices.js` and `.github/workflows/update-notices.yml` run daily at 08:00 IST on GitHub Actions, read notices from the CET Cell, Maharashtra Board and CBSE websites and rewrite the marked blocks in `cet.html` and `updates.html`. "Official notices last checked" label at the bottom of both pages.
- Run it by hand: GitHub, Actions tab, Update exam notices, Run workflow. If the settings show a permission error, set Workflow permissions to Read and write.

## Update 14 (Mobile login overlay, location)
- Login and New student overlay is centered on phones, no sideways scroll, close button always visible. Footer has a Location button (Google Maps search for Doctor Line, Gangakhed).

## Update 15 (Legal pages)
- New `privacy.html`, `terms.html`, `disclaimer.html` (draft text, to be reviewed). Footer links point to them.

## Pending (current)
- [ ] Supabase project and keys (see Update 18). Login works only after this.
- [ ] Real email, phone and address (footer, contact page, legal pages).
- [ ] Real study material and video lectures.
- [ ] Confirm surname spelling in the footer.
- [ ] Have the legal pages checked before relying on them.

## Update 16 (Rankholder, class pages, quiz)
- Brand name is now Rankholder everywhere, domain https://rankholder.in (canonical links, Open Graph, `sitemap.xml`, `robots.txt`). The logo picture still has the old name written inside it: a new logo image is needed (`assets/logo.jpg`).
- Home page: "Choose your class" cards for Class 8, 9, 10, 11, 12. Each opens its own page: `8class.html`, `9class.html`, `10class.html`, `11class.html`, `12class.html` with subject cards (Notes, PYQs, Quiz). Add notes and PYQ links in the `MAT` list at the bottom of each class page.
- `quiz.html`: Class 8 to 10 quick quiz (10 MCQs, instant answer). Class 11 and 12 advanced quiz (200 MCQs per session, practice or exam mode, new questions every time, unseen questions first). MHT-CET Biology mock test: 100 MCQs (Biology 50, Physics 25, Chemistry 25), 2 marks each, 200 marks.
- All questions come from one file, `questions.json` (format in `QUESTIONS-FORMAT.md`). The file in the zip holds 12 sample questions only.

## Update 17 (Rankholder brand, premium look)
- Brand name is "Rankholder" (no .in). The place name is not shown anywhere on the site. The Location button still opens Google Maps for the academy area.
- Premium look: calmer hero, white trust strip under the hero, five class cards in one row, refined cards, buttons and footer.
- Founder photo restored to the original full-quality file. Demo logo in `assets/logo.jpg`: replace with the real Rankholder logo (square, same file name).

## Update 18 (Supabase login for students and staff)
- Firebase is removed. Student and staff login both use Supabase (`var SB={url,key}` in every page).
- Students sign up on the site and get role `student`. Staff accounts are created by the academy in Supabase (Authentication > Users) and marked `role = 'staff'` with SQL. Staff accounts work only in Staff login. Student login refuses staff accounts and Staff login refuses students.
- Setup steps are in `SUPABASE-SETUP.md`. Run `supabase-setup.sql` once. Put the keys in with GitHub > Actions > Set Supabase keys.
- Forgot password sends a reset email. The link opens the site and asks for a new password.
- Pending: the Supabase project, the keys, the staff accounts, and the Site URL in Supabase (https://rankholder.in once the domain is live).
- Important: the staff check in the browser only decides what the screen shows. Any private data later added (staff tools, answer keys) must be protected with Supabase row level security that checks `profiles.role`.

## Update 19 (Vercel build)
- Hosting is Vercel + GitHub. `vercel.json` runs `scripts/build.js`, which builds the site into `dist/` and puts the Supabase keys from the Vercel Environment Variables `SB_URL` and `SB_KEY` into every page. A service_role key is refused. Steps: `SUPABASE-SETUP.md`.
- The GitHub Action "Set Supabase keys" is still there as a backup, but with Vercel it is not needed.
