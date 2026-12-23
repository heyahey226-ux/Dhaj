# Dhaj AI Tutor

Dhaj is an open-source, step-by-step AI tutor. It asks for the learner's
level, explains concepts in small sections, gives worked examples, and checks
understanding.

## Features

- Conversational tutoring with preserved chat context
- Simple, mobile-friendly interface
- Server-side API key handling
- Input and response validation
- No runtime dependencies

## Requirements

- Node.js 20 or newer
- An Anthropic API key

## Run locally

```bash
npm install
cp .env.example .env
# Add ANTHROPIC_API_KEY to .env
npm start
```

Open http://localhost:3000.

On deployment platforms, set `ANTHROPIC_API_KEY` and optional
`ANTHROPIC_MODEL` environment variables directly.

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
