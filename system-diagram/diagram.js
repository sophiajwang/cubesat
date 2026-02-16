// PhoneSat 3.0 System Diagram - Mermaid.js Version
// Component data for detail panels

// Subsystem colors (for detail panel styling)
const subsystemColors = {
  power: { border: '#f97316', text: '#c2410c' },
  compute: { border: '#3b82f6', text: '#1d4ed8' },
  sensors: { border: '#ec4899', text: '#be185d' },
  mechanical: { border: '#7c3aed', text: '#5b21b6' },
  comms: { border: '#22c55e', text: '#15803d' },
  ground: { border: '#9ca3af', text: '#4b5563' }
};

// Component data with specs (18 components + structure)
const componentData = {
  // POWER (3 components)
  battery: {
    id: 'battery',
    name: 'Battery Pack',
    subsystem: 'power',
    specs: {
      'Configuration': '2S4P (8 cells)',
      'Cell Type': 'Samsung INR18650-30Q',
      'Capacity': '12 Ah (12,000 mAh)',
      'Energy': '86 Wh',
      'Voltage': '7.2V nominal',
      'Mass': '384g (cells only)'
    },
    notes: 'Samsung 30Q cells provide 15A continuous discharge. 2S4P configuration balances voltage and capacity for mission requirements.'
  },
  protection: {
    id: 'protection',
    name: 'Protection (BQ29700)',
    subsystem: 'power',
    specs: {
      'Chip': 'TI BQ29700DSET',
      'Configuration': '2S protection',
      'UV Lockout': '2.5V per cell',
      'Functions': 'Undervoltage, overcurrent, short-circuit',
      'Interface': 'Analog sense lines'
    },
    notes: 'Hardware battery protection IC. Drives back-to-back MOSFETs for series disconnect on fault conditions.'
  },
  regulators: {
    id: 'regulators',
    name: 'Voltage Regulators',
    subsystem: 'power',
    specs: {
      '3.3V Output': 'TPS62A02 buck (~90% eff)',
      '5V Output': 'TPS62A01 buck (~90% eff)',
      '3.3V Load': 'MCU, LoRa, Flash, Sensors',
      '5V Load': 'Camera modules (2×)',
      'Input': '7.2V protected bus'
    },
    notes: 'High-efficiency switching regulators step down from protected 7.2V battery bus. 3.3V is primary logic rail.'
  },

  // COMPUTE / OBC (5 components)
  mcu: {
    id: 'mcu',
    name: 'Main MCU (STM32H7)',
    subsystem: 'compute',
    specs: {
      'Chip': 'STM32H743VIT6',
      'Core': 'Cortex-M7, 480 MHz',
      'RAM': '1 MB internal',
      'Features': 'HW JPEG encoder',
      'Interfaces': 'SPI×6, ADC×3, GPIO',
      'Power': '~200 mW active'
    },
    notes: 'Primary flight computer. Handles imaging, JPEG compression, packetization, scheduling, image selection, and thermal control.'
  },
  cam1: {
    id: 'cam1',
    name: 'Camera #1',
    subsystem: 'compute',
    specs: {
      'Module': 'ArduCAM IMX477 SPI',
      'Sensor': 'Sony IMX477 (12.3 MP)',
      'Lens': 'CS-mount f/1.4, all-glass',
      'Interface': 'SPI1 CS1',
      'Power': '5V rail'
    },
    notes: 'High-resolution Earth imaging camera with onboard MIPI→SPI bridge. CS-mount lens locked at infinity with Loctite 222.'
  },
  cam2: {
    id: 'cam2',
    name: 'Camera #2',
    subsystem: 'compute',
    specs: {
      'Module': 'ArduCAM IMX477 SPI',
      'Sensor': 'Sony IMX477 (12.3 MP)',
      'Lens': 'CS-mount f/1.4, all-glass',
      'Interface': 'SPI1 CS2',
      'Power': '5V rail'
    },
    notes: 'Redundant imaging camera. Shares SPI1 bus with Camera #1 using separate chip select.'
  },
  flash: {
    id: 'flash',
    name: 'SPI Flash',
    subsystem: 'compute',
    specs: {
      'Chip': 'Winbond W25Q128JVSIQ',
      'Capacity': '16 MB (128 Mbit)',
      'Interface': 'SPI2',
      'Voltage': '3.3V',
      'Temp Range': '-40°C to +85°C'
    },
    notes: 'Image buffer storage. Stores compressed images and telemetry packets for downlink. Industrial temp rating for space environment.'
  },
  watchdog: {
    id: 'watchdog',
    name: 'Watchdog (TPL5010)',
    subsystem: 'compute',
    specs: {
      'Chip': 'TI TPL5010DDCT',
      'Function': 'External watchdog timer',
      'Interface': 'GPIO (heartbeat in, reset out)',
      'Power': 'Nanopower (~35 nA)'
    },
    notes: 'Hardware watchdog provides system recovery if MCU hangs. MCU must send periodic heartbeat or TPL5010 triggers reset.'
  },

  // SENSORS / ADCS (3 components)
  magnets: {
    id: 'magnets',
    name: 'Magnets + Hysteresis Rods',
    subsystem: 'sensors',
    specs: {
      'Magnet': 'NdFeB N52, ~6×6×30 mm',
      'Dipole Moment': '~0.3 A·m²',
      'Hysteresis Rods': 'HyMu-80, 3× rods',
      'Function': 'B-field alignment + damping',
      'Connections': 'None (passive)'
    },
    notes: 'Passive magnetic ADCS. Permanent magnet aligns Z-axis with Earth field. Hysteresis rods on X/Y axes damp libration over hours-days.'
  },
  thermistors: {
    id: 'thermistors',
    name: 'Thermistors (×3)',
    subsystem: 'sensors',
    specs: {
      'Type': 'Murata NCP18XH103F03RB',
      'Resistance': '10kΩ NTC',
      'Locations': 'Battery, MCU, Structure',
      'Interface': 'ADC analog (voltage divider)',
      'Power': '3.3V pullup'
    },
    notes: 'Temperature monitoring for thermal management. MCU uses readings to control imaging schedule and heater activation (if present).'
  },
  sunsensors: {
    id: 'sunsensors',
    name: 'Sun Sensors (×6)',
    subsystem: 'sensors',
    specs: {
      'Type': 'Si photodiode (BPW34)',
      'Quantity': '6 (1 per face)',
      'Output': 'Coarse sun vector',
      'Interface': 'ADC analog',
      'Power': '3.3V bias'
    },
    notes: 'Coarse sun sensors on each CubeSat face. Used for imaging decisions—captures when sun-lit Earth face is visible.'
  },

  // MECHANICAL / SEPARATION (3 components)
  rbf: {
    id: 'rbf',
    name: 'RBF Switch',
    subsystem: 'mechanical',
    specs: {
      'Type': '2-pin header + flagged jumper',
      'Function': '1st power inhibit',
      'Location': 'Accessible through rail',
      'Operation': 'Pin pulled pre-launch'
    },
    notes: 'Remove Before Flight switch. First inhibit in power chain. Red flagged jumper ensures visibility during integration.'
  },
  sepswitches: {
    id: 'sepswitches',
    name: 'Separation Switches (×2)',
    subsystem: 'mechanical',
    specs: {
      'Type': 'Honeywell 1SM1-T or Omron D2F-01',
      'Function': '2nd power inhibit + detection',
      'Location': 'Rail-mounted',
      'Interface': 'Series power bus + GPIO input'
    },
    notes: 'Dual separation switches provide 2nd inhibit. Held closed by deployer mechanism, release on ejection. GPIO signals MCU for separation detection.'
  },
  antennadeploy: {
    id: 'antennadeploy',
    name: 'Antenna Deploy',
    subsystem: 'mechanical',
    specs: {
      'Mechanism': 'Nichrome burn-wire',
      'Wire': 'Nichrome 80, ~30 AWG',
      'Power': '7.2V raw (via MOSFET)',
      'Timer': '30-min delay post-separation',
      'Restraint': 'Nylon monofilament'
    },
    notes: 'Deployable antenna release. MCU fires MOSFET after 30-min CDS timer. Nichrome heats and melts nylon restraint holding spring steel elements.'
  },

  // COMMS (2 components)
  lora: {
    id: 'lora',
    name: 'LoRa Radio (SX1276)',
    subsystem: 'comms',
    specs: {
      'Module': 'HopeRF RFM96W',
      'Chip': 'Semtech SX1276',
      'Frequency': '437 MHz',
      'TX Power': '+20 dBm',
      'Modulation': 'LoRa SF9/SF10, 125 kHz BW',
      'Interface': 'SPI3'
    },
    notes: 'COTS LoRa transceiver for TinyGS compatibility. ~7% duty cycle during downlink passes. Sleep current is microamps.'
  },
  antenna: {
    id: 'antenna',
    name: 'Antenna System',
    subsystem: 'comms',
    specs: {
      'Type': 'Half-wave dipole',
      'Elements': 'Spring steel (measuring tape)',
      'Length': '2× 17 cm elements',
      'Frequency': '437 MHz',
      'Feed': '50Ω PCB trace',
      'Deploy': 'Burn-wire release'
    },
    notes: 'Deployable dipole antenna. Spring steel elements self-deploy when nylon restraint is released. Tuned for amateur 70cm band.'
  },

  // GROUND SEGMENT (2 components)
  tinygs: {
    id: 'tinygs',
    name: 'TinyGS Network',
    subsystem: 'ground',
    specs: {
      'Stations': '1,000+ active',
      'Coverage': 'Global (crowdsourced)',
      'Protocol': 'LoRa @ 437 MHz',
      'Direction': 'Downlink only',
      'Backend': 'MQTT aggregation'
    },
    notes: 'Primary ground segment. Stations auto-tune during predicted passes and upload packets to central backend for data reconstruction.'
  },
  commandstation: {
    id: 'commandstation',
    name: 'Command Station',
    subsystem: 'ground',
    specs: {
      'Antenna': 'UHF Yagi',
      'Radio': 'SDR (RTL-SDR or better)',
      'Direction': 'Uplink',
      'Purpose': 'Contingency commands only',
      'Frequency': '437 MHz'
    },
    notes: 'Dedicated uplink station for contingency commanding. Not used during nominal operations—satellite is fully autonomous.'
  },

  // STRUCTURE (for mechanical connection)
  structure: {
    id: 'structure',
    name: 'Structure',
    subsystem: 'mechanical',
    specs: {
      'Form Factor': '1U CubeSat',
      'Material': 'Al 6061-T6',
      'Compliance': 'CDS standard rails',
      'Mass': '~200g (frame only)',
      'Source': 'Commercial or custom machined'
    },
    notes: 'Standard 1U CubeSat frame with CDS-compliant rails. All components mount to structure. Magnets and hysteresis rods bonded/press-fit.'
  }
};

// Initialize Mermaid with click callback support
mermaid.initialize({
  startOnLoad: true,
  securityLevel: 'loose',
  flowchart: {
    curve: 'basis',
    useMaxWidth: true,
    htmlLabels: true
  },
  theme: 'base',
  themeVariables: {
    lineColor: '#666',
    primaryColor: '#ffffff',
    primaryBorderColor: '#9ca3af',
    primaryTextColor: '#111'
  }
});

// Global click handler for Mermaid nodes
window.nodeClick = function(nodeId) {
  const comp = componentData[nodeId];
  if (comp) {
    showDetail(comp);
  }
};

// Show detail panel for a component
function showDetail(comp) {
  const panel = document.getElementById('detail-panel');
  const overlay = document.getElementById('detail-overlay');
  const title = document.getElementById('detail-title');
  const content = document.getElementById('detail-content');

  const subsys = subsystemColors[comp.subsystem];
  const borderColor = subsys ? subsys.border : subsystemColors.ground.border;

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

// Hide detail panel
function hideDetail() {
  document.getElementById('detail-panel').style.display = 'none';
  document.getElementById('detail-overlay').style.display = 'none';
}

// Set up event listeners when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
  document.getElementById('close-detail').addEventListener('click', hideDetail);
  document.getElementById('detail-overlay').addEventListener('click', hideDetail);

  // Color arrowheads after Mermaid renders
  // Use MutationObserver to detect when SVG is inserted
  const container = document.getElementById('diagram-container');
  const observer = new MutationObserver(function(mutations) {
    mutations.forEach(function(mutation) {
      if (mutation.addedNodes.length) {
        colorArrowheads();
        observer.disconnect();
      }
    });
  });
  observer.observe(container, { childList: true, subtree: true });
});

// Color arrowheads and labels to match line colors
function colorArrowheads() {
  const svg = document.querySelector('#diagram-container svg');
  if (!svg) return;

  // Find all edge paths and their markers
  const edges = svg.querySelectorAll('.edge');
  edges.forEach(edge => {
    const path = edge.querySelector('path.path');
    if (!path) return;

    // Get the stroke color from the path's style
    const style = path.getAttribute('style') || '';
    const strokeMatch = style.match(/stroke:\s*(#[a-fA-F0-9]{6})/);
    if (!strokeMatch) return;
    const color = strokeMatch[1];

    // Color the arrowhead marker
    const markerId = path.getAttribute('marker-end');
    if (markerId) {
      const markerIdMatch = markerId.match(/url\(#([^)]+)\)/);
      if (markerIdMatch) {
        const marker = svg.querySelector('#' + markerIdMatch[1]);
        if (marker) {
          const markerPath = marker.querySelector('path');
          if (markerPath) {
            markerPath.setAttribute('fill', color);
            markerPath.setAttribute('stroke', color);
          }
        }
      }
    }

    // Color the edge label
    const label = edge.querySelector('.edgeLabel .edgeLabel');
    if (label) {
      label.style.color = color;
    }
    // Also try the span inside edgeLabel
    const labelSpan = edge.querySelector('.edgeLabel span');
    if (labelSpan) {
      labelSpan.style.color = color;
    }
  });

  // Clone markers so each edge can have its own colored marker
  cloneAndColorMarkers(svg);
}

// Clone markers for each edge to allow individual coloring
function cloneAndColorMarkers(svg) {
  const defs = svg.querySelector('defs');
  if (!defs) return;

  const edges = svg.querySelectorAll('.edge');
  let markerIndex = 0;

  edges.forEach(edge => {
    const path = edge.querySelector('path.path');
    if (!path) return;

    const style = path.getAttribute('style') || '';
    const strokeMatch = style.match(/stroke:\s*(#[a-fA-F0-9]{6})/);
    if (!strokeMatch) return;
    const color = strokeMatch[1];

    // Handle marker-end
    const markerEnd = path.getAttribute('marker-end');
    if (markerEnd) {
      const markerIdMatch = markerEnd.match(/url\(#([^)]+)\)/);
      if (markerIdMatch) {
        const originalMarker = svg.querySelector('#' + markerIdMatch[1]);
        if (originalMarker) {
          const newMarkerId = 'colored-marker-' + markerIndex++;
          const clonedMarker = originalMarker.cloneNode(true);
          clonedMarker.setAttribute('id', newMarkerId);
          const markerPath = clonedMarker.querySelector('path');
          if (markerPath) {
            markerPath.setAttribute('fill', color);
            markerPath.setAttribute('stroke', color);
          }
          defs.appendChild(clonedMarker);
          path.setAttribute('marker-end', 'url(#' + newMarkerId + ')');
        }
      }
    }

    // Handle marker-start (for bidirectional arrows)
    const markerStart = path.getAttribute('marker-start');
    if (markerStart) {
      const markerIdMatch = markerStart.match(/url\(#([^)]+)\)/);
      if (markerIdMatch) {
        const originalMarker = svg.querySelector('#' + markerIdMatch[1]);
        if (originalMarker) {
          const newMarkerId = 'colored-marker-' + markerIndex++;
          const clonedMarker = originalMarker.cloneNode(true);
          clonedMarker.setAttribute('id', newMarkerId);
          const markerPath = clonedMarker.querySelector('path');
          if (markerPath) {
            markerPath.setAttribute('fill', color);
            markerPath.setAttribute('stroke', color);
          }
          defs.appendChild(clonedMarker);
          path.setAttribute('marker-start', 'url(#' + newMarkerId + ')');
        }
      }
    }
  });
}
