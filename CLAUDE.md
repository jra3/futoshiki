# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a **static, client-side Futoshiki puzzle generator and solver** built with TypeScript, HTML, and JavaScript. The application runs entirely in the browser with no server component and is designed to be hosted on a static blog or website.

### What is Futoshiki?

Futoshiki is a logic puzzle where:
- Players fill a grid (typically 5x5 or other sizes) with numbers
- Each row and column must contain unique numbers (1-N for an NxN grid)
- Inequality constraints (<, >) between cells must be satisfied
- Some cells may be pre-filled as clues

### Core Features

1. **Puzzle Generation**: Create valid, solvable Futoshiki puzzles with varying difficulty levels
2. **Interactive Solver**: Allow users to play and solve puzzles in the browser
3. **Solution Verification**: Check if a user's solution is correct
4. **Automatic Solver**: Demonstrate solutions to generated puzzles

### Technology Stack

- **TypeScript**: For type-safe puzzle logic and algorithms
- **ShadCN Components**: UI component library for a polished, accessible interface
- **Static Deployment**: Pure HTML/CSS/JS bundle with no server dependencies
- **Build Target**: Single-page application that can be embedded in a blog

## Architecture

### Key Components

- **Puzzle Generator**: Algorithm to create valid Futoshiki puzzles with guaranteed unique solutions
- **Solver Engine**: Backtracking or constraint satisfaction algorithm to solve puzzles
- **Game State Management**: Track user input, validation, and puzzle state
- **UI Layer**: Interactive grid with ShadCN components for input and controls

### Static Build

The entire application must compile to static assets:
- Single HTML file (or minimal HTML + bundled JS/CSS)
- All logic runs client-side in the browser
- No API calls or server communication required

## Implementation Plan

### Phase 1: Project Setup & Core Data Structures

**1.1 Initialize Project**
- Set up TypeScript project with appropriate tsconfig
- Configure build tooling (Vite recommended for static sites)
- Install and configure ShadCN UI with Tailwind CSS
- Set up project directory structure

**1.2 Define Core Types**
```typescript
// Core data structures needed:
- Grid: 2D array representation of the puzzle
- Cell: { value: number | null, isGiven: boolean }
- Constraint: { row: number, col: number, direction: 'right' | 'down', type: '>' | '<' }
- Puzzle: { size: number, grid: Cell[][], constraints: Constraint[] }
- GameState: Puzzle + user input + validation state
```

**1.3 Validation Logic**
- Implement row/column uniqueness checker
- Implement inequality constraint validator
- Complete puzzle solution validator

### Phase 2: Solver Engine

**2.1 Backtracking Solver**
- Implement basic backtracking algorithm
- Add constraint propagation for efficiency
- Ensure solver can find unique solutions
- Add solver state tracking for step-by-step visualization

**2.2 Solver Utilities**
- Find empty cells
- Get possible values for a cell (considering constraints)
- Check if current state is valid
- Detect unsolvable configurations

### Phase 3: Puzzle Generator

**3.1 Basic Generation Algorithm**
- Generate complete valid solution grid (filled NxN grid with unique rows/columns)
- Randomly place inequality constraints
- Remove numbers while ensuring unique solution remains
- Validate puzzle solvability using the solver

**3.2 Difficulty Levels**
- Easy: More given numbers, fewer constraints
- Medium: Balanced givens and constraints
- Hard: Fewer givens, more complex constraint patterns
- Implement difficulty rating based on solving techniques required

**3.3 Generator Optimizations**
- Ensure puzzles have unique solutions (run solver, verify only one solution)
- Minimize givens while maintaining solvability
- Distribute constraints evenly across the grid

### Phase 4: UI Components

**4.1 Grid Component**
- Render NxN grid with ShadCN components
- Display given numbers (read-only, styled differently)
- Input fields for empty cells (number input 1-N)
- Render inequality symbols between cells
- Highlight selected cell
- Show validation errors (invalid rows/columns/constraints)

**4.2 Control Panel**
- Grid size selector (4x4, 5x5, 6x6, etc.)
- Difficulty selector
- "Generate New Puzzle" button
- "Check Solution" button
- "Show Solution" button (runs solver, displays result)
- "Clear" button (reset user input, keep puzzle)
- "Hint" button (fill one cell correctly)

**4.3 Game State Management**
- Track user input separately from given clues
- Real-time validation highlighting
- Undo/redo functionality
- Timer (optional)
- Move counter

### Phase 5: Polish & Features

**5.1 User Experience**
- Keyboard navigation (arrow keys, number keys)
- Mobile-friendly touch input
- Responsive design for different screen sizes
- Visual feedback for constraint violations
- Celebration animation on puzzle completion

**5.2 Persistence**
- Save current puzzle state to localStorage
- Load saved puzzle on page refresh
- Export/import puzzle functionality (share puzzles)

**5.3 Visual Polish**
- Smooth animations and transitions
- Color coding for different states (given, user input, error, correct)
- Dark mode support
- Accessibility (ARIA labels, keyboard navigation)

### Phase 6: Build & Deployment

**6.1 Production Build**
- Optimize bundle size (tree-shaking, minification)
- Generate single HTML file or minimal asset set
- Inline critical CSS
- Test in multiple browsers

**6.2 Documentation**
- Add usage instructions to the page
- Include rules explanation
- Add solving tips/strategies guide

**6.3 Blog Integration**
- Ensure no external dependencies (all assets bundled)
- Provide embedding instructions
- Test iframe compatibility if needed

## Development Workflow

### Build Commands
```bash
npm run dev        # Start development server (Vite)
npm run build      # Build for production (TypeScript compile + Vite build)
npm run preview    # Preview production build locally
npm run type-check # Run TypeScript type checking without emitting files
```

### Tech Stack
- **Build Tool**: Vite
- **Framework**: React 19 with TypeScript
- **Styling**: Tailwind CSS v4
- **UI Components**: ShadCN UI (configured in components.json)
- **Path Aliases**: `@/*` maps to `src/*`

### Testing
```bash
npm run test         # Run tests in watch mode
npm run test:ui      # Run tests with UI
npm run test:run     # Run tests once
```

Currently: **53 tests, all passing**
- 18 validation tests
- 17 solver tests
- 18 generator tests

## Implemented Core Engine

### Puzzle Generation Algorithm (IMPLEMENTED)

The generator uses the **generate-and-remove approach** to guarantee unique solutions:

1. **Generate Complete Latin Square** (`generateLatinSquare`)
   - Uses randomized backtracking to fill NxN grid
   - Each row and column contains 1-N exactly once
   - Randomization ensures variety in generated puzzles

2. **Add Inequality Constraints** (`generateInequalities`)
   - Randomly places < and > symbols between adjacent cells
   - Count varies by difficulty (easy: 40%, medium: 25%, hard: 15% of max)
   - All constraints are verified against the solution

3. **Remove Clues** (`removeClues`)
   - Iteratively removes numbers from random positions
   - After each removal, verifies puzzle still has exactly ONE solution
   - Uses `countSolutions()` which stops at 2 for efficiency
   - Continues until target difficulty is reached

4. **Verification**
   - `hasUniqueSolution()` ensures exactly 1 solution
   - `isValidSolution()` verifies complete grids satisfy all constraints

### Solver Implementation (IMPLEMENTED)

Backtracking solver with optimizations:
- **MRV Heuristic**: Chooses cells with fewest legal values first (src/lib/solver.ts:18)
- **Forward Checking**: Validates constraints before placing values
- **Early Termination**: Solution counter stops at maxCount (default: 2)
- **Constraint Propagation**: Uses `getPossibleValues()` to reduce search space

Key functions:
- `solve()`: Find a solution to a puzzle
- `countSolutions()`: Count solutions (stops early for performance)
- `hasUniqueSolution()`: Verify exactly one solution exists
- `isValidSolution()`: Validate a completed grid

### Validation System (IMPLEMENTED)

Core validation utilities in `src/lib/validation.ts`:
- `isValidInRow()`: Check row uniqueness
- `isValidInColumn()`: Check column uniqueness
- `checkInequalityConstraints()`: Verify all < and > constraints
- `isValidPlacement()`: Combined validation for a single cell
- `getPossibleValues()`: Get legal values for a cell (used by solver)

### Static Deployment Considerations
- All randomness must use client-side `Math.random()`
- No external API calls
- All assets must be bundled or inlined
- Consider PWA manifest for offline functionality (optional)
