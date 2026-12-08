import { renderMarkdown } from './markdown.js';

function escapeHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function createStageViewer({ onClose, showToast, getCategory }) {
  const overlay = document.getElementById('stageOverlay');
  const modal = document.getElementById('stageModal');
  const catBadge = document.getElementById('stageCategoryBadge');
  const titleEl = document.getElementById('stageTitle');
  const subtitleEl = document.getElementById('stageSubtitle');
  const tabsEl = document.getElementById('stageTabs');
  const bodyEl = document.getElementById('stageBody');
  const vpControls = document.getElementById('viewportControls');
  const openNewTabEl = document.getElementById('stageOpenNewTab');
  const shareBtn = document.getElementById('stageShareBtn');
  const fullscreenBtn = document.getElementById('stageFullscreenBtn');
  const closeBtn = document.getElementById('stageCloseBtn');

  let currentItem = null;
  let currentTabs = [];
  let activeTabIndex = 0;
  let currentViewport = 'desktop';
  let galleryIndex = 0;

  function buildTabs(item) {
    const tabs = [];
    const seen = new Set();

    const addTab = (tab) => {
      const key = `${tab.type}:${tab.path || tab.label}`;
      if (seen.has(key)) return;
      seen.add(key);
      tabs.push(tab);
    };

    if (item.variants && item.variants.length > 0) {
      for (const v of item.variants) {
        addTab({ label: v.label, type: v.type, path: v.path });
      }
    } else if (item.primary) {
      if (item.primary.type === 'gallery') {
        addTab({ label: `图表画廊 (${(item.gallery || []).length})`, type: 'gallery', path: item.primary.path });
      } else if (item.primary.type !== 'download') {
        addTab({ label: item.primary.label || '在线预览', type: item.primary.type, path: item.primary.path });
      }
    }

    if (item.gallery && item.gallery.length > 0 && !tabs.some((t) => t.type === 'gallery')) {
      addTab({ label: `图表画廊 (${item.gallery.length})`, type: 'gallery', path: item.gallery[0].path });
    }

    if (item.docs && item.docs.length > 0) {
      for (const d of item.docs) {
        addTab({ label: d.label, type: 'markdown', path: d.path });
      }
    }

    const dlCount = (item.downloads || []).length;
    addTab({
      label: dlCount > 0 ? `简介与附件 (${dlCount})` : '项目简介',
      type: 'info',
      path: null,
    });

    return tabs;
  }

  function setViewport(vp) {
    currentViewport = vp;
    vpControls.querySelectorAll('.vp-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.vp === vp);
    });
    const wrap = bodyEl.querySelector('.iframe-stage-wrap');
    if (wrap) {
      wrap.classList.remove('vp-desktop', 'vp-tablet', 'vp-mobile');
      wrap.classList.add(`vp-${vp}`);
    }
  }

  async function renderTab(index) {
    activeTabIndex = index;
    const tab = currentTabs[index];
    if (!tab) return;

    tabsEl.querySelectorAll('.stage-tab').forEach((btn, i) => {
      btn.classList.toggle('active', i === index);
    });

    // Update topbar action controls
    const isIframe = tab.type === 'iframe';
    vpControls.hidden = !isIframe;

    if (tab.path && tab.type !== 'info' && tab.type !== 'glossary') {
      openNewTabEl.hidden = false;
      openNewTabEl.href = tab.path;
    } else {
      openNewTabEl.hidden = true;
    }

    bodyEl.scrollTop = 0;

    if (tab.type === 'iframe') {
      bodyEl.innerHTML = `
        <div class="iframe-stage-wrap vp-${currentViewport}">
          <iframe class="stage-iframe" src="${escapeHtml(tab.path)}" title="${escapeHtml(currentItem.title)}"></iframe>
        </div>`;
      return;
    }

    if (tab.type === 'pdf') {
      bodyEl.innerHTML = `
        <div class="pdf-wrap">
          <div class="pdf-toolbar">
            <span>PDF 预览：${escapeHtml(tab.label)}（如移动端浏览器不支持内嵌 PDF，请点击右侧按钮）</span>
            <div style="display:flex;gap:8px;">
              <a class="btn btn-ghost" href="${escapeHtml(tab.path)}" target="_blank" rel="noopener">新窗口打开</a>
              <a class="btn btn-primary" href="${escapeHtml(tab.path)}" download>下载 PDF</a>
            </div>
          </div>
          <iframe class="stage-iframe" src="${escapeHtml(tab.path)}" title="${escapeHtml(tab.label)}"></iframe>
        </div>`;
      return;
    }

    if (tab.type === 'markdown') {
      bodyEl.innerHTML = `<div style="padding:32px;text-align:center;color:var(--text-muted);">正在加载文档…</div>`;
      try {
        const res = await fetch(tab.path);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const mdText = await res.text();
        const { html, toc } = renderMarkdown(mdText);
        const tocHtml = toc.length
          ? `<aside class="md-toc">
              <div class="md-toc-title">文档大纲</div>
              ${toc
                .map(
                  (h) =>
                    `<a href="#${h.id}" class="toc-l${h.level}" data-toc-target="${h.id}">${escapeHtml(h.text)}</a>`
                )
                .join('')}
            </aside>`
          : '';
        bodyEl.innerHTML = `
          <div class="md-layout" style="${toc.length ? '' : 'grid-template-columns:1fr;'}">
            ${tocHtml}
            <article class="md-article">${html}</article>
          </div>`;
        bodyEl.querySelectorAll('[data-toc-target]').forEach((a) => {
          a.addEventListener('click', (e) => {
            e.preventDefault();
            const target = bodyEl.querySelector(`#${a.dataset.tocTarget}`);
            if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          });
        });
      } catch (err) {
        bodyEl.innerHTML = `<div style="padding:32px;color:#ef4444;">无法加载文档：${escapeHtml(err.message)}</div>`;
      }
      return;
    }

    if (tab.type === 'gallery') {
      galleryIndex = 0;
      renderGallery(currentItem.gallery || []);
      return;
    }

    if (tab.type === 'glossary') {
      await renderGlossary(tab.path);
      return;
    }

    // Default: Overview & Downloads
    renderInfoPanel(currentItem);
  }

  function renderGallery(images) {
    if (!images.length) {
      bodyEl.innerHTML = `<div style="padding:32px;text-align:center;color:var(--text-muted);">暂无图表</div>`;
      return;
    }
    const active = images[galleryIndex] || images[0];
    openNewTabEl.hidden = false;
    openNewTabEl.href = active.path;

    bodyEl.innerHTML = `
      <div class="gallery-stage">
        <div class="gallery-hero">
          <img src="${escapeHtml(active.path)}" alt="${escapeHtml(active.title)}">
          <div class="gallery-hero-bar">
            <div>
              <strong>${escapeHtml(active.title)}</strong>
              <span style="margin-left:8px;color:var(--text-muted);font-size:12px;">${galleryIndex + 1} / ${images.length}（支持 ← / → 方向键切换）</span>
            </div>
            <div style="display:flex;gap:8px;">
              <button class="btn btn-ghost" type="button" id="galPrevBtn">上一张</button>
              <button class="btn btn-ghost" type="button" id="galNextBtn">下一张</button>
              <a class="btn btn-primary" href="${escapeHtml(active.path)}" download>下载原图</a>
            </div>
          </div>
        </div>
        <div class="gallery-thumbs">
          ${images
            .map(
              (img, idx) => `
            <button type="button" class="gallery-thumb ${idx === galleryIndex ? 'active' : ''}" data-gal-idx="${idx}">
              <img src="${escapeHtml(img.path)}" alt="${escapeHtml(img.title)}" loading="lazy">
              <span>${escapeHtml(img.title)}</span>
            </button>`
            )
            .join('')}
        </div>
      </div>`;

    bodyEl.querySelector('#galPrevBtn')?.addEventListener('click', () => {
      galleryIndex = (galleryIndex - 1 + images.length) % images.length;
      renderGallery(images);
    });
    bodyEl.querySelector('#galNextBtn')?.addEventListener('click', () => {
      galleryIndex = (galleryIndex + 1) % images.length;
      renderGallery(images);
    });
    bodyEl.querySelectorAll('[data-gal-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        galleryIndex = Number(btn.dataset.galIdx);
        renderGallery(images);
      });
    });
  }

  async function renderGlossary(jsonPath) {
    bodyEl.innerHTML = `<div style="padding:32px;text-align:center;color:var(--text-muted);">正在加载术语词表…</div>`;
    try {
      const res = await fetch(jsonPath);
      const data = await res.json();
      const entries = data.entries || [];
      let q = '';
      let group = 'all';

      const draw = () => {
        const filtered = entries.filter((e) => {
          if (group !== 'all' && e.group !== group) return false;
          if (!q) return true;
          const kw = q.toLowerCase();
          return e.source.toLowerCase().includes(kw) || e.target.toLowerCase().includes(kw);
        });
        const tbody = bodyEl.querySelector('#glossaryTbody');
        const countEl = bodyEl.querySelector('#glossaryCount');
        if (countEl) countEl.textContent = `匹配 ${filtered.length} / ${entries.length} 条`;
        if (tbody) {
          tbody.innerHTML = filtered
            .slice(0, 300)
            .map(
              (e) => `
            <tr>
              <td><code>${escapeHtml(e.source)}</code></td>
              <td><strong>${escapeHtml(e.target)}</strong></td>
              <td style="color:var(--text-muted);font-size:12px;">${escapeHtml(e.group)}</td>
            </tr>`
            )
            .join('');
        }
      };

      const groups = Array.from(new Set(entries.map((e) => e.group)));
      bodyEl.innerHTML = `
        <div class="glossary-panel">
          <div class="glossary-controls">
            <input id="glossarySearchInput" class="glossary-search" type="search" placeholder="输入英文原词或中文译名实时检索…">
            <select id="glossaryGroupSelect" class="control-select">
              <option value="all">全部词库 (${entries.length})</option>
              ${groups.map((g) => `<option value="${escapeHtml(g)}">${escapeHtml(g)}</option>`).join('')}
            </select>
            <div id="glossaryCount" style="display:flex;align-items:center;font-size:12.5px;color:var(--text-muted);"></div>
          </div>
          <div class="glossary-table-wrap">
            <table class="glossary-table">
              <thead><tr><th>英文原词</th><th>中文规范译名</th><th>词库来源</th></tr></thead>
              <tbody id="glossaryTbody"></tbody>
            </table>
          </div>
        </div>`;

      bodyEl.querySelector('#glossarySearchInput').addEventListener('input', (e) => {
        q = e.target.value.trim();
        draw();
      });
      bodyEl.querySelector('#glossaryGroupSelect').addEventListener('change', (e) => {
        group = e.target.value;
        draw();
      });
      draw();
    } catch (err) {
      bodyEl.innerHTML = `<div style="padding:32px;color:#ef4444;">加载词表失败：${escapeHtml(err.message)}</div>`;
    }
  }

  function renderInfoPanel(item) {
    const downloadsHtml =
      item.downloads && item.downloads.length
        ? `<div class="info-card">
            <h3>可下载成品附件（${item.downloads.length}）</h3>
            <div class="download-list">
              ${item.downloads
                .map(
                  (d) => `
                <a class="download-item" href="${escapeHtml(d.path)}" download>
                  <div>
                    <div style="font-weight:600;font-size:13px;">${escapeHtml(d.label)}</div>
                    <div style="font-size:11.5px;color:var(--text-muted);">${escapeHtml(d.sizeLabel || '')}</div>
                  </div>
                  <span class="download-format">${escapeHtml(d.format || 'FILE')}</span>
                </a>`
                )
                .join('')}
            </div>
          </div>`
        : '';

    const extLinksHtml =
      item.externalLinks && item.externalLinks.length
        ? `<div class="info-card">
            <h3>外部独立部署镜像</h3>
            <div style="display:flex;flex-wrap:wrap;gap:10px;">
              ${item.externalLinks
                .map(
                  (l) =>
                    `<a class="btn btn-ghost" href="${escapeHtml(l.url)}" target="_blank" rel="noopener">${escapeHtml(l.label)} ↗</a>`
                )
                .join('')}
            </div>
          </div>`
        : '';

    const privacyHtml = item.privacyNote
      ? `<div class="privacy-callout"><strong>隐私保护提示：</strong>${escapeHtml(item.privacyNote)}</div>`
      : '';

    bodyEl.innerHTML = `
      <div class="info-panel">
        <div class="info-card">
          <h3>产出简介</h3>
          <p style="margin:0 0 14px;color:var(--text-secondary);">${escapeHtml(item.summary)}</p>
          ${
            item.highlights && item.highlights.length
              ? `<ul class="highlight-list">${item.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}</ul>`
              : ''
          }
          <div class="card-meta-row" style="margin-top:14px;">
            <span class="meta-chip">归属：${escapeHtml(item.course || 'Antigravity')}</span>
            <span class="meta-chip">同步文件：${item.stats?.files || 0} 个</span>
            <span class="meta-chip">占用体积：${escapeHtml(item.stats?.sizeLabel || '')}</span>
            <span class="meta-chip">最近更新：${escapeHtml(item.stats?.updatedAt || '')}</span>
          </div>
        </div>
        ${privacyHtml}
        ${downloadsHtml}
        ${extLinksHtml}
      </div>`;
  }

  function open(item, preferredTabType = null) {
    currentItem = item;
    const cat = getCategory(item.category);
    catBadge.innerHTML = `<span class="cat-dot" style="background:${escapeHtml(cat?.accent || '#4f46e5')}"></span>${escapeHtml(cat?.shortName || item.category)}`;
    titleEl.textContent = item.title;
    subtitleEl.textContent = item.subtitle || '';

    currentTabs = buildTabs(item);
    tabsEl.innerHTML = currentTabs
      .map(
        (t, idx) =>
          `<button class="stage-tab" type="button" role="tab" data-tab-idx="${idx}">${escapeHtml(t.label)}</button>`
      )
      .join('');

    tabsEl.querySelectorAll('.stage-tab').forEach((btn) => {
      btn.addEventListener('click', () => renderTab(Number(btn.dataset.tabIdx)));
    });

    let startIdx = 0;
    if (preferredTabType) {
      const found = currentTabs.findIndex((t) => t.type === preferredTabType);
      if (found >= 0) startIdx = found;
    }

    overlay.hidden = false;
    document.body.style.overflow = 'hidden';
    setViewport('desktop');
    renderTab(startIdx);
  }

  function close() {
    if (overlay.hidden) return;
    overlay.hidden = true;
    modal.classList.remove('fullscreen');
    bodyEl.innerHTML = '';
    document.body.style.overflow = '';
    currentItem = null;
    if (onClose) onClose();
  }

  // Event bindings
  closeBtn.addEventListener('click', close);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });
  fullscreenBtn.addEventListener('click', () => {
    modal.classList.toggle('fullscreen');
  });
  vpControls.querySelectorAll('.vp-btn').forEach((btn) => {
    btn.addEventListener('click', () => setViewport(btn.dataset.vp));
  });
  shareBtn.addEventListener('click', async () => {
    if (!currentItem) return;
    const shareUrl = `${window.location.origin}${window.location.pathname}#/item/${encodeURIComponent(currentItem.id)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast('已复制该产出的直达链接');
    } catch {
      showToast(`链接：${shareUrl}`);
    }
  });

  window.addEventListener('keydown', (e) => {
    if (overlay.hidden) return;
    if (e.key === 'Escape') {
      close();
      return;
    }
    const activeTab = currentTabs[activeTabIndex];
    if (activeTab && activeTab.type === 'gallery' && currentItem?.gallery?.length) {
      if (e.key === 'ArrowRight') {
        galleryIndex = (galleryIndex + 1) % currentItem.gallery.length;
        renderGallery(currentItem.gallery);
      } else if (e.key === 'ArrowLeft') {
        galleryIndex = (galleryIndex - 1 + currentItem.gallery.length) % currentItem.gallery.length;
        renderGallery(currentItem.gallery);
      }
    }
  });

  return { open, close, isOpen: () => !overlay.hidden };
}
