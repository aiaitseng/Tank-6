import { COUNTRIES, GENERATIONS, TANKS } from './data.js';
import { ARMOR_PROFILES } from './armorData.js';
import {
  detectEngineProfile,
  getAudioState,
  getRpmTargetValue,
  playMainGunShot,
  setEngineRpm,
  setMasterVolume,
  setMuted,
  startAudioVisualizer,
  startEngineAudio,
  stopAudioVisualizer,
  stopEngineAudio
} from './audio.js';
import {
  COMBAT_AXES,
  SERIES_STYLES,
  createArmorCrossSectionSVG,
  createDimensionDiagramSVG,
  createFallbackTankSVG,
  createRadarChartSVG,
  destroyActiveCharts,
  mountCompareRadarChart
} from './charts.js';
import { createTank3DViewer } from './tank3d.js';
import { createBattleSimulation } from './battleSim.js';

let active3DViewer = null;
let activeBattleSim = null;

function cleanupActiveSimulations() {
  if (active3DViewer) {
    try {
      active3DViewer.dispose();
    } catch {
      // Ignore cleanup errors
    }
    active3DViewer = null;
  }
  if (activeBattleSim) {
    try {
      activeBattleSim.stop();
    } catch {
      // Ignore cleanup errors
    }
    activeBattleSim = null;
  }
}

const STORAGE_COMPARE_KEY = 'world_mbt_compare_ids_v1';
const STORAGE_THEME_KEY = 'world_mbt_theme_v1';

const state = {
  search: '',
  country: 'all',
  region: 'all',
  generation: 'all',
  autoloader: 'all',
  sortBy: 'default',
  viewMode: 'grid',
  spotlightIndex: 0,
  radarMinScale: 0,
  userClearedCompare: false,
  compareIds: loadCompareIds()
};

function loadCompareIds() {
  try {
    const raw = localStorage.getItem(STORAGE_COMPARE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id) => TANKS.some((t) => t.id === id)).slice(0, 3);
  } catch {
    return [];
  }
}

function saveCompareIds() {
  try {
    localStorage.setItem(STORAGE_COMPARE_KEY, JSON.stringify(state.compareIds));
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getTankById(id) {
  return TANKS.find((t) => t.id === id) || null;
}

function getCountryById(id) {
  return COUNTRIES.find((c) => c.id === id) || null;
}

function applySavedTheme() {
  let saved = 'light';
  try {
    saved = localStorage.getItem(STORAGE_THEME_KEY) || 'light';
  } catch {
    saved = 'light';
  }
  const isDark = saved === 'dark';
  document.documentElement.classList.toggle('dark', isDark);
  updateThemeButtonLabels(isDark);
}

function toggleTheme() {
  const isDark = !document.documentElement.classList.contains('dark');
  document.documentElement.classList.toggle('dark', isDark);
  try {
    localStorage.setItem(STORAGE_THEME_KEY, isDark ? 'dark' : 'light');
  } catch {
    // Ignore
  }
  updateThemeButtonLabels(isDark);
  renderCurrentRoute(false);
}

function updateThemeButtonLabels(isDark) {
  const footerBtn = document.getElementById('footer-theme-btn');
  if (footerBtn) {
    footerBtn.textContent = isDark ? '切換日間檔案模式' : '切換夜間圖紙模式';
  }
}

function toggleCompareTank(tankId) {
  state.userClearedCompare = false;
  const idx = state.compareIds.indexOf(tankId);
  if (idx !== -1) {
    state.compareIds.splice(idx, 1);
  } else {
    if (state.compareIds.length >= 3) {
      state.compareIds.shift();
    }
    state.compareIds.push(tankId);
  }
  saveCompareIds();
  updateCompareChrome();
  renderCurrentRoute(false);
}

function clearCompareTanks() {
  state.userClearedCompare = true;
  state.compareIds = [];
  saveCompareIds();
  updateCompareChrome();
  renderCurrentRoute(false);
}

function updateCompareChrome() {
  const countEl = document.getElementById('header-compare-count');
  if (countEl) {
    countEl.textContent = String(state.compareIds.length);
  }

  const tray = document.getElementById('compare-tray');
  const trayItems = document.getElementById('compare-tray-items');
  if (!tray || !trayItems) return;

  const currentHash = window.location.hash || '#/';
  const isCompareRoute = currentHash.startsWith('#/compare');

  if (state.compareIds.length === 0 || isCompareRoute) {
    tray.classList.add('hidden');
    return;
  }

  tray.classList.remove('hidden');
  trayItems.innerHTML = state.compareIds
    .map((id) => {
      const tank = getTankById(id);
      if (!tank) return '';
      return `
        <span class="tray-chip-item">
          <a href="#/tank/${escapeHtml(tank.id)}" style="color:inherit;text-decoration:none;font-weight:600;">${escapeHtml(tank.nameZh)}</a>
          <button type="button" class="tray-remove-btn" data-remove-compare="${escapeHtml(tank.id)}" aria-label="移除 ${escapeHtml(tank.nameZh)}">移除</button>
        </span>
      `;
    })
    .join('');

  trayItems.querySelectorAll('[data-remove-compare]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-remove-compare');
      if (id) toggleCompareTank(id);
    });
  });
}

function parseRoute() {
  const rawHash = window.location.hash || '#/';
  const cleaned = rawHash.replace(/^#/, '');
  if (cleaned === '' || cleaned === '/' || cleaned.startsWith('/tanks')) {
    return { name: 'tanks', param: null };
  }
  if (cleaned.startsWith('/tank/')) {
    return { name: 'dossier', param: decodeURIComponent(cleaned.slice(6)) };
  }
  if (cleaned.startsWith('/countries')) {
    return { name: 'countries', param: null };
  }
  if (cleaned.startsWith('/timeline')) {
    return { name: 'timeline', param: null };
  }
  if (cleaned.startsWith('/compare')) {
    return { name: 'compare', param: null };
  }
  return { name: 'tanks', param: null };
}

function updateActiveNav(routeName) {
  const targetRoute = routeName === 'dossier' ? 'tanks' : routeName;
  document.querySelectorAll('.nav-link, .mobile-nav-link').forEach((link) => {
    const r = link.getAttribute('data-route');
    link.classList.toggle('is-active', r === targetRoute);
  });
}

function getFilteredTanks() {
  const query = state.search.trim().toLowerCase();
  const list = TANKS.filter((tank) => {
    if (state.country !== 'all' && tank.countryId !== state.country) return false;
    if (state.region !== 'all' && tank.regionZh !== state.region) return false;
    if (state.generation !== 'all' && tank.generation !== state.generation) return false;
    if (state.autoloader === 'auto' && !tank.autoloader) return false;
    if (state.autoloader === 'manual' && tank.autoloader) return false;
    if (query) {
      const hay = [
        tank.nameZh,
        tank.nameEn,
        tank.designation,
        tank.countryZh,
        tank.mainGun,
        tank.manufacturer,
        tank.armorType,
        tank.engine
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  const sorted = [...list];
  if (state.sortBy === 'year-desc') {
    sorted.sort((a, b) => b.serviceYear - a.serviceYear);
  } else if (state.sortBy === 'weight-desc') {
    sorted.sort((a, b) => b.weightTons - a.weightTons);
  } else if (state.sortBy === 'weight-asc') {
    sorted.sort((a, b) => a.weightTons - b.weightTons);
  } else if (state.sortBy === 'hp-desc') {
    sorted.sort((a, b) => b.horsepower - a.horsepower);
  } else if (state.sortBy === 'ptw-desc') {
    sorted.sort((a, b) => b.powerToWeight - a.powerToWeight);
  }
  return sorted;
}

function buildImageTag(src, alt, eager = false) {
  return `
    <img
      src="${escapeHtml(src)}"
      alt="${escapeHtml(alt)}"
      referrerpolicy="no-referrer"
      loading="${eager ? 'eager' : 'lazy'}"
      onerror="this.style.display='none'; if (this.nextElementSibling) { this.nextElementSibling.classList.remove('hidden'); }"
    />
    <div class="tank-media-fallback hidden">
      ${createFallbackTankSVG()}
      <span>${escapeHtml(alt)}</span>
    </div>
  `;
}

function renderCatalogView() {
  const root = document.getElementById('app-root');
  const spotlightCandidates = [
    getTankById('leopard-2a7v'),
    getTankById('m1a2-sepv3'),
    getTankById('k2-black-panther'),
    getTankById('type-10'),
    getTankById('m1a2t-abrams'),
    getTankById('merkava-mk4m')
  ].filter(Boolean);

  const spotlight = spotlightCandidates[state.spotlightIndex % spotlightCandidates.length] || TANKS[0];
  const filtered = getFilteredTanks();
  const regions = [...new Set(COUNTRIES.map((c) => c.regionZh))];

  const cardsHtml =
    filtered.length === 0
      ? `
        <div class="empty-state">
          <p style="margin:0 0 16px;font-size:1.05rem;">找不到符合目前篩選條件的主力戰車機體。</p>
          <button type="button" id="empty-reset-btn" class="btn btn-secondary">重設所有篩選條件</button>
        </div>
      `
      : state.viewMode === 'table'
        ? renderSpecTableHtml(filtered)
        : `
          <div class="tank-grid">
            ${filtered.map((tank) => renderTankCardHtml(tank)).join('')}
          </div>
        `;

  root.innerHTML = `
    <section class="hero-split" aria-label="資料庫導覽精選">
      <div class="hero-copy-panel">
        <div>
          <p class="hero-kicker">
            <span>全球陸戰裝甲檔案庫</span>
            <span aria-hidden="true">·</span>
            <span>${COUNTRIES.length} 國家與地區</span>
            <span aria-hidden="true">·</span>
            <span>${TANKS.length} 款收錄機體</span>
          </p>
          <h1 class="hero-title">世界主力戰車機體技術資料庫</h1>
          <p class="hero-lead">
            系統化彙整當代與冷戰經典主力戰車（MBT）之火力構型、複合與主動防護架構、動力推重比及戰術設計哲學。所有圖資與參數皆以純靜態架構收錄，支援即時多維篩選與並列規格對比。
          </p>
        </div>
        <div class="hero-actions">
          <a href="#catalog-toolbar" id="scroll-catalog-btn" class="btn btn-primary">瀏覽完整機體目錄</a>
          <a href="#/compare" class="btn btn-secondary">進入並列規格對比</a>
          <button type="button" id="cycle-spotlight-btn" class="btn btn-ghost">切換精選圖鑑</button>
        </div>
      </div>

      <article class="hero-spotlight">
        ${buildImageTag(spotlight.image, spotlight.nameZh, true)}
        <div class="hero-scrim">
          <div class="hero-spotlight-meta">
            <span>焦點檔案</span>
            <span aria-hidden="true">·</span>
            <span>${escapeHtml(spotlight.countryZh)}</span>
            <span aria-hidden="true">·</span>
            <span>${escapeHtml(spotlight.generationLabel)}</span>
          </div>
          <h2 class="hero-spotlight-title">${escapeHtml(spotlight.nameZh)}</h2>
          <p class="hero-spotlight-desc">${escapeHtml(spotlight.summary)}</p>
          <a href="#/tank/${escapeHtml(spotlight.id)}" class="hero-spotlight-link">閱讀完整技術檔案 →</a>
        </div>
      </article>
    </section>

    <section class="kpi-strip" aria-label="資料庫統計摘要">
      <div class="kpi-cell">
        <div class="kpi-value">${TANKS.length}</div>
        <div class="kpi-label">收錄主力戰車機體檔案</div>
      </div>
      <div class="kpi-cell">
        <div class="kpi-value">${COUNTRIES.length}</div>
        <div class="kpi-label">涵蓋研製國家與地區資料夾</div>
      </div>
      <div class="kpi-cell">
        <div class="kpi-value">105–130 mm</div>
        <div class="kpi-label">主砲口徑與線膛／滑膛光譜</div>
      </div>
      <div class="kpi-cell">
        <div class="kpi-value">1978–2027</div>
        <div class="kpi-label">橫跨第二至第四代現役演化</div>
      </div>
    </section>

    <section id="catalog-toolbar" class="workspace-toolbar" aria-label="資料庫檢索與篩選工具列">
      <div class="toolbar-top-row">
        <div class="field-group">
          <label class="field-label" for="search-input">關鍵字檢索（型號、國家、主砲、製造商）</label>
          <input
            id="search-input"
            class="text-input"
            type="search"
            placeholder="例如：豹 2、125mm、艾布蘭、自動裝彈..."
            value="${escapeHtml(state.search)}"
          />
        </div>

        <div class="field-group">
          <label class="field-label" for="country-select">研製國家／地區</label>
          <select id="country-select" class="select-input">
            <option value="all">全部國家與地區 (${COUNTRIES.length})</option>
            ${COUNTRIES.map((c) => {
              const count = TANKS.filter((t) => t.countryId === c.id).length;
              return `<option value="${escapeHtml(c.id)}" ${state.country === c.id ? 'selected' : ''}>${escapeHtml(c.nameZh)} (${count})</option>`;
            }).join('')}
          </select>
        </div>

        <div class="field-group">
          <label class="field-label" for="region-select">戰略區域</label>
          <select id="region-select" class="select-input">
            <option value="all">全部區域</option>
            ${regions
              .map(
                (r) => `<option value="${escapeHtml(r)}" ${state.region === r ? 'selected' : ''}>${escapeHtml(r)}</option>`
              )
              .join('')}
          </select>
        </div>

        <div class="field-group">
          <label class="field-label" for="sort-select">排序方式</label>
          <select id="sort-select" class="select-input">
            <option value="default" ${state.sortBy === 'default' ? 'selected' : ''}>預設檔案順序</option>
            <option value="year-desc" ${state.sortBy === 'year-desc' ? 'selected' : ''}>服役年份（新至舊）</option>
            <option value="weight-desc" ${state.sortBy === 'weight-desc' ? 'selected' : ''}>戰鬥全重（重至輕）</option>
            <option value="weight-asc" ${state.sortBy === 'weight-asc' ? 'selected' : ''}>戰鬥全重（輕至重）</option>
            <option value="hp-desc" ${state.sortBy === 'hp-desc' ? 'selected' : ''}>引擎馬力（高至低）</option>
            <option value="ptw-desc" ${state.sortBy === 'ptw-desc' ? 'selected' : ''}>推重比（高至低）</option>
          </select>
        </div>
      </div>

      <div class="toolbar-bottom-row">
        <div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;">
          <div class="segmented-control" role="group" aria-label="戰車世代篩選">
            <button type="button" class="seg-btn ${state.generation === 'all' ? 'is-active' : ''}" data-gen="all">全部世代</button>
            ${GENERATIONS.map(
              (g) =>
                `<button type="button" class="seg-btn ${state.generation === g.id ? 'is-active' : ''}" data-gen="${escapeHtml(g.id)}">${escapeHtml(g.label)}</button>`
            ).join('')}
          </div>

          <div class="segmented-control" role="group" aria-label="裝填方式篩選">
            <button type="button" class="seg-btn ${state.autoloader === 'all' ? 'is-active' : ''}" data-loader="all">不限裝填</button>
            <button type="button" class="seg-btn ${state.autoloader === 'auto' ? 'is-active' : ''}" data-loader="auto">自動裝彈機</button>
            <button type="button" class="seg-btn ${state.autoloader === 'manual' ? 'is-active' : ''}" data-loader="manual">人工裝填</button>
          </div>
        </div>

        <div class="toolbar-meta-actions">
          <span class="result-count-text">顯示 <strong class="tabular-nums">${filtered.length}</strong> / ${TANKS.length} 款機體</span>
          <div class="segmented-control" role="group" aria-label="檢視模式切換">
            <button type="button" class="seg-btn ${state.viewMode === 'grid' ? 'is-active' : ''}" data-view="grid">圖鑑網格</button>
            <button type="button" class="seg-btn ${state.viewMode === 'table' ? 'is-active' : ''}" data-view="table">參數總表</button>
          </div>
          <button type="button" id="toolbar-theme-btn" class="btn btn-ghost">
            ${document.documentElement.classList.contains('dark') ? '日間模式' : '夜間圖紙'}
          </button>
          ${
            hasActiveFilters()
              ? `<button type="button" id="reset-filters-btn" class="btn btn-ghost">重設條件</button>`
              : ''
          }
        </div>
      </div>
    </section>

    <section aria-label="主力戰車檢索結果">
      ${cardsHtml}
    </section>
  `;

  bindCatalogEvents();
}

function hasActiveFilters() {
  return (
    state.search.trim() !== '' ||
    state.country !== 'all' ||
    state.region !== 'all' ||
    state.generation !== 'all' ||
    state.autoloader !== 'all' ||
    state.sortBy !== 'default'
  );
}

function resetFilters() {
  state.search = '';
  state.country = 'all';
  state.region = 'all';
  state.generation = 'all';
  state.autoloader = 'all';
  state.sortBy = 'default';
  renderCatalogView();
}

function renderTankCardHtml(tank) {
  const isSelected = state.compareIds.includes(tank.id);
  return `
    <article class="tank-card">
      <a href="#/tank/${escapeHtml(tank.id)}" class="tank-media" aria-label="檢視 ${escapeHtml(tank.nameZh)} 詳細技術檔案">
        ${buildImageTag(tank.image, tank.nameZh)}
      </a>
      <div class="tank-card-body">
        <div>
          <div class="tank-meta-line">
            <span>${escapeHtml(tank.countryZh)}</span>
            <span aria-hidden="true">·</span>
            <span>${escapeHtml(tank.generationLabel)}</span>
            <span aria-hidden="true">·</span>
            <span>${escapeHtml(tank.status)}</span>
          </div>
          <h3 class="tank-card-title">${escapeHtml(tank.nameZh)}</h3>
          <div class="tank-card-en">${escapeHtml(tank.nameEn)} · ${tank.serviceYear} 年</div>
        </div>

        <p class="tank-card-summary">${escapeHtml(tank.summary)}</p>

        <div class="tank-spec-strip">
          <div>
            <div class="mini-spec-label">主砲口徑</div>
            <div class="mini-spec-value">${tank.caliberMm} mm</div>
          </div>
          <div>
            <div class="mini-spec-label">戰鬥全重</div>
            <div class="mini-spec-value">${tank.weightTons.toFixed(1)} t</div>
          </div>
          <div>
            <div class="mini-spec-label">動力輸出</div>
            <div class="mini-spec-value">${tank.horsepower} hp</div>
          </div>
        </div>

        <div class="tank-card-actions">
          <a href="#/tank/${escapeHtml(tank.id)}" class="btn btn-secondary">檢視完整檔案</a>
          <button
            type="button"
            class="btn ${isSelected ? 'btn-selected' : 'btn-ghost'}"
            data-toggle-compare="${escapeHtml(tank.id)}"
          >
            ${isSelected ? '已選取對比' : '+ 加入對比'}
          </button>
        </div>
      </div>
    </article>
  `;
}

function renderSpecTableHtml(tanks) {
  return `
    <div class="spec-table-wrap">
      <table class="spec-table">
        <thead>
          <tr>
            <th>機體型號</th>
            <th>國家／地區</th>
            <th>世代</th>
            <th>主砲規格</th>
            <th>裝填</th>
            <th>全重 (t)</th>
            <th>馬力 (hp)</th>
            <th>極速 (km/h)</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          ${tanks
            .map((t) => {
              const isSelected = state.compareIds.includes(t.id);
              return `
                <tr>
                  <td>
                    <a href="#/tank/${escapeHtml(t.id)}" class="table-tank-link">${escapeHtml(t.nameZh)}</a>
                    <div style="font-size:0.75rem;color:var(--text-muted);">${escapeHtml(t.nameEn)}</div>
                  </td>
                  <td>${escapeHtml(t.countryZh)}</td>
                  <td>${escapeHtml(t.generationLabel)}</td>
                  <td>${escapeHtml(t.mainGun)}</td>
                  <td>${t.autoloader ? '自動' : '人工'} (${t.crew}人)</td>
                  <td class="tabular-nums">${t.weightTons.toFixed(1)}</td>
                  <td class="tabular-nums">${t.horsepower}</td>
                  <td class="tabular-nums">${t.maxSpeedKmh}</td>
                  <td>
                    <button
                      type="button"
                      class="btn ${isSelected ? 'btn-selected' : 'btn-ghost'}"
                      style="min-height:34px;padding:4px 10px;font-size:0.78rem;"
                      data-toggle-compare="${escapeHtml(t.id)}"
                    >
                      ${isSelected ? '已加入' : '對比'}
                    </button>
                  </td>
                </tr>
              `;
            })
            .join('')}
        </tbody>
      </table>
    </div>
  `;
}

function bindCatalogEvents() {
  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const pos = e.target.selectionStart;
      state.search = e.target.value;
      renderCatalogView();
      const nextInput = document.getElementById('search-input');
      if (nextInput) {
        nextInput.focus();
        if (typeof pos === 'number') nextInput.setSelectionRange(pos, pos);
      }
    });
  }

  const countrySel = document.getElementById('country-select');
  if (countrySel) {
    countrySel.addEventListener('change', (e) => {
      state.country = e.target.value;
      renderCatalogView();
    });
  }

  const regionSel = document.getElementById('region-select');
  if (regionSel) {
    regionSel.addEventListener('change', (e) => {
      state.region = e.target.value;
      renderCatalogView();
    });
  }

  const sortSel = document.getElementById('sort-select');
  if (sortSel) {
    sortSel.addEventListener('change', (e) => {
      state.sortBy = e.target.value;
      renderCatalogView();
    });
  }

  document.querySelectorAll('[data-gen]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.generation = btn.getAttribute('data-gen') || 'all';
      renderCatalogView();
    });
  });

  document.querySelectorAll('[data-loader]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.autoloader = btn.getAttribute('data-loader') || 'all';
      renderCatalogView();
    });
  });

  document.querySelectorAll('[data-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.viewMode = btn.getAttribute('data-view') || 'grid';
      renderCatalogView();
    });
  });

  const cycleBtn = document.getElementById('cycle-spotlight-btn');
  if (cycleBtn) {
    cycleBtn.addEventListener('click', () => {
      state.spotlightIndex += 1;
      renderCatalogView();
    });
  }

  const scrollBtn = document.getElementById('scroll-catalog-btn');
  if (scrollBtn) {
    scrollBtn.addEventListener('click', (e) => {
      e.preventDefault();
      document.getElementById('catalog-toolbar')?.scrollIntoView({ behavior: 'smooth' });
    });
  }

  const themeBtn = document.getElementById('toolbar-theme-btn');
  if (themeBtn) {
    themeBtn.addEventListener('click', toggleTheme);
  }

  const resetBtn = document.getElementById('reset-filters-btn');
  if (resetBtn) resetBtn.addEventListener('click', resetFilters);

  const emptyResetBtn = document.getElementById('empty-reset-btn');
  if (emptyResetBtn) emptyResetBtn.addEventListener('click', resetFilters);

  document.querySelectorAll('[data-toggle-compare]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-toggle-compare');
      if (id) toggleCompareTank(id);
    });
  });
}

function renderDossierView(tankId) {
  const root = document.getElementById('app-root');
  const tank = getTankById(tankId);

  if (!tank) {
    root.innerHTML = `
      <div class="empty-state">
        <h1 class="section-title" style="margin-bottom:12px;">找不到指定的戰車檔案</h1>
        <p style="margin-bottom:20px;">請返回機體總覽重新選擇主力戰車型號。</p>
        <a href="#/tanks" class="btn btn-primary">返回機體總覽</a>
      </div>
    `;
    return;
  }

  const isSelected = state.compareIds.includes(tank.id);
  const country = getCountryById(tank.countryId);
  const peers = TANKS.filter(
    (t) => t.id !== tank.id && (t.countryId === tank.countryId || t.generation === tank.generation)
  ).slice(0, 3);

  const ratingRows = [
    { key: 'firepower', label: '火力貫穿與彈道' },
    { key: 'protection', label: '複合與主動防護' },
    { key: 'mobility', label: '機動與越障能力' },
    { key: 'electronics', label: '航電與獵殲射控' },
    { key: 'logistics', label: '部署彈性與後勤' }
  ];

  root.innerHTML = `
    <nav class="breadcrumb" aria-label="麵包屑導覽">
      <a href="#/tanks">機體總覽</a>
      <span aria-hidden="true">/</span>
      <a href="#/countries">${escapeHtml(tank.countryZh)}</a>
      <span aria-hidden="true">/</span>
      <span aria-current="page">${escapeHtml(tank.nameZh)}</span>
    </nav>

    <section class="dossier-hero">
      <figure class="dossier-figure">
        <div class="dossier-photo-frame" id="dossier-zoom-trigger" role="button" tabindex="0" aria-label="放大檢視 ${escapeHtml(tank.nameZh)} 圖片">
          ${buildImageTag(tank.image, tank.nameZh, true)}
          <span class="dossier-zoom-hint">點選放大檢視</span>
        </div>
        <figcaption class="figure-caption">
          圖資檔案 · ${escapeHtml(tank.imageCaption)}（本地路徑：${escapeHtml(tank.image)}）
        </figcaption>
      </figure>

      <div class="dossier-header-panel">
        <div class="tank-meta-line">
          <span>${escapeHtml(tank.countryZh)}</span>
          <span aria-hidden="true">·</span>
          <span>${escapeHtml(tank.generationLabel)}</span>
          <span aria-hidden="true">·</span>
          <span>${escapeHtml(tank.status)}</span>
        </div>
        <h1 class="dossier-title">${escapeHtml(tank.nameZh)}</h1>
        <p class="dossier-subtitle">${escapeHtml(tank.nameEn)} · 軍方制式代號：${escapeHtml(tank.designation)}</p>
        <p class="dossier-lead">${escapeHtml(tank.summary)}</p>

        <div class="tank-spec-strip" style="margin-bottom:20px;">
          <div>
            <div class="mini-spec-label">服役／公開年份</div>
            <div class="mini-spec-value">${tank.serviceYear} 年</div>
          </div>
          <div>
            <div class="mini-spec-label">戰鬥全重</div>
            <div class="mini-spec-value">${tank.weightTons.toFixed(1)} t</div>
          </div>
          <div>
            <div class="mini-spec-label">推重比</div>
            <div class="mini-spec-value">${tank.powerToWeight.toFixed(1)} hp/t</div>
          </div>
        </div>

        <div class="dossier-action-row">
          <button type="button" id="dossier-compare-btn" class="btn ${isSelected ? 'btn-selected' : 'btn-primary'}">
            ${isSelected ? '已加入並列對比' : '加入並列對比'}
          </button>
          <a href="#/compare" class="btn btn-secondary">前往對比工作台</a>
          <a href="#/tanks" class="btn btn-ghost">返回機體目錄</a>
        </div>
      </div>
    </section>

    <section class="tank3d-card" aria-label="${escapeHtml(tank.nameZh)} 3D 外型與透視標註檢視器">
      <div class="tank3d-header">
        <h2 class="block-heading">立體外型互動旋轉與各部位透視標註</h2>
        <p class="tank3d-hint">拖曳旋轉視角、滾輪縮放；點擊車體編號標註或切換「透視剖面／爆炸拆解」檢視動力與裝甲配置</p>
      </div>

      <div class="tank3d-viewport-wrap">
        <div id="tank3d-canvas-host" class="tank3d-canvas-host"></div>
      </div>

      <div class="tank3d-dock">
        <div class="segmented-control" role="group" aria-label="3D 顯示模式">
          <button type="button" class="seg-btn is-active" data-3d-mode="exterior">實體外觀</button>
          <button type="button" class="seg-btn" data-3d-mode="xray">透視剖面</button>
          <button type="button" class="seg-btn" data-3d-mode="exploded">爆炸拆解</button>
        </div>

        <div class="tank3d-dock-actions">
          <button type="button" id="tank3d-autorotate-btn" class="btn btn-secondary btn-selected" style="min-height:36px;padding:6px 14px;font-size:0.8125rem;">
            自動旋轉：開啟
          </button>
          <button type="button" id="tank3d-reset-btn" class="btn btn-ghost" style="min-height:36px;padding:6px 14px;font-size:0.8125rem;">
            重設視角
          </button>
        </div>
      </div>

      <div id="tank3d-part-chips" class="tank3d-part-chips" role="group" aria-label="快速聚焦機體部位"></div>

      <div class="tank3d-part-readout" id="tank3d-part-readout">
        <span class="tank3d-part-readout-title">全車總覽模式</span>
        <span class="tank3d-part-readout-detail">點選畫面中的 01–06 編號標註點或上方部位按鈕，可自動對焦並檢視對應系統規格。</span>
      </div>
    </section>

    <section class="dossier-body-grid">
      <div>
        <article class="spec-ledger-card">
          <h2 class="block-heading">一、技術規格與武裝細目</h2>
          <dl class="accession-dl">
            <div class="accession-row">
              <dt>研製廠商／單位</dt>
              <dd>${escapeHtml(tank.manufacturer)}</dd>
            </div>
            <div class="accession-row">
              <dt>乘員編制</dt>
              <dd class="tabular-nums">${tank.crew} 人（${escapeHtml(tank.autoloaderLabel)}）</dd>
            </div>
            <div class="accession-row">
              <dt>戰鬥全重與尺度</dt>
              <dd class="tabular-nums">${tank.weightTons.toFixed(1)} 噸 · 長 ${tank.lengthM.toFixed(2)} × 寬 ${tank.widthM.toFixed(2)} × 高 ${tank.heightM.toFixed(2)} 公尺</dd>
            </div>
            <div class="accession-row">
              <dt>主要武器系統</dt>
              <dd>${escapeHtml(tank.mainGun)}（備彈 ${tank.ammoCount} 發）</dd>
            </div>
            <div class="accession-row">
              <dt>輔助武器配置</dt>
              <dd>${escapeHtml(tank.secondaryArmament)}</dd>
            </div>
            <div class="accession-row">
              <dt>動力與傳動</dt>
              <dd>${escapeHtml(tank.engine)}（${tank.horsepower} 匹馬力）</dd>
            </div>
            <div class="accession-row">
              <dt>公路極速與航程</dt>
              <dd class="tabular-nums">${tank.maxSpeedKmh} km/h · 最大作戰航程 ${tank.rangeKm} km</dd>
            </div>
            <div class="accession-row">
              <dt>裝甲防護架構</dt>
              <dd>${escapeHtml(tank.armorType)}</dd>
            </div>
            <div class="accession-row">
              <dt>主動防禦系統</dt>
              <dd>${escapeHtml(tank.aps)}</dd>
            </div>
            <div class="accession-row">
              <dt>射控與光電系統</dt>
              <dd>${escapeHtml(tank.fcs)}</dd>
            </div>
          </dl>
        </article>

        <article class="spec-ledger-card">
          <h2 class="block-heading">二、作戰思想與技術演進解析</h2>
          <p class="essay-prose">${escapeHtml(tank.designNotes)}</p>
          ${
            country
              ? `<p class="essay-prose" style="margin-bottom:0;"><strong>國家裝甲哲學（${escapeHtml(country.nameZh)}）：</strong>${escapeHtml(country.doctrine)}</p>`
              : ''
          }
        </article>

        <article class="spec-ledger-card">
          <h2 class="block-heading">三、複合裝甲與模組化防護剖面及部位厚度對比</h2>
          ${(() => {
            const armor = ARMOR_PROFILES[tank.id];
            if (!armor) {
              return `<p class="essay-prose" style="margin-bottom:0;">尚無詳細裝甲剖面資料。</p>`;
            }
            const maxKe = Math.max(...armor.zones.map((z) => z.keMax || 0), 1);
            const maxCe = Math.max(...armor.zones.map((z) => z.ceMax || 0), 1);
            return `
              <p class="armor-scheme-summary">防護架構：${escapeHtml(armor.scheme)}</p>
              <p class="essay-prose">${escapeHtml(armor.crossSectionNote)}</p>

              <div class="armor-diagram-box">
                ${createArmorCrossSectionSVG(tank, armor)}
              </div>

              <h3 style="font-size:0.95rem;margin:0 0 8px;color:var(--text-primary);">裝甲結構分層解說（由外而內）</h3>
              <ol class="armor-layers-list">
                ${armor.layers
                  .map(
                    (layer, idx) => `
                  <li class="armor-layer-item">
                    <span class="armor-layer-index">0${idx + 1}.</span>
                    <div>
                      <div class="armor-layer-head">
                        <span class="armor-layer-title">${escapeHtml(layer.title)}</span>
                        <span class="armor-layer-thick">${escapeHtml(layer.thicknessLabel)}</span>
                      </div>
                      <div class="armor-layer-material">材質與構型：${escapeHtml(layer.material)}</div>
                      <div class="armor-layer-role">${escapeHtml(layer.role)}</div>
                    </div>
                  </li>
                `
                  )
                  .join('')}
              </ol>

              <h3 style="font-size:0.95rem;margin:0 0 12px;color:var(--text-primary);">各部位裝甲配置與等效厚度對比表</h3>
              <div class="spec-table-wrap">
                <table class="spec-table" aria-label="${escapeHtml(tank.nameZh)} 各部位防護等效厚度對比表">
                  <thead>
                    <tr>
                      <th>防護部位</th>
                      <th>模組與結構配置</th>
                      <th>抗動能穿甲 RHAe (KE)</th>
                      <th>抗化學能破甲 RHAe (CE)</th>
                      <th>防護評估說明</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${armor.zones
                      .map((z) => {
                        const kePct = z.keMax > 0 ? Math.round((z.keMax / maxKe) * 100) : 0;
                        const cePct = z.ceMax > 0 ? Math.round((z.ceMax / maxCe) * 100) : 0;
                        return `
                          <tr>
                            <td style="font-weight:600;white-space:nowrap;">${escapeHtml(z.zone)}</td>
                            <td>${escapeHtml(z.config)}</td>
                            <td>
                              ${
                                z.keMax > 0
                                  ? `
                                    <div class="armor-zone-bar-wrap">
                                      <span class="tabular-nums">${z.keMin}–${z.keMax} mm</span>
                                      <div class="armor-zone-bar-track"><div class="armor-zone-bar-fill" style="width:${kePct}%;"></div></div>
                                    </div>
                                  `
                                  : '<span style="color:var(--text-muted);font-size:0.8125rem;">結構隔離／洩壓</span>'
                              }
                            </td>
                            <td>
                              ${
                                z.ceMax > 0
                                  ? `
                                    <div class="armor-zone-bar-wrap">
                                      <span class="tabular-nums">${z.ceMin}–${z.ceMax} mm</span>
                                      <div class="armor-zone-bar-track"><div class="armor-zone-bar-fill is-ce" style="width:${cePct}%;"></div></div>
                                    </div>
                                  `
                                  : '<span style="color:var(--text-muted);font-size:0.8125rem;">防火隔艙保護</span>'
                              }
                            </td>
                            <td style="font-size:0.8125rem;color:var(--text-secondary);">${escapeHtml(z.note)}</td>
                          </tr>
                        `;
                      })
                      .join('')}
                  </tbody>
                </table>
              </div>
              <p class="armor-footnote">註：現代戰車複合裝甲實際配方屬各國軍事機密，上表數據係依公開防務文獻彙整之均質軋壓裝甲鋼等效厚度（RHAe）推估區間，僅供工程與世代對比參考。</p>
            `;
          })()}
        </article>

        <article class="spec-ledger-card">
          <h2 class="block-heading">四、主要衍生型與使用國紀錄</h2>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:24px;">
            <div>
              <h3 style="font-size:0.95rem;margin:0 0 10px;color:var(--text-primary);">重要改良與衍生型</h3>
              <ul class="plain-list">
                ${tank.variants.map((v) => `<li>${escapeHtml(v)}</li>`).join('')}
              </ul>
            </div>
            <div>
              <h3 style="font-size:0.95rem;margin:0 0 10px;color:var(--text-primary);">主要服役／採購部隊</h3>
              <ul class="plain-list">
                ${tank.operators.map((op) => `<li>${escapeHtml(op)}</li>`).join('')}
              </ul>
            </div>
          </div>
        </article>
      </div>

      <aside>
        <div class="chart-box">
          <h2 class="block-heading">互動聲學模擬播放器</h2>
          ${(() => {
            const engProfile = detectEngineProfile(tank);
            const audioState = getAudioState();
            return `
              <p class="audio-sim-profile">${escapeHtml(engProfile.label)}</p>
              <p class="audio-sim-desc">${escapeHtml(engProfile.desc)}</p>

              <div class="audio-visualizer-box" id="audio-visualizer-box">
                <canvas id="audio-visualizer-canvas" class="audio-visualizer-canvas" width="320" height="54" aria-label="即時聲學頻譜圖"></canvas>
              </div>

              <div>
                <button type="button" id="audio-fire-btn" class="btn audio-gun-btn">
                  發射主砲模擬（${tank.caliberMm}mm ${tank.autoloader ? '自動裝填' : '人工裝填'}）
                </button>
              </div>

              <div class="audio-control-block">
                <div class="audio-block-head">
                  <span class="audio-block-title">動力引擎運轉模擬</span>
                  <span class="audio-rpm-readout" id="audio-rpm-readout">0 RPM（已熄火）</span>
                </div>
                <div class="audio-engine-row">
                  <button type="button" id="audio-engine-toggle" class="btn btn-secondary" style="min-height:36px;padding:6px 14px;">
                    啟動引擎
                  </button>
                  <div class="segmented-control" role="group" aria-label="引擎轉速檔位">
                    <button type="button" class="seg-btn is-active" data-rpm-mode="idle">怠速</button>
                    <button type="button" class="seg-btn" data-rpm-mode="cruise">巡航</button>
                    <button type="button" class="seg-btn" data-rpm-mode="max">全速</button>
                  </div>
                </div>
              </div>

              <div class="audio-volume-row">
                <label for="audio-volume-slider" style="font-size:0.8125rem;color:var(--text-secondary);white-space:nowrap;">音量</label>
                <input
                  id="audio-volume-slider"
                  class="audio-volume-slider"
                  type="range"
                  min="0"
                  max="100"
                  value="${Math.round(audioState.volume * 100)}"
                  aria-label="模擬器主音量"
                />
                <button type="button" id="audio-mute-btn" class="btn btn-ghost" style="min-height:34px;padding:4px 10px;font-size:0.78rem;">
                  ${audioState.muted ? '取消靜音' : '靜音'}
                </button>
              </div>
            `;
          })()}
        </div>

        <div class="chart-box">
          <h2 class="block-heading">五維技術性能結構</h2>
          <div class="radar-canvas-wrap" style="height:280px;">
            <canvas id="dossier-radar-canvas" aria-label="${escapeHtml(tank.nameZh)} 五維技術雷達圖"></canvas>
            <div id="dossier-radar-fallback" class="hidden">${createRadarChartSVG([tank])}</div>
          </div>
          <div class="rating-list">
            ${ratingRows
              .map((row) => {
                const score = tank.ratings[row.key] || 0;
                return `
                  <div>
                    <div class="rating-item-head">
                      <span>${escapeHtml(row.label)}</span>
                      <span class="tabular-nums">${score} / 100</span>
                    </div>
                    <div class="rating-track">
                      <div class="rating-fill" style="width:${score}%;"></div>
                    </div>
                  </div>
                `;
              })
              .join('')}
          </div>
        </div>

        <div class="chart-box">
          <h2 class="block-heading">幾何尺度示意圖</h2>
          ${createDimensionDiagramSVG(tank)}
        </div>

        <div class="chart-box">
          <h2 class="block-heading">同世代或同國關聯機體</h2>
          <div class="country-tank-links" style="border-top:none;padding-top:0;">
            ${peers
              .map(
                (p) => `
              <a href="#/tank/${escapeHtml(p.id)}" class="country-tank-row">
                <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.nameZh)}" class="country-tank-thumb" referrerpolicy="no-referrer" />
                <div class="country-tank-info">
                  <div class="country-tank-title">${escapeHtml(p.nameZh)}</div>
                  <div class="country-tank-sub">${escapeHtml(p.countryZh)} · ${p.caliberMm}mm · ${p.weightTons.toFixed(1)}t</div>
                </div>
              </a>
            `
              )
              .join('')}
          </div>
        </div>
      </aside>
    </section>
  `;

  const compareBtn = document.getElementById('dossier-compare-btn');
  if (compareBtn) {
    compareBtn.addEventListener('click', () => toggleCompareTank(tank.id));
  }

  const zoomTrigger = document.getElementById('dossier-zoom-trigger');
  if (zoomTrigger) {
    const openZoom = () => openLightbox(tank.image, `${tank.nameZh} — ${tank.imageCaption}`);
    zoomTrigger.addEventListener('click', openZoom);
    zoomTrigger.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openZoom();
      }
    });
  }

  const dossierCanvas = document.getElementById('dossier-radar-canvas');
  const dossierFallback = document.getElementById('dossier-radar-fallback');
  const mounted = mountCompareRadarChart(dossierCanvas, [tank], { showLegend: false, minScale: 0 });
  if (!mounted && dossierCanvas && dossierFallback) {
    dossierCanvas.classList.add('hidden');
    dossierFallback.classList.remove('hidden');
  }

  bindDossierAudioControls(tank);
  bindDossier3DViewer(tank);
}

function bindDossier3DViewer(tank) {
  const host = document.getElementById('tank3d-canvas-host');
  const chipsContainer = document.getElementById('tank3d-part-chips');
  const readoutEl = document.getElementById('tank3d-part-readout');
  const autoRotateBtn = document.getElementById('tank3d-autorotate-btn');
  const resetBtn = document.getElementById('tank3d-reset-btn');
  const modeButtons = document.querySelectorAll('[data-3d-mode]');

  if (!host) return;

  let isAutoRotate = true;

  const updateReadout = (part) => {
    if (!readoutEl) return;
    if (!part) {
      readoutEl.innerHTML = `
        <span class="tank3d-part-readout-title">全車總覽模式</span>
        <span class="tank3d-part-readout-detail">點選畫面中的 01–06 編號標註點或上方部位按鈕，可自動對焦並檢視對應系統規格。</span>
      `;
      return;
    }
    readoutEl.innerHTML = `
      <span class="tank3d-part-readout-title">${escapeHtml(part.code)} · ${escapeHtml(part.label)}</span>
      <span class="tank3d-part-readout-detail">${escapeHtml(part.detail)}</span>
    `;
  };

  const syncChipSelection = (activeId) => {
    if (!chipsContainer) return;
    chipsContainer.querySelectorAll('[data-3d-part]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-3d-part') === activeId);
    });
  };

  const syncAutoRotateBtn = () => {
    if (!autoRotateBtn) return;
    autoRotateBtn.textContent = isAutoRotate ? '自動旋轉：開啟' : '自動旋轉：關閉';
    autoRotateBtn.classList.toggle('btn-selected', isAutoRotate);
  };

  const viewer = createTank3DViewer(host, tank, (part) => {
    isAutoRotate = false;
    syncAutoRotateBtn();
    syncChipSelection(part ? part.id : null);
    updateReadout(part);
  });

  if (!viewer) {
    host.innerHTML = `<div class="tank3d-fallback">您的瀏覽器目前未啟用 WebGL 硬體或軟體加速，無法顯示 3D 互動檢視器。</div>`;
    return;
  }

  active3DViewer = viewer;

  if (chipsContainer && Array.isArray(viewer.parts)) {
    chipsContainer.innerHTML = viewer.parts
      .map(
        (p) =>
          `<button type="button" class="tank3d-part-btn" data-3d-part="${escapeHtml(p.id)}">${escapeHtml(p.code)} ${escapeHtml(p.label)}</button>`
      )
      .join('');

    chipsContainer.querySelectorAll('[data-3d-part]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const partId = btn.getAttribute('data-3d-part');
        if (partId) {
          viewer.selectPart(partId);
        }
      });
    });
  }

  modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-3d-mode') || 'exterior';
      modeButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
      viewer.setMode(mode);
    });
  });

  if (autoRotateBtn) {
    autoRotateBtn.addEventListener('click', () => {
      isAutoRotate = !isAutoRotate;
      viewer.setAutoRotate(isAutoRotate);
      syncAutoRotateBtn();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      viewer.resetCamera();
      syncChipSelection(null);
      updateReadout(null);
    });
  }
}

function bindDossierAudioControls(tank) {
  const visualizerCanvas = document.getElementById('audio-visualizer-canvas');
  const visualizerBox = document.getElementById('audio-visualizer-box');
  const fireBtn = document.getElementById('audio-fire-btn');
  const engineToggleBtn = document.getElementById('audio-engine-toggle');
  const rpmReadout = document.getElementById('audio-rpm-readout');
  const volumeSlider = document.getElementById('audio-volume-slider');
  const muteBtn = document.getElementById('audio-mute-btn');
  const rpmButtons = document.querySelectorAll('[data-rpm-mode]');

  startAudioVisualizer(visualizerCanvas);

  let selectedRpmMode = 'idle';

  const syncEngineUI = () => {
    const audio = getAudioState();
    if (engineToggleBtn) {
      engineToggleBtn.textContent = audio.engineRunning ? '關閉引擎' : '啟動引擎';
      engineToggleBtn.classList.toggle('btn-selected', audio.engineRunning);
    }
    if (rpmReadout) {
      if (audio.engineRunning) {
        const rpmVal = getRpmTargetValue(selectedRpmMode);
        const modeText = selectedRpmMode === 'max' ? '全速輸出' : selectedRpmMode === 'cruise' ? '越野巡航' : '怠速待命';
        rpmReadout.textContent = `${rpmVal.toLocaleString()} RPM（${modeText}）`;
      } else {
        rpmReadout.textContent = '0 RPM（已熄火）';
      }
    }
    rpmButtons.forEach((btn) => {
      const m = btn.getAttribute('data-rpm-mode');
      btn.classList.toggle('is-active', m === selectedRpmMode);
    });
  };

  if (fireBtn) {
    const defaultLabel = fireBtn.textContent;
    fireBtn.addEventListener('click', () => {
      playMainGunShot(tank);
      if (visualizerBox) {
        visualizerBox.classList.add('is-firing');
        setTimeout(() => visualizerBox.classList.remove('is-firing'), 420);
      }
      fireBtn.disabled = true;
      fireBtn.textContent = tank.autoloader ? '自動裝彈機循環裝填中...' : '砲手人工重新裝填中...';
      setTimeout(() => {
        if (document.body.contains(fireBtn)) {
          fireBtn.disabled = false;
          fireBtn.textContent = defaultLabel;
        }
      }, 1150);
    });
  }

  if (engineToggleBtn) {
    engineToggleBtn.addEventListener('click', () => {
      const audio = getAudioState();
      if (audio.engineRunning) {
        stopEngineAudio();
      } else {
        startEngineAudio(tank, selectedRpmMode);
      }
      syncEngineUI();
    });
  }

  rpmButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedRpmMode = btn.getAttribute('data-rpm-mode') || 'idle';
      const audio = getAudioState();
      if (!audio.engineRunning) {
        startEngineAudio(tank, selectedRpmMode);
      } else {
        setEngineRpm(selectedRpmMode);
      }
      syncEngineUI();
    });
  });

  if (volumeSlider) {
    volumeSlider.addEventListener('input', (e) => {
      setMasterVolume(Number(e.target.value) / 100);
    });
  }

  if (muteBtn) {
    muteBtn.addEventListener('click', () => {
      const nextMuted = !getAudioState().muted;
      setMuted(nextMuted);
      muteBtn.textContent = nextMuted ? '取消靜音' : '靜音';
    });
  }

  syncEngineUI();
}

function renderCountriesView() {
  const root = document.getElementById('app-root');
  const regions = [...new Set(COUNTRIES.map((c) => c.regionZh))];

  root.innerHTML = `
    <div class="section-header">
      <div>
        <p class="section-kicker">國家與地區裝甲圖譜 · ${COUNTRIES.length} 個專屬資料夾</p>
        <h1 class="section-title">全球主力戰車研製國家索引</h1>
        <p class="section-subtitle">
          依戰略區域檢視各國陸軍裝甲設計哲學、本地圖庫資料夾架構及代表性現役與次世代主力戰車。
        </p>
      </div>
      <a href="#/tanks" class="btn btn-secondary">返回完整機體列表</a>
    </div>

    ${regions
      .map((region) => {
        const countriesInRegion = COUNTRIES.filter((c) => c.regionZh === region);
        return `
          <section class="region-block">
            <h2 class="region-heading">${escapeHtml(region)}（${countriesInRegion.length} 國／地區）</h2>
            <div class="country-directory-grid">
              ${countriesInRegion
                .map((c) => {
                  const tanksOfCountry = TANKS.filter((t) => t.countryId === c.id);
                  return `
                    <article class="country-card">
                      <div class="country-card-head">
                        <div>
                          <h3 class="country-name-zh">${escapeHtml(c.nameZh)}</h3>
                          <div style="font-size:0.8125rem;color:var(--text-muted);">${escapeHtml(c.nameEn)}</div>
                        </div>
                        <span class="country-folder-path">${escapeHtml(c.folder)}/</span>
                      </div>
                      <p class="country-doctrine">${escapeHtml(c.doctrine)}</p>
                      <div class="country-tank-links">
                        ${tanksOfCountry
                          .map(
                            (t) => `
                          <a href="#/tank/${escapeHtml(t.id)}" class="country-tank-row">
                            <img src="${escapeHtml(t.image)}" alt="${escapeHtml(t.nameZh)}" class="country-tank-thumb" referrerpolicy="no-referrer" loading="lazy" />
                            <div class="country-tank-info">
                              <div class="country-tank-title">${escapeHtml(t.nameZh)}</div>
                              <div class="country-tank-sub">${escapeHtml(t.generationLabel)} · ${t.caliberMm} mm · ${t.horsepower} hp</div>
                            </div>
                            <span style="font-size:0.8125rem;color:var(--accent-primary);font-weight:600;">檢視 →</span>
                          </a>
                        `
                          )
                          .join('')}
                      </div>
                    </article>
                  `;
                })
                .join('')}
            </div>
          </section>
        `;
      })
      .join('')}
  `;
}

function renderTimelineView() {
  const root = document.getElementById('app-root');

  root.innerHTML = `
    <div class="section-header">
      <div>
        <p class="section-kicker">戰後裝甲技術編年史 · 1960–2027</p>
        <h1 class="section-title">主力戰車世代與技術演進脈絡</h1>
        <p class="section-subtitle">
          從冷戰均質鋼裝甲與 105mm 線膛砲出發，歷經喬巴姆複合裝甲革命、獵殲數位化射控，邁向主動防禦系統與大口徑無人砲塔時代。
        </p>
      </div>
      <a href="#/compare" class="btn btn-secondary">跨世代規格對比</a>
    </div>

    <div class="timeline-list">
      ${GENERATIONS.map((gen, idx) => {
        const eraTanks = TANKS.filter((t) => t.generation === gen.id);
        return `
          <section class="era-section">
            <div class="era-grid">
              <div>
                <div class="tank-meta-line" style="margin-bottom:8px;">
                  <span>0${idx + 1}. ${escapeHtml(gen.label)}</span>
                  <span aria-hidden="true">·</span>
                  <span class="tabular-nums">${escapeHtml(gen.period)}</span>
                </div>
                <h2 style="font-family:var(--font-serif);font-size:1.375rem;margin:0 0 12px;">${escapeHtml(gen.title)}</h2>
                <p style="color:var(--text-secondary);font-size:0.9375rem;margin:0 0 16px;">${escapeHtml(gen.summary)}</p>
                <ul class="plain-list">
                  ${gen.milestones.map((m) => `<li>${escapeHtml(m)}</li>`).join('')}
                </ul>
              </div>

              <div class="era-tanks-grid">
                ${eraTanks
                  .map(
                    (t) => `
                  <a href="#/tank/${escapeHtml(t.id)}" class="era-tank-item">
                    <img src="${escapeHtml(t.image)}" alt="${escapeHtml(t.nameZh)}" referrerpolicy="no-referrer" loading="lazy" />
                    <div style="min-width:0;">
                      <div style="font-weight:600;font-size:0.9rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(t.nameZh)}</div>
                      <div style="font-size:0.78rem;color:var(--text-muted);">${escapeHtml(t.countryZh)} · ${t.serviceYear} 年 · ${t.caliberMm}mm</div>
                    </div>
                  </a>
                `
                  )
                  .join('')}
              </div>
            </div>
          </section>
        `;
      }).join('')}
    </div>
  `;
}

function renderCompareView() {
  if (activeBattleSim) {
    activeBattleSim.stop();
    activeBattleSim = null;
  }
  const root = document.getElementById('app-root');

  if (state.compareIds.length === 0 && !state.userClearedCompare) {
    state.compareIds = ['m1a2-sepv3', 'leopard-2a7v', 'k2-black-panther'];
    saveCompareIds();
    updateCompareChrome();
  }

  const slotIds = [
    state.compareIds[0] || '',
    state.compareIds[1] || '',
    state.compareIds[2] || ''
  ];
  const selectedTanks = slotIds.map((id) => getTankById(id)).filter(Boolean);
  const isDark = document.documentElement.classList.contains('dark');

  const presets = [
    { label: '美德韓主力對比', ids: ['m1a2-sepv3', 'leopard-2a7v', 'k2-black-panther'] },
    { label: '東亞現代主力', ids: ['type-10', 'ztz-99a', 'm1a2t-abrams'] },
    { label: '俄烏裝甲體系', ids: ['t90m-proryv', 't14-armata', 't84-oplot'] },
    { label: '次世代概念與英倫重甲', ids: ['kf51-panther', 'challenger-3', 'merkava-mk4m'] }
  ];

  const metrics = [
    { label: '研製國家／地區', get: (t) => t.countryZh, numeric: false },
    { label: '戰車世代', get: (t) => `${t.generationLabel} (${t.serviceYear})`, numeric: false },
    { label: '乘員與裝填', get: (t) => `${t.crew} 人 · ${t.autoloader ? '自動裝彈機' : '人工裝填'}`, numeric: false },
    { label: '戰鬥全重 (噸)', get: (t) => t.weightTons, format: (v) => `${v.toFixed(1)} t`, numeric: true, prefer: 'min' },
    { label: '主砲規格', get: (t) => t.mainGun, numeric: false },
    { label: '主砲口徑 (mm)', get: (t) => t.caliberMm, format: (v) => `${v} mm`, numeric: true, prefer: 'max' },
    { label: '備彈數量 (發)', get: (t) => t.ammoCount, format: (v) => `${v} 發`, numeric: true, prefer: 'max' },
    { label: '引擎動力輸出 (hp)', get: (t) => t.horsepower, format: (v) => `${v} hp`, numeric: true, prefer: 'max' },
    { label: '推重比 (hp/t)', get: (t) => t.powerToWeight, format: (v) => `${v.toFixed(1)} hp/t`, numeric: true, prefer: 'max' },
    { label: '公路極速 (km/h)', get: (t) => t.maxSpeedKmh, format: (v) => `${v} km/h`, numeric: true, prefer: 'max' },
    { label: '作戰航程 (km)', get: (t) => t.rangeKm, format: (v) => `${v} km`, numeric: true, prefer: 'max' },
    { label: '裝甲防護構型', get: (t) => t.armorType, numeric: false },
    { label: '主動防禦系統', get: (t) => t.aps, numeric: false },
    { label: '射控與觀瞄系統', get: (t) => t.fcs, numeric: false }
  ];

  const avgScore = (tank) => {
    const sum = COMBAT_AXES.reduce((acc, axis) => acc + (tank.ratings[axis.key] || 0), 0);
    return (sum / COMBAT_AXES.length).toFixed(1);
  };

  root.innerHTML = `
    <div class="section-header">
      <div>
        <p class="section-kicker">多機體參數並列分析 · 最多同時比較 3 款機體</p>
        <h1 class="section-title">主力戰車規格對比工作台</h1>
        <p class="section-subtitle">
          使用互動式 Chart.js 五維戰力雷達圖與技術規格矩陣，並列比對火力、防護、機動力、射控航電與部署彈性。
        </p>
      </div>
      <button type="button" id="compare-clear-all-btn" class="btn btn-ghost">清空比較槽位</button>
    </div>

    <section class="compare-controls-card">
      <div class="compare-presets">
        <span style="font-size:0.8125rem;color:var(--text-secondary);font-weight:600;">快速對比組合：</span>
        ${presets
          .map(
            (p, idx) =>
              `<button type="button" class="btn btn-ghost" style="min-height:34px;padding:4px 12px;font-size:0.8125rem;" data-preset="${idx}">${escapeHtml(p.label)}</button>`
          )
          .join('')}
      </div>

      <div class="compare-slots-grid">
        ${[0, 1, 2]
          .map(
            (slotIdx) => `
          <div class="field-group">
            <label class="field-label" for="compare-slot-${slotIdx}">對比機體 ${slotIdx + 1}</label>
            <select id="compare-slot-${slotIdx}" class="select-input" data-slot-index="${slotIdx}">
              <option value="">-- 未指定機體 --</option>
              ${TANKS.map(
                (t) =>
                  `<option value="${escapeHtml(t.id)}" ${slotIds[slotIdx] === t.id ? 'selected' : ''}>${escapeHtml(t.countryZh)} · ${escapeHtml(t.nameZh)}</option>`
              ).join('')}
            </select>
          </div>
        `
          )
          .join('')}
      </div>
    </section>

    ${
      selectedTanks.length === 0
        ? `
          <div class="empty-state">
            <p style="margin:0 0 16px;">目前尚未選取任何機體進行對比，請於上方選擇機體或套用預設對比組合。</p>
            <button type="button" class="btn btn-primary" data-preset="0">載入美德韓主力戰車對比</button>
          </div>
        `
        : `
          <section class="compare-overview-grid">
            <div class="compare-left-column">
              <div class="chart-box" style="margin-bottom:0;display:flex;flex-direction:column;">
                <div class="radar-panel-header">
                  <h2 class="block-heading">綜合戰力雷達並列圖（Chart.js）</h2>
                  <div class="segmented-control" role="group" aria-label="雷達圖刻度範圍">
                    <button type="button" class="seg-btn ${state.radarMinScale === 0 ? 'is-active' : ''}" data-radar-scale="0">0–100 全域</button>
                    <button type="button" class="seg-btn ${state.radarMinScale === 40 ? 'is-active' : ''}" data-radar-scale="40">40–100 精細</button>
                  </div>
                </div>

                <div class="radar-canvas-wrap">
                  <canvas id="compare-radar-canvas" aria-label="多機體戰車綜合戰力雷達並列圖"></canvas>
                  <div id="compare-radar-fallback" class="hidden">${createRadarChartSVG(selectedTanks)}</div>
                </div>

                <div class="compare-legend">
                  ${selectedTanks
                    .map((t, i) => {
                      const style = SERIES_STYLES[i % SERIES_STYLES.length];
                      const col = isDark ? style.darkColor : style.color;
                      return `
                        <div class="compare-legend-item">
                          <span class="legend-swatch" style="border-top:3px ${i === 0 ? 'solid' : i === 1 ? 'dashed' : 'dotted'} ${col};"></span>
                          <span>${escapeHtml(t.nameZh)}（${style.patternLabel}）</span>
                        </div>
                      `;
                    })
                    .join('')}
                </div>
                <p class="radar-helper-note">提示：將游標移至雷達節點可檢視五維戰力數值；點擊圖表下方圖例名稱可即時顯示或隱藏特定機體。</p>
              </div>

              <section class="battle-sim-panel" aria-label="被選取機體實戰模擬動畫">
                <div class="battle-sim-header">
                  <h2 class="block-heading">被選取機體對戰模擬動畫</h2>
                  <div class="battle-sim-controls">
                    <div class="segmented-control" role="group" aria-label="模擬倍速">
                      <button type="button" class="seg-btn is-active" data-sim-speed="1">1×</button>
                      <button type="button" class="seg-btn" data-sim-speed="2">2×</button>
                    </div>
                    <button type="button" id="battle-sim-toggle-btn" class="btn btn-secondary" style="min-height:32px;padding:4px 12px;font-size:0.8rem;">
                      暫停
                    </button>
                    <button type="button" id="battle-sim-reset-btn" class="btn btn-ghost" style="min-height:32px;padding:4px 12px;font-size:0.8rem;">
                      重新交戰
                    </button>
                  </div>
                </div>

                <div class="battle-sim-canvas-wrap">
                  <canvas id="battle-sim-canvas" class="battle-sim-canvas" width="640" height="360" aria-label="多機體戰車戰場動態模擬畫布"></canvas>
                </div>

                <div id="battle-hp-list" class="battle-hp-list"></div>
                <ul id="battle-event-log" class="battle-event-log" aria-live="polite"></ul>
              </section>
            </div>

            <div class="compare-cards-column">
              <div class="compare-mini-grid" style="grid-template-columns:repeat(${selectedTanks.length},minmax(0,1fr));">
                ${selectedTanks
                  .map(
                    (t) => `
                  <article class="tank-card">
                    <a href="#/tank/${escapeHtml(t.id)}" class="tank-media">
                      ${buildImageTag(t.image, t.nameZh)}
                    </a>
                    <div class="tank-card-body" style="padding:14px 16px;">
                      <div class="tank-meta-line">
                        <span>${escapeHtml(t.countryZh)}</span>
                        <span aria-hidden="true">·</span>
                        <span>${t.serviceYear}</span>
                      </div>
                      <h3 class="tank-card-title" style="font-size:1rem;">${escapeHtml(t.nameZh)}</h3>
                      <a href="#/tank/${escapeHtml(t.id)}" class="btn btn-secondary" style="margin-top:auto;min-height:36px;font-size:0.8125rem;">完整檔案</a>
                    </div>
                  </article>
                `
                  )
                  .join('')}
              </div>

              <div class="spec-table-wrap">
                <table class="capability-mini-table" aria-label="五維戰力評分並列對照">
                  <thead>
                    <tr>
                      <th>戰力維度 (0–100)</th>
                      ${selectedTanks.map((t) => `<th>${escapeHtml(t.nameZh)}</th>`).join('')}
                    </tr>
                  </thead>
                  <tbody>
                    ${COMBAT_AXES.map((axis) => {
                      const vals = selectedTanks.map((t) => t.ratings[axis.key] || 0);
                      const maxVal = Math.max(...vals);
                      const hasDiff = selectedTanks.length > 1 && vals.some((v) => v !== maxVal);
                      return `
                        <tr>
                          <th scope="row" style="background:transparent;">${escapeHtml(axis.label)}</th>
                          ${selectedTanks
                            .map((t) => {
                              const val = t.ratings[axis.key] || 0;
                              const isBest = hasDiff && val === maxVal;
                              return `<td class="tabular-nums">${val}${isBest ? '<span class="best-marker">領先</span>' : ''}</td>`;
                            })
                            .join('')}
                        </tr>
                      `;
                    }).join('')}
                    <tr>
                      <th scope="row" style="background:transparent;">五維綜合均分</th>
                      ${selectedTanks.map((t) => `<td class="tabular-nums"><strong>${avgScore(t)}</strong></td>`).join('')}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          <section class="spec-table-wrap" aria-label="技術規格並列對照表">
            <table class="spec-table">
              <thead>
                <tr>
                  <th style="width:180px;">技術指標</th>
                  ${selectedTanks.map((t) => `<th>${escapeHtml(t.nameZh)}</th>`).join('')}
                </tr>
              </thead>
              <tbody>
                ${metrics
                  .map((m) => {
                    let bestVal = null;
                    if (m.numeric && selectedTanks.length > 1) {
                      const vals = selectedTanks.map((t) => m.get(t));
                      bestVal = m.prefer === 'min' ? Math.min(...vals) : Math.max(...vals);
                    }
                    return `
                      <tr>
                        <th scope="row" style="background:transparent;border-bottom:1px solid var(--border-hairline);white-space:normal;">${escapeHtml(m.label)}</th>
                        ${selectedTanks
                          .map((t) => {
                            const val = m.get(t);
                            const isBest =
                              m.numeric &&
                              selectedTanks.length > 1 &&
                              val === bestVal &&
                              selectedTanks.some((other) => m.get(other) !== bestVal);
                            const display = m.format ? m.format(val) : escapeHtml(val);
                            return `<td class="${m.numeric ? 'tabular-nums' : ''}">${display}${
                              isBest ? '<span class="best-marker">（最優）</span>' : ''
                            }</td>`;
                          })
                          .join('')}
                      </tr>
                    `;
                  })
                  .join('')}
              </tbody>
            </table>
          </section>
        `
    }
  `;

  if (selectedTanks.length > 0) {
    const compareCanvas = document.getElementById('compare-radar-canvas');
    const compareFallback = document.getElementById('compare-radar-fallback');
    const mounted = mountCompareRadarChart(compareCanvas, selectedTanks, {
      minScale: state.radarMinScale,
      showLegend: true
    });
    if (!mounted && compareCanvas && compareFallback) {
      compareCanvas.classList.add('hidden');
      compareFallback.classList.remove('hidden');
    }

    bindCompareBattleSim(selectedTanks);
  }

  root.querySelectorAll('[data-radar-scale]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.radarMinScale = Number(btn.getAttribute('data-radar-scale')) || 0;
      renderCompareView();
    });
  });

  root.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-preset'));
      const preset = presets[idx];
      if (preset) {
        state.userClearedCompare = false;
        state.compareIds = [...preset.ids];
        saveCompareIds();
        updateCompareChrome();
        renderCompareView();
      }
    });
  });

  root.querySelectorAll('[data-slot-index]').forEach((select) => {
    select.addEventListener('change', (e) => {
      const slotIdx = Number(select.getAttribute('data-slot-index'));
      const nextVal = e.target.value;
      const nextSlots = [
        state.compareIds[0] || '',
        state.compareIds[1] || '',
        state.compareIds[2] || ''
      ];
      nextSlots[slotIdx] = nextVal;
      state.compareIds = [...new Set(nextSlots.filter(Boolean))].slice(0, 3);
      state.userClearedCompare = state.compareIds.length === 0;
      saveCompareIds();
      updateCompareChrome();
      renderCompareView();
    });
  });

  const clearBtn = document.getElementById('compare-clear-all-btn');
  if (clearBtn) {
    clearBtn.addEventListener('click', clearCompareTanks);
  }
}

function bindCompareBattleSim(selectedTanks) {
  const canvas = document.getElementById('battle-sim-canvas');
  const hpListEl = document.getElementById('battle-hp-list');
  const logEl = document.getElementById('battle-event-log');
  const toggleBtn = document.getElementById('battle-sim-toggle-btn');
  const resetBtn = document.getElementById('battle-sim-reset-btn');
  const speedButtons = document.querySelectorAll('[data-sim-speed]');

  if (!canvas) return;

  const renderSimTelemetry = (snap) => {
    if (toggleBtn) {
      toggleBtn.textContent = snap.finished ? '已結束' : snap.running ? '暫停' : '繼續模擬';
      toggleBtn.disabled = snap.finished;
    }

    if (hpListEl) {
      hpListEl.innerHTML = snap.units
        .map((u) => {
          const statusText = !u.alive
            ? '已擊毀'
            : snap.winner && snap.winner.id === u.id
              ? '勝出'
              : `${u.hp}/${u.maxHp} · ${u.apsLabel}`;
          return `
            <div class="battle-hp-row">
              <div class="battle-hp-name">
                <span class="battle-hp-swatch" style="background-color:${escapeHtml(u.color)};"></span>
                <span>${escapeHtml(u.nameZh)}</span>
              </div>
              <div class="battle-hp-track">
                <div class="battle-hp-fill" style="width:${u.pct}%;background-color:${u.alive ? escapeHtml(u.color) : '#8a8a80'};"></div>
              </div>
              <div class="battle-hp-stat">${escapeHtml(statusText)}</div>
            </div>
          `;
        })
        .join('');
    }

    if (logEl) {
      logEl.innerHTML = snap.logs
        .map(
          (item) => `
          <li class="battle-event-item ${item.tone === 'win' ? 'is-win' : item.tone === 'kill' ? 'is-kill' : ''}">
            <span class="battle-event-time">[${escapeHtml(item.time)}]</span>
            <span>${escapeHtml(item.message)}</span>
          </li>
        `
        )
        .join('');
    }
  };

  const sim = createBattleSimulation(canvas, selectedTanks, renderSimTelemetry);
  if (!sim) return;
  activeBattleSim = sim;

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      sim.toggle();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      sim.reset();
    });
  }

  speedButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const spd = Number(btn.getAttribute('data-sim-speed')) || 1;
      speedButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
      sim.setSpeed(spd);
    });
  });
}

function openLightbox(src, caption) {
  const modal = document.getElementById('image-lightbox');
  const img = document.getElementById('lightbox-img');
  const cap = document.getElementById('lightbox-caption');
  if (!modal || !img || !cap) return;
  img.src = src;
  img.alt = caption;
  cap.textContent = caption;
  modal.classList.remove('hidden');
}

function closeModals() {
  document.getElementById('image-lightbox')?.classList.add('hidden');
  document.getElementById('deploy-modal')?.classList.add('hidden');
}

function renderCurrentRoute(scrollTop = true) {
  stopEngineAudio();
  stopAudioVisualizer();
  destroyActiveCharts();
  cleanupActiveSimulations();
  const route = parseRoute();
  updateActiveNav(route.name);
  updateCompareChrome();

  if (route.name === 'dossier') {
    renderDossierView(route.param);
  } else if (route.name === 'countries') {
    renderCountriesView();
  } else if (route.name === 'timeline') {
    renderTimelineView();
  } else if (route.name === 'compare') {
    renderCompareView();
  } else {
    renderCatalogView();
  }

  if (scrollTop) {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
}

function initGlobalListeners() {
  window.addEventListener('hashchange', () => renderCurrentRoute(true));

  document.getElementById('header-compare-btn')?.addEventListener('click', () => {
    window.location.hash = '#/compare';
  });

  document.getElementById('tray-clear-btn')?.addEventListener('click', clearCompareTanks);
  document.getElementById('footer-theme-btn')?.addEventListener('click', toggleTheme);

  document.getElementById('footer-deploy-btn')?.addEventListener('click', () => {
    document.getElementById('deploy-modal')?.classList.remove('hidden');
  });
  document.getElementById('deploy-modal-close')?.addEventListener('click', closeModals);
  document.getElementById('lightbox-close')?.addEventListener('click', closeModals);

  document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModals();
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModals();
  });

  window.addEventListener('pagehide', () => {
    stopEngineAudio();
    stopAudioVisualizer();
    cleanupActiveSimulations();
  });
}

applySavedTheme();
initGlobalListeners();
renderCurrentRoute(false);
