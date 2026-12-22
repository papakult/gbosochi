(() => {
  'use strict';
  const id = 112092303;
  const key = 'gaz.analytics.v1';
  const lifetime = 180 * 86400000;
  const settings = document.querySelector('[data-cookies]');
  const panel = document.createElement('aside');
  panel.className = 'cookie-panel';
  panel.setAttribute('aria-label', 'Настройки cookie');
  panel.hidden = true;
  panel.innerHTML = `
    <p>Разрешить Яндекс Метрику? Она использует cookie и Вебвизор для анализа посещений, кликов и записи действий на сайте. Без аналитики все услуги доступны. <a href="/privacy/#cookies">О cookie</a> · <a href="/consent/">Текст согласия</a></p>
    <div><button type="button" value="no">Без аналитики</button>
    <button type="button" value="yes">Разрешить</button></div>`;
  document.body.append(panel);
  const [deny, allow] = panel.querySelectorAll('button');
  let active = false;
  let expiryTimer;
  let expires = 0;
  function read() {
    try {
      const choice = JSON.parse(localStorage.getItem(key));
      if (choice && ['yes','no'].includes(choice.value) && choice.until > Date.now()
          && choice.until <= Date.now() + lifetime) return choice;
      localStorage.removeItem(key);
    } catch {}
    return null;
  }
  function clearAnalytics() {
    for (const name of document.cookie.split(';').map(pair => pair.split('=')[0].trim())) {
      if (!/^_ym[\w-]*$/.test(name)) continue;
      for (const domain of ['', '; Domain=gbosochi.ru']) {
        document.cookie = name + '=; Max-Age=0; Path=/' + domain;
      }
    }
    for (const storage of ['localStorage','sessionStorage']) {
      try {
        const store = window[storage];
        for (const k of Object.keys(store)) {
          if (/^(_ym|gbo_lead_)/.test(k)) store.removeItem(k);
        }
      } catch {}
    }
  }
  function start() {
    if (active) return;
    active = true;
    const ym = window.ym = function () { (ym.a = ym.a || []).push(arguments); };
    ym.l = Date.now();
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://mc.yandex.ru/metrika/tag.js';
    document.head.append(script);
    ym(id, 'init', {webvisor:true, clickmap:true, trackLinks:true, accurateTrackBounce:true});
    const goal = name => {
      if (active && Date.now() < expires) window.ym(id, 'reachGoal', name);
    };
    document.addEventListener('click', e => {
      if (e.target.closest('.promo-code, [data-promo]')) goal('promo_copy');
      const a = e.target.closest('a');
      if (!a) return;
      if (a.protocol === 'tel:') {
        goal('phone_click');
        goal('lead_any');
      }
    }, true);
    const prices = document.getElementById('prices');
    if (prices && 'IntersectionObserver' in window) {
      new IntersectionObserver(([entry], observer) => {
        if (entry.intersectionRatio >= .3) { observer.disconnect(); goal('view_prices'); }
      }, {threshold:.3}).observe(prices);
    }
  }
  function apply(choice) {
    clearTimeout(expiryTimer);
    const enabled = choice?.value === 'yes';
    panel.hidden = !!choice;
    settings.hidden = false;
    deny.setAttribute('aria-pressed', String(choice?.value === 'no'));
    allow.setAttribute('aria-pressed', String(enabled));
    if (!enabled) {
      const reload = active;
      active = false;
      if (reload) {
        try { window.ym(id, 'destruct'); } catch {}
      }
      try { clearAnalytics(); } catch {}
      if (reload) { location.reload(); return; }
    }
    if (choice) {
      expires = choice.until;
      if (enabled) start();
      // Таймер браузера ограничен 32-битным интервалом.
      function checkExpiry() {
        const left = expires - Date.now();
        if (left <= 0) apply(read());
        else expiryTimer = setTimeout(checkExpiry, Math.min(left, 86400000));
      }
      checkExpiry();
    }
  }
  settings.addEventListener('click', () => {
    panel.hidden = false;
    deny.focus({preventScroll:true});
  });
  for (const button of [deny, allow]) {
    button.addEventListener('click', () => {
      const choice = {value:button.value, until:Date.now() + lifetime};
      try { localStorage.setItem(key, JSON.stringify(choice)); } catch {}
      apply(choice);
    });
  }
  window.addEventListener('storage', e => {
    if (e.key === key || e.key === null) apply(read());
  });
  window.addEventListener('pageshow', e => { if (e.persisted) apply(read()); });
  apply(read());
})();
