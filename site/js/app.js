import { createStageViewer } from './viewer.js';

const STORAGE_KEYS = {
  THEME: 'agy_wb_theme',
  STARS: 'agy_wb_stars',
  VIEW: 'agy_wb_view',
};

const QUICK_TAGS = ['IS5740', 'EF5560', 'IS6335', 'AC6761', 'FinTech', 'Quant', 'Skill', 'SVG'];

const state = {
  catalog: null,
  nav: 'all', // 'all' | 'featured' | 'starred' | categoryId
  kind: 'all',
  tag: '',
  search: '',
  sort: 'featured',
  viewMode: localStorage.getItem(STORAGE_KEYS.VIEW) || 'grid',
  stars: new Set(JSON.parse(localStorage.getItem(STORAGE_KEYS.STARS) || '[]')),
};

function escapeHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Toast helper
let toastTimer = null;
function showToast(message) {
  const el = document.getElementById('toast');
  el.textContent = message;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.hidden = true;
  }, 2400);
}

// Theme management
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem(STORAGE_KEYS.THEME, theme);
  const iconEl = document.getElementById('themeIcon');
  const labelEl = document.getElementById('themeLabel');
  if (theme === 'dark') {
    iconEl.innerHTML = `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>`;
    labelEl.textContent = '切换浅色主题';
  } else {
    iconEl.innerHTML = `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
    labelEl.textContent = '切换深色主题';
  }
}

function initTheme() {
  const saved = localStorage.getItem(STORAGE_KEYS.THEME);
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(saved || (prefersDark ? 'dark' : 'light'));
}

function getCategory(catId) {
  return (state.catalog?.categories || []).find((c) => c.id === catId);
}

const viewer = createStageViewer({
  getCategory,
  showToast,
  onClose: () => {
    if (window.location.hash.startsWith('#/item/')) {
      history.replaceState(null, '', state.nav === 'all' ? '#/all' : `#/category/${state.nav}`);
    }
  },
});

function openItem(itemId, preferredTab = null, pushHash = true) {
  const item = (state.catalog?.items || []).find((i) => i.id === itemId);
  if (!item) return;
  if (pushHash) {
    history.replaceState(null, '', `#/item/${encodeURIComponent(item.id)}`);
  }
  viewer.open(item, preferredTab);
}

function toggleStar(itemId) {
  if (state.stars.has(itemId)) {
    state.stars.delete(itemId);
    showToast('已取消收藏');
  } else {
    state.stars.add(itemId);
    showToast('已加入「我的收藏」');
  }
  localStorage.setItem(STORAGE_KEYS.STARS, JSON.stringify([...state.stars]));
  updateCounts();
  renderItems();
}

function updateCounts() {
  if (!state.catalog) return;
  const items = state.catalog.items;
  document.getElementById('countAll').textContent = String(items.length);
  document.getElementById('countFeatured').textContent = String(items.filter((i) => i.featured).length);
  document.getElementById('countStarred').textContent = String(state.stars.size);
}

function renderSidebar() {
  const catList = document.getElementById('categoryNavList');
  catList.innerHTML = state.catalog.categories
    .map(
      (cat) => `
      <button class="nav-item ${state.nav === cat.id ? 'active' : ''}" data-nav="${escapeHtml(cat.id)}">
        <span class="nav-icon"><span class="cat-dot" style="background:${escapeHtml(cat.accent)}"></span></span>
        <span class="nav-text">${escapeHtml(cat.shortName)}</span>
        <span class="nav-count">${cat.count}</span>
      </button>`
    )
    .join('');

  document.querySelectorAll('.nav-item[data-nav]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.nav === state.nav);
    btn.onclick = () => {
      state.nav = btn.dataset.nav;
      state.kind = 'all';
      state.tag = '';
      syncKindPills();
      renderQuickTags();
      renderSidebar();
      renderHeaderAndKpis();
      renderItems();
      closeMobileSidebar();
      history.replaceState(null, '', state.nav === 'all' ? '#/all' : `#/category/${state.nav}`);
    };
  });
}

function renderQuickTags() {
  const wrap = document.getElementById('quickTagsList');
  wrap.innerHTML = QUICK_TAGS.map(
    (tag) =>
      `<button type="button" class="quick-tag ${state.tag === tag ? 'active' : ''}" data-qtag="${escapeHtml(tag)}">#${escapeHtml(tag)}</button>`
  ).join('');

  wrap.querySelectorAll('[data-qtag]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const clicked = btn.dataset.qtag;
      state.tag = state.tag === clicked ? '' : clicked;
      renderQuickTags();
      renderItems();
      closeMobileSidebar();
    });
  });
}

function renderHeaderAndKpis() {
  const heading = document.getElementById('viewHeading');
  const desc = document.getElementById('viewDescription');
  const kpiStrip = document.getElementById('kpiStrip');
  const s = state.catalog.summary;

  if (state.nav === 'all') {
    heading.textContent = '全部 Antigravity 产出';
    desc.textContent = state.catalog.site.subtitle;
  } else if (state.nav === 'featured') {
    heading.textContent = '精选置顶产出';
    desc.textContent = '最具代表性的交互应用、双语研究报告、备考速查与核心方法论。';
  } else if (state.nav === 'starred') {
    heading.textContent = '我的本地收藏';
    desc.textContent = '你在此浏览器中星标收藏的常用工具与高频资料。';
  } else {
    const cat = getCategory(state.nav);
    heading.textContent = cat ? cat.name : '分类视图';
    desc.textContent = cat ? cat.description : '';
  }

  kpiStrip.innerHTML = `
    <div class="kpi-card">
      <div class="kpi-value">${s.totalItems}</div>
      <div class="kpi-label">已归档原创产出</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-value">${s.interactiveCount}</div>
      <div class="kpi-label">站内可运行应用 / 动画</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-value">${s.reportAndStudyCount}</div>
      <div class="kpi-label">报告与备考资料</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-value">${escapeHtml(s.totalSizeLabel)}</div>
      <div class="kpi-label">${s.totalFiles} 个静态资源</div>
    </div>`;
}

function getFilteredItems() {
  let list = [...state.catalog.items];

  if (state.nav === 'featured') {
    list = list.filter((i) => i.featured);
  } else if (state.nav === 'starred') {
    list = list.filter((i) => state.stars.has(i.id));
  } else if (state.nav !== 'all') {
    list = list.filter((i) => i.category === state.nav);
  }

  if (state.kind !== 'all') {
    if (state.kind === 'report') {
      list = list.filter((i) => i.kind === 'report' || i.kind === 'document');
    } else if (state.kind === 'study') {
      list = list.filter((i) => i.kind === 'study' || i.kind === 'gallery');
    } else {
      list = list.filter((i) => i.kind === state.kind);
    }
  }

  if (state.tag) {
    const tLow = state.tag.toLowerCase();
    list = list.filter(
      (i) =>
        (i.tags || []).some((t) => t.toLowerCase() === tLow) ||
        (i.course || '').toLowerCase().includes(tLow)
    );
  }

  if (state.search) {
    const kw = state.search.toLowerCase();
    list = list.filter((i) => {
      const hay = [
        i.title,
        i.subtitle,
        i.summary,
        i.course,
        ...(i.tags || []),
        ...(i.highlights || []),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(kw);
    });
  }

  if (state.sort === 'featured') {
    list.sort((a, b) => Number(b.featured) - Number(a.featured));
  } else if (state.sort === 'recent') {
    list.sort((a, b) => (b.stats?.updatedAt || '').localeCompare(a.stats?.updatedAt || ''));
  } else if (state.sort === 'title') {
    list.sort((a, b) => a.title.localeCompare(b.title, 'zh-CN'));
  }

  return list;
}

function renderItems() {
  const container = document.getElementById('itemsContainer');
  const emptyState = document.getElementById('emptyState');
  const filterStatus = document.getElementById('filterStatus');

  container.classList.toggle('list-mode', state.viewMode === 'list');
  const filtered = getFilteredItems();

  const activeFilters = [];
  if (state.tag) activeFilters.push(`标签 #${state.tag}`);
  if (state.kind !== 'all') activeFilters.push(`形态过滤`);
  if (state.search) activeFilters.push(`关键词 "${state.search}"`);

  filterStatus.innerHTML = `
    <span>显示 <strong>${filtered.length}</strong> / ${state.catalog.items.length} 项</span>
    ${
      activeFilters.length
        ? `<button type="button" class="inline-reset" id="inlineResetBtn">清除筛选</button>`
        : ''
    }`;

  document.getElementById('inlineResetBtn')?.addEventListener('click', resetAllFilters);

  if (!filtered.length) {
    container.innerHTML = '';
    emptyState.hidden = false;
    return;
  }
  emptyState.hidden = true;

  container.innerHTML = filtered
    .map((item) => {
      const cat = getCategory(item.category);
      const isStarred = state.stars.has(item.id);
      const metaChips = [];
      if (item.variants?.length > 1) metaChips.push(`${item.variants.length} 个版本`);
      if (item.gallery?.length) metaChips.push(`${item.gallery.length} 张图集`);
      if (item.downloads?.length) metaChips.push(`${item.downloads.length} 个下载`);
      if (item.privacyNote) metaChips.push('公开脱敏版');
      if (item.stats?.updatedAt) metaChips.push(item.stats.updatedAt);

      const primaryBtnLabel = item.primary?.label || '打开查看';
      const secondaryBtn =
        item.gallery?.length && item.primary?.type !== 'gallery'
          ? `<button class="btn btn-ghost" type="button" data-open-id="${escapeHtml(item.id)}" data-open-tab="gallery">图集 (${item.gallery.length})</button>`
          : item.downloads?.length && item.primary?.type !== 'download'
            ? `<button class="btn btn-ghost" type="button" data-open-id="${escapeHtml(item.id)}" data-open-tab="info">附件 (${item.downloads.length})</button>`
            : '';

      return `
        <article class="item-card ${item.featured ? 'featured-card' : ''}" style="--card-accent:${escapeHtml(cat?.accent || '#4f46e5')}">
          <div class="card-main-wrap">
            <div class="card-top">
              <div class="card-badges">
                <span class="cat-badge">
                  <span class="cat-dot" style="background:${escapeHtml(cat?.accent || '#4f46e5')}"></span>
                  ${escapeHtml(cat?.shortName || item.category)}
                </span>
                ${item.course ? `<span class="course-badge">${escapeHtml(item.course)}</span>` : ''}
              </div>
              <button class="star-btn ${isStarred ? 'starred' : ''}" type="button" data-star-id="${escapeHtml(item.id)}" title="${isStarred ? '取消收藏' : '收藏到常用'}" aria-label="收藏">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="${isStarred ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
              </button>
            </div>

            <div class="card-body">
              <h3 class="card-title" data-open-id="${escapeHtml(item.id)}">${escapeHtml(item.title)}</h3>
              <p class="card-subtitle">${escapeHtml(item.subtitle)}</p>
              <p class="card-summary">${escapeHtml(item.summary)}</p>
            </div>

            <div class="card-meta-row">
              ${metaChips.map((m) => `<span class="meta-chip">${escapeHtml(m)}</span>`).join('')}
            </div>

            <div class="card-tags">
              ${(item.tags || [])
                .slice(0, 5)
                .map((t) => `<button type="button" class="tag-chip" data-tag-filter="${escapeHtml(t)}">#${escapeHtml(t)}</button>`)
                .join('')}
            </div>
          </div>

          <div class="card-footer">
            <div class="card-actions-left">
              ${
                item.primary?.type === 'download'
                  ? `<a class="btn btn-primary" href="${escapeHtml(item.primary.path)}" download>${escapeHtml(primaryBtnLabel)}</a>
                     <button class="btn btn-ghost" type="button" data-open-id="${escapeHtml(item.id)}" data-open-tab="info">详情</button>`
                  : `<button class="btn btn-primary" type="button" data-open-id="${escapeHtml(item.id)}">${escapeHtml(primaryBtnLabel)}</button>
                     ${secondaryBtn}`
              }
            </div>
            <span class="card-size">${escapeHtml(item.stats?.sizeLabel || '')}</span>
          </div>
        </article>`;
    })
    .join('');

  // Bind card actions
  container.querySelectorAll('[data-open-id]').forEach((el) => {
    el.addEventListener('click', () => openItem(el.dataset.openId, el.dataset.openTab || null));
  });
  container.querySelectorAll('[data-star-id]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleStar(el.dataset.starId);
    });
  });
  container.querySelectorAll('[data-tag-filter]').forEach((el) => {
    el.addEventListener('click', () => {
      const clicked = el.dataset.tagFilter;
      state.tag = state.tag === clicked ? '' : clicked;
      renderQuickTags();
      renderItems();
    });
  });
}

function syncKindPills() {
  document.querySelectorAll('#kindPills .pill').forEach((p) => {
    p.classList.toggle('active', p.dataset.kind === state.kind);
  });
}

function resetAllFilters() {
  state.nav = 'all';
  state.kind = 'all';
  state.tag = '';
  state.search = '';
  document.getElementById('searchInput').value = '';
  document.getElementById('clearSearchBtn').hidden = true;
  syncKindPills();
  renderQuickTags();
  renderSidebar();
  renderHeaderAndKpis();
  renderItems();
}

// Mobile sidebar drawer
function openMobileSidebar() {
  document.getElementById('sidebar').classList.add('open');
  document.getElementById('sidebarBackdrop').hidden = false;
}
function closeMobileSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sidebarBackdrop').hidden = true;
}

function applyHashRoute() {
  const hash = decodeURIComponent(window.location.hash || '');
  if (hash.startsWith('#/item/')) {
    const id = hash.slice('#/item/'.length);
    openItem(id, null, false);
  } else if (hash.startsWith('#/category/')) {
    const cat = hash.slice('#/category/'.length);
    state.nav = cat;
    renderSidebar();
    renderHeaderAndKpis();
    renderItems();
  }
}

async function init() {
  initTheme();

  // Bind UI controls
  document.getElementById('themeToggleBtn').addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    applyTheme(current === 'dark' ? 'light' : 'dark');
  });

  document.getElementById('openSidebarBtn').addEventListener('click', openMobileSidebar);
  document.getElementById('closeSidebarBtn').addEventListener('click', closeMobileSidebar);
  document.getElementById('sidebarBackdrop').addEventListener('click', closeMobileSidebar);
  document.getElementById('brandHomeLink').addEventListener('click', (e) => {
    e.preventDefault();
    resetAllFilters();
    history.replaceState(null, '', '#/all');
  });

  const searchInput = document.getElementById('searchInput');
  const clearSearchBtn = document.getElementById('clearSearchBtn');
  searchInput.addEventListener('input', (e) => {
    state.search = e.target.value.trim();
    clearSearchBtn.hidden = !state.search;
    renderItems();
  });
  clearSearchBtn.addEventListener('click', () => {
    searchInput.value = '';
    state.search = '';
    clearSearchBtn.hidden = true;
    renderItems();
    searchInput.focus();
  });

  // Cmd+K / Ctrl+K / '/' search shortcut
  window.addEventListener('keydown', (e) => {
    if (viewer.isOpen()) return;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      searchInput.focus();
      searchInput.select();
    } else if (e.key === '/' && document.activeElement !== searchInput && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
      e.preventDefault();
      searchInput.focus();
    }
  });

  document.querySelectorAll('#kindPills .pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.kind = btn.dataset.kind;
      syncKindPills();
      renderItems();
    });
  });

  document.getElementById('sortSelect').addEventListener('change', (e) => {
    state.sort = e.target.value;
    renderItems();
  });

  const viewGridBtn = document.getElementById('viewGridBtn');
  const viewListBtn = document.getElementById('viewListBtn');
  const syncViewButtons = () => {
    viewGridBtn.classList.toggle('active', state.viewMode === 'grid');
    viewListBtn.classList.toggle('active', state.viewMode === 'list');
  };
  syncViewButtons();
  viewGridBtn.addEventListener('click', () => {
    state.viewMode = 'grid';
    localStorage.setItem(STORAGE_KEYS.VIEW, 'grid');
    syncViewButtons();
    renderItems();
  });
  viewListBtn.addEventListener('click', () => {
    state.viewMode = 'list';
    localStorage.setItem(STORAGE_KEYS.VIEW, 'list');
    syncViewButtons();
    renderItems();
  });

  document.getElementById('resetFiltersBtn').addEventListener('click', resetAllFilters);

  // Fetch catalog.json
  try {
    const res = await fetch('./data/catalog.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    state.catalog = await res.json();

    document.getElementById('siteTitle').textContent = state.catalog.site.title;
    const syncDate = new Date(state.catalog.generatedAt).toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
    document.getElementById('syncMeta').textContent = `同步于 ${syncDate}`;

    updateCounts();
    renderSidebar();
    renderQuickTags();
    renderHeaderAndKpis();
    renderItems();
    applyHashRoute();
    window.addEventListener('hashchange', applyHashRoute);
  } catch (err) {
    document.getElementById('itemsContainer').innerHTML = `
      <div class="empty-state" style="grid-column:1/-1;">
        <h3>目录数据加载失败</h3>
        <p>${escapeHtml(err.message)} — 请先运行 <code>npm run sync</code> 生成 <code>site/data/catalog.json</code>。</p>
      </div>`;
  }
}

init();
