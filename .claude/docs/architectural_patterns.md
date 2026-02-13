# Architectural Patterns

This document describes patterns observed across multiple files in the PhoneSat 3.0 documentation codebase.

## 1. Data-Driven Component Architecture

**Pattern**: Separate data definitions from rendering logic.

**Where used**:
- `system-diagram/diagram.js:5-30` - Subsystem regions as configuration objects
- `system-diagram/diagram.js:33-190` - Component definitions with specs, geometry, and metadata
- `system-diagram/diagram.js:195-248` - Connection definitions with waypoint routing

**Structure**:
```javascript
const components = {
  componentId: {
    id: 'componentId',
    name: 'Display Name',
    subtitle: 'Brief description',
    subsystem: 'subsystemKey',  // Links to subsystemRegions
    x: 0, y: 0, w: 100, h: 50,  // Geometry
    specs: { /* key-value pairs */ },
    notes: 'Additional context'
  }
};
```

**Benefits**:
- Easy to add/modify components without touching rendering code
- Component data can be reused (e.g., specs displayed in detail panels)
- Clear separation of concerns

## 2. Orthogonal Connection Routing

**Pattern**: Use waypoint arrays to define orthogonal (90-degree) connection paths.

**Where used**:
- `system-diagram/diagram.js:195-248` - Connection definitions
- `system-diagram/diagram.js:430-454` - `drawOrthogonalLine()` implementation

**Structure**:
```javascript
{
  from: 'sourceId',
  to: 'targetId',
  type: 'power|data|rf',
  label: 'Connection label',
  waypoints: [
    { x: 100, y: 200 },  // First turn
    { x: 100, y: 300 },  // Second turn
  ]
}
```

**Convention**: Route cross-region connections through horizontal channel at y≈340 (gap between Row 1 subsystems and Comms).

## 3. Subsystem Color Theming

**Pattern**: Consistent color scheme per subsystem across all UI elements.

**Where used**:
- `system-diagram/diagram.js:5-30` - Subsystem region definitions
- `css/style.css:1-50` - CSS variables and component styling
- `power-budget/index.html` - Section headers and info boxes

**Color schema per subsystem**:
| Subsystem | bg (light) | border (accent) | text (dark) |
|-----------|------------|-----------------|-------------|
| Power | `#fff7ed` | `#f97316` | `#c2410c` |
| Compute | `#eff6ff` | `#3b82f6` | `#1d4ed8` |
| Sensors | `#fdf2f8` | `#ec4899` | `#be185d` |
| Comms | `#f0fdf4` | `#22c55e` | `#15803d` |
| Ground | `#f3f4f6` | `#9ca3af` | `#4b5563` |

**Tailwind origin**: Colors are from Tailwind CSS palette (orange, blue, pink, green, gray).

## 4. Namespace Export Pattern

**Pattern**: Export shared utilities to a global namespace object.

**Where used**:
- `js/common.js:150-157` - Exports to `window.PhoneSat`

**Structure**:
```javascript
window.PhoneSat = {
  initMobileNav,
  initCollapsibles,
  formatPower,
  formatEnergy,
  initSortableTable
};
```

**Usage in pages**:
```javascript
document.addEventListener('DOMContentLoaded', () => {
  PhoneSat.initMobileNav();
  PhoneSat.initCollapsibles();
});
```

## 5. Progressive Detail Disclosure

**Pattern**: Show summary in main view, full details on interaction.

**Where used**:
- `system-diagram/diagram.js:576-620` - Component boxes show name + subtitle
- `system-diagram/diagram.js:647-679` - Detail panel shows full specs + notes on click
- `power-budget/index.html` - Collapsible sections for detailed calculations

**Implementation**:
1. Main view shows essential info (name, subtitle)
2. Click/hover triggers detail panel with `specs` object and `notes` string
3. Detail panel styled with subsystem accent color

## 6. Responsive Layout Strategy

**Pattern**: Mobile-first with desktop enhancements via media queries.

**Where used**:
- `css/style.css` - Breakpoints and layout rules
- `js/common.js:1-50` - Mobile nav toggle with overlay

**Key breakpoints**:
- Default: Single column, hamburger menu
- `768px+`: Multi-column cards, sidebar TOC
- `1024px+`: Full desktop layout

## 7. CDN-First Dependencies

**Pattern**: Load all external libraries from CDN, no local bundling.

**Where used**:
- `system-diagram/index.html:9` - p5.js from jsdelivr
- `power-budget/index.html` - KaTeX from jsdelivr

**Convention**:
```html
<script src="https://cdn.jsdelivr.net/npm/package@version/lib/file.min.js"></script>
```

**Trade-offs**:
- Pro: No build step, fast development
- Pro: CDN caching benefits
- Con: External dependency on CDN availability
- Con: No offline capability

## 8. Connection Type Semantics

**Pattern**: Distinguish connection types by color and behavior.

**Where used**:
- `system-diagram/diagram.js:249-256` - Color definitions
- `system-diagram/diagram.js:369-377` - Type-based color selection

**Types**:
| Type | Color | Represents |
|------|-------|------------|
| `power` | Orange `#f97316` | Voltage rails (7.2V, 5V, 3.3V) |
| `data` | Blue `#3b82f6` | Digital signals (SPI, UART, GPIO) |
| `rf` | Green `#22c55e` | RF transmission (437 MHz LoRa) |

**Additional properties**:
- `bidir: true` - Draw arrows on both ends
- `style: 'dashed'` - Dashed line (wireless/air interface)
