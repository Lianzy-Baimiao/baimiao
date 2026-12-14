import { readFileSync, writeFileSync, mkdirSync, cpSync, existsSync } from 'node:fs';
import { strict as assert } from 'node:assert';

const author = 'https://github.com/Lianzy-Baimiao';
const projects = JSON.parse(readFileSync('projects.json', 'utf8'));
const site = process.env.SITE_URL || 'https://baimiao-46q.pages.dev';
const groups = [...new Set(projects.map(p => p.group))];
const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
// Lucide paths, with license in assets/Lucide-LICENSE.txt. GitHub retains its brand mark.
const icons = {
  arrow: '<path d="M5 12h14" /><path d="m12 5 7 7-7 7" />',
  'chevron-left': '<path d="m15 18-6-6 6-6" />',
  'chevron-right': '<path d="m9 18 6-6-6-6" />',
  store: '<path d="M16 10a4 4 0 0 1-8 0M3.103 6.034h17.794M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z" />',
  'sun': '<circle cx="12" cy="12" r="4" /><path d="M12 2v2" /><path d="M12 20v2" /><path d="m4.93 4.93 1.41 1.41" /><path d="m17.66 17.66 1.41 1.41" /><path d="M2 12h2" /><path d="M20 12h2" /><path d="m6.34 17.66-1.41 1.41" /><path d="m19.07 4.93-1.41 1.41" />',
  'moon': '<path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401" />',
  'monitor': '<rect width="20" height="14" x="2" y="3" rx="2" /><line x1="8" x2="16" y1="21" y2="21" /><line x1="12" x2="12" y1="17" y2="21" />',
  'smartphone': '<rect x="6" y="2" width="12" height="20" rx="2" ry="2" /><path d="M12 18h.01" />',
  'zoom-in': '<circle cx="11" cy="11" r="8" /><line x1="21" x2="16.65" y1="21" y2="16.65" /><line x1="11" x2="11" y1="8" y2="14" /><line x1="8" x2="14" y1="11" y2="11" />',
  'zoom-out': '<circle cx="11" cy="11" r="8" /><line x1="21" x2="16.65" y1="21" y2="16.65" /><line x1="8" x2="14" y1="11" y2="11" />',
  'refresh-cw': '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" /><path d="M21 3v5h-5" /><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" /><path d="M8 16H3v5" />',
  out: '<path d="M7 7h10v10" /><path d="M7 17 17 7" />',
  back: '<path d="m12 19-7-7 7-7" /><path d="M19 12H5" />',
  share: '<path d="m11 6 1.5-1.5a5 5 0 0 1 8.415 3.51A5 5 0 0 1 19.5 11.5L18 13" /><path d="m13 18-1.5 1.5a5 5 0 0 1-8.415-3.51A5 5 0 0 1 4.5 12.5L6 11" /><path d="m9 15 6-6" />',
  expand: '<path d="M15 3h6v6" /><path d="m21 3-7 7" /><path d="m3 21 7-7" /><path d="M9 21H3v-6" />',
  download: '<path d="M12 15V3" /><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m7 10 5 5 5-5" />',
  close: '<path d="M18 6 6 18" /><path d="m6 6 12 12" />',
  github: '<path fill="currentColor" stroke="none" d="M12 .7a11.6 11.6 0 0 0-3.67 22.6c.58.1.8-.25.8-.56V20.6c-3.23.7-3.91-1.37-3.91-1.37-.53-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.71.08-.71 1.17.08 1.78 1.2 1.78 1.2 1.04 1.77 2.73 1.26 3.4.96.1-.75.4-1.26.74-1.55-2.58-.29-5.29-1.29-5.29-5.74 0-1.27.45-2.31 1.2-3.13-.12-.3-.52-1.49.12-3.09 0 0 .98-.32 3.2 1.19a11.03 11.03 0 0 1 5.83 0c2.21-1.5 3.19-1.19 3.19-1.19.64 1.6.24 2.79.12 3.09.75.82 1.2 1.86 1.2 3.13 0 4.46-2.72 5.44-5.3 5.73.42.36.79 1.06.79 2.14v3.17c0 .31.21.67.8.56A11.6 11.6 0 0 0 12 .7Z"/>'
};
const icon = key => `<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icons[key]}</svg>`;
const slug = p => p.name.toLowerCase();
const logo = p => slug(p)+(p.name==='WowAltBoard'?'.svg':'.webp');
const ext = (href, text, cls='', label='') => `<a class="${cls}" href="${esc(href)}" target="_blank" rel="noopener"${label ? ` aria-label="${esc(label)}" title="${esc(label)}"` : ''}>${text}</a>`;
const featured = [...projects].sort((a,b) => Number(b.name === 'FluentCal') - Number(a.name === 'FluentCal'));
const preview = p => slug(p) + (p.preview ?? 1) + '.webp';
const control = (action, key, label) =>
  `<button type="button" class="tool" data-${action} aria-label="${label}" title="${label}">${icon(key)}</button>`;
const close = control('close','close','关闭');
const previous = control('prev','chevron-left','上一张截图');
const next = control('next','chevron-right','下一张截图');

function page(title, description, content, base='./', p=featured[0], path='/') {
  const url = path && esc(new URL(path,site));
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="website">
${url ? `<link rel="canonical" href="${url}"><meta property="og:url" content="${url}">` : ''}
<meta property="og:site_name" content="白描">
<meta property="og:image" content="${esc(new URL('/assets/'+preview(p),site))}">
<meta property="og:image:alt" content="${p.name} · ${esc(p.screens[(p.preview ?? 1)-1])}">
<link rel="icon" type="image/x-icon" sizes="16x16 32x32 48x48" href="${base}favicon.ico">
<link rel="apple-touch-icon" sizes="180x180" href="${base}assets/apple-touch-icon.png">
<link rel="stylesheet" href="${base}style.css">
<script defer src="${base}site.js"></script>
</head>
<body>
<header><div class="wrap bar">
<a class="brand" href="${base}" aria-label="白描首页"><img src="${base}assets/baimiao-cat.webp" width="42" height="42" alt="">白描</a>
<nav aria-label="主导航">
<a href="${base}#projects">全部软件</a>
<button type="button" data-about>关于</button>
${ext(author,icon('github')+'<span>GitHub</span>'+icon('out'),'github','白描的 GitHub')}
<button type="button" class="tool" aria-label="切换主题" data-theme-toggle hidden>${icon('moon')}${icon('sun')}</button>
</nav></div></header>
<main>${content}</main>
<footer class="wrap"><span>© 白描 · Lianzy-Baimiao</span>${ext(author+'/baimiao','网站源码 '+icon('out'))}</footer>
<dialog id="about" aria-labelledby="about-title">${close}
<img src="${base}assets/baimiao-cat.webp" width="72" height="72" alt="白描的橘猫">
<h2 id="about-title">你好，我是白描。</h2>
<p>这里收录了我写的桌面软件。有些用来整理日程、处理图片，有些是为了听歌和玩《魔兽世界》。</p>
<p>遇到问题或有新想法，欢迎在对应项目的 GitHub Issues 里告诉我。</p>
${ext(author,icon('github')+' Lianzy-Baimiao '+icon('out'),'github')}
</dialog>
</body></html>\n`;
}

const zoom = `<dialog id="zoom" aria-label="查看完整截图">
<div class="zoomBar">${previous}<span aria-live="polite"></span>${next}
<button type="button" class="tool" data-scale aria-label="原始尺寸" title="原始尺寸">${icon('zoom-in')}${icon('zoom-out')}</button>${close}</div>
<div class="pan"><img alt=""><p role="status" hidden>截图暂时无法显示</p></div>
</dialog>`;

function actions(p, detail) {
  const primary = p.store
    ? ext(p.store,icon('store')+'微软商店','primary','从微软商店获取 '+p.name+' (Microsoft Store)')
    : ext(p.download,icon('download')+(p.warning?'查看开发版':'下载最新版'),'primary');
  const more = [
    p.store && ext(p.download,icon('download')+(p.android?'Windows 安装包':'GitHub 下载'),'release'),
    p.android && ext(p.android,icon('smartphone')+'Android 版','android')
  ].filter(Boolean);
  return `<div class="actions">
    ${primary}
    ${detail ? '' : `<a class="secondary" href="${slug(p)}/">了解详情 ${icon('arrow')}</a>`}
    ${ext(author+'/'+p.name,icon('github')+`<span>${detail ? 'GitHub' : '源码'}</span>`,'source',p.name+' GitHub 源码')}
    ${more.length ? `<div class="alternates">${more.join('')}</div>` : ''}
  </div>`;
}

function gallery(p,detail) {
  const base = detail ? '../assets/' : 'assets/';
  const start = (p.preview ?? 1)-1;
  return `<div class="gallery" aria-label="${p.name} 界面预览" role="group">
    <div class="viewer">
      ${previous}
      <a class="frame" href="${base}${preview(p)}" title="放大查看截图" aria-label="放大查看截图">
        <img src="${base}${preview(p)}" alt="${p.name} · ${esc(p.screens[start])}" ${detail || p===featured[0] ? 'fetchpriority="high"' : 'loading="lazy"'}>
      </a>
      <div class="unavailable" role="status" hidden>截图暂时无法显示<button type="button" data-retry>${icon('refresh-cw')}重新加载</button></div>
      ${next}
    </div>
    <div class="switcher">
      <div class="tabs${p.screens.length>3?' compact':''}" role="group" aria-label="选择截图">
      ${p.screens.map((name,i)=>`<a href="${base}${slug(p)}${i+1}.webp" aria-current="${i===start}">${esc(name)}</a>`).join('')}
      </div>
      ${control('expand','expand','放大查看截图')}
    </div>
  </div>`;
}

function showcase(p,detail=false) {
  const id = slug(p);
  const base = detail ? '../' : './';
  const heading = detail ? 'h1' : 'h2';
  return `<section class="product" data-name="${p.name}"
    ${detail ? '' : `role="tabpanel" id="show-${id}" aria-labelledby="tab-${id}" ${p===featured[0]?'':'hidden'}`}>
    <div class="copy">
      <${heading}>${detail ? `<img src="${base}assets/${logo(p)}" width="50" height="50" alt="">` : ''}${p.name}</${heading}>
      <p>${esc(detail ? p.tagline : p.cover)}<span class="platform">${icon('monitor')}${esc(p.platforms)}</span></p>
      ${p.warning ? `<aside>${esc(p.warning)}</aside>` : ''}
      ${actions(p,detail)}
    </div>
    ${gallery(p,detail)}
  </section>`;
}

function card(p) {
  return `<a class="card" data-group="${esc(p.group)}" href="${slug(p)}/">
  <img src="assets/${logo(p)}" width="46" height="46" alt="">
  <div class="caption"><h3>${p.name} <span>${esc(p.category)}</span></h3>
  <p>${esc(p.cover)}</p></div><span class="os">${esc(p.platforms)}</span>${icon('arrow')}</a>`;
}
function home() {
  return page('白描 · 桌面软件',projects.map(p=>p.name+' '+p.category).join('、')+'。查看界面、功能和下载地址。',`
<h1 class="sr">白描 · 桌面软件</h1>
<div class="dock" role="tablist" aria-label="选择软件" hidden>
${featured.map((p,i)=>`<button type="button" role="tab" aria-controls="show-${slug(p)}" id="tab-${slug(p)}" aria-selected="${i===0}" tabindex="${i===0?0:-1}"><img src="assets/${logo(p)}" width="30" height="30" alt="">${p.name}</button>`).join('')}
</div>
<div class="stage"><canvas aria-hidden="true"></canvas>
${featured.map(p=>showcase(p)).join('\n')}</div>
<section id="projects" class="wrap">
<div class="sectionbar"><h2>全部软件<small aria-live="polite">${String(projects.length).padStart(2,'0')}</small></h2>
<div class="filters" role="group" aria-label="按分类筛选" hidden>
${['全部', ...groups].map((g,i)=>`<button type="button" aria-pressed="${!i}">${esc(g)}</button>`).join('')}
</div></div>
<div class="cards">${featured.map(card).join('\n')}</div></section>`+zoom);
}
function detail(p) {
  return page(p.name+' · '+p.category+' | 白描',p.summary,`
<article>
<div class="wrap crumb"><a href="../#projects">${icon('back')} 全部软件</a><button type="button" id="share" hidden>${icon('share')}<span aria-live="polite">复制链接</span></button></div>
<div class="stage"><canvas aria-hidden="true"></canvas>${showcase(p,true)}</div>
<div class="wrap">
<section class="features"><h2>${esc(p.category)}</h2><p>${esc(p.summary)}</p>
<div class="columns">${p.features.map(([name,text])=>`<div><h3>${esc(name)}</h3><p>${esc(text)}</p></div>`).join('')}</div></section>
<section class="steps"><h2>快速上手</h2><ol>${p.steps.map(step=>`<li>${esc(step)}</li>`).join('')}</ol>
${ext(author+'/'+p.name+'/issues','反馈问题 '+icon('out'))}</section>
</div></article>`+zoom,'../',p, '/'+slug(p)+'/');
}

assert(projects.length && new Set(projects.map(slug)).size===projects.length);
for (const p of projects) {
  assert(/^[A-Za-z0-9-]+$/.test(p.name));
  assert(p.download===author+'/'+p.name+'/releases/latest');
  for (const link of [p.store,p.android].filter(Boolean)) assert(['https://apps.microsoft.com','https://github.com'].includes(new URL(link).origin));
  assert(p.screens[(p.preview ?? 1)-1], 'Missing preview for '+p.name);
  for (const f of [logo(p), ...p.screens.map((_,i)=>slug(p)+(i+1)+'.webp')]) assert(existsSync('assets/'+f), f);
}
mkdirSync('dist',{recursive:true});
for (const f of ['assets','favicon.ico','site.js','style.css','_headers']) cpSync(f,'dist/'+f,{recursive:true});
writeFileSync('dist/index.html',home());
for (const p of projects) {
  const dir = 'dist/'+slug(p);
  mkdirSync(dir,{recursive:true});
  writeFileSync(dir+'/index.html',detail(p));
}
writeFileSync('dist/404.html', page('页面未找到 | 白描','返回白描软件库','<div class="wrap missing"><h1>找不到这个页面</h1><a class="primary" href="/#projects">返回软件库</a></div>','/',undefined,null));
console.log(`Built home, ${projects.length} project pages and 404.`);
const urls = ['/',...projects.map(p => '/'+slug(p)+'/')];
writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(path=>`  <url><loc>${esc(new URL(path,site))}</loc></url>`).join('\n')+'\n</urlset>\n');
writeFileSync('dist/robots.txt',`User-agent: *\nAllow: /\nSitemap: ${new URL('/sitemap.xml', site)}\n`);
