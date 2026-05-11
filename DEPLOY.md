# WorkDesk — Deploy Guide

## Supabase + Vercel pe deploy karne ka tarika (free mein!)

---

## STEP 1 — Supabase Account aur Database Setup

1. **supabase.com** pe jao → "Start your project" → GitHub se sign up karo
2. "New project" click karo
   - Name: `workdesk`
   - Password: koi strong password (save kar lena)
   - Region: South Asia (Mumbai)
3. Project ban ne tak wait karo (~2 minutes)

4. Left sidebar mein **"SQL Editor"** click karo
5. `supabase-setup.sql` file kholo, poora code copy karo, SQL Editor mein paste karo
6. **"Run"** button dabao → "Success" aana chahiye

7. Ab **Project Settings → API** mein jao:
   - `Project URL` copy karo → yeh hai `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key copy karo → yeh hai `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - Dono kahi save kar lo

8. **Email Confirmation disable karo** (important!):
   - Authentication → Providers → Email
   - "Confirm email" toggle OFF karo → Save karo

---

## STEP 2 — GitHub pe Code Upload karo

1. **github.com** pe jao → New repository banao
   - Name: `workdesk`
   - Private rakho
2. Apne computer pe `workdesk` folder kholo
3. `.env.local` naam ki file banao (`.env.local.example` se copy karke):
   ```
   NEXT_PUBLIC_SUPABASE_URL=tumhara_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=tumhari_anon_key
   ```
4. Yeh files GitHub pe upload karo (.env.local mat upload karna!)

---

## STEP 3 — Vercel pe Deploy karo

1. **vercel.com** pe jao → GitHub se login karo
2. "New Project" → Apna `workdesk` repo select karo → "Import"
3. **Environment Variables** section mein yeh do cheezein add karo:
   - `NEXT_PUBLIC_SUPABASE_URL` = tumhara Supabase URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = tumhari anon key
4. "Deploy" click karo!

Bas! 2-3 minute mein tumhara `workdesk.vercel.app` live ho jaega 🎉

---

## Custom Domain (Optional)

Agar tumhara apna domain hai:

- Vercel Dashboard → Project → Settings → Domains
- Apna domain add karo, DNS settings follow karo

---

## Notes

- **Free hai**: Supabase free tier (500MB storage, 50K users), Vercel free tier
- **.env.local kabhi GitHub pe mat daalo** — secrets leak ho jaenge
- Supabase dashboard se users dekh sakte ho: Authentication → Users
