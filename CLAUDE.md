# PhoneSat 3.0 Documentation Site

## Project Overview

Technical documentation website for **PhoneSat 3.0**, a battery-only 1U CubeSat mission using a Google Pixel 4a smartphone as the on-board computer. The site provides interactive system diagrams, power budget analysis, and mission specifications.

**Key Innovation**: SPI flash architecture enables phone to sleep during autonomous LoRa downlink, reducing power consumption by 87% during transmission.

## Tech Stack

- **Frontend**: Vanilla HTML5, CSS3, JavaScript (ES6) - no build step required
- **Graphics**: p5.js 1.9.0 (CDN) for interactive system diagram canvas rendering
- **Math**: KaTeX 0.16.9 (CDN) for LaTeX equation rendering in power budget
- **Deployment**: Static files, direct browser serving

## Project Structure

```
cubesat/
├── index.html              # Landing page with card navigation
├── css/style.css           # Shared styles (subsystem colors, responsive layout)
├── js/common.js            # Shared utilities (nav, collapsibles, formatters)
├── system-diagram/
│   ├── index.html          # Diagram viewer page
│   └── diagram.js          # p5.js canvas renderer with component data
├── power-budget/
│   └── index.html          # Power analysis with KaTeX equations
├── mission-timeline/       # Placeholder
├── components/             # Placeholder (BOM preview)
├── build-log/              # Placeholder
└── assets/                 # Static images
```

## Essential Commands

```bash
# Serve locally (no build required)
python3 -m http.server 8080
# Then open http://localhost:8080

# View diagram directly
open system-diagram/index.html
```

## Key Files Reference

| Purpose | File | Key Lines |
|---------|------|-----------|
| Component definitions | `system-diagram/diagram.js` | 33-190 |
| Connection routing | `system-diagram/diagram.js` | 195-248 |
| Subsystem regions | `system-diagram/diagram.js` | 5-30 |
| Power calculations | `power-budget/index.html` | 200-400 |
| Shared utilities | `js/common.js` | 1-157 |
| Subsystem colors | `css/style.css` | 1-50 |

## Subsystem Color Scheme

| Subsystem | Background | Border | Usage |
|-----------|------------|--------|-------|
| Power | `#fff7ed` | `#f97316` | Battery, regulators |
| Compute | `#eff6ff` | `#3b82f6` | Phone, MCU, flash |
| Sensors | `#fdf2f8` | `#ec4899` | Thermal, magnets |
| Comms | `#f0fdf4` | `#22c55e` | LoRa, antenna |
| Ground | `#f3f4f6` | `#9ca3af` | TinyGS |

## System Diagram: Adding Components

1. Add component object to `components` in `diagram.js:33-190`
2. Add connection to `connections` array in `diagram.js:195-248`
3. For cross-region routing, use `waypoints` array with orthogonal coordinates
4. Route through horizontal channel at y≈340 (gap between Compute and Comms)

## Version Control Practices

**General principles:**
- All changes tracked through Git with clear, descriptive commit messages
- Version history serves as institutional memory documenting principle evolution
- Before pushing, ensure remote changes are pulled and reconciled
- Use conventional commit prefixes: `feat:`, `fix:`, `refactor:`, `docs:`

**Git authorship (CRITICAL):**
- Commits must be authored by the human decision-maker
- Do NOT include "Claude" or AI assistant references in commit messages or co-authorship
- Human accountability requires clear human authorship in version control

**When committing changes:**
1. Read the file first to understand current state
2. Make targeted, purposeful edits
3. Write commit messages explaining the "why" not just the "what"
4. Ensure commit messages reflect institutional decision-making, not AI assistance

## Additional Documentation

Claude should reference these files when working on specific topics:

| Topic | Document |
|-------|----------|
| Architectural patterns | `.claude/docs/architectural_patterns.md` |
| Power budget details | `power-budget/index.html` (equations inline) |
| Component specs | `system-diagram/diagram.js:33-190` (specs objects) |

## Mission Parameters (Quick Reference)

- **Duration**: 10-12 days
- **Battery**: 2S3P LG MJ1 (53.6 Wh usable after derating)
- **Downlink**: LoRa @ 437 MHz via TinyGS network (1,400+ stations)
- **Ground coverage**: ~8 usable passes/day (SSO orbit)
- **Images**: 15-30 (720p) to 3-4 (12MP) per mission
