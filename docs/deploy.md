# Deploying sudi.dev

The repo is public at https://github.com/SudiDav/sudi.dev and builds clean.
What follows is the whole deployment, in order.

## 1. Import the repo

Vercel → Add New → Project → import `SudiDav/sudi.dev`.

Framework, build command and output directory are all detected — nothing to
change on that screen.

## 2. Environment variables

Set these in Vercel under Settings → Environment Variables, for **Production**
(and Preview, if you want previews to behave the same).

### Comments — required, or the section silently disappears

`NEXT_PUBLIC_*` values are inlined at **build** time, not read at runtime. If
they are missing when Vercel builds, the comment section renders nothing and
there is no error to notice. Adding them later requires a redeploy.

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_GISCUS_REPO` | `SudiDav/sudi.dev` |
| `NEXT_PUBLIC_GISCUS_REPO_ID` | `R_kgDOUBlxDQ` |
| `NEXT_PUBLIC_GISCUS_CATEGORY` | `Announcements` |
| `NEXT_PUBLIC_GISCUS_CATEGORY_ID` | `DIC_kwDOUBlxDc4DEBBp` |

None of these are secrets — they identify a public repository and a public
discussion category.

### Admin sign-in — required for the admin to work at all

| Variable | Where it comes from |
| --- | --- |
| `AUTH_SECRET` | `openssl rand -base64 32` |
| `AUTH_GITHUB_ID` | GitHub → Settings → Developer settings → OAuth Apps |
| `AUTH_GITHUB_SECRET` | same OAuth App |
| `ADMIN_EMAIL` | the GitHub account's **primary** email — must match exactly |

The OAuth App's Authorization callback URL must be
`https://sudi.dev/api/auth/callback/github`. GitHub allows one callback URL per
app, so previews and local development need their own app (or use the dev
bypass locally). Never set `AUTH_DEV_BYPASS` in production.

### Publishing from the admin — required to save anything

| Variable | Value |
| --- | --- |
| `GITHUB_TOKEN` | fine-grained PAT with Contents: read/write on this repo |
| `GITHUB_REPO` | `SudiDav/sudi.dev` |
| `GITHUB_BRANCH` | `main` |

Without these the admin still renders in production, but every save fails:
`publishTarget()` resolves to `disabled` and writes throw. Editing content
locally and pushing is a perfectly good alternative — just know which one you
have chosen.

### Deployment status — recommended

The admin can poll Vercel after a GitHub commit so you can see when the change
is live:

| Variable | Value |
| --- | --- |
| `VERCEL_TOKEN` | Vercel token with deployment read access |
| `VERCEL_PROJECT_ID` | Vercel → Project Settings → General → Project ID |

### Newsletter — optional

| Variable | Value |
| --- | --- |
| `RESEND_API_KEY` | resend.com → API Keys |
| `RESEND_AUDIENCE_ID` | resend.com → Audiences |
| `CONTACT_EMAIL` | `contact@sudi.dev` |
| `EMAIL_FROM` | `contact@sudi.dev` for owner notices after verifying the sending domain |

`RESEND_API_KEY` and `RESEND_AUDIENCE_ID` are required to save a subscription
and prepare a post announcement draft. `CONTACT_EMAIL` is only needed for the
owner notification. If that notification fails, the visitor still sees that
the subscription was saved and the admin log records the provider reason. The
`sudi.dev` sending domain also needs valid SPF/MX records before Resend can
deliver owner notices or broadcasts.

Signup notifications are sent only after the audience accepts the address.
Admission is limited to 20 requests per minute per running server instance and
one request per normalized address per ten minutes. Owner notices also use a
stable Resend idempotency key, which prevents duplicate sends across instances
within Resend's 24-hour retention window. The admission budget is process-local;
it is not a shared quota across serverless instances or restarts. Use deployment
firewall limits or a shared limiter if a cross-instance request quota is needed.

When an admin publishes a post with status `Published`, the site creates a Resend broadcast draft
from `Sudi David <hello@sudi.dev>` with the full article and a link to the Blog.
Review and send drafts from Admin → Newsletters after the Vercel deployment is
ready. The same page also shows the first 100 contacts in the configured
audience, including their subscription status and signup date. Broadcasts
include Resend's unsubscribe placeholder so contacts can opt out.

### Weekly article drafts — optional

The weekly job uses an OpenAI-compatible Chat Completions endpoint. Set these
additional variables in Vercel Production:

| Variable | Value |
| --- | --- |
| `AI_API_KEY` | API key from the compatible model provider |
| `AI_MODEL` | Model identifier from that provider |
| `AI_BASE_URL` | Optional API base URL; defaults to `https://api.openai.com/v1` |
| `CRON_SECRET` | Random secret with at least 16 characters |

The job also needs the publishing variables above (`GITHUB_TOKEN` and
`GITHUB_REPO`) so it can save the draft, and `RESEND_API_KEY`, `EMAIL_FROM`,
and an owner recipient (`CONTACT_EMAIL`, falling back to `ADMIN_EMAIL`) so it
can send the review link. It does not use the newsletter audience or send
subscriber email.

In Admin → Settings → Writing Profile, enter topics and interests plus writing
style guidance. That profile is stored in `content/site.json` in this public
repository, so do not put secrets or private information there. The model also
uses recent published posts as style examples.

Vercel runs the cron in Production every Monday at 06:00 UTC, which is 08:00 in
Africa/Lubumbashi. On the Hobby plan, Vercel may invoke it at any time during
the scheduled hour, and failed invocations are not automatically retried. A
same-week rerun is safe: it reuses the existing generated article and retries
the owner email. The endpoint only accepts the configured `CRON_SECRET` bearer
token. Vercel Cron invokes it only in Production; for a manual retry, set
`CRON_SECRET` in your shell first and run:

```bash
curl --request GET \
  --header "Authorization: Bearer $CRON_SECRET" \
  https://sudi.dev/api/cron/weekly-article
```

New drafts use `content/posts/weekly-<iso-week>.mdx`, with the ISO week in
lowercase (for example, `weekly-2026-w42.mdx`). Create-only writes ensure
overlapping runs cannot overwrite a draft; a matching same-week winner is
reused. Older weekly files with a title suffix continue to be recognized.

The email links to the draft in the authenticated admin editor, which reads
the current file from `GITHUB_BRANCH` without waiting for a deployment. Sign
in to return to the linked editor, then use its authenticated Preview action
to review the saved article. Edit it and publish it yourself when it is ready;
the scheduled job always saves status `Draft` and never publishes an article
or sends it to subscribers. Public pages reflect publication after deployment.

## 3. The domain

Point `sudi.dev` at Vercel **after** the first deploy looks right on the
`.vercel.app` URL.

This cuts Hashnode off, which is the intended outcome. The old flat post URLs
(`/getting-started-with-aspnet-core-7-minimal-apis`) already 308 to
`/blog/<slug>`, so existing links and search results survive — see
`migratedPostRedirects()` in `next.config.ts`.

## 4. After it is live

- Open a post and confirm the comment box renders. If it is missing, the giscus
  variables were not set at build time — add them and redeploy.
- Comment once yourself. giscus creates the discussion on first comment, so
  until then the Discussions tab is legitimately empty.
- Subscribe with your own address and check the notification arrives.

## IndexNow

After a successful Vercel production deployment, the IndexNow workflow compares
the release with the previous successful deployment. It uses the site’s own
publication rules for English and French articles. New and edited posts,
removals, and changes to the main pages, settings, projects, or social cards
can trigger notifications. Preview deployments and drafts are excluded.

The workflow checks the public ownership file at `https://sudi.dev/indexnow.txt`
against `public/indexnow.txt` before sending a batch to IndexNow. This file is
intentionally public. No additional credentials are needed. Participating search
engines, including Bing, decide whether to crawl the submitted URLs. Keep using
the sitemap for Google Search Console and for initial discovery.

To preview a release locally with Node 24, install the locked dependencies and
run `node scripts/indexnow.mjs <previous-full-sha> <current-full-sha>`.
Only the production workflow passes `--submit`. Inspect its log for delivery
failures and rerun the job after correcting the underlying issue.
