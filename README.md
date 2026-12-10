# Gambit

Learn chess by playing it. Gambit is a browser chess game with a built-in trainer that explains the rules in plain language while you play.

**[Play it live](https://klmnz96.github.io/Gambit/)** (the interface is in German)

![Gambit in 3D: a knight is selected, its legal squares are marked and the trainer explains how it moves](./assets/screenshots/gambit-3d.jpg)

## Why Gambit

Most chess sites assume that you already know the rules. Gambit starts one step earlier: click a piece and the trainer tells you how it moves and marks every square it can reach. Once you know the rules, switch the trainer off and play on a clean board.

## Features

- **Trainer** for each player: explains every piece, warns about check and tells you when your last move left a piece in danger
- **Move suggestions**: one click shows a good move and the reason behind it
- **Two players** on one device, or **against the computer** on four levels
- **2D and 3D view**: switch at any time, rotate and zoom the 3D board
- **Complete rules**: castling, en passant, promotion, checkmate, stalemate and draws
- **Move history** in chess notation
- **Saved games**: close the tab and continue later
- **Sound effects** that can be muted
- **Keyboard control** with the arrow keys, aria labels and a layout that works down to 320px

| 2D board with a move suggestion | Choosing an opponent |
| --- | --- |
| ![2D board: the trainer suggests moving the bishop and explains why](./assets/screenshots/gambit-2d.jpg) | ![Dialog with two-player mode and four computer levels](./assets/screenshots/gambit-levels.jpg) |

## Computer levels

| Level | How it plays |
| --- | --- |
| Beginner (Anfänger) | Random moves, ideal for learning |
| Intermediate (Fortgeschritten) | Captures whatever you leave unprotected |
| Expert (Könner) | Thinks several moves ahead with alpha-beta search |
| Grandmaster (Großmeister) | Stockfish, running in the browser as a web worker |

The first three levels run on Gambit's own chess logic.

## Built with

- HTML, CSS and vanilla JavaScript, no framework and no build step
- [Three.js](https://threejs.org/) for the 3D board
- [Stockfish](https://stockfishchess.org/) (WebAssembly) for the grandmaster level
- `localStorage` for saved games

## Project structure

```
index.html           page structure
css/                 fonts, variables and layout
script/script.js     game flow and rendering
script/moves.js      how the pieces move
script/ai.js         computer opponent
script/trainer.js    explains risky moves
script/hint.js       move suggestions
script/engine.js     connection to Stockfish
script/three/        3D view
assets/              pieces, sounds, icons and libraries
```

## Run locally

1. Clone the repository:
   ```
   git clone https://github.com/Klmnz96/Gambit.git
   ```
2. Open the folder in VS Code and start `index.html` with the Live Server extension. The 3D view and Stockfish need a local server.

## Credits

- Stockfish: [GPLv3](./assets/vendor/stockfish/Copying.txt)
- Three.js: [MIT](./assets/vendor/three/LICENSE)
- Sounds: CC0, [sources](./assets/sounds/LICENSE.txt)

## Author

Fabian Klemenz, [GitHub](https://github.com/Klmnz96)
