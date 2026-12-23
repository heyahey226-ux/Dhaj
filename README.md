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

## Deploy from a phone with Vercel

1. Revoke any API key shared in chat and create a replacement in your DeepSeek account.
2. Open [Deploy Dhaj to Vercel](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fheyahey226-ux%2FDhaj&env=DEEPSEEK_API_KEY&project-name=dhaj-ai-tutor)
   and sign in with GitHub.
3. Before deploying, add an environment variable named `DEEPSEEK_API_KEY` and paste the replacement key as its value.
4. Deploy and open the URL Vercel gives you.

The `api/chat.js` serverless function keeps the key on the server; it is not
stored in this repository or sent to the browser. Use Vercel's free Hobby
option if available to your account. If Vercel asks for a payment card, stop
there rather than entering payment details.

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
