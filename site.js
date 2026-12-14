const $ = selector => document.querySelector(selector);
const $$ = selector => Array.from(document.querySelectorAll(selector));

if (location.protocol === 'file:') {
  for (const a of $$('a')) {
    const url = new URL(a.href);
    if (url.protocol === 'file:' && url.pathname.endsWith('/')) {
      url.pathname += 'index.html';
      a.href = url.href;
    }
  }
}
$('[data-about]').onclick = () => $('#about').showModal();
for (const dialog of $$('dialog')) {
  dialog.querySelector('[data-close]').onclick = () => dialog.close();
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
}

if ($('.filters')) {
  $('.filters').hidden = false;
  const buttons = $$('.filters button');
  for (const button of buttons) {
    button.onclick = () => {
      for (const b of buttons) b.setAttribute('aria-pressed',String(b===button));
      for (const card of $$('.card')) card.hidden = button!==buttons[0] && card.dataset.group!==button.textContent;
      $('#projects small').textContent = String($$('.card:not([hidden])').length).padStart(2,'0');
    };
  }
}
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const root = document.documentElement;
const theme = $('[data-theme-toggle]');
const preference = matchMedia('(prefers-color-scheme: dark)');
function updateTheme(name) {
  root.dataset.theme = name;
  theme.title = name === 'dark' ? '切换到浅色模式' : '切换到深色模式';
  theme.setAttribute('aria-label',theme.title);
}
let choice;
try { choice = localStorage.getItem('theme'); } catch {}
const useSystem = () => updateTheme(choice || (preference.matches ? 'dark' : 'light'));
useSystem();
preference.addEventListener('change', useSystem);
theme.hidden = false;
theme.onclick = () => {
  choice = root.dataset.theme === 'dark' ? 'light' : 'dark';
  updateTheme(choice);
  try { localStorage.setItem('theme',choice); } catch {}
};
root.classList.add('ready');

function showChange(element, offset=0) {
  if (reduced.matches) return;
  element.getAnimations().forEach(animation => animation.cancel());
  element.animate([
    { opacity:.2, transform:`translate(${offset}px,${offset ? 0 : 6}px)` },
    { opacity:1, transform:'translate(0,0)' }
  ], {duration:230,easing:'cubic-bezier(.2,.7,.3,1)'});
}

const dock = $('.dock');
if (dock) {
  const tabs = $$('[role=tab]');
  dock.hidden = false;
  function activate(selected) {
    if (selected.tabIndex === 0) return;
    for (const tab of tabs) {
      const active = tab === selected;
      tab.setAttribute('aria-selected',String(active));
      tab.tabIndex = active ? 0 : -1;
      const panel = document.getElementById(tab.getAttribute('aria-controls'));
      panel.hidden = !active;
      if (active) {
        panel.querySelector('img').loading = 'eager';
        showChange(panel);
      }
    }
  }
  for (const tab of tabs) tab.onclick = () => activate(tab);
  dock.onkeydown = event => {
    const i = tabs.indexOf(event.target);
    const index = {ArrowLeft:(i+tabs.length-1)%tabs.length, ArrowRight:(i+1)%tabs.length,
      Home:0,End:tabs.length-1}[event.key];
    if (index === undefined) return;
    event.preventDefault();
    activate(tabs[index]);
    tabs[index].focus({preventScroll:true});
  };
}

function dismissMenu(event) {
  const menu = $('details[open]');
  if (menu && !menu.contains(event.target)) menu.open = false;
}
document.addEventListener('click', dismissMenu);
document.addEventListener('focusin', dismissMenu);
document.addEventListener('keydown',event => {
  const menu = $('details[open]');
  if (menu && event.key === 'Escape') {
    menu.open = false;
    menu.querySelector('summary').focus();
  }
});

function onSwipe(area,move) {
  let start;
  area.addEventListener('touchstart',event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  },{passive:true});
  area.addEventListener('touchend',event => {
    if (!start || area.closest('.actual')) return;
    const end = event.changedTouches[0];
    const dx = end.clientX-start.clientX;
    if (Math.abs(dx) > 40 && Math.abs(dx) > 1.4 * Math.abs(end.clientY-start.clientY)) move(dx<0 ? 1 : -1);
    start = null;
  },{passive:true});
}

// Sample the original image so small interface labels stay legible at preview scale.
function enableLens(frame, shot) {
  const lens = document.createElement('canvas');
  lens.className = 'lens';
  lens.setAttribute('aria-hidden','true');
  lens.hidden = true;
  lens.width = lens.height = 324;
  frame.append(lens);
  const ctx = lens.getContext('2d');
  let timer, pointer;
  function paint() {
    if (!pointer || reduced.matches || !shot.naturalWidth || !shot.complete) return;
    const rect = shot.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = pointer.clientX-rect.left;
    const y = pointer.clientY-rect.top;
    const size = Math.min(162,rect.width,rect.height);
    const left = Math.max(4, Math.min(rect.width-size-4,x-size/2));
    const top = Math.max(4, Math.min(rect.height-size-4,y-size/2));
    const scale = Math.min(2.4, Math.max(1.7,shot.naturalWidth/rect.width));
    const source = size/scale;
    const sx = Math.max(0, Math.min(rect.width-source, x-source/2));
    const sy = Math.max(0, Math.min(rect.height-source, y-source/2));
    const ratio = shot.naturalWidth/rect.width;
    ctx.drawImage(shot,sx*ratio,sy*ratio,source*ratio,source*ratio,0,0,lens.width,lens.height);
    lens.style.transform = `translate(${left}px,${top}px)`;
    lens.hidden = false;
  }
  frame.addEventListener('pointermove',event => {
    if (reduced.matches || event.pointerType !== 'mouse' || !matchMedia('(min-width:761px)').matches) return;
    if (!pointer) timer = setTimeout(paint,320);
    pointer = event;
    if (!lens.hidden) paint();
  });
  function hide() {
    clearTimeout(timer);
    lens.hidden = true;
    pointer = null;
  }
  frame.addEventListener('pointerleave',hide);
  frame.addEventListener('click',hide);
  shot.addEventListener('load',hide);
  reduced.addEventListener('change',hide);
}

const zoom = $('#zoom');
if (zoom) {
  const enlarged = zoom.querySelector('img');
  const scale = zoom.querySelector('[data-scale]');
  const caption = zoom.querySelector('.zoomBar span');
  const pan = zoom.querySelector('.pan');
  const actual = enabled => {
    zoom.classList.toggle('actual',enabled);
    scale.title = enabled ? '适应窗口' : '原始尺寸';
    scale.setAttribute('aria-label',scale.title);
    pan.scrollTo((pan.scrollWidth-pan.clientWidth)/2,(pan.scrollHeight-pan.clientHeight)/2);
  };
  scale.onclick = enlarged.onclick = () => actual(!zoom.classList.contains('actual'));
  const moveActive = step => $('.product:not([hidden]) '+(step>0?'[data-next]':'[data-prev]')).click();
  zoom.querySelector('[data-next]').onclick = () => moveActive(1);
  zoom.querySelector('[data-prev]').onclick = () => moveActive(-1);
  onSwipe(pan,moveActive);
  zoom.onkeydown = event => {
    if (!zoom.classList.contains('actual') && ['ArrowLeft','ArrowRight'].includes(event.key)) {
      event.preventDefault();
      moveActive(event.key === 'ArrowRight' ? 1 : -1);
    }
  };
  for (const gallery of $$('.gallery')) {
    const find = sel => gallery.querySelector(sel);
    const title = gallery.closest('.product').dataset.name;
    const frame = find('.frame');
    const shot = find('.frame img');
    enableLens(frame,shot);
    const expand = find('[data-expand]');
    const tabs = [...gallery.querySelectorAll('.tabs a')];
    let current = tabs.findIndex(a=>a.getAttribute('aria-current')==='true');

    function update() {
      const failed = shot.complete && !shot.naturalWidth;
      frame.hidden = failed;
      expand.disabled = failed || !shot.complete;
      frame.setAttribute('aria-busy', String(!shot.complete));
      find('.unavailable').hidden = !failed;
      if (zoom.open && !gallery.closest('[hidden]')) {
        const status = pan.querySelector('p');
        scale.disabled = failed || !shot.complete;
        pan.setAttribute('aria-busy', String(!shot.complete));
        enlarged.hidden = failed;
        status.hidden = !scale.disabled;
        status.textContent = failed ? '截图暂时无法显示' : '正在加载截图…';
        caption.textContent = shot.alt;
        if (shot.complete && !failed) {
          enlarged.alt = shot.alt;
          enlarged.src = shot.src;
        }
      }
    }

    function select(index,direction) {
      current = (index + tabs.length) % tabs.length;
      for (const [i,tab] of tabs.entries()) tab.setAttribute('aria-current',String(i === current));
      shot.alt = title+' · '+tabs[current].textContent;
      frame.href = shot.src = tabs[current].href;
      if (zoom.open) actual(false);
      update();
      showChange(zoom.open ? enlarged : shot,direction*10);
    }
    const move = step => select(current+step,step);
    find('[data-prev]').onclick = () => move(-1);
    find('[data-next]').onclick = () => move(1);
    find('[data-retry]').onclick = () => select(current,0);
    onSwipe(find('.viewer'),move);
    tabs.forEach((tab,i) => {
      tab.onclick = event => {
        event.preventDefault();
        if (i !== current) select(i,Math.sign(i-current));
      };
    });
    gallery.onkeydown = event => {
      if (['ArrowLeft','ArrowRight'].includes(event.key)) {
        event.preventDefault();
        move(event.key==='ArrowRight' ? 1 : -1);
        if (tabs.includes(event.target)) tabs[current].focus({preventScroll:true});
      }
    };
    frame.onclick = expand.onclick = event => {
      event.preventDefault();
      if (expand.disabled) return;
      zoom.showModal();
      actual(false);
      update();
    };
    shot.addEventListener('load',update);
    shot.addEventListener('error',update);
    update();
  }
}

if ($('#share')) {
  $('#share').hidden = false;
  let timer;
  $('#share').onclick = async () => {
    const address = $('link[rel="canonical"]')?.href || location.href.split(/[?#]/)[0];
    try {
      await navigator.clipboard.writeText(address);
      $('#share span').textContent='已复制';
      clearTimeout(timer);
      timer = setTimeout(()=>$('#share span').textContent='复制链接',2000);
    } catch {
      window.prompt('复制此页面链接',address);
    }
  };
}

const canvas = $('.stage > canvas');
if (canvas && canvas.getContext('2d')) {
  const ctx = canvas.getContext('2d');
  const stage = canvas.parentElement;
  let pointer, frame;
  function draw() {
    frame = 0;
    const {width,height} = canvas.getBoundingClientRect();
    const ratio = Math.min(devicePixelRatio,2);
    if (canvas.width !== Math.round(width*ratio) || canvas.height !== Math.round(height*ratio)) {
      canvas.width = Math.round(width*ratio);
      canvas.height = Math.round(height*ratio);
      ctx.setTransform(ratio,0,0,ratio,0,0);
    }
    ctx.clearRect(0,0,width,height);
    const styles = getComputedStyle(canvas);
    const ink = styles.getPropertyValue('--point');
    const active = styles.getPropertyValue('--accent');
    for (let y=11;y<height;y+=22) {
      for (let x=width/2%22;x<width;x+=22) {
        const distance = pointer ? Math.hypot(x-pointer.x,y-pointer.y) : Infinity;
        const strength = Math.max(0,1-distance/128);
        ctx.globalAlpha = .36 + strength*.46;
        ctx.fillStyle = strength ? active : ink;
        ctx.beginPath();
        ctx.arc(x,y,.82+strength*1.15,0,Math.PI*2);
        ctx.fill();
      }
    }
  }
  const schedule = () => { if (!frame) frame = requestAnimationFrame(draw); };
  new ResizeObserver(schedule).observe(canvas);
  new MutationObserver(schedule).observe(root,{attributes:true,attributeFilter:['data-theme']});
  stage.addEventListener('pointermove',event => {
    if (reduced.matches || event.pointerType !== 'mouse') return;
    if (event.target.closest('.frame')) {
      if (pointer) {pointer=null;schedule();}
      return;
    }
    const rect = canvas.getBoundingClientRect();
    pointer = {x:event.clientX-rect.x,y:event.clientY-rect.y};
    schedule();
  });
  stage.addEventListener('pointerleave',()=>{pointer=null;schedule();});
}
