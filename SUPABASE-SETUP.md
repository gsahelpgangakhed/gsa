# Login setup (Supabase + Vercel + GitHub)

Student and staff login work after 3 steps. All of it can be done from a phone.

## Step 1: Supabase (database and accounts)
1. supabase.com > New project.
2. SQL Editor > New query. Paste all of `supabase-setup.sql` > Run.
3. Authentication > URL Configuration: Site URL = your site address (https://rankholder.in once the domain works, until then the Vercel address). Add the same address under Redirect URLs. This is needed for "Forgot password".
4. Project Settings > API: copy the **Project URL** and the **anon public** key. Never use the service_role key.

## Step 2: Vercel (put the keys on the site)
1. Vercel > your project > Settings > Environment Variables.
2. Add `SB_URL` = the Project URL. Add `SB_KEY` = the anon public key. Tick Production, Preview and Development.
3. Deployments > the latest one > Redeploy. After that, student login works.

The build (`scripts/build.js`) refuses a service_role key, so a wrong key cannot go live by mistake.

## Step 3: Staff accounts
1. Supabase > Authentication > Users > Add user > Create new user (tick Auto Confirm User). Give the staff email and a password.
2. SQL Editor > run, with that email:
   `update public.profiles set role = 'staff' where id = (select id from auth.users where email = 'staff1@example.com');`
3. Staff log in with "Staff login" only. Students use "Student Login". Each form refuses the other kind of account.

Notes: the daily CET, Maharashtra Board and CBSE notices still update through GitHub Actions. Every update commits to GitHub and Vercel redeploys on its own.
