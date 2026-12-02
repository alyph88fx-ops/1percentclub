/* 1 Percent Club terminal for the member desk: live TradingView watchlist and chart (Malaysia time),
   USD high-impact economic calendar (ForexFactory via calendar.json) and the forex session timeline.
   Usage: OnePCTerminal.mount(element). Mounted once; the desk only hides and shows it, so the live
   widgets are not reloaded when switching tabs. Styles live in desk.css ("terminal"). */
window.OnePCTerminal = (() => {
  const pad2 = n => String(n).padStart(2, '0');
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const MYT = 'Asia/Kuala_Lumpur';
  const SYMS = [['EUR/USD', 'OANDA:EURUSD'], ['GBP/USD', 'OANDA:GBPUSD'], ['USD/JPY', 'OANDA:USDJPY'], ['XAU/USD', 'OANDA:XAUUSD'], ['AUD/USD', 'OANDA:AUDUSD'],
    ['US30', 'OANDA:US30USD'], ['NAS100', 'OANDA:NAS100USD'], ['BTC/USD', 'BITSTAMP:BTCUSD'], ['USD/CAD', 'OANDA:USDCAD'], ['GBP/JPY', 'OANDA:GBPJPY']];
  const TFI = { M15: '15', H1: '60', H4: '240', D1: 'D' };
  const CITIES = [['Sydney', 'Australia/Sydney'], ['Tokyo', 'Asia/Tokyo'], ['London', 'Europe/London'], ['New York', 'America/New_York']];

  // forex sessions run 08:00 to 17:00 local time on weekdays in each city
  const tzFmt = new Map();
  function tzParts(tz, d) {
    let f = tzFmt.get(tz); if (!f) { f = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', weekday: 'short', hourCycle: 'h23' }); tzFmt.set(tz, f); }
    const p = {}; f.formatToParts(d).forEach(x => { p[x.type] = x.value; }); return { h: (+p.hour) % 24, m: +p.minute, wd: p.weekday };
  }
  const isOpen = (tz, d) => { const t = tzParts(tz, d), lm = t.h * 60 + t.m; return t.wd !== 'Sat' && t.wd !== 'Sun' && lm >= 480 && lm < 1020; };
  function nextFlip(tz, open, now) { const step = 300000; let t = Math.ceil(now / step) * step;
    for (let i = 0; i < 1152; i++, t += step) if (isOpen(tz, new Date(t)) !== open) return t; return null; }
  const dur = ms => { const m = Math.max(1, Math.round(ms / 60000)), d = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60), mm = m % 60;
    return d ? `${d}d ${h}h` : h ? `${h}h ${pad2(mm)}m` : `${mm}m`; };

  function tvEmbed(box, widget, config) {
    box.innerHTML = '<div class="tradingview-widget-container" style="height:100%;width:100%"><div class="tradingview-widget-container__widget" style="height:100%;width:100%"></div></div>';
    const sc = document.createElement('script'); sc.src = `https://s3.tradingview.com/external-embedding/embed-widget-${widget}.js`; sc.async = true; sc.text = JSON.stringify(config);
    box.firstChild.appendChild(sc);
  }

  function mount(root) {
    if (root.dataset.mounted) return; root.dataset.mounted = '1';
    root.innerHTML = `<div class="room-head"><div><span class="eyebrow">Terminal</span><h2 style="margin-top:12px">Your trading terminal</h2>
        <p>Live prices and charts, high-impact USD news and the forex sessions, all in Malaysia time.</p></div></div>
      <div class="term frame">
        <div class="term-bar">
          <span class="tb-brand">1PC Terminal</span>
          <label class="sr" for="tSym">Chart symbol</label><select id="tSym" class="sym-sel">${SYMS.map(([n, id]) => `<option value="${id}"${id === 'OANDA:XAUUSD' ? ' selected' : ''}>${n}</option>`).join('')}</select>
          <div class="seg" role="tablist" aria-label="Timeframe">${Object.keys(TFI).map(k => `<button role="tab" aria-selected="${k === 'H1'}" data-ttf="${k}">${k}</button>`).join('')}</div>
          <span class="tb-clock" id="tClock">MYT --:--:--</span>
        </div>
        <div class="term-body">
          <aside class="watch" aria-label="Watchlist"><div class="pane-h">Watchlist <small><span class="dot-live"></span>Live · TradingView</small></div><div class="tv-box" id="tQuotes"></div></aside>
          <div class="term-chart"><div class="tv-box tv-chart" id="tChart" aria-label="Live chart for the selected symbol, in Malaysia time"></div></div>
        </div>
        <div class="term-foot">
          <div class="pane"><div class="pane-h">Economic calendar · USD high impact <small id="tCalTag">Loading…</small></div><ul id="tCal"></ul></div>
          <div class="pane"><div class="pane-h">Session timeline <small>Malaysia time</small></div><ul id="tSessions"></ul></div>
        </div>
      </div>`;
    const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];

    // chart + watchlist
    let sym = 'OANDA:XAUUSD', tf = 'H1';
    const loadChart = () => tvEmbed($('#tChart'), 'advanced-chart', { autosize: true, symbol: sym, interval: TFI[tf], timezone: MYT, theme: 'dark', style: '1', locale: 'en',
      backgroundColor: 'rgba(17,17,20,1)', gridColor: 'rgba(37,38,44,0.6)', hide_side_toolbar: true, allow_symbol_change: false, save_image: false, calendar: false,
      hide_volume: true, studies: ['STD;EMA'], support_host: 'https://www.tradingview.com' });
    loadChart();
    tvEmbed($('#tQuotes'), 'market-quotes', { width: '100%', height: '100%', symbolsGroups: [{ name: 'Watchlist', symbols: SYMS.map(([n, id]) => ({ name: id, displayName: n })) }],
      showSymbolLogo: false, isTransparent: false, colorTheme: 'dark', locale: 'en' });
    $('#tSym').addEventListener('change', e => { sym = e.target.value; loadChart(); });
    $$('[data-ttf]').forEach(b => b.addEventListener('click', () => { $$('[data-ttf]').forEach(x => x.setAttribute('aria-selected', String(x === b))); tf = b.dataset.ttf; loadChart(); }));

    // clock
    const clockFmt = new Intl.DateTimeFormat('en-GB', { timeZone: MYT, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
    const tickClock = () => { $('#tClock').textContent = 'MYT ' + clockFmt.format(new Date()); };

    // economic calendar: USD red folders only
    let cal = null;
    const renderCal = () => {
      const list = $('#tCal');
      if (cal === null) { list.innerHTML = '<li class="cal-row cal-empty"><span class="ev"><small>Loading this week\'s calendar…</small></span></li>'; return; }
      list.innerHTML = !cal.length ? '<li class="cal-row cal-empty"><span class="ev"><span class="ev-t">No more high-impact USD news this week</span><small>Next week\'s red folders appear here once ForexFactory publishes them.</small></span></li>'
        : cal.map((e, i) => `<li class="cal-row${i === 0 ? ' next' : ''}"><span class="cd" data-at="${e.at}"></span><span class="ccy">USD</span>`
          + `<span class="ev"><span class="ev-t">${esc(e.title)}</span>${e.fc || e.pv ? `<small>Forecast ${esc(e.fc || '–')} · Previous ${esc(e.pv || '–')}</small>` : ''}</span>`
          + `<span class="impact h" aria-label="High impact"><i></i><i></i><i></i></span></li>`).join('');
      tickCal();
    };
    const tickCal = () => $$('#tCal .cd').forEach(el => { const s = Math.round((+el.dataset.at - Date.now()) / 1000);
      if (s <= 0) { el.textContent = 'Released'; return; }
      const d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60;
      el.textContent = d ? `${d}d ${pad2(h)}h ${pad2(m)}m` : `${pad2(h)}:${pad2(m)}:${pad2(ss)}`; });
    const loadCal = () => fetch('calendar.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : Promise.reject(r.status)).then(list => {
      if (!Array.isArray(list)) throw new Error('bad feed');
      const soon = Date.now() - 30 * 60e3;
      cal = list.filter(e => e.country === 'USD' && e.impact === 'High' && Date.parse(e.date) > soon).sort((a, b) => Date.parse(a.date) - Date.parse(b.date)).slice(0, 5)
        .map(e => ({ title: e.title, at: Date.parse(e.date), fc: e.forecast, pv: e.previous }));
      $('#tCalTag').innerHTML = '<span class="dot-live"></span>Live · <a href="https://www.forexfactory.com/calendar" target="_blank" rel="noopener">ForexFactory</a>';
      renderCal();
    }).catch(() => { $('#tCalTag').textContent = 'Unavailable'; cal = []; $('#tCal').innerHTML = '<li class="cal-row cal-empty"><span class="ev"><small>The calendar could not be loaded. Try again later.</small></span></li>'; });

    // session timeline
    const hmFmt = new Intl.DateTimeFormat('en-GB', { timeZone: MYT, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
    const renderSessions = () => { const now = Date.now(), ev = [];
      CITIES.forEach(([name, tz]) => { let open = isOpen(tz, new Date(now)), t = now;
        for (let k = 0; k < 2; k++) { const f = nextFlip(tz, open, t); if (!f) break; ev.push({ name, at: f, opens: !open }); open = !open; t = f; } });
      ev.sort((a, b) => a.at - b.at);
      $('#tSessions').innerHTML = ev.slice(0, 6).map(e => `<li class="tl-row"><span class="tm">${hmFmt.format(new Date(e.at)).replace(',', '')}</span><span class="what"><b>${e.name} ${e.opens ? 'opens' : 'closes'}</b></span><span class="pill ${e.opens ? 'long' : 'closed'}">in ${dur(e.at - now)}</span></li>`).join(''); };

    renderCal(); loadCal(); renderSessions(); tickClock();
    setInterval(() => { tickClock(); tickCal(); }, 1000);
    setInterval(renderSessions, 30000);
    setInterval(loadCal, 30 * 60e3);   // the feed updates hourly
  }
  return { mount };
})();
