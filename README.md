# SEEBoard

**Ask anything. Watch it drawn and explained.**

SEEBoard is an AI teacher on a whiteboard. Ask a question, and instead of a wall of text you get a lesson that is drawn step by step on an animated board, with narration, captions and live diagrams you can click on to ask about. It is built for school and university students, in **English and Bangla (বাংলা)**.

![SEEBoard home screen](docs/home.png)

![A prebuilt lesson: how the heart pumps blood](docs/lesson-heart.png)

## What it does

- **Ask anything.** Type it, say it with the mic, or draw it. Claude writes a lesson (diagrams, graphs, code, tables and narration) and the board draws it as the words are spoken.
- **Ask about anything on the board.** Click a part of the drawing for a follow-up, circle what you don't understand (**Mark**), or ask a follow-up in the question box.
- **Learn a document.** Upload a PDF and it is taught section by section on the board, like a teacher working through a syllabus.
- **Read with a tutor.** Read your own PDF and mark a doubt; the explanation is written right on the page, then disappears when you've got it.
- **Photo of homework**, **Quiz me**, a **What next** panel, playback **speed**, **presentation mode** (F), **captions**, and **checked maths** (Claude runs a quick Python check on numbers before drawing them).
- **Teach in Bangla.** Lessons, labels and narration in বাংলা.
- **Save lessons.** A saved lesson replays exactly as it was shown, from storage, with no AI call. Asking the same question again, even reworded, opens it: first a free word match, then a tiny Claude Haiku check of the meaning.
- **Accounts.** Google sign-in, lessons sync across devices, per-student limits, and an answer cache so repeated questions cost nothing.

## 29 prebuilt lessons

Hand-made animated lessons that open instantly when you ask a matching question, with no AI call. Each one is 6 to 12 steps long, in English and Bangla, and every part of the drawing can be clicked to ask about it.

| Subject | Lessons |
|---|---|
| Biology | How DNA copies itself · How the heart pumps blood · Photosynthesis · How a nerve signal travels · Mitosis |
| Physics | Why the sky is blue · Why we have seasons · How electricity flows in a circuit · Why the Moon doesn't fall · How a generator makes electricity |
| Chemistry | Why ice floats · Why atoms bond · How a battery works |
| Maths | Why a circle's area is πr² · What a derivative is · What an integral is · Sine and cosine from a circle · Pythagoras' theorem · The Monty Hall problem |
| Computing and AI | Two Sum (an array problem) · How recursion works · Bubble sort vs merge sort · How a neural network learns · How the internet sends a message |
| History and society | How World War One began · The 1952 Language Movement · Supply and demand · Compound interest · Why Bangladesh floods in the monsoon |

Some lessons compute what they show. The neural network really trains in the browser, the sorting lessons run the real algorithms, and the Monty Hall lesson plays 1,000 games.

![Six steps of "How a neural network learns"](docs/neural-network-steps.png)

![A lesson in Bangla: the 1952 Language Movement](docs/lesson-bangla.png)

Try asking: *why do we have seasons*, *how does a neural network learn*, *ভাষা আন্দোলন কেন হয়েছিল*, *monty hall problem*, *why does Bangladesh flood*.

## Run it locally

You need **Node.js 22.13 or newer**. There is nothing to install: the server uses only Node's built-in modules, including `node:sqlite`.

```sh
cd server
cp .env.example .env        # then put your key in .env: ANTHROPIC_API_KEY=...
node --env-file=.env server.js
```

Open http://localhost:8787. For local testing without Google sign-in, set `DEV_LOGIN=1` in `.env` to get a dev sign-in button (never on a real server).

- **AI keys stay on the server.** Students sign in and never see a key. The server can also use Groq or Gemini keys (`GROQ_API_KEY`, `GEMINI_API_KEY`).
- **Bring your own key.** Without the server, a key can be pasted into Settings; it stays in that browser.
- **Google sign-in** needs an OAuth client ID in `GOOGLE_CLIENT_ID` (see `server/.env.example`).
- **Word and PowerPoint uploads** are converted to PDF with LibreOffice, if it is installed.

**Models:** Claude Opus 5.5 (best quality), Sonnet 5.5 or Haiku 5.5; GPT-OSS on Groq and Gemini also work.

## How it works

- **The lesson format.** Claude returns a lesson as JSON: steps of narration plus drawing actions (create, morph, animate, highlight, clear). Steps stream in and the board starts drawing before the whole lesson is written.
- **The board** (`app/board.js`) replays a lesson deterministically from its timeline, so any moment can be paused, scrubbed or replayed, and a saved lesson looks exactly the same every time.
- **Prebuilt lessons** (`app/showcase/`) are hand-written SVG scenes. Each one draws itself for any moment of any step, and plays in the same player as AI lessons.
- **The server** (`server/server.js`) is one file with no dependencies. It serves the app, handles Google sign-in and SQLite storage, and proxies AI calls with per-student limits. It also enforces the system prompt and keeps an answer cache.

## Project layout

```
app/
  index.html, styles.css, app.js   the interface
  board.js                         draws and replays lessons
  ai.js                            prompts, streaming, the saved-lesson meaning check
  similar.js                       free word matching for saved lessons
  showcase/                        29 prebuilt lessons, shared drawing kit, recorded narration
server/
  server.js                        the server (no dependencies)
  .env.example                     settings and keys go here, copied to .env
tools/
  make-showcase-audio.js           records lesson narration once with ElevenLabs
  check-showcase.js, check-similar.js
```

## Checks

```sh
node tools/check-showcase.js   # all 29 lessons load in both languages; 80 questions open the right lesson
node tools/check-similar.js    # saved-lesson matching: reworded questions match, different ones don't
node app/check.js              # the streaming lesson parser
node server/check.js           # server guardrails: sign-in, storage, uploads, prompt lock, rate limit
```

## Narration

Three prebuilt lessons have recorded narration (ElevenLabs): DNA replication in English and Bangla, plus Two Sum and the sky lesson in English. The rest use the browser's voice. To record more, set `XI` to an ElevenLabs key and run `node tools/make-showcase-audio.js`. It records only what is missing, and stops cleanly when credits run out.
