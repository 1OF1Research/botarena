# BotArena entry — instructions for the building agent

You are building one software entry: **BotArena**, a static browser app for a
make.fun bounty. Work only inside this repository.

## What to build

Build the app specified in TASK.md (given to you as your opening prompt and
kept in this repository). Follow it exactly: the duel rules are scored word
for word, and every screen must be functional, driven by the real engine.

## Standing rules for this build

- Deterministic above all: the same seed and the same two bots must always
  produce exactly the same duel log. No Date.now, no Math.random in the
  engine or the bots; one seeded generator, threaded through everything.
- No network requests anywhere in game/: no external scripts, fonts, images
  or imports. Everything the app needs ships inside game/.
- Plain ES modules under game/src/, named for what they do. No build step:
  game/index.html opens as it stands.
- vendor/makefun-game.ts is make.fun's library: use it through main.ts
  exactly as the starter does, and never edit it.
- The license is MIT; LICENSE at the root already carries its text.
- Write the code in steps: engine first with a runnable self-test, then the
  screens, then main.ts and README.md, running what you write as you go.
- Commit nothing; leave the finished tree in the working directory. The
  entry's owner reviews, commits and submits it.
