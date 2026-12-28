(() => {
  'use strict';
  const root = document.documentElement;
  const menu = document.querySelector('.language');
  const locales = [...menu.querySelectorAll('a[lang]')].map(a => a.lang);
  const url = new URL(location.href);
  const requested = url.searchParams.get('lang');
  let saved;
  try { saved = localStorage.getItem('retrokit-lang'); } catch {}
  const select = languages => {
    for (const tag of languages) {
      if (/^zh(-|$)/i.test(tag)) return /-(TW|HK|MO|Hant)\b/i.test(tag) ? 'zh-TW' : 'zh-CN';
      if (/^ko(-|$)/i.test(tag)) return 'ko';
      if (/^en(-|$)/i.test(tag)) return 'en';
    }
    return 'zh-CN';
  };
  const remember = value => {
    try { localStorage.setItem('retrokit-lang', value); } catch {}
  };
  const home = root.hasAttribute('data-home');
  const lang = locales.includes(requested) ? requested : !home ? root.lang :
    locales.includes(saved) ? saved : select(navigator.languages || [navigator.language]);
  if (locales.includes(requested)) remember(requested);
  if (lang !== root.lang) {
    const target = new URL(lang + '.html', location.href);
    target.hash = location.hash;
    url.searchParams.delete('lang');
    target.search = url.search;
    location.replace(target.href);
    return;
  }
  for (const item of menu.querySelectorAll('a[lang]')) {
    item.addEventListener('click', () => remember(item.lang));
  }
  document.addEventListener('click', e => { if (!menu.contains(e.target)) menu.open = false; });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.open) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });
  menu.addEventListener('focusout', event => {
    if (event.relatedTarget && !menu.contains(event.relatedTarget)) menu.open = false;
  });
  const verify = document.querySelector('.checksum');
  const code = verify.querySelector('code');
  const button = verify.querySelector('button');
  const response = verify.querySelector('small');
  const label = button.querySelector('span');
  const initial = label.textContent;
  button.hidden = false;
  let timer;
  button.addEventListener('click', async () => {
    clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(code.textContent.trim());
      label.textContent = response.textContent = button.dataset.done;
      response.classList.add('sr');
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      response.classList.remove('sr');
      response.textContent = button.dataset.manual;
    }
    timer = setTimeout(() => { label.textContent = initial; response.textContent = ''; }, 2600);
  });
})();
