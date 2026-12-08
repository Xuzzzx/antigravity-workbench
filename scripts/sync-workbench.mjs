#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const CONFIG_PATH = path.join(ROOT, 'workbench.config.json');
const SITE_DIR = path.join(ROOT, 'site');
const ITEMS_DIR = path.join(SITE_DIR, 'items');
const DATA_DIR = path.join(SITE_DIR, 'data');
const ASSETS_DIR = path.join(SITE_DIR, 'assets');

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function getSourceRoot(config, rootKey) {
  const map = {
    scratch: config.sources.scratchRoot,
    brain: config.sources.brainRoot,
    skills: config.sources.skillsRoot,
  };
  if (!map[rootKey]) throw new Error(`Unknown sourceRoot: ${rootKey}`);
  return map[rootKey];
}

function copyRecursive(src, dest, stats) {
  const st = fs.statSync(src);
  if (st.isDirectory()) {
    ensureDir(dest);
    for (const entry of fs.readdirSync(src)) {
      if (entry.startsWith('.') || entry === 'node_modules' || entry === '__pycache__') continue;
      copyRecursive(path.join(src, entry), path.join(dest, entry), stats);
    }
  } else {
    ensureDir(path.dirname(dest));
    fs.copyFileSync(src, dest);
    stats.files += 1;
    stats.bytes += st.size;
    if (st.mtimeMs > stats.latestMtimeMs) stats.latestMtimeMs = st.mtimeMs;
  }
}

function redactHtmlStudentId(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  // Redact explicit numeric student IDs like "Student ID: 59123456" or "学号：59123456"
  let redacted = raw.replace(
    /((?:Student\s*ID|SID|学号)\s*[:：]\s*)\d{5,12}/gi,
    '$1[Redacted]'
  );
  // Also ensure noindex meta tag in copied standalone HTML pages
  if (!/name=["']robots["']/i.test(redacted) && /<head[^>]*>/i.test(redacted)) {
    redacted = redacted.replace(
      /(<head[^>]*>)/i,
      '$1\n<meta name="robots" content="noindex, nofollow">'
    );
  }
  fs.writeFileSync(filePath, redacted, 'utf8');
  return raw !== redacted;
}

function injectNoIndexToHtmlFiles(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      injectNoIndexToHtmlFiles(full);
    } else if (entry.name.toLowerCase().endsWith('.html')) {
      const content = fs.readFileSync(full, 'utf8');
      if (!/name=["']robots["']/i.test(content) && /<head[^>]*>/i.test(content)) {
        const updated = content.replace(
          /(<head[^>]*>)/i,
          '$1\n<meta name="robots" content="noindex, nofollow">'
        );
        fs.writeFileSync(full, updated, 'utf8');
      }
    }
  }
}

function parseSkillFrontmatter(mdPath) {
  try {
    const raw = fs.readFileSync(mdPath, 'utf8');
    const m = raw.match(/^---\n([\s\S]*?)\n---/);
    if (!m) return {};
    const nameMatch = m[1].match(/^name:\s*(.+)$/m);
    return {
      skillName: nameMatch ? nameMatch[1].trim().replace(/^["']|["']$/g, '') : undefined,
      wordCount: raw.length,
    };
  } catch {
    return {};
  }
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function toPosix(rel) {
  return rel.split(path.sep).join('/');
}

function main() {
  const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));

  // Clean previous synced outputs
  if (fs.existsSync(ITEMS_DIR)) {
    fs.rmSync(ITEMS_DIR, { recursive: true, force: true });
  }
  ensureDir(ITEMS_DIR);
  ensureDir(DATA_DIR);
  ensureDir(ASSETS_DIR);

  // Copy brand icon
  let brandIconRel = null;
  if (config.site.iconSource) {
    const [rootKey, relSrc] = config.site.iconSource.split(':');
    const iconAbs = path.join(getSourceRoot(config, rootKey), relSrc);
    if (fs.existsSync(iconAbs)) {
      const dest = path.join(ASSETS_DIR, 'brand-icon.png');
      fs.copyFileSync(iconAbs, dest);
      brandIconRel = './assets/brand-icon.png';
    }
  }

  const catalogItems = [];
  let grandTotalBytes = 0;
  let grandTotalFiles = 0;
  const warnings = [];

  for (const item of config.items) {
    const baseSrc = path.join(getSourceRoot(config, item.sourceRoot), item.sourceDir || '');
    const itemDest = path.join(ITEMS_DIR, item.id);
    ensureDir(itemDest);

    const stats = { files: 0, bytes: 0, latestMtimeMs: 0 };

    // Copy copyPaths
    if (Array.isArray(item.copyPaths)) {
      for (const rel of item.copyPaths) {
        const src = path.join(baseSrc, rel);
        if (!fs.existsSync(src)) {
          warnings.push(`[${item.id}] Missing source path: ${src}`);
          continue;
        }
        const dest = path.join(itemDest, rel);
        copyRecursive(src, dest, stats);
      }
    }

    // Copy copyFiles (with optional rename & redaction)
    if (Array.isArray(item.copyFiles)) {
      for (const entry of item.copyFiles) {
        const src = path.join(baseSrc, entry.from);
        if (!fs.existsSync(src)) {
          warnings.push(`[${item.id}] Missing source file: ${src}`);
          continue;
        }
        const dest = path.join(itemDest, entry.to);
        ensureDir(path.dirname(dest));
        fs.copyFileSync(src, dest);
        const st = fs.statSync(src);
        stats.files += 1;
        stats.bytes += st.size;
        if (st.mtimeMs > stats.latestMtimeMs) stats.latestMtimeMs = st.mtimeMs;

        if (entry.redactStudentId && config.privacy?.redactStudentIdInHtml) {
          const changed = redactHtmlStudentId(dest);
          if (changed) {
            console.log(`  [privacy] Redacted Student ID in items/${item.id}/${entry.to}`);
          }
        }
      }
    }

    // Copy extraBrainFiles
    if (Array.isArray(item.extraBrainFiles)) {
      for (const entry of item.extraBrainFiles) {
        const src = path.join(config.sources.brainRoot, entry.from);
        if (!fs.existsSync(src)) {
          warnings.push(`[${item.id}] Missing extra brain file: ${src}`);
          continue;
        }
        const dest = path.join(itemDest, entry.to);
        ensureDir(path.dirname(dest));
        fs.copyFileSync(src, dest);
        const st = fs.statSync(src);
        stats.files += 1;
        stats.bytes += st.size;
        if (st.mtimeMs > stats.latestMtimeMs) stats.latestMtimeMs = st.mtimeMs;
      }
    }

    // Optional unredacted binary exports (controlled by privacy flag)
    const downloads = Array.isArray(item.downloads) ? [...item.downloads] : [];
    if (
      Array.isArray(item.optionalBinaryFiles) &&
      config.privacy?.includeUnredactedIs6335BinaryExports
    ) {
      for (const entry of item.optionalBinaryFiles) {
        const src = path.join(baseSrc, entry.from);
        if (fs.existsSync(src)) {
          const dest = path.join(itemDest, entry.to);
          ensureDir(path.dirname(dest));
          fs.copyFileSync(src, dest);
          const st = fs.statSync(src);
          stats.files += 1;
          stats.bytes += st.size;
          downloads.push({
            label: entry.label,
            path: entry.to,
            format: entry.format,
          });
        }
      }
    }

    // Inject noindex meta tag into all copied HTML files
    injectNoIndexToHtmlFiles(itemDest);

    // Build combined glossary JSON for antigravity-zh-pack if present
    if (item.id === 'antigravity-zh-pack') {
      const glossaryPath = path.join(itemDest, 'glossary.json');
      const manualPath = path.join(itemDest, 'manual.json');
      const entries = [];
      if (fs.existsSync(glossaryPath)) {
        try {
          const g = JSON.parse(fs.readFileSync(glossaryPath, 'utf8'));
          if (Array.isArray(g.replace)) {
            for (const pair of g.replace) {
              if (Array.isArray(pair) && pair.length >= 2) {
                entries.push({
                  source: String(pair[0]),
                  target: pair[1] === '' ? '（移除冗余英文括号）' : String(pair[1]),
                  group: '核心术语替换 (glossary)',
                });
              }
            }
          }
          if (Array.isArray(g.keep)) {
            for (const kw of g.keep) {
              entries.push({
                source: String(kw),
                target: '保持英文原样',
                group: '锁定英文原名 (keep)',
              });
            }
          }
        } catch {}
      }
      if (fs.existsSync(manualPath)) {
        try {
          const m = JSON.parse(fs.readFileSync(manualPath, 'utf8'));
          for (const [k, v] of Object.entries(m)) {
            if (k.startsWith('_')) continue;
            if (typeof v === 'string') {
              entries.push({ source: k, target: v, group: '人工精校词条 (manual)' });
            }
          }
        } catch {}
      }
      fs.writeFileSync(
        path.join(itemDest, 'glossary-combined.json'),
        JSON.stringify({ count: entries.length, entries }, null, 2),
        'utf8'
      );
    }

    // Prefix relative paths with ./items/<id>/
    const prefixPath = (p) => `./items/${item.id}/${toPosix(p)}`;

    const primary = item.primary
      ? {
          ...item.primary,
          path:
            item.id === 'antigravity-zh-pack' && item.primary.type === 'glossary'
              ? prefixPath('glossary-combined.json')
              : prefixPath(item.primary.path),
        }
      : null;

    const variants = (item.variants || []).map((v) => ({
      ...v,
      path:
        item.id === 'antigravity-zh-pack' && v.type === 'glossary'
          ? prefixPath('glossary-combined.json')
          : prefixPath(v.path),
    }));

    const gallery = (item.gallery || []).map((g) => ({
      ...g,
      path: prefixPath(g.path),
    }));

    const docs = (item.docs || []).map((d) => ({
      ...d,
      path: prefixPath(d.path),
    }));

    const resolvedDownloads = downloads.map((d) => {
      const abs = path.join(itemDest, d.path);
      const sz = fs.existsSync(abs) ? fs.statSync(abs).size : 0;
      return {
        ...d,
        path: prefixPath(d.path),
        sizeBytes: sz,
        sizeLabel: formatBytes(sz),
      };
    });

    const skillMeta =
      item.kind === 'skill'
        ? parseSkillFrontmatter(path.join(itemDest, 'SKILL.md'))
        : undefined;

    grandTotalBytes += stats.bytes;
    grandTotalFiles += stats.files;

    catalogItems.push({
      id: item.id,
      title: item.title,
      subtitle: item.subtitle,
      category: item.category,
      kind: item.kind,
      featured: Boolean(item.featured),
      course: item.course || '',
      tags: item.tags || [],
      summary: item.summary || '',
      highlights: item.highlights || [],
      privacyNote: item.privacyNote || '',
      primary,
      variants,
      gallery,
      docs,
      downloads: resolvedDownloads,
      externalLinks: item.externalLinks || [],
      skillMeta,
      stats: {
        files: stats.files,
        bytes: stats.bytes,
        sizeLabel: formatBytes(stats.bytes),
        updatedAt: stats.latestMtimeMs
          ? new Date(stats.latestMtimeMs).toISOString().slice(0, 10)
          : new Date().toISOString().slice(0, 10),
      },
    });
  }

  // Detect any untracked new directories in scratchRoot
  const trackedScratchDirs = new Set([
    ...(config.excludedScratchDirs || []),
    ...config.items
      .filter((i) => i.sourceRoot === 'scratch' && i.sourceDir)
      .map((i) => i.sourceDir),
  ]);
  const undiscovered = [];
  if (fs.existsSync(config.sources.scratchRoot)) {
    for (const entry of fs.readdirSync(config.sources.scratchRoot, { withFileTypes: true })) {
      if (!entry.isDirectory() || entry.name.startsWith('.')) continue;
      if (!trackedScratchDirs.has(entry.name)) {
        undiscovered.push(entry.name);
      }
    }
  }

  // Build category counts
  const categoryCounts = {};
  for (const cat of config.categories) categoryCounts[cat.id] = 0;
  for (const it of catalogItems) {
    categoryCounts[it.category] = (categoryCounts[it.category] || 0) + 1;
  }

  const catalog = {
    generatedAt: new Date().toISOString(),
    site: {
      title: config.site.title,
      subtitle: config.site.subtitle,
      owner: config.site.owner,
      icon: brandIconRel,
    },
    summary: {
      totalItems: catalogItems.length,
      interactiveCount: catalogItems.filter((i) =>
        ['app', 'visual'].includes(i.kind)
      ).length,
      reportAndStudyCount: catalogItems.filter((i) =>
        ['report', 'study', 'document'].includes(i.kind)
      ).length,
      skillAndToolCount: catalogItems.filter((i) =>
        ['skill', 'tool', 'gallery'].includes(i.kind)
      ).length,
      totalFiles: grandTotalFiles,
      totalBytes: grandTotalBytes,
      totalSizeLabel: formatBytes(grandTotalBytes),
    },
    categories: config.categories.map((c) => ({
      ...c,
      count: categoryCounts[c.id] || 0,
    })),
    items: catalogItems,
  };

  fs.writeFileSync(
    path.join(DATA_DIR, 'catalog.json'),
    JSON.stringify(catalog, null, 2),
    'utf8'
  );

  console.log(`\nSync complete: ${catalogItems.length} items, ${grandTotalFiles} files (${formatBytes(grandTotalBytes)})`);
  if (warnings.length) {
    console.warn('\nWarnings:');
    for (const w of warnings) console.warn('  -', w);
  }
  if (undiscovered.length) {
    console.log('\nNew untracked scratch directories detected (add to workbench.config.json to publish):');
    for (const d of undiscovered) console.log(`  + ${d}`);
  }
}

main();
