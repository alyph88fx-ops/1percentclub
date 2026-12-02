/* 1 Percent Club intro: the logo's crimson 1 draws itself, fills, shines, then the screen zooms through it.
   Usage: OnePCIntro('Now reading') starts it; window.__intro.ready('Title') reveals the page and
   returns a promise that resolves as the zoom begins (ready(title, promise) holds the title until the promise settles); window.__intro.done resolves when it has finished.
   opts.hold ends on a black screen instead of revealing the page (used before moving to another page).
   Skipped for reduced motion or without GSAP. */
window.OnePCIntro = function (kicker, opts = {}) {
  try { sessionStorage.removeItem('1pc-intro'); } catch (e) {}
  if (window.__intro) return window.__intro;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !window.gsap) return (window.__intro = { ready: () => Promise.resolve(), done: Promise.resolve() });

  const ONE = 'M228.5 306.75H303.25V568.25H226.75V367.25H200.25ZM242.5 319.25L218.75 354.75H240.25V554.75H289.75V319.25Z';
  const ov = document.createElement('div');
  ov.id = 'intro'; ov.setAttribute('aria-hidden', 'true');
  ov.innerHTML = `<div class="in-grid"></div><div class="in-glow"></div><div class="in-scan"></div>
    <div class="in-core"><div class="in-mark">
      <svg class="in-one" viewBox="190 296 124 286" role="presentation"><defs>
        <linearGradient id="inFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff4d6d"/><stop offset=".55" stop-color="#dc143c"/><stop offset="1" stop-color="#8f0b26"/></linearGradient>
        <linearGradient id="inSheen" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
        <clipPath id="inFlood"><rect id="inFloodRect" x="180" y="582" width="150" height="300"/></clipPath>
        <clipPath id="inShape"><path clip-rule="evenodd" d="${ONE}"/></clipPath></defs>
        <path id="inDraw" d="${ONE}" fill="none" stroke="#ff2d55" stroke-width="2.4" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
        <path d="${ONE}" fill="url(#inFill)" fill-rule="evenodd" clip-path="url(#inFlood)"/>
        <g clip-path="url(#inShape)"><rect id="inSheenRect" x="150" y="290" width="46" height="300" fill="url(#inSheen)" transform="skewX(-18)"/></g></svg></div>
      <div class="in-words"><div class="in-word">${'PERCENT CLUB'.split('').map(c => `<span>${c === ' ' ? '&nbsp;' : c}</span>`).join('')}</div>
        <div class="in-now"></div><div class="in-title"></div></div></div>
    <div class="in-skip">Tap to skip</div>`;
  ov.querySelector('.in-now').textContent = kicker || '';
  document.body.prepend(ov);
  const gate = document.getElementById('gate'); if (gate) gate.style.visibility = 'hidden';
  const q = s => ov.querySelector(s);
  const mark = q('.in-mark'), sparks = [];
  for (let i = 0; i < 16; i++) { const d = document.createElement('i'); d.className = 'in-spark'; mark.appendChild(d); sparks.push(d); }

  let skipped = false, gone = false, title = '', release, revealed;
  const ready = new Promise(r => { release = r; });
  const zooming = new Promise(r => { revealed = r; });
  let ended; const done = new Promise(r => { ended = r; });
  const finish = () => { if (gone) return; gone = true; revealed(); ended(); if (opts.hold) return; if (gate) gate.style.visibility = ''; ov.remove(); };

  const SPEED = 2, OUT_SPEED = 1.8;   // overall pace: higher is quicker
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } }).timeScale(SPEED);
  tl.from(q('.in-glow'), { scale: .4, opacity: 0, duration: 1 }, 0)
    .from(q('.in-grid'), { opacity: 0, duration: .8 }, 0)
    .fromTo(q('.in-scan'), { top: '0%', opacity: .9 }, { top: '100%', opacity: 0, duration: 1.1, ease: 'power1.inOut' }, .05)
    .to(q('#inDraw'), { strokeDashoffset: 0, duration: 1, ease: 'power2.inOut' }, .1)
    .to(q('#inFloodRect'), { attr: { y: 296 }, duration: .65, ease: 'power3.inOut' }, .8)
    .to(q('#inDraw'), { opacity: .25, duration: .4 }, 1.2)
    .add(() => sparks.forEach(d => { const a = Math.random() * Math.PI * 2, r = 70 + Math.random() * 120;
      gsap.fromTo(d, { x: 0, y: 0, opacity: 1, scale: 1 }, { x: Math.cos(a) * r, y: Math.sin(a) * r, opacity: 0, scale: .3, duration: .9 + Math.random() * .5, ease: 'power2.out' }); }), 1.3)
    .fromTo(q('.in-one'), { scale: 1 }, { scale: 1.06, duration: .18, yoyo: true, repeat: 1, ease: 'power2.out' }, 1.3)
    .fromTo(q('#inSheenRect'), { x: -40 }, { x: 260, duration: .75, ease: 'power2.inOut' }, 1.35)
    .from(ov.querySelectorAll('.in-word span'), { y: 26, opacity: 0, duration: .45, stagger: .035 }, 1.15);

  // the glow breathes while the page is still loading
  const breathe = gsap.to(q('.in-glow'), { scale: 1.12, opacity: .7, duration: .9, yoyo: true, repeat: -1, ease: 'sine.inOut', paused: true });
  const intro = new Promise(r => tl.eventCallback('onComplete', () => { breathe.play(); r(); }));

  let out;
  Promise.all([intro, ready]).then(() => {
    breathe.kill();
    q('.in-title').textContent = title;
    out = gsap.timeline({ onComplete: finish });
    if (title) out.to(q('.in-now'), { opacity: 1, duration: .3 })
      .fromTo(q('.in-title'), { opacity: 0, y: 16, letterSpacing: '.18em' }, { opacity: 1, y: 0, letterSpacing: '.01em', duration: .55, ease: 'power3.out' }, '<.05')
      .to({}, { duration: .4 });
    if (until && !skipped) { out.addPause(); until.then(() => out.resume(), () => out.resume()); }   // hold the title while a voice speaks
    out.add(revealed)
      .to(ov.querySelectorAll('.in-words, .in-skip'), { opacity: 0, y: 18, duration: .3, ease: 'power2.in' })
      .to(q('.in-one'), { scale: 26, duration: .8, ease: 'power3.in', transformOrigin: '60% 49%' }, '<')
      .to(ov.querySelectorAll('.in-glow, .in-grid'), { opacity: 0, duration: .5 }, '<')
      .to(opts.hold ? q('.in-core') : ov, { opacity: 0, duration: .35, ease: 'power1.in' }, '-=.3');
    out.timeScale(skipped ? 5 : OUT_SPEED);
  });

  const skip = () => { if (skipped) return; skipped = true; tl.timeScale(6); if (out) { out.timeScale(5); if (out.paused()) out.resume(); } };
  ov.addEventListener('click', skip);
  addEventListener('keydown', e => { if (!gone && (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter')) skip(); });
  setTimeout(finish, 15000);   // never block the page

  let until = null;
  return (window.__intro = { ready(t, waitFor) { title = t || ''; until = waitFor || null; release(); return zooming; }, done });
};
