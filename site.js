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
      $('h2 small').textContent = String($$('.card:not([hidden])').length).padStart(2,'0');
    };
  }
}
if ($('.gallery')) {
  const frame = $('.frame');
  const screenshot = $('.frame img');
  const updatePreview = () => {
    const failed = screenshot.complete && !screenshot.naturalWidth;
    frame.setAttribute('aria-busy', String(!screenshot.complete));
    frame.hidden = failed;
    $('.unavailable').hidden = !failed;
  };
  screenshot.addEventListener('load', updatePreview);
  screenshot.addEventListener('error', updatePreview);
  updatePreview();
  for (const link of $$('.tabs a')) {
    link.onclick = event => {
      event.preventDefault();
      for (const tab of $$('.tabs a')) tab.setAttribute('aria-current',String(tab===link));
      frame.href = screenshot.src = link.href;
      updatePreview();
      screenshot.alt = $('h1').textContent+' · '+link.textContent;
    };
  }
  frame.onclick = event => {
    event.preventDefault();
    $('#zoom img').src = screenshot.src;
    $('#zoom img').alt = screenshot.alt;
    $('#zoom').showModal();
  };
  $('#zoom img').onclick = () => $('#zoom').close();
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
