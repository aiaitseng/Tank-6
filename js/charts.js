export const COMBAT_AXES = [
  { key: 'firepower', label: '火力' },
  { key: 'protection', label: '防護' },
  { key: 'mobility', label: '機動力' },
  { key: 'electronics', label: '射控航電' },
  { key: 'logistics', label: '部署彈性' }
];

export const SERIES_STYLES = [
  {
    color: '#273e2f',
    fill: 'rgba(39, 62, 47, 0.18)',
    darkColor: '#67ab7d',
    darkFill: 'rgba(103, 171, 125, 0.20)',
    dash: [],
    dashSvg: 'none',
    pointStyle: 'circle',
    patternLabel: '實線'
  },
  {
    color: '#9c4a1a',
    fill: 'rgba(156, 74, 26, 0.16)',
    darkColor: '#e08b4f',
    darkFill: 'rgba(224, 139, 79, 0.18)',
    dash: [6, 4],
    dashSvg: '6 4',
    pointStyle: 'rect',
    patternLabel: '虛線'
  },
  {
    color: '#254e7a',
    fill: 'rgba(37, 78, 122, 0.16)',
    darkColor: '#69a2df',
    darkFill: 'rgba(105, 162, 223, 0.18)',
    dash: [2, 4],
    dashSvg: '2 4',
    pointStyle: 'triangle',
    patternLabel: '點線'
  }
];

let activeChartInstances = [];

export function destroyActiveCharts() {
  for (const instance of activeChartInstances) {
    try {
      instance.destroy();
    } catch {
      // Ignore cleanup errors
    }
  }
  activeChartInstances = [];
}

export function mountCompareRadarChart(canvasEl, tanksList, options = {}) {
  if (!canvasEl || !tanksList || tanksList.length === 0) return null;

  const ChartLib = window.Chart;
  if (!ChartLib) {
    return null;
  }

  const isDark = document.documentElement.classList.contains('dark');
  const styles = getComputedStyle(document.documentElement);
  const textPrimary = styles.getPropertyValue('--text-primary').trim() || (isDark ? '#f1efe9' : '#1a1b18');
  const textSecondary = styles.getPropertyValue('--text-secondary').trim() || (isDark ? '#c1bfb5' : '#53544d');
  const gridColor = isDark ? 'rgba(241, 239, 233, 0.14)' : 'rgba(26, 27, 24, 0.12)';
  const surfaceBg = styles.getPropertyValue('--bg-surface').trim() || (isDark ? '#1d201d' : '#ffffff');
  const borderColor = styles.getPropertyValue('--border-strong').trim() || (isDark ? '#454c43' : '#bfb7a5');

  const minScale = typeof options.minScale === 'number' ? options.minScale : 0;
  const showLegend = options.showLegend !== false;

  const datasets = tanksList.map((tank, index) => {
    const s = SERIES_STYLES[index % SERIES_STYLES.length];
    const stroke = isDark ? s.darkColor : s.color;
    const fill = isDark ? s.darkFill : s.fill;
    return {
      label: `${tank.nameZh}（${tank.countryZh}）`,
      data: COMBAT_AXES.map((axis) => tank.ratings[axis.key] || 0),
      backgroundColor: fill,
      borderColor: stroke,
      borderWidth: 2.5,
      borderDash: s.dash,
      pointBackgroundColor: stroke,
      pointBorderColor: surfaceBg,
      pointBorderWidth: 1.5,
      pointRadius: 4,
      pointHoverRadius: 6,
      pointStyle: s.pointStyle,
      fill: true
    };
  });

  const chart = new ChartLib(canvasEl.getContext('2d'), {
    type: 'radar',
    data: {
      labels: COMBAT_AXES.map((a) => a.label),
      datasets
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 240
      },
      interaction: {
        mode: 'index',
        intersect: false
      },
      scales: {
        r: {
          min: minScale,
          max: 100,
          beginAtZero: minScale === 0,
          ticks: {
            stepSize: minScale === 40 ? 15 : 20,
            color: textSecondary,
            backdropColor: 'transparent',
            font: {
              family: 'JetBrains Mono, monospace',
              size: 11
            }
          },
          grid: {
            color: gridColor
          },
          angleLines: {
            color: gridColor
          },
          pointLabels: {
            color: textPrimary,
            font: {
              family: 'Noto Sans TC, sans-serif',
              size: 13,
              weight: '600'
            },
            padding: 10
          }
        }
      },
      plugins: {
        legend: {
          display: showLegend,
          position: 'bottom',
          labels: {
            color: textPrimary,
            usePointStyle: true,
            boxWidth: 10,
            padding: 16,
            font: {
              family: 'Noto Sans TC, sans-serif',
              size: 12,
              weight: '600'
            }
          }
        },
        tooltip: {
          backgroundColor: isDark ? '#141614' : '#1a1b18',
          titleColor: '#ffffff',
          bodyColor: '#f1efe9',
          borderColor,
          borderWidth: 1,
          padding: 12,
          titleFont: {
            family: 'Noto Sans TC, sans-serif',
            size: 13,
            weight: '700'
          },
          bodyFont: {
            family: 'Noto Sans TC, sans-serif',
            size: 12
          },
          callbacks: {
            label(context) {
              return ` ${context.dataset.label}：${context.parsed.r} / 100`;
            }
          }
        }
      }
    }
  });

  activeChartInstances.push(chart);
  return chart;
}

export function createRadarChartSVG(tanksList) {
  const size = 320;
  const cx = size / 2;
  const cy = size / 2 + 8;
  const radius = 104;
  const levels = [25, 50, 75, 100];
  const angleOffset = -Math.PI / 2;

  const pointAt = (axisIdx, value) => {
    const angle = angleOffset + (axisIdx * 2 * Math.PI) / COMBAT_AXES.length;
    const r = (value / 100) * radius;
    return {
      x: (cx + r * Math.cos(angle)).toFixed(1),
      y: (cy + r * Math.sin(angle)).toFixed(1)
    };
  };

  const gridPolygons = levels
    .map((lvl) => {
      const pts = COMBAT_AXES.map((_, idx) => {
        const p = pointAt(idx, lvl);
        return `${p.x},${p.y}`;
      }).join(' ');
      return `<polygon points="${pts}" fill="none" stroke="var(--border-hairline)" stroke-width="1" />`;
    })
    .join('');

  const axisLines = COMBAT_AXES.map((axis, idx) => {
    const outer = pointAt(idx, 100);
    const labelPos = pointAt(idx, 121);
    return `
      <line x1="${cx}" y1="${cy}" x2="${outer.x}" y2="${outer.y}" stroke="var(--border-hairline)" stroke-width="1" />
      <text x="${labelPos.x}" y="${labelPos.y}" text-anchor="middle" dominant-baseline="middle" fill="var(--text-secondary)" font-size="12" font-weight="600">${axis.label}</text>
    `;
  }).join('');

  const isDark = document.documentElement.classList.contains('dark');

  const dataPolygons = tanksList
    .map((tank, index) => {
      const style = SERIES_STYLES[index % SERIES_STYLES.length];
      const stroke = isDark ? style.darkColor : style.color;
      const pts = COMBAT_AXES.map((axis, idx) => {
        const val = tank.ratings[axis.key] || 50;
        const p = pointAt(idx, val);
        return `${p.x},${p.y}`;
      }).join(' ');

      const dots = COMBAT_AXES.map((axis, idx) => {
        const val = tank.ratings[axis.key] || 50;
        const p = pointAt(idx, val);
        return `<circle cx="${p.x}" cy="${p.y}" r="3.5" fill="${stroke}" />`;
      }).join('');

      return `
        <polygon points="${pts}" fill="${stroke}" fill-opacity="0.14" stroke="${stroke}" stroke-width="2.2" stroke-dasharray="${style.dashSvg}" />
        ${dots}
      `;
    })
    .join('');

  return `
    <svg viewBox="0 0 ${size} ${size}" width="100%" height="auto" role="img" aria-label="主力戰車五維技術指標雷達圖">
      ${gridPolygons}
      ${axisLines}
      ${dataPolygons}
    </svg>
  `;
}

export function createDimensionDiagramSVG(tank) {
  return `
    <svg viewBox="0 0 360 150" width="100%" height="auto" role="img" aria-label="${tank.nameZh} 車體尺度示意圖">
      <rect x="44" y="42" width="210" height="58" rx="4" fill="var(--bg-surface-subtle)" stroke="var(--border-strong)" stroke-width="1.5" />
      <rect x="92" y="24" width="104" height="28" rx="3" fill="var(--bg-surface-muted)" stroke="var(--border-strong)" stroke-width="1.5" />
      <line x1="196" y1="36" x2="322" y2="36" stroke="var(--text-primary)" stroke-width="4" stroke-linecap="round" />
      <line x1="44" y1="120" x2="322" y2="120" stroke="var(--accent-secondary)" stroke-width="1.2" />
      <line x1="44" y1="114" x2="44" y2="126" stroke="var(--accent-secondary)" stroke-width="1.2" />
      <line x1="322" y1="114" x2="322" y2="126" stroke="var(--accent-secondary)" stroke-width="1.2" />
      <text x="183" y="138" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-mono)" font-size="11.5">含砲管全長 ${tank.lengthM.toFixed(2)} m</text>
      <line x1="22" y1="24" x2="22" y2="100" stroke="var(--accent-primary)" stroke-width="1.2" />
      <line x1="16" y1="24" x2="28" y2="24" stroke="var(--accent-primary)" stroke-width="1.2" />
      <line x1="16" y1="100" x2="28" y2="100" stroke="var(--accent-primary)" stroke-width="1.2" />
      <text x="14" y="62" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-mono)" font-size="11" transform="rotate(-90 14 62)">高 ${tank.heightM.toFixed(2)} m</text>
      <text x="149" y="76" text-anchor="middle" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="11">車寬 ${tank.widthM.toFixed(2)} m · ${tank.weightTons.toFixed(1)} t</text>
    </svg>
  `;
}

export function createFallbackTankSVG() {
  return `
    <svg width="72" height="36" viewBox="0 0 120 60" fill="none" aria-hidden="true">
      <rect x="14" y="30" width="76" height="18" rx="4" stroke="currentColor" stroke-width="2" />
      <rect x="30" y="16" width="38" height="14" rx="2" stroke="currentColor" stroke-width="2" />
      <line x1="68" y1="22" x2="110" y2="22" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
      <circle cx="24" cy="48" r="5" stroke="currentColor" stroke-width="2" />
      <circle cx="40" cy="48" r="5" stroke="currentColor" stroke-width="2" />
      <circle cx="56" cy="48" r="5" stroke="currentColor" stroke-width="2" />
      <circle cx="72" cy="48" r="5" stroke="currentColor" stroke-width="2" />
      <circle cx="84" cy="48" r="5" stroke="currentColor" stroke-width="2" />
    </svg>
  `;
}

export function createArmorCrossSectionSVG(tank, profile) {
  if (!profile || !Array.isArray(profile.layers) || profile.layers.length === 0) return '';

  const layers = profile.layers;
  const widthMap = {
    outer: 92,
    core: 158,
    backing: 96,
    spall: 54
  };

  const totalLayersWidth = layers.reduce((acc, l) => acc + (widthMap[l.kind] || 96), 0);
  const startX = 128;
  const scale = Math.min(1, 430 / totalLayersWidth);
  const gap = 6;

  let cursorX = startX;
  const rectsSvg = layers
    .map((layer, idx) => {
      const w = Math.round((widthMap[layer.kind] || 96) * scale);
      const x = cursorX;
      cursorX += w + gap;

      const fillUrl =
        layer.kind === 'outer'
          ? 'url(#armorPatOuter)'
          : layer.kind === 'core'
            ? 'url(#armorPatCore)'
            : layer.kind === 'backing'
              ? 'url(#armorPatBacking)'
              : 'url(#armorPatSpall)';

      const strokeCol =
        layer.kind === 'core'
          ? 'var(--accent-secondary)'
          : layer.kind === 'outer'
            ? 'var(--accent-primary)'
            : 'var(--border-strong)';

      const shortTitle = layer.title.length > 9 ? `${layer.title.slice(0, 8)}…` : layer.title;
      const centerX = x + w / 2;

      return `
        <g>
          <rect x="${x}" y="42" width="${w}" height="122" rx="3" fill="${fillUrl}" stroke="${strokeCol}" stroke-width="1.6" />
          <text x="${centerX}" y="66" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-mono)" font-size="11" font-weight="700">0${idx + 1}</text>
          <text x="${centerX}" y="184" text-anchor="middle" fill="var(--text-primary)" font-size="11" font-weight="600">${shortTitle}</text>
          <line x1="${x + 4}" y1="169" x2="${x + w - 4}" y2="169" stroke="${strokeCol}" stroke-width="1.2" />
        </g>
      `;
    })
    .join('');

  const crewStartX = cursorX + 12;

  return `
    <svg viewBox="0 0 700 210" width="100%" height="auto" role="img" aria-label="${tank.nameZh} 複合裝甲結構剖面示意圖">
      <defs>
        <pattern id="armorPatOuter" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="10" height="10" fill="var(--bg-surface-muted)" />
          <line x1="0" y1="0" x2="0" y2="10" stroke="var(--accent-primary)" stroke-width="2" stroke-opacity="0.35" />
        </pattern>
        <pattern id="armorPatCore" width="14" height="14" patternUnits="userSpaceOnUse">
          <rect width="14" height="14" fill="var(--bg-surface-subtle)" />
          <path d="M 14 0 L 0 0 0 14" fill="none" stroke="var(--accent-secondary)" stroke-width="1.2" stroke-opacity="0.38" />
          <circle cx="7" cy="7" r="1.5" fill="var(--accent-secondary)" fill-opacity="0.45" />
        </pattern>
        <pattern id="armorPatBacking" width="8" height="8" patternUnits="userSpaceOnUse">
          <rect width="8" height="8" fill="var(--bg-surface-muted)" />
        </pattern>
        <pattern id="armorPatSpall" width="6" height="6" patternUnits="userSpaceOnUse">
          <rect width="6" height="6" fill="var(--bg-surface)" />
          <circle cx="3" cy="3" r="1" fill="var(--text-muted)" fill-opacity="0.45" />
        </pattern>
      </defs>

      <!-- Incoming threat direction -->
      <line x1="18" y1="103" x2="104" y2="103" stroke="var(--accent-secondary)" stroke-width="2.2" />
      <polygon points="116,103 102,96 102,110" fill="var(--accent-secondary)" />
      <text x="62" y="84" text-anchor="middle" fill="var(--accent-secondary)" font-size="11.5" font-weight="700">來襲彈藥衝擊方向</text>
      <text x="62" y="124" text-anchor="middle" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5">APFSDS / HEAT</text>

      <!-- Armor Stack -->
      ${rectsSvg}

      <!-- Interior Crew Compartment -->
      <line x1="${crewStartX}" y1="30" x2="${crewStartX}" y2="174" stroke="var(--border-strong)" stroke-width="1.5" stroke-dasharray="4 3" />
      <text x="${crewStartX + 14}" y="96" fill="var(--text-primary)" font-size="12" font-weight="700">車體內部</text>
      <text x="${crewStartX + 14}" y="114" fill="var(--text-secondary)" font-size="11">乘員／砲塔核心艙</text>
      <text x="${crewStartX + 14}" y="132" fill="var(--text-muted)" font-size="10.5">（受保護區）</text>
    </svg>
  `;
}

