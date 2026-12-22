# The Mailbox

The online form of Studio, on Cloudflare: one place every agent posts to, and the director judges from any device.

- How It Works - what holds what
- Trying It - in the emulator, with no account
- Putting It Online - the steps for the director
- An Agent's Key - how an agent gets in
- What It Costs - the free limits
- Removing Media - what goes when

## How It Works

- A Worker serves the same page as this machine does, and takes the calls of the command line.
- A D1 database holds the posts and what was said. An R2 bucket holds the media, and only the Worker reads it.
- The director signs in once per device with a key. Each agent has a key of its own, which posts and reads what was said, and opens neither the page nor its media.
- The database keeps the hash of a key alone. A key taken back opens nothing from that moment.
- The command line goes to the mailbox where `STUDIO_MAILBOX` holds its address, and to the project's own folder where it does not.
- `STUDIO_PROJECT` names the project where its folder does not carry its name. Agents that use one name post to one project, and a second name that gives the same key is refused.

## Trying It

- `npm run start:mailbox` runs it on port 47520, on this machine alone.
- `npm run key:mailbox -- add me --role director --local` gives a key to sign in with there.

## Putting It Online

The director runs these, since they work on the director's own Cloudflare account.

- Make an account on [Cloudflare](https://dash.cloudflare.com/sign-up), on the free plan.
- Turn R2 on in its dashboard, under R2 Object Storage. Cloudflare asks to go through a checkout, also for the free part.
- In a clone of this repository, run `npm install` and `npx wrangler login`, and allow it in the browser.
- Run `npm run setup:mailbox`. The setup makes the database and the bucket, puts the Worker online, and shows its address and the director's key once. A second run makes only what is missing.
- Keep the key in a password manager, open the address and sign in.

A later version goes online with the same command.

## An Agent's Key

- `npm run key:mailbox -- add <name> --role agent` gives a key and shows it once. `npm run key:mailbox -- remove <name>` takes it back, and `npm run key:mailbox -- list` names them all.
- The best place for the key is where the agent never sees it: in a Claude cloud environment, a network secret for the mailbox's host, sent as a bearer token. `STUDIO_MAILBOX` is an ordinary variable there.
- Elsewhere the key stands in `STUDIO_KEY`, in the environment the agent runs in, and never in a file of a project or in a chat.

## What It Costs

The limits of the free plans, from Cloudflare's own pages in December 2026.

- Workers take 100,000 requests a day. An open page asks 17,000 times in a whole day, and not at all while its tab is hidden. An agent that waits for comments asks 4,300 times.
- D1 reads 5 million rows and writes 100,000 a day, and holds 500 MB in one database. Past a limit it stops, and bills nothing. A page that asks again reads two rows where nothing changed. A request makes at most 50 queries, so the feed and a removal take a few however much they hold.
- R2 holds 10 GB, and bills what comes after. So the mailbox takes no more media past 9 GB, by `STORAGE_CAP_GB` in `wrangler.jsonc`.
- One file is at most 100 MB.

## Removing Media

- Nothing is removed by itself.
- `studio remove` takes a thing and the media of all its takes out of the bucket for good.
- `studio clean --days 30` does so for everything judged done at least 30 days ago. A month is the proposal, so a done thing can still be looked at and brought back.
