# Pulseline: setup

## 1. Database (supabase.com)
1. Create a project.
2. Open **SQL Editor**, paste all of `database/schema.sql`, click **Run**.
3. Do the same with `database/security.sql`.

## 2. Function
Deploy `supabase/functions/admin-update/index.ts` as `admin-update`, with "Verify JWT" off. No PIN or secrets are needed.

## 4. Connect the website
From **Project Settings**, copy the Project URL and the publishable (or anon) key into `assets/js/config.js`.
Never use the secret or service_role key.

## 5. Publish on Vercel
1. Upload the contents of this folder to a new GitHub repository.
2. At vercel.com choose **Add New > Project**, import it, set Framework to **Other**, and click **Deploy**.
3. User page: `https://your-domain.vercel.app/`. Admin: `https://your-domain.vercel.app/admin.html`.
4. Recommended: add the secret `ALLOWED_ORIGIN` = `https://your-domain.vercel.app` (no trailing slash).

## 6. Test with two phones
- [ ] Choose 83, 95, 110: the other phone turns green, orange, red without refresh
- [ ] Airplane mode shows Offline; reconnecting catches up
- [ ] Menu opens and closes; PDF shows the right reading; Share works on Android and iPhone

## Good to know
- There is no PIN: anyone who has the admin link can change the reading.
- The user page is public.
