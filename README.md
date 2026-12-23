# Dhaj Offline Flashcards

Dhaj turns study notes into editable flashcards that you can review offline.
Card generation runs entirely in your browser: no account, API key, AI
service, or third-party requests are needed.

## Features

- Turn definitions and ordinary notes into draft flashcards
- Edit questions and answers before studying
- Flip through cards and shuffle a deck
- Save cards in this browser on this device
- Export and import a JSON backup
- Install as a lightweight progressive web app and use it offline

Generation uses simple text rules, not an AI model. Lines such as
`Mitosis: cell division that creates two identical daughter cells` become
definition cards. Other sentences become fill-in-the-blank prompts. Review
and edit generated cards before studying.

## Run locally

Requires Node.js 20 or newer. No packages need to be installed.

```bash
npm start
```

Open http://localhost:3000. The first visit must load the app online so the
service worker can cache its files. After that, the app opens offline.

## Deploy

This is a static site. For Vercel, use the `public` directory as the output
directory. It needs no environment variables or API functions.

## Your data

Decks are stored in browser storage and do not leave your device. Use **Export**
to make a backup before clearing browser data or switching devices. Import the
exported JSON file to restore a deck.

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
