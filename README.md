# Chess App

A fully playable 3D chess game running in the browser, built with React and Three.js.

![Chess App](https://github.com/Tobi-Awonuga/chess-app/raw/main/src/assets/hero.png)

## Features

- 3D board and pieces rendered with React Three Fiber
- All standard chess rules enforced (chess.js)
- Click to select a piece — legal moves highlight instantly
- Smooth GSAP animations on every move
- Orbit the board freely with mouse drag
- Check, checkmate, and draw detection
- New Game button to reset at any time

## Stack

- [React](https://react.dev) + [Vite](https://vitejs.dev)
- [React Three Fiber](https://docs.pmnd.rs/react-three-fiber) + [Three.js](https://threejs.org)
- [chess.js](https://github.com/jhlywa/chess.js) — move generation and validation
- [GSAP](https://gsap.com) — piece move animations
- [@react-three/drei](https://github.com/pmndrs/drei) — orbit controls

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## How to Play

1. Click any white piece to select it
2. Green dots show where it can move
3. Click a highlighted square to move
4. Drag to orbit the board and view from any angle
