# Futoshiki Puzzle Generator & Solver

A colorful, interactive Futoshiki puzzle game built as a static web application.

## AI Generated Project

**This project is 100% AI-generated and comes with no guarantees of quality.**

Generated using Claude Code (claude.ai/code), this project serves as a demonstration of AI-assisted software development. While functional, it has not undergone traditional code review or quality assurance processes.

## What is Futoshiki?

Futoshiki is a logic puzzle where:
- Fill an NxN grid with numbers 1-N
- Each row and column must contain unique numbers
- Inequality constraints (<, >) between cells must be satisfied
- Some cells are pre-filled as clues

## Features

- Generate valid puzzles with guaranteed unique solutions
- Three grid sizes: 3x3, 4x4, 5x5
- Three difficulty levels: Easy, Medium, Hard
- Real-time validation with error highlighting
- Hint system
- Kid-friendly colorful interface
- Fully static - no server required

## Technology Stack

- TypeScript
- React 19
- Vite (build tool)
- Tailwind CSS v4
- ShadCN UI components
- Vitest (testing)

## Development

```bash
npm install        # Install dependencies
npm run dev        # Start development server
npm run build      # Build for production
npm run preview    # Preview production build
npm run test:run   # Run tests (53 passing)
```

## Deployment

This project is configured for GitHub Pages deployment:

```bash
npm run deploy     # Build and deploy to GitHub Pages
```

## Algorithm

The puzzle generator uses a generate-and-remove approach:
1. Generate a complete valid Latin square (filled grid)
2. Add random inequality constraints
3. Remove numbers one-by-one while verifying unique solvability
4. Ensure exactly one solution exists using backtracking solver

For more details, see [CLAUDE.md](./CLAUDE.md).

## License

ISC

## Disclaimer

Use at your own risk. This AI-generated code is provided as-is without warranty of any kind.
