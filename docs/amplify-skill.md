# How the AWS Amplify skill was used

Waywell was built with an AI coding agent (Claude Code) using the **`aws-amplify` skill, version 3**, from the Agent Toolkit for AWS. The skill was installed and loaded before the project existed.

## 1. Installed

```text
$ aws agent-toolkit add-skill --skill-name aws-amplify
  Installed aws-amplify (v3) to Universal (Codex, Devin, Gemini CLI, OpenCode, Windsurf) — ~/.agents/skills.
  Installed aws-amplify (v3) to Claude Code — ~/.claude/skills.
```

## 2. Used from the first step

Times are UTC, from the build session's log and this repository's history.

| Time | What happened |
|---|---|
| 27 Dec 2026, 15:40:42 | Skill installed |
| 15:40:51 | Skill loaded by the agent, for "New Gen 3 fullstack web app Waywell" |
| 15:40:52 to 15:41:00 | Agent read the skill's guides on starting a backend, local setup, migrations, security policies and server code |
| 15:41:34 | Project created (first commit, `1650656`) |
| 15:42:39 | First database migration created with `aws amplifygen3` |
| 15:47:07 | First working version (`5dd26f4`) |
| 16:35 | First Amplify deployment, to `preview` |
| 21:23 | Live at https://waywell.amplify.app |

## 3. What the skill decided

| The skill says | In this repository |
|---|---|
| Use Gen 3 for a new web app, with hosting and database in one deploy | [`amplify.jsonc`](../amplify.jsonc), built with `@aws-amplifygen3/adapter-nextjs` |
| Change the schema only through new files in `migrations/` | [`migrations/`](../migrations): the second change is a new file, not an edit |
| Turn on row level security and set grants in the migration that creates the table | [First migration](../migrations/20261227154239_waywell_core.sql): security on for every table, no browser access |
| Whatever bypasses row level security stays on the server | [`lib/db.ts`](../lib/db.ts) is `server-only` and signs in with the app's AWS role |
| Keep secrets in Amplify secrets, never in code | `RATE_SALT` and `GEMINI_API_KEY` were set with `var set --secret` |
| Set security headers in the framework | [`next.config.ts`](../next.config.ts) |
| `disableSignUp` closes public sign-up | Set in [`amplify.jsonc`](../amplify.jsonc) |
| Deploy to `preview`, check it, then go to `production` with the owner's yes | Followed for the launch |

## 4. What didn't come from the skill

The idea, the design, the clinic research and the Gemini integration. Testing the deployed site also showed that `x-forwarded-for` can be faked, so the daily limits use `cloudfront-viewer-address` ([`lib/guard.ts`](../lib/guard.ts)).

## Check it yourself

```bash
aws agent-toolkit add-skill --skill-name aws-amplify
```

Compare the skill's "Critical Rules" and "Backend Rules" with the files above.
