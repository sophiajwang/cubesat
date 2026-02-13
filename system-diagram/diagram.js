// PhoneSat 3.0 System Diagram - p5.js Renderer

// Component data with specs and power info
const components = {
  battery: {
    id: 'battery',
    name: 'Battery Pack',
    subsystem: 'power',
    x: 80, y: 200,
    w: 140, h: 80,
    specs: {
      'Configuration': '2S3P (6 cells)',
      'Cell Type': 'LG MJ1 18650',
      'Capacity': '10,500 mAh',
      'Energy': '71.4 Wh (53.6 Wh after derating)',
      'Voltage': '7.27V nominal',
      'Mass': '294g (cells only)'
    },
    notes: 'Tested data from lygte-info.dk confirms 11.9 Wh per cell at 0.2A, 25°C. Cold derating at -10°C reduces usable capacity to 75%.'
  },
  reg5v: {
    id: 'reg5v',
    name: '5V Regulator',
    subsystem: 'power',
    x: 280, y: 160,
    w: 100, h: 50,
    specs: {
      'Output': '5V',
      'Efficiency': '~85%',
      'Load': 'Phone USB input',
      'Type': 'Switching buck'
    },
    notes: 'Steps down from 7.27V battery bus to 5V for Pixel 4a USB charging input.'
  },
  reg3v3: {
    id: 'reg3v3',
    name: '3.3V Regulator',
    subsystem: 'power',
    x: 280, y: 240,
    w: 100, h: 50,
    specs: {
      'Output': '3.3V',
      'Efficiency': '~85%',
      'Load': 'MCU, LoRa, Flash',
      'Type': 'Switching buck'
    },
    notes: 'Powers all 3.3V logic including ATmega328, SX127x radio, and W25Q32 flash.'
  },
  phone: {
    id: 'phone',
    name: 'Google Pixel 4a',
    subsystem: 'compute',
    x: 450, y: 120,
    w: 160, h: 100,
    specs: {
      'Role': 'OBC, Imaging, Compression',
      'Camera': '12.2 MP (Sony IMX363)',
      'Active Power': '3,000 mW',
      'Deep Sleep': '80 mW',
      'Functions': 'JPEG compression, fountain encoding'
    },
    notes: 'Primary flight computer. Captures images, compresses to JPEG, runs fountain code encoder, streams packets to MCU over USB serial. Sleeps during all downlink operations.',
    modes: {
      sleep: { active: true, power: 80, state: 'Deep Sleep' },
      imaging: { active: true, power: 3000, state: 'Active' },
      downlink: { active: true, power: 80, state: 'Deep Sleep' }
    }
  },
  mcu: {
    id: 'mcu',
    name: 'Bridge MCU',
    subsystem: 'compute',
    x: 450, y: 260,
    w: 160, h: 80,
    specs: {
      'Chip': 'ATmega328',
      'Clock': '8 MHz',
      'Voltage': '3.3V',
      'Power': '15 mW (at load)',
      'Functions': 'Watchdog, thermal, LoRa control'
    },
    notes: 'Always on. Handles autonomous downlink from SPI flash, thermal monitoring via thermistor ADC, and phone watchdog via MOSFET on 5V rail.',
    modes: {
      sleep: { active: true, power: 15, state: 'Active (beacon)' },
      imaging: { active: true, power: 15, state: 'Active (writing flash)' },
      downlink: { active: true, power: 15, state: 'Active (TX from flash)' }
    }
  },
  flash: {
    id: 'flash',
    name: 'SPI Flash',
    subsystem: 'compute',
    x: 450, y: 380,
    w: 160, h: 60,
    specs: {
      'Chip': 'W25Q32',
      'Capacity': '4 MB',
      'Interface': 'SPI',
      'Active Power': '~15 mW',
      'Standby': '~1 µA'
    },
    notes: 'Stores fountain-coded packets for autonomous downlink. Key architectural change in Rev 2 - enables phone to sleep during all TX operations.',
    modes: {
      sleep: { active: false, power: 0, state: 'Standby' },
      imaging: { active: true, power: 15, state: 'Write' },
      downlink: { active: true, power: 15, state: 'Read' }
    }
  },
  lora: {
    id: 'lora',
    name: 'LoRa Radio',
    subsystem: 'comms',
    x: 680, y: 260,
    w: 140, h: 80,
    specs: {
      'Chip': 'SX127x',
      'Frequency': '437 MHz',
      'TX Power': '+20 dBm',
      'TX Power Draw': '400 mW',
      'Config': 'SF10, BW 250kHz, CR 4/5'
    },
    notes: 'COTS LoRa transceiver. ~7% duty cycle during downlink (200ms TX every 3s). Sleep current is microamps.',
    modes: {
      sleep: { active: false, power: 0, state: 'Sleep (beacon only)' },
      imaging: { active: false, power: 0, state: 'Sleep' },
      downlink: { active: true, power: 27, state: 'TX (7% duty)' }
    }
  },
  antenna: {
    id: 'antenna',
    name: 'Antenna',
    subsystem: 'comms',
    x: 680, y: 380,
    w: 140, h: 60,
    specs: {
      'Type': 'Half-wave dipoles',
      'Frequency': '437 MHz',
      'Deployment': 'Burn-wire release',
      'Polarization': 'Linear'
    },
    notes: 'Deployable antenna system with burn-wire mechanism. Tuned for amateur 70cm band.'
  },
  tinygs: {
    id: 'tinygs',
    name: 'TinyGS Network',
    subsystem: 'comms',
    x: 680, y: 500,
    w: 140, h: 60,
    specs: {
      'Stations': '1,400+ active',
      'Coverage': 'Global (dense in Europe)',
      'Protocol': 'LoRa @ 437 MHz',
      'Backend': 'MQTT aggregation'
    },
    notes: 'Ground segment. Stations auto-tune during predicted passes and upload packets to central backend for fountain code reconstruction.',
    isGround: true
  },
  thermal: {
    id: 'thermal',
    name: 'Thermal System',
    subsystem: 'sensors',
    x: 80, y: 380,
    w: 140, h: 60,
    specs: {
      'Heater': 'Kapton (0W - not used)',
      'Sensor': 'Thermistor (ADC to MCU)',
      'Insulation': 'MLI / Aerogel',
      'Cutoff': '-15°C firmware limit'
    },
    notes: 'Passive thermal management. Battery thermal mass (294g) provides inertia. No active heating - relies on insulation and phone waste heat.'
  },
  magnets: {
    id: 'magnets',
    name: 'Passive Magnets',
    subsystem: 'sensors',
    x: 80, y: 480,
    w: 140, h: 60,
    specs: {
      'Type': 'Permanent magnets',
      'Function': 'Rough attitude alignment',
      'Accuracy': 'Low (passive only)'
    },
    notes: 'Simple passive ADCS using permanent magnets for rough alignment with Earth magnetic field. No active control.'
  }
};

// Connection definitions
const connections = [
  // Power lines (orange)
  { from: 'battery', to: 'reg5v', type: 'power', label: '7.2V' },
  { from: 'battery', to: 'reg3v3', type: 'power', label: '7.2V' },
  { from: 'reg5v', to: 'phone', type: 'power', label: '5V USB' },
  { from: 'reg3v3', to: 'mcu', type: 'power', label: '3.3V' },
  { from: 'reg3v3', to: 'flash', type: 'power', label: '3.3V' },
  { from: 'reg3v3', to: 'lora', type: 'power', label: '3.3V' },

  // Data lines (blue)
  { from: 'phone', to: 'mcu', type: 'data', label: 'USB Serial' },
  { from: 'mcu', to: 'flash', type: 'data', label: 'SPI' },
  { from: 'mcu', to: 'lora', type: 'data', label: 'SPI' },
  { from: 'mcu', to: 'thermal', type: 'data', label: 'ADC' },
  { from: 'mcu', to: 'phone', type: 'data', label: 'Watchdog GPIO', style: 'dashed' },

  // RF lines (green)
  { from: 'lora', to: 'antenna', type: 'rf', label: 'RF' },
  { from: 'antenna', to: 'tinygs', type: 'rf', label: '437 MHz', style: 'dashed' }
];

// Colors
const colors = {
  power: { bg: '#fff7ed', border: '#f97316', text: '#c2410c' },
  compute: { bg: '#eff6ff', border: '#3b82f6', text: '#1d4ed8' },
  comms: { bg: '#f0fdf4', border: '#22c55e', text: '#15803d' },
  sensors: { bg: '#fdf2f8', border: '#ec4899', text: '#be185d' },
  powerLine: '#f97316',
  dataLine: '#3b82f6',
  rfLine: '#22c55e',
  inactive: '#d1d5db',
  ground: '#f3f4f6'
};

let currentMode = 'all';
let hoveredComponent = null;
let canvasWidth, canvasHeight;

function setup() {
  // Responsive canvas sizing
  const container = document.getElementById('diagram-container');
  canvasWidth = Math.min(900, container.offsetWidth - 20);
  canvasHeight = 600;

  const canvas = createCanvas(canvasWidth, canvasHeight);
  canvas.parent('diagram-container');

  // Set up mode buttons
  document.querySelectorAll('.mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentMode = btn.dataset.mode;
    });
  });

  // Detail panel close
  document.getElementById('close-detail').addEventListener('click', hideDetail);
  document.getElementById('detail-overlay').addEventListener('click', hideDetail);
}

function draw() {
  background(255);

  // Scale factor for responsive
  const scale = canvasWidth / 900;

  push();
  if (scale < 1) {
    translate(0, 0);
    // Don't scale, just offset components
  }

  // Draw space/ground divider
  drawDivider();

  // Draw connections first (behind components)
  drawConnections();

  // Draw components
  for (const id in components) {
    drawComponent(components[id]);
  }

  // Draw hover highlight
  if (hoveredComponent) {
    const comp = components[hoveredComponent];
    if (comp) {
      noFill();
      stroke(colors[comp.subsystem].border);
      strokeWeight(3);
      rect(comp.x - 2, comp.y - 2, comp.w + 4, comp.h + 4, 10);
    }
  }

  pop();
}

function drawDivider() {
  // Space/Ground divider line
  const y = 460;
  stroke('#9ca3af');
  strokeWeight(1);
  drawingContext.setLineDash([5, 5]);
  line(40, y, canvasWidth - 40, y);
  drawingContext.setLineDash([]);

  // Labels
  noStroke();
  fill('#6b7280');
  textSize(11);
  textAlign(LEFT, CENTER);
  text('SPACECRAFT', 50, y - 12);
  text('GROUND', 50, y + 12);
}

function drawConnections() {
  for (const conn of connections) {
    const from = components[conn.from];
    const to = components[conn.to];
    if (!from || !to) continue;

    // Check if connection is active in current mode
    let isActive = true;
    if (currentMode !== 'all') {
      const fromMode = from.modes?.[currentMode];
      const toMode = to.modes?.[currentMode];
      isActive = (!fromMode || fromMode.active) && (!toMode || toMode.active);
    }

    // Get connection points
    const fromPt = getConnectionPoint(from, to);
    const toPt = getConnectionPoint(to, from);

    // Set line style
    if (conn.style === 'dashed') {
      drawingContext.setLineDash([4, 4]);
    } else {
      drawingContext.setLineDash([]);
    }

    // Set color based on type and active state
    let lineColor;
    if (!isActive) {
      lineColor = colors.inactive;
    } else if (conn.type === 'power') {
      lineColor = colors.powerLine;
    } else if (conn.type === 'data') {
      lineColor = colors.dataLine;
    } else {
      lineColor = colors.rfLine;
    }

    stroke(lineColor);
    strokeWeight(isActive ? 2 : 1);
    noFill();

    // Draw line with slight curve
    beginShape();
    vertex(fromPt.x, fromPt.y);
    const midX = (fromPt.x + toPt.x) / 2;
    const midY = (fromPt.y + toPt.y) / 2;
    vertex(midX, midY);
    vertex(toPt.x, toPt.y);
    endShape();

    // Draw arrow
    if (isActive) {
      drawArrow(midX, midY, toPt.x, toPt.y, lineColor);
    }

    drawingContext.setLineDash([]);
  }
}

function getConnectionPoint(from, to) {
  const fcx = from.x + from.w / 2;
  const fcy = from.y + from.h / 2;
  const tcx = to.x + to.w / 2;
  const tcy = to.y + to.h / 2;

  const dx = tcx - fcx;
  const dy = tcy - fcy;

  // Determine which side to connect from
  if (Math.abs(dx) > Math.abs(dy)) {
    // Horizontal connection
    if (dx > 0) {
      return { x: from.x + from.w, y: fcy };
    } else {
      return { x: from.x, y: fcy };
    }
  } else {
    // Vertical connection
    if (dy > 0) {
      return { x: fcx, y: from.y + from.h };
    } else {
      return { x: fcx, y: from.y };
    }
  }
}

function drawArrow(x1, y1, x2, y2, col) {
  const angle = atan2(y2 - y1, x2 - x1);
  const len = 8;

  push();
  translate(x2, y2);
  rotate(angle);
  fill(col);
  noStroke();
  triangle(0, 0, -len, -len/2, -len, len/2);
  pop();
}

function drawComponent(comp) {
  const subsysColors = colors[comp.subsystem];

  // Check if active in current mode
  let isActive = true;
  let stateLabel = '';
  let powerLabel = '';

  if (currentMode !== 'all' && comp.modes) {
    const modeInfo = comp.modes[currentMode];
    if (modeInfo) {
      isActive = modeInfo.active;
      stateLabel = modeInfo.state || '';
      powerLabel = modeInfo.power > 0 ? `${modeInfo.power} mW` : '';
    }
  }

  // Background
  if (comp.isGround) {
    fill(colors.ground);
    stroke('#9ca3af');
  } else if (!isActive) {
    fill('#f9fafb');
    stroke(colors.inactive);
  } else {
    fill(subsysColors.bg);
    stroke(subsysColors.border);
  }
  strokeWeight(2);
  rect(comp.x, comp.y, comp.w, comp.h, 6);

  // Text
  noStroke();
  if (!isActive) {
    fill('#9ca3af');
  } else {
    fill(subsysColors.text);
  }
  textAlign(CENTER, CENTER);
  textSize(12);
  textStyle(BOLD);

  const textY = stateLabel ? comp.y + comp.h/2 - 8 : comp.y + comp.h/2;
  text(comp.name, comp.x + comp.w/2, textY);

  // State label in current mode
  if (stateLabel) {
    textStyle(NORMAL);
    textSize(10);
    fill(isActive ? '#6b7280' : '#9ca3af');
    text(stateLabel, comp.x + comp.w/2, comp.y + comp.h/2 + 8);
  }

  // Power label
  if (powerLabel && isActive) {
    textSize(9);
    fill(colors.powerLine);
    text(powerLabel, comp.x + comp.w/2, comp.y + comp.h - 10);
  }

  textStyle(NORMAL);
}

function mouseMoved() {
  hoveredComponent = null;
  for (const id in components) {
    const comp = components[id];
    if (mouseX >= comp.x && mouseX <= comp.x + comp.w &&
        mouseY >= comp.y && mouseY <= comp.y + comp.h) {
      hoveredComponent = id;
      cursor(HAND);
      return;
    }
  }
  cursor(ARROW);
}

function mousePressed() {
  for (const id in components) {
    const comp = components[id];
    if (mouseX >= comp.x && mouseX <= comp.x + comp.w &&
        mouseY >= comp.y && mouseY <= comp.y + comp.h) {
      showDetail(comp);
      return;
    }
  }
}

function showDetail(comp) {
  const panel = document.getElementById('detail-panel');
  const overlay = document.getElementById('detail-overlay');
  const title = document.getElementById('detail-title');
  const content = document.getElementById('detail-content');

  const subsysColors = colors[comp.subsystem];

  title.textContent = comp.name;
  title.style.borderBottomColor = subsysColors.border;

  let html = '<table style="width:100%; margin-bottom: 1rem;">';
  for (const [key, value] of Object.entries(comp.specs)) {
    html += `<tr>
      <td style="padding: 0.4rem 0; color: #666; width: 40%;">${key}</td>
      <td style="padding: 0.4rem 0; font-weight: 500;">${value}</td>
    </tr>`;
  }
  html += '</table>';

  if (comp.notes) {
    html += `<div class="info-box" style="margin: 0;">
      <div class="info-box-title">Notes</div>
      <p style="margin: 0.5rem 0 0 0; font-size: 0.9rem;">${comp.notes}</p>
    </div>`;
  }

  // Mode-specific info
  if (comp.modes) {
    html += '<h4 style="margin-top: 1.5rem; margin-bottom: 0.5rem;">Operating Modes</h4>';
    html += '<table style="width:100%;">';
    html += '<tr><th style="text-align:left; padding: 0.3rem;">Mode</th><th style="text-align:left; padding: 0.3rem;">State</th><th style="text-align:right; padding: 0.3rem;">Power</th></tr>';
    for (const [mode, info] of Object.entries(comp.modes)) {
      const modeName = mode.charAt(0).toUpperCase() + mode.slice(1);
      html += `<tr>
        <td style="padding: 0.3rem;">${modeName}</td>
        <td style="padding: 0.3rem;">${info.state}</td>
        <td style="padding: 0.3rem; text-align: right;">${info.power} mW</td>
      </tr>`;
    }
    html += '</table>';
  }

  content.innerHTML = html;

  panel.style.display = 'block';
  overlay.style.display = 'block';
}

function hideDetail() {
  document.getElementById('detail-panel').style.display = 'none';
  document.getElementById('detail-overlay').style.display = 'none';
}

function windowResized() {
  const container = document.getElementById('diagram-container');
  canvasWidth = Math.min(900, container.offsetWidth - 20);
  resizeCanvas(canvasWidth, canvasHeight);
}
