# Waywell

**Know before you go.** Live at https://waywell.amplify.app

Clinics often tape their real rules to the door, and patients only see them after paying for the journey. Waywell puts that door on your phone.

1. Someone at the clinic photographs the notice.
2. AI turns it into a short, clear card. The person checks every line before publishing.
3. Everyone else reads it at home, translated or read aloud, with the original photo as proof.
4. Afterwards people say whether they were seen or sent home, which keeps the card honest.

## Run it

You need Node.js 22.12+, Docker and the AWS CLI v2 with `aws amplifygen3`.

```bash
npm install
aws amplifygen3 local run   # Postgres, migrations and the site on http://localhost:3000
```

Without an AI key the app still works: contributors type the rules instead.

## Deploy

```bash
aws amplifygen3 deploy -e preview
aws amplifygen3 var set RATE_SALT --secret -e preview        # any long random text
aws amplifygen3 var set GEMINI_API_KEY --secret -e preview   # turns on photo reading and translation
aws amplifygen3 deploy -e preview                            # then the same with -e production
```

To use Amazon Bedrock instead, leave `GEMINI_API_KEY` unset, run `aws amplifygen3 integration connect bedrock --name reader --app waywell --env preview`, and set `AI_MODEL_ID` to an inference profile that reads images.

## How it is built

- **AWS Amplify Gen 3**: hosting and serverless Postgres. Built with the `aws-amplify` skill from the Agent Toolkit for AWS ([proof and details](docs/amplify-skill.md)).
- **Next.js** (App Router). `app/` holds the pages and API routes, `lib/` the shared code, `migrations/` the schema.
- **Google Gemini** (or Amazon Bedrock, in `lib/ai.ts`) reads photos and translates cards. Swahili and Amharic count hours from 6 o'clock, so times are converted: "saa 2 asubuhi" is 8:00 am, not 2:00. Translations are stored, so each is paid for once.

## Where the cards come from

Visitors add door notices. Starter cards come from clinics' own public websites, and each links to its source. `data/clinics.mjs` keeps the exact wording behind every rule. `node scripts/seed.mjs` checks each quote against the live page and stops if one has gone; add the backend URL to save the cards.

## Safety

- Row level security is on for every table and browsers have no grants. Only server code, signed with the app's AWS role, reaches the data.
- Photos are redrawn on the phone before upload, which drops location data. The model rejects photos that show people.
- Text in photos is treated as data, and tool output is validated before use.
- Daily limits per visitor and for the whole site cap abuse and AI cost.
- To hide a card: `aws amplifygen3 db query "update public.notices set hidden = true where id = '<id>'" --env <env>`

MIT licensed.
