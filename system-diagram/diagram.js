// PhoneSat 3.0 System Diagram - Mermaid.js Version
// Component data for detail panels

// Subsystem colors (for detail panel styling)
const subsystemColors = {
  power: { border: '#f97316', text: '#c2410c' },
  compute: { border: '#3b82f6', text: '#1d4ed8' },
  sensors: { border: '#ec4899', text: '#be185d' },
  comms: { border: '#22c55e', text: '#15803d' },
  ground: { border: '#9ca3af', text: '#4b5563' }
};

// Component data with specs
const componentData = {
  battery: {
    id: 'battery',
    name: 'Battery Pack',
    subsystem: 'power',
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
    subsystem: 'power',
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
    subsystem: 'compute',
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
    subsystem: 'compute',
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
    subsystem: 'compute',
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
    subsystem: 'comms',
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
    subsystem: 'comms',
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
    subsystem: 'sensors',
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
    subsystem: 'sensors',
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
    subsystem: 'comms',
    specs: {
      'Stations': '1,400+ active',
      'Coverage': 'Global (dense in Europe)',
      'Protocol': 'LoRa @ 437 MHz',
      'Backend': 'MQTT aggregation'
    },
    notes: 'Ground segment. Stations auto-tune during predicted passes and upload packets to central backend for fountain code reconstruction.'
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
