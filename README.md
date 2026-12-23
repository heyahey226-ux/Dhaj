# Dhaj AI Tutor

Dhaj is an open-source, step-by-step AI tutor. It asks for the learner's
level, explains concepts in small sections, gives worked examples, and checks
understanding.

## Features

- Conversational tutoring with preserved chat context
- Simple, mobile-friendly interface
- Server-side DeepSeek API key handling
- Input and response validation
- No runtime dependencies

## Requirements

- Node.js 20 or newer
- A DeepSeek API key

## Run locally

```bash
npm install
cp .env.example .env
# Add DEEPSEEK_API_KEY to .env
npm start
```

Open http://localhost:3000.

On deployment platforms, set `DEEPSEEK_API_KEY` and optional `DEEPSEEK_MODEL`
environment variables directly. The key is read only by the server, never
included in frontend assets or API responses. Keep `.env` private and never
commit it. If a key has been shared publicly or in a chat, revoke it and
create a replacement before deploying.

## Deploy from a phone with Render

1. Revoke any API key shared in chat and create a replacement in your DeepSeek account.
2. Sign in to [Render](https://render.com) with GitHub.
3. Choose **New** → **Blueprint**, select `heyahey226-ux/Dhaj`, and deploy the blueprint.
4. When Render asks for `DEEPSEEK_API_KEY`, paste the replacement key into that private environment-variable field. Do not add it to GitHub.
5. Open the Render URL when deployment finishes.

The `render.yaml` blueprint configures the service. Render keeps the API key
as a private server environment variable; it is not stored in this repository
or sent to the browser. The free service may take a little time to wake up
after inactivity.

## Test

```bash
npm test
```

## Contributing

Bug reports and feature requests are welcome through GitHub Issues. Keep
changes focused, add tests for behavior changes, and run `npm test` before
opening a pull request.

## License

This project is licensed under the [MIT License](LICENSE).
