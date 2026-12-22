(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const fmt = n => Math.round(n).toLocaleString('ru-RU').replace(/,/g, ' ') + ' ₽';
  const BOTTOM = ['1786881606954-5696c6cd4490'];
  const photo = (id, w, h) => `images/${id}-${w}${h ? `x${h}` : ''}${BOTTOM.includes(id) ? '-bottom' : ''}.webp`;

  /* ================= Catalog ================= */
  const MODELS = [
    { name: 'Мини', len: '2,5 м', cat: ['compact'], price: 219000, old: 239000, people: '2–3', rooms: '1', weight: '1,1 т', img: '1745794524727-5a6b4a8cc4a7', desc: 'Компактная парная для небольшого участка. Встанет даже на 6 сотках.' },
    { name: 'Классика', len: '3 м', cat: ['compact'], price: 259000, people: '3–4', rooms: '2', weight: '1,4 т', img: '1759302354886-f2c37dd3dd8c', badge: 'Хит продаж', desc: 'Парная и предбанник, стеклянная дверь и тёплая подсветка. Самая популярная.' },
    { name: 'Лофт', len: '3,5 м', cat: ['compact'], price: 299000, people: '3–4', rooms: '2', weight: '1,6 т', img: '1711891391309-4c49ebca6a2f', desc: 'Тёмный обжиговый фасад и круглое окно-иллюминатор в торце.' },
    { name: 'Нордик', len: '4 м', cat: ['family'], price: 349000, people: '4–6', rooms: '2', weight: '1,8 т', img: '1759302085266-e27700d89751', desc: 'Строгий скандинавский силуэт, увеличенный предбанник со столом.' },
    { name: 'Панорама', len: '4 м', cat: ['family', 'terrace'], price: 419000, people: '4–5', rooms: '2', weight: '1,9 т', img: '1788515917792-790e6b1d9af5', badge: 'Новинка', badgeGreen: true, desc: 'Стеклянный торец во всю стену — пар с видом на лес или озеро.' },
    { name: 'Гранд', len: '5 м', cat: ['family', 'terrace'], price: 449000, old: 489000, people: 'до 8', rooms: '3', weight: '2,4 т', img: '1786881606954-5696c6cd4490', desc: 'Парная, моечная и комната отдыха, плюс терраса под навесом.' }
  ];
  const cards = $('#cards');
  if (cards) {
    cards.innerHTML = MODELS.map((m, i) => `
      <article class="card reveal" data-cat="${m.cat.join(' ')}" style="transition-delay:${(i % 3) * 90}ms">
        ${m.badge ? `<span class="card__badge${m.badgeGreen ? ' card__badge--green' : ''}">${m.badge}</span>` : ''}
        <div class="card__img">
          <img loading="lazy" src="${photo(m.img, 800, 620)}" alt="Баня-бочка ${m.name}">
          <span class="card__len">${m.len}</span>
        </div>
        <div class="card__body">
          <h3 class="card__name">${m.name}</h3>
          <div class="card__specs">
            <div><b>${m.people}</b>человек</div>
            <div><b>${m.rooms}</b>${m.rooms === '1' ? 'помещение' : 'помещения'}</div>
            <div><b>${m.weight}</b>вес</div>
          </div>
          <div class="card__foot">
            <div class="card__price"><small>под ключ от</small><b>${fmt(m.price)}</b>${m.old ? `<s>${fmt(m.old)}</s>` : ''}</div>
            <button class="card__btn" data-modal="lead" data-model="${m.name} ${m.len} — от ${fmt(m.price)}" aria-label="Заказать ${m.name}"><span>Заказать</span><svg><use href="#i-arrow"/></svg></button>
          </div>
        </div>
      </article>`).join('');
  }
  $$('.filter').forEach(btn => btn.addEventListener('click', () => {
    $$('.filter').forEach(b => b.classList.toggle('is-active', b === btn));
    const f = btn.dataset.filter;
    $$('.card').forEach(c => c.classList.toggle('is-hidden', f !== 'all' && !c.dataset.cat.split(' ').includes(f)));
  }));

  /* ================= Configurator ================= */
  const cfg = {
    base: { 2.5: 219000, 3: 259000, 4: 349000, 5: 449000, 6: 529000 },
    names: { 2.5: 'Мини', 3: 'Классика', 4: 'Нордик', 5: 'Гранд', 6: 'Гранд+' },
    imgs: { 2.5: '1745794524727-5a6b4a8cc4a7', 3: '1759302354886-f2c37dd3dd8c', 4: '1759302085266-e27700d89751', 5: '1786881606954-5696c6cd4490', 6: '1790700908403-2f702c2d3354' },
    hints: {
      2.5: 'Только парная, 2–3 человека',
      3: 'Парная + предбанник, 3–4 человека',
      4: 'Парная + просторный предбанник, 4–6 человек',
      5: 'Парная, моечная и комната отдыха, до 8 человек',
      6: 'Три помещения + терраса, до 10 человек'
    },
    wood: { pine: [1, 'Северная сосна'], cedar: [1.25, 'Сибирский кедр'], thermo: [1.18, 'Термососна'] },
    stove: { wood: [0, 'Дровяная «Кедра-18»'], remote: [24000, 'С топкой с улицы'], electric: [38000, 'Электрическая 9 кВт'] }
  };
  const form = $('#cfgForm');
  const cfgImg = $('#cfgImg');
  let shownPrice = 259000, cfgSummary = '', curImg = cfg.imgs[3];
  Object.values(cfg.imgs).forEach(id => { const i = new Image(); i.src = photo(id, 1100, 820); });

  function tween(from, to, d, cb) {
    const t0 = performance.now();
    const step = t => {
      const p = Math.max(0, Math.min(1, (t - t0) / d)), e = 1 - Math.pow(1 - p, 3);
      cb(from + (to - from) * e);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  function updateConfig() {
    if (!form) return;
    const fd = new FormData(form);
    const len = fd.get('len'), wood = cfg.wood[fd.get('wood')], stove = cfg.stove[fd.get('stove')];
    const opts = $$('input[name=opt]:checked', form);
    const total = cfg.base[len] * wood[0] + stove[0] + opts.reduce((s, o) => s + +o.dataset.price, 0);
    const priceEl = $('#cfgPrice');
    tween(shownPrice, total, 600, v => priceEl.textContent = fmt(v));
    shownPrice = total;
    $('#cfgMonth').textContent = fmt(total / 12);
    const lenTxt = String(len).replace('.', ',');
    $('#lenHint').textContent = cfg.hints[len];
    $('#cfgDim').textContent = `${lenTxt.includes(',') ? lenTxt : lenTxt + ',0'} м × Ø 2,2 м`;
    $('#sumModel').textContent = `${cfg.names[len]} ${lenTxt} м`;
    $('#sumWood').textContent = wood[1];
    $('#sumStove').textContent = stove[1];
    const optLabels = opts.map(o => o.dataset.label);
    $('#sumOpts').textContent = optLabels.length ? optLabels.join(', ') : '—';
    if (cfg.imgs[len] !== curImg) {
      curImg = cfg.imgs[len];
      cfgImg.classList.add('is-swapping');
      setTimeout(() => { cfgImg.src = photo(curImg, 1100, 820); cfgImg.onload = () => cfgImg.classList.remove('is-swapping'); }, 300);
    }
    if (window.__mbarPrice) window.__mbarPrice(total);
    cfgSummary = `${cfg.names[len]} ${lenTxt} м · ${wood[1]} · ${stove[1]}${optLabels.length ? ' · ' + optLabels.join(', ') : ''} — ${fmt(total)}`;
  }
  form && form.addEventListener('change', updateConfig);
  updateConfig();

  /* ================= Reveal & counters ================= */
  const countUp = el => {
    const target = +el.dataset.count, suffix = el.dataset.suffix || '';
    tween(0, target, 1600, v => el.textContent = Math.round(v).toLocaleString('ru-RU') + suffix);
  };
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.classList.add('is-visible');
      $$('[data-count]', en.target).forEach(countUp);
      $$('[data-gauge]', en.target).forEach(g => tween(0, +g.dataset.gauge, 2000, v => g.textContent = Math.round(v)));
      if (en.target.dataset.count) countUp(en.target);
      io.unobserve(en.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal, .chart, .proof').forEach(el => io.observe(el));
  $$('[data-count]').forEach(el => { if (!el.closest('.reveal, .proof')) io.observe(el); });

  /* ================= Snow ================= */
  const canvas = $('.snow');
  if (canvas && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const ctx = canvas.getContext('2d');
    let flakes = [], running = false, W, H;
    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = canvas.offsetWidth; H = canvas.offsetHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      flakes = Array.from({ length: Math.round(Math.min(180, W / 7)) }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 2.8 + .5, s: Math.random() * .9 + .3, o: Math.random() * Math.PI * 2, a: Math.random() * .5 + .5 }));
    };
    const tick = () => {
      if (!running) return;
      ctx.clearRect(0, 0, W, H);
      for (const f of flakes) {
        f.y += f.s; f.o += .01; f.x += Math.sin(f.o) * .4;
        if (f.y > H) { f.y = -5; f.x = Math.random() * W; }
        ctx.globalAlpha = f.a;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
      }
      requestAnimationFrame(tick);
    };
    resize(); addEventListener('resize', resize);
    new IntersectionObserver(([e]) => { running = e.isIntersecting; if (running) tick(); }).observe(canvas);
  }

  /* ================= Mobile menu ================= */
  const burger = $('.burger');
  $$('.mobile-menu nav a').forEach((a, i) => a.style.setProperty('--i', i));
  const setMenu = open => {
    document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    $('.mobile-menu').setAttribute('aria-hidden', !open);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  $$('.mobile-menu a, .mobile-menu button').forEach(a => a.addEventListener('click', () => setMenu(false)));

  /* ================= Modals ================= */
  let lastFocus = null;
  const openModal = (id, ctx) => {
    const m = $('#modal-' + id); if (!m) return;
    lastFocus = document.activeElement;
    if (id === 'lead') {
      const box = $('.modal__box', m), info = $('#modalCfg');
      box.classList.toggle('is-done', ctx === 'done');
      info.classList.toggle('is-on', !!(ctx && ctx !== 'done'));
      if (ctx && ctx !== 'done') info.textContent = ctx;
    }
    m.classList.add('is-open'); m.setAttribute('aria-hidden', 'false'); document.body.classList.add('modal-open');
    document.body.style.overflow = 'hidden';
    setTimeout(() => { const f = $('input, .modal__close', m); f && f.focus(); }, 300);
  };
  const closeModal = m => {
    m.classList.remove('is-open'); m.setAttribute('aria-hidden', 'true'); document.body.classList.remove('modal-open');
    document.body.style.overflow = '';
    lastFocus && lastFocus.focus();
  };
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-modal]');
    if (t) {
      e.preventDefault();
      openModal(t.dataset.modal, t.dataset.model || (t.hasAttribute('data-from-config') ? cfgSummary : null));
      return;
    }
    const m = e.target.closest('.modal');
    if (m && (e.target === m || e.target.closest('.modal__close'))) closeModal(m);
  });
  $$('.modal__box').forEach(box => {
    let y0 = null, dy = 0;
    box.addEventListener('touchstart', e => { if (box.scrollTop <= 0 && e.target.closest('.modal__grip, .modal__body > .eyebrow, .modal__title, .modal__done')) { y0 = e.touches[0].clientY; dy = 0; box.style.transition = 'none'; } }, { passive: true });
    box.addEventListener('touchmove', e => { if (y0 === null) return; dy = Math.max(0, e.touches[0].clientY - y0); box.style.transform = `translateY(${dy}px)`; }, { passive: true });
    box.addEventListener('touchend', () => {
      if (y0 === null) return;
      box.style.transition = ''; box.style.transform = '';
      if (dy > 90) closeModal(box.closest('.modal'));
      y0 = null;
    });
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { $$('.modal.is-open').forEach(closeModal); if (document.body.classList.contains('menu-open')) setMenu(false); }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role=button][data-modal]')) { e.preventDefault(); openModal(e.target.dataset.modal); }
  });

  /* ================= Forms ================= */
  $$('[data-phone]').forEach(inp => {
    inp.addEventListener('input', () => {
      let d = inp.value.replace(/\D/g, '');
      if (d.startsWith('8')) d = '7' + d.slice(1);
      if (!d.startsWith('7')) d = '7' + d;
      d = d.slice(0, 11);
      const p = [d.slice(1, 4), d.slice(4, 7), d.slice(7, 9), d.slice(9, 11)];
      let v = '+7';
      if (p[0]) v += ` (${p[0]}`;
      if (p[0].length === 3) v += ')';
      if (p[1]) v += ` ${p[1]}`;
      if (p[2]) v += `-${p[2]}`;
      if (p[3]) v += `-${p[3]}`;
      inp.value = v;
      inp.setCustomValidity(d.length === 11 ? '' : 'Введите номер полностью');
    });
  });
  $$('[data-lead]').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault();
    if (!f.checkValidity()) { f.reportValidity(); return; }
    // Здесь подключается отправка заявки: CRM, Telegram-бот или почта
    const via = (f.querySelector('input[name=via]:checked') || {}).value;
    const doneTxt = { wa: 'Напишем вам в WhatsApp в течение 15 минут в рабочее время.', tg: 'Напишем вам в Telegram в течение 15 минут в рабочее время.' }[via] || 'Банщик перезвонит вам в течение 15 минут в рабочее время.';
    $$('.modal__done p').forEach(p => p.textContent = doneTxt);
    f.reset();
    const inModal = f.closest('.modal');
    if (inModal) $('.modal__box', inModal).classList.add('is-done');
    else openModal('lead', 'done');
  }));

  /* ================= Reviews slider ================= */
  const track = $('#reviewsTrack');
  const slide = dir => { const card = $('.review', track); track.scrollBy({ left: dir * (card.offsetWidth + 28), behavior: 'smooth' }); };
  if (track) {
    $('.arrow--prev').addEventListener('click', () => slide(-1));
    $('.arrow--next').addEventListener('click', () => slide(1));
  }

  /* ================= Swipe rows (mobile) ================= */
  $$('[data-dots-for]').forEach(dots => {
    const row = document.getElementById(dots.dataset.dotsFor);
    if (!row) return;
    const items = [...row.children];
    dots.innerHTML = items.map(() => '<i></i>').join('');
    const marks = [...dots.children];
    const sync = () => {
      const mid = row.scrollLeft + row.clientWidth / 2;
      let best = 0, bestD = Infinity;
      items.forEach((it, i) => { const d = Math.abs(it.offsetLeft + it.offsetWidth / 2 - mid); if (d < bestD) { bestD = d; best = i; } });
      marks.forEach((m, i) => m.classList.toggle('is-on', i === best));
    };
    row.addEventListener('scroll', () => requestAnimationFrame(sync), { passive: true });
    sync();
  });

  /* ================= Mobile action bar ================= */
  const mbar = $('.mbar');
  const mbarCta = $('.mbar__cta');
  let inConfig = false, nearForm = false, cfgTotal = 259000;
  const renderMbar = () => {
    if (!mbarCta) return;
    if (inConfig) {
      mbarCta.innerHTML = `<b>Заказать · ${fmt(cfgTotal)}</b><small>цена фиксируется в договоре</small>`;
      mbarCta.setAttribute('data-from-config', '');
    } else {
      mbarCta.innerHTML = '<b>Рассчитать цену</b><small>ответим за 15 минут</small>';
      mbarCta.removeAttribute('data-from-config');
    }
  };
  window.__mbarPrice = t => { cfgTotal = t; if (inConfig) renderMbar(); };
  const cfgSec = $('#config'), formSec = $('.cta__card');
  if (mbar) {
    cfgSec && new IntersectionObserver(([e]) => { inConfig = e.isIntersecting; renderMbar(); }, { rootMargin: '-35% 0px -35% 0px' }).observe(cfgSec);
    formSec && new IntersectionObserver(([e]) => { nearForm = e.isIntersecting; mbar.classList.toggle('is-hidden', nearForm); }, { threshold: .25 }).observe(formSec);
  }

  /* ================= Countdown ================= */
  const cd = $('#countdown');
  const end = new Date('2027-01-31T23:59:59+03:00').getTime();
  const tickCd = () => {
    const s = Math.max(0, Math.floor((end - Date.now()) / 1000));
    const vals = [Math.floor(s / 86400), Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60), s % 60];
    $$('b', cd).forEach((b, i) => b.textContent = String(vals[i]).padStart(2, '0'));
  };
  tickCd(); setInterval(tickCd, 1000);

  /* ================= Floating button & parallax ================= */
  const fc = $('.float-call');
  const heroContent = $('.hero__inner');
  let ticking = false;
  const onScroll = () => {
    const y = scrollY;
    fc.classList.toggle('is-on', y > 700);
    mbar && mbar.classList.toggle('is-on', y > 380);
    if (innerWidth > 1024 && y < innerHeight) heroContent.style.transform = `translateY(${y * 0.12}px)`;
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
})();
