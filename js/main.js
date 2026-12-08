/* Logique du site : rend les sections à partir de content.js + media.js */
(function () {
  const C = (typeof CONTENT !== 'undefined' ? CONTENT : window.CONTENT) || {};
  const M = window.MEDIA || { images: [], audio: [] };

  /* ---------- Utilitaires ---------- */
  const ok = (v) => typeof v === 'string' && v.trim() !== '' && !/^\[[\s\S]*\]$/.test(v.trim());
  const list = (a) => (Array.isArray(a) ? a.filter(ok) : []);
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const fmt = (s) => esc(s).replace(/\*([^*]+)\*/g, '<em>$1</em>');
  const pad = (n) => String(n).padStart(2, '0');
  const $ = (id) => document.getElementById(id);
  const img = (m, alt, extra = '') =>
    `<picture><source srcset="images/${m.n}.webp" type="image/webp"><img src="images/${m.n}.jpg" width="${m.w}" height="${m.h}" alt="${esc(alt || '')}" loading="lazy" decoding="async" ${extra}></picture>`;

  const app = $('app');
  let html = '';

  /* ---------- Répartition des photos ---------- */
  const imgs = M.images || [];
  const coverIdx = imgs.length ? Math.min(Math.max(+((C.cover || {}).index) || 0, 0), imgs.length - 1) : -1;
  const archIdx = ((C.archives || {}).index) ?? -1;
  const hide = ((C.fragments || {}).hide) || [];
  const fragments = imgs.filter((_, i) => i !== coverIdx && i !== archIdx && !hide.includes(i));

  /* ---------- Textes fixes ---------- */
  document.title = (C.meta && C.meta.title) || document.title;
  const g = C.gate || {};
  $('gate-edition').textContent = g.edition || '';
  $('gate-name').innerHTML = fmt(g.monogram || '');
  $('gate-line').textContent = g.line || '';
  $('enter-sound').textContent = g.withSound || 'Ouvrir avec le son';
  $('enter-silent').textContent = g.withoutSound || 'Entrer sans son';
  $('top-name').textContent = g.monogram || '';
  $('top-edition').textContent = g.edition || '';

  /* ---------- 01 Couverture ---------- */
  const cv = C.cover || {};
  html += `<section id="cover" class="dark">
    ${coverIdx >= 0 ? `<div class="bg">${img(imgs[coverIdx], cv.alt).replace('loading="lazy"', 'fetchpriority="high"')}</div>` : ''}
    <div class="inner">
      <p class="label reveal">01 · Couverture</p>
      <h2 class="cover-title reveal d1">${fmt(cv.title || '')}</h2>
      <div class="cover-sub reveal d2">
        <span class="label" style="color:var(--gold)">${esc(cv.subtitle || '')}</span>
        ${ok(cv.age) ? `<span class="rule"></span><span class="label" style="color:var(--gold)">${esc(cv.age)}</span>` : ''}
      </div>
      <p class="label scroll-cue reveal d2">↓ Défile</p>
    </div>
  </section>`;

  /* ---------- 02 Édito ---------- */
  const ed = C.edito || {};
  const edP = list(ed.paragraphs);
  if (edP.length) {
    html += `<section id="edito" class="light"><div class="wrap edito">
      <div class="sec-head reveal"><p class="label">02 · ${esc(ed.label || 'Édito')}</p></div>
      ${edP.map((p, i) => `<p class="reveal ${i ? 'd1' : ''}">${fmt(p)}</p>`).join('')}
      ${ok(ed.signature) ? `<p class="signature reveal">— ${esc(ed.signature.replace(/^—\s*/, ''))}</p>` : ''}
    </div></section>`;
  }
  const mg = C.marginalia || {};
  if (ok(mg.afterEdito)) html += `<p class="marginalia reveal">${fmt(mg.afterEdito)}</p>`;

  /* ---------- 03 Archives ---------- */
  const ar = C.archives || {};
  if (archIdx >= 0 && imgs[archIdx]) {
    html += `<section id="archives" class="light"><div class="wrap">
      <div class="sec-head reveal"><p class="label">03 · ${esc(ar.label || 'Archives')}</p></div>
      <figure class="frame reveal" style="max-width:420px;margin:0 auto">
        <button class="photo-btn" data-full="${imgs[archIdx].n}">${img(imgs[archIdx], ar.alt)}</button>
        ${ok(ar.caption) ? `<figcaption><span class="fig">Arch.</span><span class="cap">${fmt(ar.caption)}</span></figcaption>` : ''}
      </figure></div></section>`;
  }

  /* ---------- 04 Fragments ---------- */
  const fr = C.fragments || {};
  if (fragments.length) {
    const caps = fr.captions || [];
    let rows = '', pending = [], side = 0;
    const fig = (m, i) => {
      const c = caps[i];
      return `<figure class="frame reveal">
        <button class="photo-btn" data-full="${m.n}" aria-label="Agrandir la photo">${img(m, '')}</button>
        <figcaption><span class="fig">Fig. ${pad(i + 1)}</span>${ok(c) ? `<span class="cap">${fmt(c)}</span>` : ''}</figcaption>
      </figure>`;
    };
    const flush = () => {
      if (pending.length === 2) rows += `<div class="row two">${pending.map(p => fig(p.m, p.i)).join('')}</div>`;
      else if (pending.length === 1) { rows += `<div class="row one portrait ${side++ % 2 ? 'right' : 'left'}">${fig(pending[0].m, pending[0].i)}</div>`; }
      pending = [];
    };
    fragments.forEach((m, i) => {
      if (m.w > m.h * 1.1) { flush(); rows += `<div class="row one wide">${fig(m, i)}</div>`; }
      else { pending.push({ m, i }); if (pending.length === 2) flush(); }
    });
    flush();
    html += `<section id="fragments" class="light"><div class="wrap-wide">
      <div class="sec-head reveal"><p class="label">04 · ${esc(fr.label || 'Fragments')}</p>
      <h2 class="sec-title">${fmt(fr.title || '')}</h2></div>
      ${rows}
    </div></section>`;
  }
  if (ok(mg.afterFragments)) html += `<p class="marginalia reveal">${fmt(mg.afterFragments)}</p>`;

  /* ---------- 05 Bande-son ---------- */
  const pl = C.playlist || {};
  const tracks = (pl.tracks || []).filter(t => t && t.src && (M.audio || []).includes(t.src));
  if (tracks.length) {
    html += `<section id="playlist" class="dark2"><div class="wrap">
      <div class="sec-head reveal"><p class="label">05 · ${esc(pl.label || 'Bande-son')}</p>
      <h2 class="sec-title">${fmt(pl.title || '')}</h2></div>
      <ul class="tracks">${tracks.map((t, i) => `<li class="track reveal"><button type="button" data-track="${i}">
        <span class="no">${pad(i + 1)}</span>
        <span><span class="t">${esc(t.title || '')}</span>${ok(t.artist) ? `<span class="a">${esc(t.artist)}</span>` : ''}</span>
        ${ok(t.note) ? `<span class="n">${fmt(t.note)}</span>` : ''}
      </button></li>`).join('')}</ul></div></section>`;
  }

  /* ---------- 06 Index ---------- */
  const ob = C.observations || {};
  const obI = list(ob.items);
  if (obI.length) {
    html += `<section id="index" class="light"><div class="wrap">
      <div class="sec-head reveal"><p class="label">06 · ${esc(ob.label || 'Index')}</p>
      <h2 class="sec-title">${fmt(ob.title || '')}</h2></div>
      <ol class="index">${obI.map(o => `<li class="reveal">${fmt(o)}</li>`).join('')}</ol></div></section>`;
  }

  /* ---------- 07 Lettre ---------- */
  const le = C.lettre || {};
  html += `<section id="lettre" class="light" style="background:var(--ivory)"><div class="wrap">
    <div class="sec-head reveal"><p class="label">07 · ${esc(le.label || 'Lettre')}</p></div>
    <div class="sheet reveal">
      ${ok(le.greeting) ? `<p class="greet">${fmt(le.greeting)}</p>` : ''}
      ${list(le.before).map(p => `<p>${fmt(p)}</p>`).join('')}
      ${ok(le.detail) ? `<p class="detail">${fmt(le.detail)}</p>` : ''}
      ${list(le.after).map(p => `<p>${fmt(p)}</p>`).join('')}
      ${ok(le.signature) ? `<p class="sign">— ${esc(le.signature.replace(/^—\s*/, ''))}</p>` : ''}
      ${ok(le.ps) ? `<p class="ps">P.-S. ${fmt(le.ps)}</p>` : ''}
    </div></div></section>`;

  /* ---------- 08 Vœu ---------- */
  const vo = C.voeu || {};
  if (vo.bougies > 0) {
    html += `<section id="voeu" class="dark"><div class="wrap">
      <p class="label reveal">08 · ${esc(vo.label || 'Vœu')}</p>
      <h2 class="sec-title reveal" style="margin-top:18px">${fmt(vo.titre || '')}</h2>
      <div class="cake reveal">
        <div class="candles">${Array.from({ length: vo.bougies }, () => '<div class="candle"><span class="flame"></span></div>').join('')}</div>
        <div class="tier"></div><div class="tier base"></div>
      </div>
      <button class="btn btn-solid" id="blow" type="button">${esc(vo.bouton || 'Souffler les bougies')}</button>
      <div class="wish-done" id="wish-done" style="margin-top:34px">
        <p class="big">${esc(vo.done || '')}</p><p class="small label">${esc(vo.after || '')}</p>
      </div>
    </div></section>`;
  }

  /* ---------- 09 Colophon ---------- */
  const co = C.colophon || {};
  html += `<section id="colophon" class="dark2"><div class="wrap">
    <p class="label reveal">09 · ${esc(co.label || 'Colophon')}</p>
    <p class="txt reveal">${fmt(co.text || '')}</p>
    ${ok(co.drawer) ? `<button class="btn btn-solid reveal" id="open-last" type="button">${esc(co.button || 'Un dernier mot')}</button>` : ''}
    <p class="label reveal" style="margin-top:44px;opacity:.7">${esc(co.date || '')}</p>
  </div></section>`;

  app.innerHTML = html;
  $('drawer-text').textContent = (co.drawer || '').replace(/\\n/g, '\n');

  /* ---------- Lightbox ---------- */
  const lb = document.createElement('div');
  lb.id = 'lightbox';
  document.body.appendChild(lb);
  lb.addEventListener('click', () => lb.classList.remove('open'));
  app.addEventListener('click', (e) => {
    const b = e.target.closest('[data-full]');
    if (!b) return;
    const n = b.getAttribute('data-full');
    lb.innerHTML = `<picture><source srcset="images/${n}.webp" type="image/webp"><img src="images/${n}.jpg" alt=""></picture>`;
    lb.classList.add('open');
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') lb.classList.remove('open'); });

  /* ---------- Apparitions au défilement ---------- */
  const io = 'IntersectionObserver' in window
    ? new IntersectionObserver((es) => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { threshold: 0.12 })
    : null;
  document.querySelectorAll('.reveal').forEach(el => io ? io.observe(el) : el.classList.add('in'));

  /* ---------- Audio ---------- */
  const audio = new Audio();
  audio.preload = 'none';
  let cur = -1, muted = false;
  const toggle = $('sound-toggle');
  const trackBtns = [...document.querySelectorAll('[data-track]')];
  function play(i) {
    if (!tracks[i]) return;
    cur = i;
    audio.src = 'audio/' + encodeURIComponent(tracks[i].src);
    audio.muted = muted;
    audio.play().catch(() => {});
    trackBtns.forEach((b, k) => b.closest('.track').classList.toggle('playing', k === i));
    toggle.hidden = false;
  }
  audio.addEventListener('ended', () => play((cur + 1) % tracks.length));
  trackBtns.forEach(b => b.addEventListener('click', () => {
    const i = +b.dataset.track;
    if (i === cur && !audio.paused) { audio.pause(); b.closest('.track').classList.remove('playing'); }
    else play(i);
  }));
  toggle.addEventListener('click', () => {
    muted = !muted; audio.muted = muted; toggle.classList.toggle('muted', muted);
    if (!muted && audio.paused && cur >= 0) audio.play().catch(() => {});
  });

  /* ---------- Seuil ---------- */
  function enter(withSound) {
    $('gate').classList.add('gone');
    document.body.classList.remove('locked');
    window.scrollTo(0, 0);
    document.querySelectorAll('#cover .reveal').forEach(el => el.classList.add('in'));
    if (withSound && tracks.length) play(0);
    else if (tracks.length) toggle.hidden = true;
    if (withSound) setTimeout(() => confetti(60), 500);
  }
  $('enter-sound').addEventListener('click', () => enter(true));
  $('enter-silent').addEventListener('click', () => enter(false));
  if (!tracks.length) $('enter-sound').textContent = g.withSoundAlt || 'Ouvrir';
  if (!tracks.length) $('enter-silent').hidden = true;

  /* ---------- Vœu ---------- */
  const blow = $('blow');
  if (blow) blow.addEventListener('click', () => {
    const candles = [...document.querySelectorAll('.candle')];
    candles.forEach((c, i) => setTimeout(() => c.classList.add('out'), 250 + i * 260));
    blow.disabled = true; blow.style.opacity = '.4';
    setTimeout(() => { $('wish-done').classList.add('show'); confetti(140); }, 250 + candles.length * 260 + 400);
  });

  /* ---------- Dernier mot ---------- */
  const dlg = $('last-word');
  const openLast = $('open-last');
  if (openLast) openLast.addEventListener('click', () => { dlg.showModal ? dlg.showModal() : dlg.setAttribute('open', ''); confetti(40); });
  $('drawer-close').addEventListener('click', () => dlg.close ? dlg.close() : dlg.removeAttribute('open'));
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });

  /* ---------- Confettis (sobres : marine, crème, corail, sable) ---------- */
  const cvs = $('confetti'), ctx = cvs.getContext('2d');
  let parts = [], raf = null;
  const COLORS = ['#FF6B57', '#F6EFE3', '#D8B98A', '#FF6B57', '#FBF7EF'];
  function size() { cvs.width = innerWidth * devicePixelRatio; cvs.height = innerHeight * devicePixelRatio; }
  addEventListener('resize', size); size();
  function confetti(n) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const dpr = devicePixelRatio;
    for (let i = 0; i < n; i++) {
      parts.push({
        x: innerWidth / 2 * dpr, y: innerHeight * 0.55 * dpr,
        vx: (Math.random() - .5) * 16 * dpr, vy: (-Math.random() * 14 - 5) * dpr,
        w: (5 + Math.random() * 6) * dpr, h: (8 + Math.random() * 8) * dpr,
        r: Math.random() * 6, vr: (Math.random() - .5) * .3,
        c: COLORS[(Math.random() * COLORS.length) | 0], life: 0
      });
    }
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function tick() {
    ctx.clearRect(0, 0, cvs.width, cvs.height);
    parts.forEach(p => {
      p.vy += 0.35 * devicePixelRatio; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.life++;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
      ctx.globalAlpha = Math.max(0, 1 - p.life / 170); ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore();
    });
    parts = parts.filter(p => p.life < 170 && p.y < cvs.height + 40);
    raf = parts.length ? requestAnimationFrame(tick) : null;
    if (!raf) ctx.clearRect(0, 0, cvs.width, cvs.height);
  }
})();
