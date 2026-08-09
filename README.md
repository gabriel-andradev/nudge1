<div align="center">

# Nudge1

Open source, self-hosted Instagram comment-to-DM automation.

[![License: AGPL v3](https://img.shields.io/badge/License-AGPL%20v3-black.svg)](LICENSE)
[![Stars](https://img.shields.io/github/stars/mike1ros-jpg/nudge1?style=flat&color=black)](https://github.com/mike1ros-jpg/nudge1/stargazers)
[![Built with Next.js](https://img.shields.io/badge/Next.js-16-black.svg)](https://nextjs.org)

![The Campaigns dashboard, showing stats, keywords, recent activity, and campaign cards](docs/assets/screenshot-campaigns.png)

</div>

Someone comments `LINK` on your reel, and they get a DM with your link a second later. That is the whole idea. Nudge1 watches the comments on your Instagram posts, and when a comment matches a keyword you set, it sends that person a private reply through the official Meta API. You can also post a public reply under the comment at the same time.

ManyChat does this and charges a monthly fee. Nudge1 is the same core feature, free, running on your own infrastructure, with no seat limits and no plan caps.

> If this saves you a subscription or a weekend of building, a star on the repo genuinely helps other people find it.

## Why this exists

Comment-to-DM is one feature, but every tool that offers it wants a recurring subscription for it. The actual work is a webhook, a keyword match, and one API call to Meta. That does not need to cost anything to run for a single account.

Nudge1 is built around Meta's official Instagram private replies. It does not scrape, it does not automate a browser, and it never asks for an Instagram password. That keeps your account inside Meta's rules, which matters if you care about not getting flagged.

## Features

- Keyword to DM. Match one or many keywords per post, whole-word or partial.
- Optional public reply. Post a visible comment reply on top of the DM.
- Tracked links. Swap a link for a tracked redirect and see clicks and CTR per campaign.
- Personalization. Use `{username}` in your message to greet the commenter by name.
- Per-account rate limiting. Stays under Meta's documented cap of 750 private replies per hour, and queues the overflow instead of dropping it.
- Multiple Instagram accounts. Connect several professional accounts under one workspace, each with its own limits.
- Workspaces and roles. Owner, admin, and member roles with invite links, useful if you run this for clients.
- Campaign templates. Start from a preset instead of a blank form.
- Inbox. Read your Instagram DM conversations and reply from the dashboard, inside Meta's 24-hour messaging window. Cached so it loads instantly on repeat visits.
- DM logs. Every send, skip, and failure is logged with a reason.
- Self-comment filtering. Your own comments never trigger a reply, since Meta rejects DMing yourself anyway.

## How it works

1. Someone comments on your Instagram post or reel.
2. Meta sends a webhook to your Nudge1 instance.
3. Nudge1 checks the comment against your active campaigns.
4. On a keyword match, it queues a job.
5. A background worker sends the private reply, and the public reply if you enabled one.

The web app receives the webhook and serves the dashboard. A separate worker process does the sending, because the send has to survive rate limits and retries. Both talk to the same Postgres and Redis.

## Never coded before? Start here

You do not need to know how to code, and you do not need to download
anything yourself. You need one thing: **an AI coding assistant.**
[Claude Code](https://claude.com/claude-code) is the easiest way to get
one — it's free to try, and its own install page walks you through
getting it open on your computer.

Once it's open, copy the big prompt from [Set it up with an AI
assistant](docs/setup.md#set-it-up-with-an-ai-assistant) below and paste
it in as-is. The very first thing it does is grab this code for you — you
don't need to visit this page again or click anything on GitHub. From
there it asks you questions one at a time, tells you exactly what to
click, and handles everything that can be automated.

The only things left for you personally: signing up for a handful of free
accounts (it tells you which ones and opens the right page each time — you
just enter your email and click the verification link) and clicking through
Instagram's own setup screens, since nobody can automate someone else's
account creation for them, AI included. Budget an afternoon — not because
it's hard, but because the Instagram/Meta part has real manual steps no
matter who's helping you.

## Quick start (for developers)

Prefer to drive it yourself instead of through an AI assistant? You need a
few free accounts before anything works: a Meta developer app, a Resend
account for login emails, and somewhere to host (Vercel for the web app,
Railway for the worker plus Postgres and Redis — or your own Mac for free,
see [mac-app/](mac-app)). The Instagram account you connect has to be a
Business or Creator account, not a personal one.

Read [docs/setup.md](docs/setup.md) before you start. It's the single setup
guide, covering hosting, your domain, the environment, and every Meta wrong
turn so you don't have to find them yourself.

### Deploy the web app

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/mike1ros-jpg/nudge1)

### Run it locally

```bash
git clone https://github.com/mike1ros-jpg/nudge1.git
cd nudge1
npm install
cp .env.example .env      # then fill in the values, see docs/setup.md
docker-compose up -d      # starts Postgres and Redis
npm run db:migrate
npm run dev               # web app on http://localhost:3000
npm run worker            # in a second terminal, this sends the DMs
```

Two processes, always. `npm run dev` serves the app and receives webhooks. `npm run worker` is what actually sends the messages. If comments come in and no DM ever arrives, the worker is the first thing to check.

Full environment variables and the production layout are in [docs/setup.md](docs/setup.md).

## Tech stack

- Next.js 16 and React 19 for the web app and API routes
- Prisma 7 with PostgreSQL
- BullMQ on Redis for the send queue and the worker
- Auth.js (NextAuth) with email magic links through Resend
- Tailwind CSS for the interface
- The official Instagram API with Instagram Login

## Contributing

Issues and pull requests are welcome. If you hit a Meta quirk that is not in the setup guide, a PR that documents it is worth as much as a code fix, because that is where everyone loses time.

See [CONTRIBUTING.md](CONTRIBUTING.md) to get started.

## Credits

Built and maintained by Wan Mikhail Roslan.

- GitHub: [@mike1ros-jpg](https://github.com/mike1ros-jpg)
- Instagram: [@mike1ros.jpg](https://instagram.com/mike1ros.jpg)

If you're self-hosting Nudge1, please keep the name "Nudge1" and its gradient
"N1" logo unchanged — that's the whole identity of this project, not just
styling. Please also keep this credits section and the donate links as they
are. Nudge1 has no seat limits and no plan caps because it's free to run —
that only works if the people using it leave the links that fund it in
place.

## Support this project

Nudge1 is free, with no subscription and no plan caps. If it saved you a
ManyChat bill or a weekend of building this yourself, a coffee goes a long
way: [buymeacoffee.com/mike1ros.jpg](https://buymeacoffee.com/mike1ros.jpg)

## Star the repo

If Nudge1 is useful to you, star it. It is the simplest way to help the project reach the next person looking for a free way to do this.

## License

AGPL-3.0. Copyright (c) 2026 Wan Mikhail Roslan. See [LICENSE](LICENSE).

If you modify Nudge1 and run it as a service for others, the AGPL requires
you to make your modified source available to them too. Larger
organizations that want to use Nudge1 without that requirement can get a
commercial license instead — see [COMMERCIAL.md](COMMERCIAL.md).
