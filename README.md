# kaizen

a personal habit and goal tracker. kaizen (改善) is japanese for "continuous improvement": get 1% better, every day.

right now it does one thing: **track daily habits** (done or not done), and let you go back and fix earlier days. goals, streaks and charts are next.

built to run on free tiers, for one person first and more later.

## how it works

- tap a habit to check it off. the ui updates instantly and rolls back if the server says no.
- go to any past day (up to a year back) and fix what you forgot. future days are blocked.
- archive a habit instead of deleting it, so its history stays.
- a check-in is your local date (`2026-12-19`), not a timestamp, so a late-night tap never lands on the wrong day. the browser sends its timezone in a cookie and the server works out "today" from it.
- d1 bills by rows scanned, so every query is indexed and bounded. the today screen is one batched call with two indexed queries. sessions are checked from a signed cookie, not the database.
- every row has a `user_id`, so more people can use it later.

## stack

sveltekit (svelte 5) on cloudflare workers, d1 + drizzle orm, better-auth with google sign-in, tailwind 4, daisyui 5, phosphor icons.

## run it locally

needs node 22+ and a google oauth client.

1. `npm install`
2. create a google oauth client (google cloud console, apis & services, credentials, web application) with this redirect uri: `http://localhost:5173/api/auth/callback/google`. while the consent screen is in testing mode, only your test users can sign in.
3. `cp .env.example .env` and fill it in:

   | variable                                                                 | what it is                                                                            |
   | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------- |
   | `ORIGIN`                                                                 | the app url, no trailing slash, e.g. `http://localhost:5173`                          |
   | `BETTER_AUTH_SECRET`                                                     | a random secret, 32+ characters (`openssl rand -base64 32`)                           |
   | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`                               | from your google oauth client                                                         |
   | `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_DATABASE_ID`, `CLOUDFLARE_D1_TOKEN` | only for `drizzle-kit` when generating migrations. any non-empty value works locally. |

4. `npm run dev`, load a page once (this creates the local database), then `npm run db:local` to apply the migrations.

```sh
npm run check        # types
npm run lint         # prettier + eslint
npm run db:generate  # new migration from src/lib/server/db/schema.ts
npm run db:local     # apply migrations to your local dev database
npm run auth:schema  # regenerate better-auth's tables after changing auth options
```

## deploy

uses the [cloudflare cli](https://developers.cloudflare.com/cf/) (`cf`), configured in `cloudflare.config.ts`. not wrangler.

1. `npx cf auth login`
2. **forking?** `cloudflare.config.ts` serves the worker on the maintainer's domain. change it to a domain on your cloudflare account, or delete the `domains` line to use a `workers.dev` url.
3. put the secrets (`ORIGIN`, `BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`) in a temporary file outside the project and run `npx cf deploy --secrets-file /path/to/prod.env`. the first deploy creates the d1 database. secrets stay between deploys, so to change one, pass a file with just that key.
4. apply the migrations. find the database id with `npx cf d1 list`, then `npx cf d1 migrations apply <database-id> --dir drizzle`. always do this **before** deploying code that needs the new tables.
5. add `https://<your-domain>/api/auth/callback/google` to your google oauth client.

the `cf` cli reads `CLOUDFLARE_ACCOUNT_ID` from `.env`. if you put a placeholder there for `drizzle-kit`, override it with your real id: `CLOUDFLARE_ACCOUNT_ID=<id> npx cf deploy`.

## who can sign in

anyone google lets through the consent screen. keep it in testing mode with your own accounts as test users to stay private, or reject sign-ups in `src/lib/server/auth.ts` with better-auth's `databaseHooks.user.create.before`. every google account is its own user. data is never merged between accounts.

## license

[agpl-3.0](LICENSE). if you run a modified version as a network service, you must make your modified source available to its users.
