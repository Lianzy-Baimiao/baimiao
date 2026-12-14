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
  down: '<path d="M12 5v14" /><path d="m19 12-7 7-7-7" />',
  out: '<path d="M7 7h10v10" /><path d="M7 17 17 7" />',
  back: '<path d="m12 19-7-7 7-7" /><path d="M19 12H5" />',
  share: '<path d="m11 6 1.5-1.5a5 5 0 0 1 8.415 3.51A5 5 0 0 1 19.5 11.5L18 13" /><path d="m13 18-1.5 1.5a5 5 0 0 1-8.415-3.51A5 5 0 0 1 4.5 12.5L6 11" /><path d="m9 15 6-6" />',
  expand: '<path d="M15 3h6v6" /><path d="m21 3-7 7" /><path d="m3 21 7-7" /><path d="M9 21H3v-6" />',
  download: '<path d="M12 15V3" /><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m7 10 5 5 5-5" />',
  close: '<path d="M18 6 6 18" /><path d="m6 6 12 12" />',
  github: '<path fill="currentColor" stroke="none" d="M12 .7a11.6 11.6 0 0 0-3.67 22.6c.58.1.8-.25.8-.56V20.6c-3.23.7-3.91-1.37-3.91-1.37-.53-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.71.08-.71 1.17.08 1.78 1.2 1.78 1.2 1.04 1.77 2.73 1.26 3.4.96.1-.75.4-1.26.74-1.55-2.58-.29-5.29-1.29-5.29-5.74 0-1.27.45-2.31 1.2-3.13-.12-.3-.52-1.49.12-3.09 0 0 .98-.32 3.2 1.19a11.03 11.03 0 0 1 5.83 0c2.21-1.5 3.19-1.19 3.19-1.19.64 1.6.24 2.79.12 3.09.75.82 1.2 1.86 1.2 3.13 0 4.46-2.72 5.44-5.3 5.73.42.36.79 1.06.79 2.14v3.17c0 .31.21.67.8.56A11.6 11.6 0 0 0 12 .7Z"/>'
};
const icon = key => `<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${icons[key]}</svg>`;
const slug = p => p.name.toLowerCase();
const logo = p => slug(p)+(p.name==='WowAltBoard'?'.svg':'.webp');
const ext = (href, text, cls='') => `<a class="${cls}" href="${esc(href)}" target="_blank" rel="noopener">${text}</a>`;
const close = `<button type="button" class="close" aria-label="关闭" title="关闭" data-close>${icon('close')}</button>`;
function page(title, description, content, base='./', image='landscape.webp', path='/') {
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
${path ? `<link rel="canonical" href="${esc(new URL(path,site))}"><meta property="og:url" content="${esc(new URL(path,site))}">` : ''}
<meta property="og:site_name" content="白描">
${site ? `<meta property="og:image" content="${esc(new URL('/assets/'+image,site))}">` : ''}
<link rel="icon" type="image/svg+xml" href="${base}assets/mark.svg">
<link rel="preload" href="${base}assets/noto-serif-sc.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${base}style.css">
<script defer src="${base}site.js"></script>
</head>
<body>
<header><div class="wrap bar">
<a class="brand" href="${base}" aria-label="白描首页"><img src="${base}assets/mark.svg" width="40" height="36" alt="">白描<span lang="en">Baimiao</span></a>
<nav aria-label="主导航">
<a href="${base}#projects">作品集</a>
<button type="button" data-about>关于</button>
${ext(author,'GitHub'+icon('out'),'github')}
</nav></div></header>
<main>${content}</main>
<div class="space" aria-hidden="true"></div>
<footer class="wrap"><span>© 白描 · Lianzy-Baimiao</span>${ext(author+'/baimiao','网站源码 '+icon('out'))}</footer>
<dialog id="about" aria-labelledby="about-title">${close}
<img src="${base}assets/brush.webp" width="88" alt="">
<h2 id="about-title">你好，我是白描。</h2>
<p>这里收录了我写的桌面软件。有些用来整理日程、处理图片，有些是为了听歌和玩《魔兽世界》。</p>
<p>遇到问题或有新想法，欢迎在对应项目的 GitHub Issues 里告诉我。</p>
${ext(author,icon('github')+' Lianzy-Baimiao '+icon('out'),'github')}
</dialog>
</body></html>\n`;
}

function card(p) {
  const id=slug(p);
  return `<a class="card ${id}" data-group="${esc(p.group)}" href="${id}/">
  <img class="art" src="assets/${id}-preview.webp" alt="" width="600" height="384">
  <div class="caption"><div class="title"><h3>${p.name}</h3><span>${esc(p.category)}</span></div>
  <p>${esc(p.cover)}</p></div>${icon('arrow')}</a>`;
}
function home() {
  return page('白描 · 桌面软件作品集',projects.map(p=>p.name+' '+p.category).join('、')+'。查看功能介绍、使用方法和下载地址。',`
<section class="hero"><div class="wrap intro">
<h1><img src="assets/brush.webp" width="1050" height="480" alt="白描"><span class="seal" aria-hidden="true">印</span></h1>
<p>写给自己用的桌面软件，也分享给你。</p>
<a href="#projects" class="primary"><span>浏览作品</span>${icon('down')}</a>
</div></section>
<section id="projects" class="wrap">
<div class="sectionbar"><h2>作品集<small aria-live="polite">${String(projects.length).padStart(2,'0')}</small></h2>
<div class="filters" role="group" aria-label="按分类筛选" hidden>
${['全部', ...groups].map((g,i)=>`<button type="button" aria-pressed="${!i}">${esc(g)}</button>`).join('')}
</div></div>
<div class="cards">${projects.map(card).join('\n')}</div></section>`);
}
function detail(p) {
  const id = slug(p);
  const repo = author+'/'+p.name;
  return page(p.name+' · '+p.category+' | 白描',p.summary,`
<article class="wrap ${id}">
<div class="crumb"><a href="../#projects">${icon('back')} 全部作品</a><button type="button" id="share">${icon('share')}<span aria-live="polite">复制链接</span></button></div>
<div class="lead">
<div class="copy">
<h1>${p.name}</h1>
<p class="platform">${esc(p.category)}<i></i>${esc(p.platforms)}</p>
<h2>${esc(p.tagline)}</h2><p>${esc(p.summary)}</p>
${p.warning?`<aside>${esc(p.warning)}</aside>`:''}
<div class="buttons">${ext(p.download,icon('download')+(p.warning?'查看开发版':'下载最新版'),'primary')}${ext(repo,icon('github')+' GitHub','secondary')}</div>
<div class="other">${p.store?ext(p.store,'Microsoft Store '+icon('out')):''}${p.android?ext(p.android,'Android 版 '+icon('out')):''}</div>
</div>
<div class="gallery">
<a href="../assets/${id}1.webp" class="frame" aria-label="放大查看原色截图" title="放大查看原色截图"><img src="../assets/${id}1.webp" alt="${p.name} · ${esc(p.screens[0])}"><span>${icon('expand')}</span></a>
<p class="unavailable" role="status" hidden>截图暂时无法显示。</p>
<div class="tabs" role="group" aria-label="界面预览">${p.screens.map((name,i)=>`<a href="../assets/${id}${i+1}.webp" aria-current="${!i}">${esc(name)}</a>`).join('')}</div>
</div></div>
<div class="space" aria-hidden="true"></div><section class="features"><h2>主要功能</h2><div>${p.features.map(([name,text])=>`<div><h3>${esc(name)}</h3><p>${esc(text)}</p></div>`).join('')}</div></section>
<div class="space" aria-hidden="true"></div><section class="steps"><h2>快速上手</h2><ol>${p.steps.map(step=>`<li>${esc(step)}</li>`).join('')}</ol>
${ext(repo+'/issues','反馈问题 '+icon('out'))}</section>
</article>
<dialog id="zoom" aria-label="查看完整截图">${close}<img alt=""></dialog>`,'../',id+'1.webp', '/'+id+'/');
}

assert(projects.length && new Set(projects.map(slug)).size===projects.length);
for (const p of projects) {
  assert(/^[A-Za-z0-9-]+$/.test(p.name));
  assert(p.download===author+'/'+p.name+'/releases/latest');
  for (const link of [p.store,p.android].filter(Boolean)) assert(['https://apps.microsoft.com','https://github.com'].includes(new URL(link).origin));
  for (const f of [logo(p),slug(p)+'-preview.webp', ...p.screens.map((_,i)=>slug(p)+(i+1)+'.webp')]) assert(existsSync('assets/'+f), f);
}
mkdirSync('dist',{recursive:true});
for (const f of ['assets','site.js','style.css','_headers']) cpSync(f,'dist/'+f,{recursive:true});
writeFileSync('dist/index.html',home());
for (const p of projects) {
  const dir = 'dist/'+slug(p);
  mkdirSync(dir,{recursive:true});
  writeFileSync(dir+'/index.html',detail(p));
}
writeFileSync('dist/404.html', page('页面未找到 | 白描','返回白描作品集','<div class="wrap missing"><h1>找不到这个页面</h1><a class="primary" href="/#projects">返回作品集</a></div>','/',undefined,null));
console.log(`Built home, ${projects.length} project pages and 404.`);
const urls = ['/',...projects.map(p => '/'+slug(p)+'/')];
writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(path=>`  <url><loc>${esc(new URL(path,site))}</loc></url>`).join('\n')+'\n</urlset>\n');
writeFileSync('dist/robots.txt',`User-agent: *\nAllow: /\nSitemap: ${new URL('/sitemap.xml', site)}\n`);
