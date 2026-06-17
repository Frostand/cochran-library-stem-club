# Backend Setup

This site now has a Supabase-ready backend path for:

- Google sign-in
- user-linked registrations
- volunteer requests
- admin-only content editing
- safe event capacity counts without exposing private registration rows

## What You Need

- A Supabase project
- Google OAuth enabled in Supabase Auth
- Your site URL added to Supabase redirect URLs

## Steps

1. Create a Supabase project.
2. Open `supabase-schema.sql` in the Supabase SQL editor and run it.
3. In Supabase Auth, enable Google sign-in.
4. Add your site URL and local test URLs to the allowed redirect list.
5. Fill in `config.js` with:
   - `supabaseUrl`
   - `supabaseAnonKey`
   - `googleClientId` if you want the fallback demo Google flow
6. Deploy the site over HTTPS.

## Notes

- `andrewlieu16@gmail.com` is preloaded as the master admin email.
- Registrations and volunteer requests are tied to the logged-in user ID.
- Admin editing is limited by the approved admin email list in `config.js` and the database policy.
- The site still has a local demo mode when Supabase is not configured.
