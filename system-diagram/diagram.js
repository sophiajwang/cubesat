// PhoneSat 3.0 System Diagram - p5.js Renderer
// Redesigned with subsystem background regions and orthogonal connections

// Subsystem region definitions (x, y, width, height, color)
const subsystemRegions = {
  power: {
    name: 'Power',
    x: 30, y: 30,
    w: 200, h: 280,
    color: { bg: '#fff7ed', border: '#f97316', text: '#c2410c' }
  },
  compute: {
    name: 'Compute',
    x: 260, y: 30,
    w: 280, h: 280,
    color: { bg: '#eff6ff', border: '#3b82f6', text: '#1d4ed8' }
  },
  sensors: {
    name: 'Sensors/ADCS',
    x: 570, y: 30,
    w: 180, h: 280,
    color: { bg: '#fdf2f8', border: '#ec4899', text: '#be185d' }
  },
  comms: {
    name: 'Comms',
    x: 260, y: 360,
    w: 280, h: 200,
    color: { bg: '#f0fdf4', border: '#22c55e', text: '#15803d' }
  }
};

// Component data with specs
const components = {
  battery: {
    id: 'battery',
    name: 'Battery Pack',
    subtitle: '2S3P LG MJ1, 7.2V',
    subsystem: 'power',
    x: 45, y: 70,
    w: 170, h: 70,
    specs: {
      'Configuration': '2S3P (6 cells)',
      'Cell Type': 'LG MJ1 18650',
      'Capacity': '10,500 mAh',
      'Energy': '71.4 Wh (53.6 Wh after derating)',
      'Voltage': '7.2V nominal',
      'Mass': '294g (cells only)'
    },
    notes: 'Tested data from lygte-info.dk confirms 11.9 Wh per cell at 0.2A, 25°C. Cold derating at -10°C reduces usable capacity to 75%.'
  },
  regulators: {
    id: 'regulators',
    name: 'Voltage Regulators',
    subtitle: '5V for Phone, 3.3V for MCU/LoRa',
    subsystem: 'power',
    x: 45, y: 190,
    w: 170, h: 70,
    specs: {
      '5V Output': 'Switching buck (~85% eff)',
      '3.3V Output': 'Switching buck (~85% eff)',
      '5V Load': 'Phone USB input',
      '3.3V Load': 'MCU, LoRa, Flash'
    },
    notes: 'Steps down from 7.2V battery bus. 5V powers Pixel 4a USB charging input. 3.3V powers all logic including ATmega328, SX127x radio, and W25Q32 flash.'
  },
  phone: {
    id: 'phone',
    name: 'Google Pixel 4a',
    subtitle: 'OBC, Imaging, Compression',
    subsystem: 'compute',
    x: 275, y: 55,
    w: 250, h: 65,
    specs: {
      'Role': 'OBC, Imaging, Compression, Packetizing',
      'Camera': '12.2 MP (Sony IMX363)',
      'Active Power': '3,000 mW',
      'Deep Sleep': '80 mW',
      'Functions': 'JPEG compression, fountain encoding'
    },
    notes: 'Primary flight computer. Captures images, compresses to JPEG, runs fountain code encoder, streams packets to MCU over USB serial.'
  },
  mcu: {
    id: 'mcu',
    name: 'Bridge MCU',
    subtitle: 'ATmega328, LoRa SPI, Watchdog',
    subsystem: 'compute',
    x: 275, y: 145,
    w: 250, h: 65,
    specs: {
      'Chip': 'ATmega328',
      'Clock': '8 MHz',
      'Voltage': '3.3V',
      'Power': '15 mW (at load)',
      'Functions': 'Watchdog, thermal, LoRa control'
    },
    notes: 'Always on. Handles autonomous downlink from SPI flash, thermal monitoring via thermistor ADC, and phone watchdog via MOSFET on 5V rail.'
  },
  flash: {
    id: 'flash',
    name: 'SPI Flash',
    subtitle: 'W25Q32, 4MB packet storage',
    subsystem: 'compute',
    x: 275, y: 235,
    w: 250, h: 55,
    specs: {
      'Chip': 'W25Q32',
      'Capacity': '4 MB',
      'Interface': 'SPI',
      'Active Power': '~15 mW',
      'Standby': '~1 µA'
    },
    notes: 'Stores fountain-coded packets for autonomous downlink. Key architectural change - enables phone to sleep during all TX operations.'
  },
  lora: {
    id: 'lora',
    name: 'LoRa Radio',
    subtitle: '437 MHz, single frequency',
    subsystem: 'comms',
    x: 330, y: 395,
    w: 140, h: 60,
    specs: {
      'Chip': 'SX127x',
      'Frequency': '437 MHz',
      'TX Power': '+20 dBm',
      'TX Power Draw': '400 mW',
      'Config': 'SF10, BW 250kHz, CR 4/5'
    },
    notes: 'COTS LoRa transceiver. ~7% duty cycle during downlink (200ms TX every 3s). Sleep current is microamps.'
  },
  antenna: {
    id: 'antenna',
    name: 'Antenna System',
    subtitle: 'Half-wave dipoles, burn-wire',
    subsystem: 'comms',
    x: 330, y: 475,
    w: 140, h: 60,
    specs: {
      'Type': 'Half-wave dipoles',
      'Frequency': '437 MHz',
      'Deployment': 'Burn-wire release',
      'Polarization': 'Linear'
    },
    notes: 'Deployable antenna system with burn-wire mechanism (nichrome). Tuned for amateur 70cm band.'
  },
  thermal: {
    id: 'thermal',
    name: 'Thermal',
    subtitle: 'MLI, thermistor',
    subsystem: 'sensors',
    x: 585, y: 70,
    w: 150, h: 70,
    specs: {
      'Insulation': 'Multi-Layer Insulation (MLI)',
      'Sensor': 'Thermistor (ADC to MCU)',
      'Type': 'Passive thermal management',
      'Cutoff': '-15°C firmware limit'
    },
    notes: 'Passive thermal management only. Battery thermal mass (294g) provides inertia. MLI reduces heat loss. MCU monitors temperature via thermistor ADC.'
  },
  magnets: {
    id: 'magnets',
    name: 'Passive Magnets',
    subtitle: 'Rough alignment, no sensors',
    subsystem: 'sensors',
    x: 585, y: 190,
    w: 150, h: 70,
    specs: {
      'Type': 'Permanent magnets',
      'Function': 'Rough attitude alignment',
      'Accuracy': 'Low (passive only)'
    },
    notes: 'Simple passive ADCS using permanent magnets for rough alignment with Earth magnetic field. No active control.'
  },
  tinygs: {
    id: 'tinygs',
    name: 'TinyGS Ground Network',
    subtitle: '1400+ stations',
    subsystem: 'ground',
    x: 350, y: 620,
    w: 170, h: 55,
    specs: {
      'Stations': '1,400+ active',
      'Coverage': 'Global (dense in Europe)',
      'Protocol': 'LoRa @ 437 MHz',
      'Backend': 'MQTT aggregation'
    },
    notes: 'Ground segment. Stations auto-tune during predicted passes and upload packets to central backend for fountain code reconstruction.',
    isGround: true
  }
};

// Connection definitions with orthogonal waypoints
// Waypoints define intermediate points for 90° turns
// Route through horizontal channel (y ≈ 340) between Row 1 and Comms
const connections = [
  // Power lines (orange)
  { from: 'battery', to: 'regulators', type: 'power', label: '7.2V' },
  {
    from: 'regulators', to: 'phone', type: 'power', label: '5V USB',
    waypoints: [{ x: 230, y: 225 }, { x: 230, y: 87 }]
  },
  {
    from: 'regulators', to: 'mcu', type: 'power', label: '3.3V',
    waypoints: [{ x: 250, y: 225 }, { x: 250, y: 177 }]
  },
  {
    from: 'regulators', to: 'lora', type: 'power', label: '3.3V',
    waypoints: [
      { x: 130, y: 260 },   // exit regulators bottom
      { x: 130, y: 340 },   // horizontal channel
      { x: 330, y: 340 }    // turn up toward LoRa left edge
    ]
  },

  // Data lines (blue)
  { from: 'phone', to: 'mcu', type: 'data', label: 'USB Serial/UART', bidir: true },
  { from: 'mcu', to: 'flash', type: 'data', label: 'SPI' },
  {
    from: 'mcu', to: 'lora', type: 'data', label: 'SPI',
    waypoints: [
      { x: 400, y: 210 },   // exit MCU bottom
      { x: 400, y: 340 },   // horizontal channel (in gap)
      { x: 400, y: 395 }    // approach LoRa top
    ]
  },
  {
    from: 'mcu', to: 'antenna', type: 'data', label: 'Deploy GPIO',
    waypoints: [
      { x: 450, y: 210 },   // exit MCU bottom (offset right from SPI)
      { x: 450, y: 340 },   // horizontal channel
      { x: 450, y: 475 }    // approach Antenna top
    ]
  },
  {
    from: 'mcu', to: 'thermal', type: 'data', label: 'Temp ADC',
    waypoints: [{ x: 555, y: 177 }, { x: 555, y: 105 }, { x: 585, y: 105 }]
  },

  // RF lines (green)
  { from: 'lora', to: 'antenna', type: 'rf', label: '437 MHz' },
  {
    from: 'antenna', to: 'tinygs', type: 'rf', label: 'LoRa downlink', style: 'dashed',
    waypoints: [
      { x: 400, y: 540 },   // exit antenna bottom
      { x: 400, y: 555 },   // label midpoint here (above divider)
      { x: 400, y: 620 }    // approach TinyGS
    ]
  }
];

// Colors
const colors = {
  powerLine: '#f97316',
  dataLine: '#3b82f6',
  rfLine: '#22c55e',
  ground: { bg: '#f3f4f6', border: '#9ca3af', text: '#4b5563' }
};

// Gap before component edge for arrow visibility
const ARROW_GAP = 12;

let hoveredComponent = null;
let canvasWidth, canvasHeight;

function setup() {
  const container = document.getElementById('diagram-container');
  canvasWidth = Math.min(780, container.offsetWidth - 20);
  canvasHeight = 700;

  const canvas = createCanvas(canvasWidth, canvasHeight);
  canvas.parent('diagram-container');

  // Detail panel close handlers
  document.getElementById('close-detail').addEventListener('click', hideDetail);
  document.getElementById('detail-overlay').addEventListener('click', hideDetail);
}

function draw() {
  background(255);

  // Draw subsystem background regions first
  drawSubsystemRegions();

  // Draw space/ground divider
  drawDivider();

  // Draw connections (behind components)
  drawConnections();

  // Draw components
  for (const id in components) {
    drawComponent(components[id]);
  }

  // Draw hover highlight
  if (hoveredComponent) {
    const comp = components[hoveredComponent];
    if (comp) {
      const subsys = subsystemRegions[comp.subsystem];
      const borderColor = subsys ? subsys.color.border : colors.ground.border;
      noFill();
      stroke(borderColor);
      strokeWeight(3);
      rect(comp.x - 2, comp.y - 2, comp.w + 4, comp.h + 4, 8);
    }
  }
}

function drawSubsystemRegions() {
  for (const key in subsystemRegions) {
    const region = subsystemRegions[key];

    // Draw background
    fill(region.color.bg);
    stroke(region.color.border);
    strokeWeight(2);
    rect(region.x, region.y, region.w, region.h, 10);

    // Draw label
    noStroke();
    fill(region.color.text);
    textSize(11);
    textStyle(BOLD);
    textAlign(LEFT, TOP);
    text(region.name, region.x + 10, region.y + 8);
    textStyle(NORMAL);
  }
}

function drawDivider() {
  // Space/Ground divider line
  const y = 585;
  stroke('#9ca3af');
  strokeWeight(1);
  drawingContext.setLineDash([5, 5]);
  line(40, y, canvasWidth - 40, y);
  drawingContext.setLineDash([]);

  // Label
  noStroke();
  fill('#6b7280');
  textSize(11);
  textAlign(CENTER, CENTER);
  textStyle(NORMAL);

  // Draw label with background
  const labelText = 'Space / Ground';
  const labelWidth = textWidth(labelText) + 20;
  fill(255);
  rect(canvasWidth / 2 - labelWidth / 2, y - 10, labelWidth, 20);
  fill('#6b7280');
  text(labelText, canvasWidth / 2, y);
}

function drawConnections() {
  textSize(9);
  textAlign(CENTER, CENTER);

  for (const conn of connections) {
    const from = components[conn.from];
    const to = components[conn.to];
    if (!from || !to) continue;

    // Set line style
    if (conn.style === 'dashed') {
      drawingContext.setLineDash([4, 4]);
    } else {
      drawingContext.setLineDash([]);
    }

    // Set color based on type
    let lineColor;
    if (conn.type === 'power') {
      lineColor = colors.powerLine;
    } else if (conn.type === 'data') {
      lineColor = colors.dataLine;
    } else {
      lineColor = colors.rfLine;
    }

    stroke(lineColor);
    strokeWeight(2);
    noFill();

    // Draw orthogonal line with waypoints
    if (conn.waypoints && conn.waypoints.length > 0) {
      drawOrthogonalLine(from, to, conn.waypoints, lineColor, conn.bidir);
    } else {
      // Simple direct connection (for adjacent components)
      const fromPt = getConnectionPoint(from, to);
      const toPt = getConnectionPointWithGap(to, from);
      line(fromPt.x, fromPt.y, toPt.x, toPt.y);
      drawArrow(fromPt.x, fromPt.y, toPt.x, toPt.y, lineColor);
      if (conn.bidir) {
        drawArrow(toPt.x, toPt.y, fromPt.x, fromPt.y, lineColor);
      }
    }

    drawingContext.setLineDash([]);

    // Draw label
    if (conn.label) {
      let labelX, labelY;

      if (conn.waypoints && conn.waypoints.length > 0) {
        // Place label at midpoint of the path
        const allPoints = [getConnectionPoint(from, conn.waypoints[0]), ...conn.waypoints, getConnectionPoint(to, conn.waypoints[conn.waypoints.length - 1])];
        const midIndex = Math.floor(allPoints.length / 2);
        labelX = (allPoints[midIndex - 1].x + allPoints[midIndex].x) / 2;
        labelY = (allPoints[midIndex - 1].y + allPoints[midIndex].y) / 2;
      } else {
        const fromPt = getConnectionPoint(from, to);
        const toPt = getConnectionPoint(to, from);
        labelX = (fromPt.x + toPt.x) / 2;
        labelY = (fromPt.y + toPt.y) / 2;
      }

      // Draw background for label
      noStroke();
      const labelWidth = textWidth(conn.label) + 6;
      fill(255, 255, 255, 230);
      rect(labelX - labelWidth / 2, labelY - 7, labelWidth, 14, 2);

      // Draw label text
      fill(lineColor);
      textStyle(NORMAL);
      text(conn.label, labelX, labelY);
    }
  }
}

// Draw orthogonal line through waypoints
function drawOrthogonalLine(from, to, waypoints, lineColor, bidir) {
  // Get start point from source component
  const startPt = getConnectionPointToward(from, waypoints[0]);
  // Get end point to destination component (with gap for arrow visibility)
  const endPt = getConnectionPointTowardWithGap(to, waypoints[waypoints.length - 1]);

  // Build full path
  const path = [startPt, ...waypoints, endPt];

  // Draw line segments
  stroke(lineColor);
  strokeWeight(2);
  for (let i = 0; i < path.length - 1; i++) {
    line(path[i].x, path[i].y, path[i + 1].x, path[i + 1].y);
  }

  // Draw arrow at end
  const lastIdx = path.length - 1;
  drawArrow(path[lastIdx - 1].x, path[lastIdx - 1].y, path[lastIdx].x, path[lastIdx].y, lineColor);

  // Draw reverse arrow if bidirectional
  if (bidir) {
    drawArrow(path[1].x, path[1].y, path[0].x, path[0].y, lineColor);
  }
}

// Get connection point from component toward a target point
function getConnectionPointToward(comp, target) {
  const cx = comp.x + comp.w / 2;
  const cy = comp.y + comp.h / 2;

  const dx = target.x - cx;
  const dy = target.y - cy;

  // Determine which side to connect from
  if (Math.abs(dx) > Math.abs(dy)) {
    // Horizontal connection
    if (dx > 0) {
      return { x: comp.x + comp.w, y: cy };
    } else {
      return { x: comp.x, y: cy };
    }
  } else {
    // Vertical connection
    if (dy > 0) {
      return { x: cx, y: comp.y + comp.h };
    } else {
      return { x: cx, y: comp.y };
    }
  }
}

// Get connection point with gap offset (for arrow endpoints)
function getConnectionPointTowardWithGap(comp, target) {
  const cx = comp.x + comp.w / 2;
  const cy = comp.y + comp.h / 2;

  const dx = target.x - cx;
  const dy = target.y - cy;

  // Determine which side to connect to and offset by ARROW_GAP
  if (Math.abs(dx) > Math.abs(dy)) {
    // Horizontal connection
    if (dx > 0) {
      return { x: comp.x + comp.w + ARROW_GAP, y: cy };
    } else {
      return { x: comp.x - ARROW_GAP, y: cy };
    }
  } else {
    // Vertical connection
    if (dy > 0) {
      return { x: cx, y: comp.y + comp.h + ARROW_GAP };
    } else {
      return { x: cx, y: comp.y - ARROW_GAP };
    }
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

// Get connection point with gap offset (for arrow endpoint on target)
function getConnectionPointWithGap(to, from) {
  const fcx = from.x + from.w / 2;
  const fcy = from.y + from.h / 2;
  const tcx = to.x + to.w / 2;
  const tcy = to.y + to.h / 2;

  const dx = fcx - tcx;
  const dy = fcy - tcy;

  // Determine which side to connect to and offset by ARROW_GAP
  if (Math.abs(dx) > Math.abs(dy)) {
    // Horizontal connection
    if (dx > 0) {
      return { x: to.x + to.w + ARROW_GAP, y: tcy };
    } else {
      return { x: to.x - ARROW_GAP, y: tcy };
    }
  } else {
    // Vertical connection
    if (dy > 0) {
      return { x: tcx, y: to.y + to.h + ARROW_GAP };
    } else {
      return { x: tcx, y: to.y - ARROW_GAP };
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
  triangle(0, 0, -len, -len / 2, -len, len / 2);
  pop();
}

function drawComponent(comp) {
  const subsys = subsystemRegions[comp.subsystem];
  let bgColor, borderColor, textColor;

  if (comp.isGround) {
    bgColor = colors.ground.bg;
    borderColor = colors.ground.border;
    textColor = colors.ground.text;
  } else if (subsys) {
    // Use slightly lighter version for component background
    bgColor = '#ffffff';
    borderColor = subsys.color.border;
    textColor = subsys.color.text;
  } else {
    bgColor = '#ffffff';
    borderColor = '#9ca3af';
    textColor = '#374151';
  }

  // Background
  fill(bgColor);
  stroke(borderColor);
  strokeWeight(2);
  rect(comp.x, comp.y, comp.w, comp.h, 6);

  // Component name
  noStroke();
  fill(textColor);
  textAlign(CENTER, CENTER);
  textSize(11);
  textStyle(BOLD);

  const nameY = comp.subtitle ? comp.y + comp.h / 2 - 8 : comp.y + comp.h / 2;
  text(comp.name, comp.x + comp.w / 2, nameY);

  // Subtitle
  if (comp.subtitle) {
    textStyle(NORMAL);
    textSize(9);
    fill('#6b7280');
    text(comp.subtitle, comp.x + comp.w / 2, comp.y + comp.h / 2 + 8);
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

  const subsys = subsystemRegions[comp.subsystem];
  const borderColor = subsys ? subsys.color.border : colors.ground.border;

  title.textContent = comp.name;
  title.style.borderBottomColor = borderColor;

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
  canvasWidth = Math.min(780, container.offsetWidth - 20);
  resizeCanvas(canvasWidth, canvasHeight);
}
