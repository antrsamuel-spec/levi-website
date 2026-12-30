# Backseat

Pass-the-phone party games for long bus rides, in a black and violet interface with a 3D object for every game.

## Run it

Double-click `start.bat`, or run:

```
node server.js
```

Then open http://localhost:3000.

## Games

Would You Rather, Imposter, Charades Rush, Word Bomb, Fate Wheel, Pop Trivia, Never Have I Ever, Most Likely To.

## Features

- Draggable 3D turntable, 3D name wheel and bomb, flipping cards
- Search everything with `Ctrl+K`
- Shared player list and leaderboard
- Favourites and your own custom cards
- Works offline after the first visit (service worker)
- No build step. three.js and the Schibsted Grotesk font are included in `vendor/` with their licences

## Edit the content

All questions and prompts are in `js/data.js`.

## Publish with GitHub Pages

Push this folder to a repository, then choose Settings → Pages → Deploy from branch. All paths are relative, so it works from a subfolder.
