/* Stoneridge Epoxy site script. No libraries. */
(function () {
  'use strict';
  var FORM_ENDPOINT = 'https://formsubmit.co/ajax/quotes@stoneridgeepoxy.ca';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* seeded random so the floor looks the same every visit */
  var seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  var cols = ['#ebe7df', '#ebe7df', '#16181b', '#8e939a', '#b8b0a2', '#5b5f67'];
  var SVGNS = 'http://www.w3.org/2000/svg';

  /* flakes as one path per colour */
  var l4 = $('#l4');
  if (l4) {
    var d = cols.map(function () { return ''; });
    for (var i = 0; i < 2600; i++) {
      var t = Math.sqrt(rnd()), y = 430 + 290 * t, xl = 380 - 380 * t, xr = 820 + 380 * t, x = xl + (xr - xl) * rnd();
      var s = 1.6 + 6 * t, h = s * 0.5, a = rnd() * Math.PI, ca = Math.cos(a), sa = Math.sin(a);
      var pt = (function (x, y, ca, sa) { return function (dx, dy) { return (x + dx * ca - dy * sa).toFixed(1) + ' ' + (y + (dx * sa + dy * ca) * 0.55).toFixed(1); }; })(x, y, ca, sa);
      var k = Math.floor(rnd() * cols.length);
      d[k] += 'M' + pt(-s / 2, -h) + 'L' + pt(s / 2, -h * 0.6) + 'L' + pt(s / 2, h) + 'L' + pt(-s / 2, h * 0.7) + 'Z';
    }
    cols.forEach(function (c, j) { var p = document.createElementNS(SVGNS, 'path'); p.setAttribute('d', d[j]); p.setAttribute('fill', c); l4.appendChild(p); });
  }

  /* floating dust and falling flakes */
  var stage = $('.stage');
  if (stage && !reduce) {
    for (var m = 0; m < 0; m++) {
      var mo = document.createElement('span'); mo.className = 'mote';
      mo.style.cssText = 'left:' + (8 + rnd() * 84).toFixed(1) + '%;top:' + (25 + rnd() * 60).toFixed(1) + '%;animation-duration:' + (6 + rnd() * 8).toFixed(1) + 's;animation-delay:-' + (rnd() * 10).toFixed(1) + 's';
      stage.insertBefore(mo, $('.grain'));
    }
    var falls = $('.falls');
    for (var f = 0; f < 46; f++) {
      var sz = 3 + rnd() * 6, fl = document.createElement('span'); fl.className = 'fall';
      fl.style.cssText = 'left:' + (30 + rnd() * 68).toFixed(1) + '%;bottom:' + (4 + rnd() * 30).toFixed(1) + '%;width:' + sz.toFixed(1) + 'px;height:' + (sz * 0.6).toFixed(1) + 'px;background:' + cols[Math.floor(rnd() * cols.length)] + ';animation-duration:' + (1.6 + rnd() * 1.8).toFixed(2) + 's;animation-delay:-' + (rnd() * 3).toFixed(2) + 's';
      falls.appendChild(fl);
    }
  }

  var G = null;
  function stage4Name() { return G ? G.finishes[G.state.system].stage4 : 'FLAKE'; }
  /* scroll-driven build */
  var build = $('#build');
  var names = ['ASSESS', 'GRIND', 'REPAIR', 'BASE COAT', 'FLAKE', 'TOPCOAT', 'HANDOVER'];
  var STEPS = names.length, LASTC = 5; /* LASTC = last coating step */
  var days = ['01', '01', '01', '02', '02', '03', '03'];
  var heads = $$('.head'), dots = $$('.dot');
  var last = -1, lastPct = -1;
  function toggle(el, cls, on) { if (el) el.classList[on ? 'add' : 'remove'](cls); }
  function progress() {
    var r = build.getBoundingClientRect();
    var total = build.offsetHeight - stage.offsetHeight;
    var p = total > 0 ? Math.min(0.9999, Math.max(0, -r.top / total)) : 0;
    return p;
  }
  function render() {
    if (!build) return;
    var p = progress(), idx = Math.min(STEPS - 1, Math.floor(p * STEPS)), pct = Math.round(p * 100);
    if (G) { G.progress = p; G.setStage(idx); }
    if (pct !== lastPct) {
      lastPct = pct;
      $('#pct').textContent = pct + '%';
      $('.bar').style.width = pct + '%';
      if (!reduce) {
        $('#scene').style.transform = 'scale(' + (1 + p * 0.1).toFixed(3) + ') translateY(' + (p * -12).toFixed(1) + 'px)';
        if (G) { var cvp = $('#garage3d'); cvp.style.transform = 'scale(' + (1 + p * 0.06).toFixed(3) + ')'; var op = $('#operator'); if (op) op.style.transform = 'scale(' + (1 + p * 0.06).toFixed(3) + ')'; }
        $('#skyg').style.transform = 'translateY(' + (p * 40).toFixed(1) + 'px)';
      }
      toggle($('.hint'), 'gone', p > 0.03);
    }
    if (idx === last) return;
    if (idx === LASTC && last !== -1 && last < LASTC && !reduce) { var fx = $('.flash'); fx.classList.add('go'); setTimeout(function () { fx.classList.remove('go'); }, 120); }
    last = idx;
    $('#day').textContent = days[idx];
    $('#stage-name').textContent = idx === 4 ? stage4Name() : names[idx];
    heads.forEach(function (h, i) { toggle(h, 'on', i === idx); toggle(h, 'past', i < idx); h.setAttribute('aria-hidden', i === idx ? 'false' : 'true'); });
    dots.forEach(function (b, i) { toggle(b, 'on', i === idx); toggle(b, 'done', i < idx); b.setAttribute('aria-current', i === idx ? 'step' : 'false'); });
    toggle($('#l1'), 'on', idx >= 1);
    toggle($('#grinder'), 'on', idx === 1);
    toggle($('#l2'), 'on', idx >= 2);
    toggle($('#cracks'), 'on', idx < 3);
    toggle($('#l3'), 'on', idx >= 3);
    toggle($('#l4'), 'on', idx >= 4);
    toggle($('.falls'), 'on', idx === 4 && !G);
    toggle($('#operator'), 'on', !!G && idx === 1);
    toggle($('#l5'), 'on', idx >= 5);
    toggle(stage, 'final', idx >= 5);
    $('#play').textContent = playing ? 'Building…' : (idx >= STEPS - 1 ? 'Watch it again' : 'Watch it build');
  }
  function goTo(i) {
    var total = build.offsetHeight - stage.offsetHeight;
    var top = build.getBoundingClientRect().top + window.pageYOffset;
    window.scrollTo({ top: Math.round(top + total * (i + 0.5) / STEPS), behavior: reduce ? 'auto' : 'smooth' });
  }
  var playing = false, timer = null;
  if (build) {
    var ticking = false;
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; render(); }); } }, { passive: true });
    window.addEventListener('resize', render);
    dots.forEach(function (b, i) { b.addEventListener('click', function () { goTo(i); }); });
    $('#play').addEventListener('click', function () {
      if (timer) return;
      var i = last >= STEPS - 1 ? 0 : last + 1;
      playing = true; goTo(i); last = -1; render();
      timer = setInterval(function () {
        i += 1;
        if (i > STEPS - 1) { clearInterval(timer); timer = null; playing = false; last = -1; render(); return; }
        goTo(i);
      }, 1500);
    });
    render();
  }

  /* welcome banner */
  var wel = $('.welcome');
  if (wel) {
    
    $('#welcome-go').addEventListener('click', function () { goTo(0); });
  }

  /* menu */
  var menu = $('#menu');
  function setMenu(open) { menu.classList[open ? 'add' : 'remove']('open'); $('#menu-open').setAttribute('aria-expanded', open ? 'true' : 'false'); document.body.style.overflow = open ? 'hidden' : ''; if (open) $('#menu-close').focus(); }
  $('#menu-open').addEventListener('click', function () { setMenu(true); });
  $('#menu-close').addEventListener('click', function () { setMenu(false); });
  $$('#menu a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('open')) setMenu(false); });

  /* before / after */
  var range = $('#ba-range');
  if (range) range.addEventListener('input', function () { $('.ba-before').style.width = range.value + '%'; });

  /* spaces */
  var spaces = {
    garage: ['RESIDENTIAL', 'Salt, oil and hot tires, handled.', 'Flake epoxy or polyaspartic systems for attached and detached garages. Most garages take 1 to 3 days.'],
    basement: ['RESIDENTIAL', 'Brighter, drier, finished.', 'Solid colour and metallic finishes that turn a grey slab into a real room, with a moisture check first.'],
    shop: ['COMMERCIAL', 'Seamless and chemical resistant.', 'Warehouses, workshops and showrooms, with optional safety lines and zone markings.'],
    kitchen: ['COMMERCIAL', 'Hygienic and easy to clean.', 'Slip-resistant, easy-clean coatings for busy commercial kitchens and food spaces.'],
    area: ['SERVICE AREA', 'We come to you.', 'London and the surrounding area. Every estimate is free and done on site.']
  };
  $$('.word').forEach(function (w) {
    w.addEventListener('click', function () {
      var v = spaces[w.getAttribute('data-space')];
      $$('.word').forEach(function (o) { toggle(o, 'on', o === w); o.setAttribute('aria-pressed', o === w ? 'true' : 'false'); });
      $('#space-tag').textContent = v[0]; $('#space-line').textContent = v[1]; $('#space-text').textContent = v[2];
    });
  });

  /* visit + click counter (GoatCounter: free, no cookies, no personal data). Only counts which buttons get used. */
  function track(name, title) {
    try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: name, title: title, event: true }); } catch (e) {}
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a,button') : null;
    if (!a) return;
    var h = a.getAttribute('href') || '';
    if (h.indexOf('tel:') === 0) track('click-call', 'Tapped the phone number');
    else if (h.indexOf('mailto:') === 0) track('click-email', 'Tapped the email address');
    else if (/facebook\.com/.test(h)) track('click-facebook', 'Opened our Facebook');
    else if (/instagram\.com/.test(h)) track('click-instagram', 'Opened our Instagram');
    else if (h === '#quote') track('click-quote-button', 'Pressed a quote / estimate button');
    else if (a.id === 'b-quote') track('click-quote-this-floor', 'Pressed "Quote this floor"');
    else if (a.id === 'play') track('click-watch-build', 'Pressed "Watch it build"');
    else if (a.id === 'builder-toggle') track('click-design-floor', 'Opened "Design your floor"');
    else if (a.id === 'b-finish') track('click-see-finished', 'Pressed "See it finished"');
  }, true);

  /* quote form */
  var form = $('#quote-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = $('#form-msg'), btn = form.querySelector('button[type=submit]');
      if (form._honey.value) return;
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var data = {};
      new FormData(form).forEach(function (v, k) { if (k !== '_honey') data[k] = v; });
      data._subject = 'Website quote request: ' + (data.name || '') + ' (' + (data.city || 'no city') + ')';
      data._template = 'table';
      data._captcha = 'false';
      if (data.email) data._replyto = data.email;
      btn.disabled = true; btn.textContent = 'Sending…'; msg.className = 'form-msg'; msg.textContent = '';
      fetch(FORM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (res) {
          if (!res.ok || String(res.j.success) !== 'true') throw new Error('send failed');
          form.reset(); msg.className = 'form-msg ok'; track('quote-form-sent', 'Sent the quote form');
          msg.textContent = 'Thanks! Your request is in. We’ll be in touch soon to book your free on-site estimate.';
        })
        .catch(function () {
          var body = encodeURIComponent(Object.keys(data).filter(function (k) { return k.charAt(0) !== '_'; }).map(function (k) { return k + ': ' + data[k]; }).join('\n'));
          msg.className = 'form-msg err';
          msg.innerHTML = 'Sorry, that didn’t send. Please call <a href="tel:2263777713">226-377-7713</a> or <a href="mailto:quotes@stoneridgeepoxy.ca?subject=Quote%20request&amp;body=' + body + '">email us your details</a>.';
        })
        .then(function () { btn.disabled = false; btn.textContent = 'Request my free estimate'; });
    });
  }

  /* 3D garage + floor builder */
  var S4 = {
    flake: ['FLAKE', 'Flake by flake,', 'texture set.', 'A full broadcast of flake adds grip and hides dust, scuffs and everyday wear.'],
    solid: ['SECOND COAT', 'Second coat,', 'rich, even colour.', 'A second coat of colour builds thickness and gives a clean, uniform finish.'],
    metallic: ['METALLIC', 'Swirled by hand,', 'one of a kind.', 'Metallic pigments are worked by hand into movement and depth, so no two floors match.']
  };
  var sysSel = $('#b-system'), colSel = $('#b-colour');
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fillColours(sys) {
    var F = window.SRGarage.FINISHES[sys], html = '';
    if (F.groups) F.groups.forEach(function (g) { html += '<optgroup label="' + esc(g[0]) + '">' + Object.keys(g[1]).map(function (k) { return '<option value="' + k + '">' + esc(g[1][k].label) + '</option>'; }).join('') + '</optgroup>'; });
    else html = Object.keys(F.colours).map(function (k) { return '<option value="' + k + '">' + esc(F.colours[k].label) + '</option>'; }).join('');
    colSel.innerHTML = html; colSel.value = F.def;
  }
  function swatch() {
    var F = window.SRGarage.FINISHES[sysSel.value], c = F.colours[colSel.value] || F.colours[F.def], el = $('#b-swatch');
    if (c.flakes) el.style.background = 'radial-gradient(' + c.flakes[0] + ' 1.5px,transparent 2px) 0 0/7px 7px,radial-gradient(' + c.flakes[1] + ' 1.5px,transparent 2px) 3px 4px/9px 9px,radial-gradient(' + c.flakes[2] + ' 1.4px,transparent 2px) 5px 1px/8px 8px,radial-gradient(' + c.flakes[3] + ' 1.4px,transparent 2px) 1px 6px/6px 6px,' + c.base;
    else if (c.hi) el.style.background = 'linear-gradient(120deg,' + c.lo + ',' + c.base + ' 30%,' + c.hi + ' 50%,' + c.base + ' 70%,' + c.lo + ')';
    else el.style.background = c.base;
  }
  function finishLabel() { var F = window.SRGarage.FINISHES[sysSel.value]; var c = F.colours[colSel.value] || F.colours[F.def]; return c.label + ' ' + (sysSel.value === 'flake' ? 'flake' : sysSel.value === 'solid' ? 'solid colour' : 'metallic'); }
  function syncStage4() {
    var t = S4[sysSel.value] || S4.flake;
    $('#s4-name').textContent = t[0]; $('#s4-a').textContent = t[1]; $('#s4-b').textContent = t[2]; $('#s4-p').textContent = t[3];
    $('#dot4').textContent = '◆ ' + t[0];
    if (last === 4) $('#stage-name').textContent = t[0];
  }
  var baTimer = null;
  function snapshots() {
    clearTimeout(baTimer);
    baTimer = setTimeout(function () {
      if (!G) return;
      try {
        var w = 1100, h = 620, before = G.snapshot(0, w, h), after = G.snapshot(5, w, h);
        if (!before) return;
        var bi = $('#ba-before'), ai = $('#ba-after');
        bi.src = before; ai.src = after; bi.hidden = ai.hidden = false; $('#ba').classList.add('has-img');
        sizeBefore();
        $('#ba-label').textContent = 'STONERIDGE ' + finishLabel().toUpperCase();
      } catch (e) {}
    }, 400);
  }
  function sizeBefore() { var bi = $('#ba-before'); if (bi) bi.style.width = $('#ba').clientWidth + 'px'; }
  window.addEventListener('resize', sizeBefore);
  function startGarage() {
    if (G || !window.SRGarage || !stage) return;
    var cv = $('#garage3d');
    try {
      var test = document.createElement('canvas');
      if (!test.getContext('webgl')) { stage.classList.add('nogl'); return; }
      G = window.SRGarage.createGarage(cv, { lowPower: window.innerWidth < 700, onReady: function () { snapshots(); } });
    } catch (e) { G = null; stage.classList.add('nogl'); return; }
    stage.classList.add('has3d');
    fillColours('flake'); swatch(); syncStage4();
    sysSel.addEventListener('change', function () { fillColours(sysSel.value); swatch(); G.setFinish(sysSel.value, colSel.value); syncStage4(); snapshots(); last = -1; render(); });
    colSel.addEventListener('change', function () { swatch(); G.setFinish(sysSel.value, colSel.value); snapshots(); });
    $('#b-finish').addEventListener('click', function () { goTo(5); });
    $('#b-quote').addEventListener('click', function () {
      var f = document.querySelector('#quote-form select[name=finish]'), m = document.querySelector('#quote-form textarea[name=message]');
      var map = { flake: 'Flake', solid: 'Solid colour', metallic: 'Metallic' };
      if (f) f.value = map[sysSel.value];
      if (m && m.value.indexOf('Floor I designed:') < 0) m.value = ('Floor I designed: ' + finishLabel() + '\n' + m.value).trim();
      document.getElementById('quote').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    });
    $('#builder-toggle').addEventListener('click', function () { var b = $('#builder'), o = !b.classList.contains('open'); b.classList.toggle('open', o); this.setAttribute('aria-expanded', o ? 'true' : 'false'); });
    last = -1; render();
    setTimeout(snapshots, 900);
  }
  if (window.SRGarage) startGarage(); else window.addEventListener('srgarage-ready', startGarage);
  if (range) range.addEventListener('input', function () { $('.ba-handle').style.left = range.value + '%'; });

  /* Ridge, the tour guide (scripted, runs in the browser, no outside service) */
  var guide = $('#guide'), log = $('#guide-log'), chips = $('#guide-chips');
  var A = {
    area: 'We serve London, Ontario and the surrounding area. Not sure if we cover your town? <a href="#quote" data-go="quote">Send a request</a> or call <a href="tel:2263777713">226-377-7713</a>.',
    price: 'Every floor is different (size, concrete condition, finish), so we price it after a free on-site estimate. No charge, no obligation. <a href="#quote" data-go="quote">Book one here</a>.',
    time: 'Most garages take 1 to 3 days, depending on size, the concrete and the system. You’ll get a timeline at your estimate.',
    finish: 'We do flake, solid colour and metallic floors. Try them in <a href="#build" data-go="builder">Design your floor</a>: pick a finish and colour and watch the garage change.',
    insured: 'Yes. Stoneridge Epoxy carries liability insurance.',
    process: 'Here’s how it goes: assess, diamond grind, repair cracks, base coat, flake or colour, a clear topcoat, then we walk the floor with you and hand it over. <a href="#build" data-go="build">Watch it step by step</a>.',
    estimate: 'Estimates are free and done on site. <a href="#quote" data-go="quote">Fill in the short form</a> or call <a href="tel:2263777713">226-377-7713</a>.',
    contact: 'Call <a href="tel:2263777713">226-377-7713</a>, email <a href="mailto:info@stoneridgeepoxy.ca">info@stoneridgeepoxy.ca</a>, or use the <a href="#quote" data-go="quote">quote form</a>.',
    spaces: 'Garages, basements, shops and warehouses, and commercial kitchens. See them under <a href="#spaces" data-go="spaces">Spaces</a>.',
    colours: 'There are dozens of flake blends, solid colours and metallics. Browse them all in <a href="#build" data-go="builder">Design your floor</a>. We bring real samples to your estimate.',
    care: 'Day to day, sweep or dust-mop and wash with a mild cleaner. We’ll go over care for your specific floor when the job’s done.'
  };
  var KW = [
    ['price', /price|cost|how much|\$|quote|charge|expensive|cheap|budget|rate/], ['area', /area|serve|where|town|city|london|travel|come to|location|near/],
    ['time', /how long|time|days|duration|fast|quick|when.*(done|ready)/], ['insured', /insur|liab|covered|bonded/],
    ['colours', /colou?r|blend|shade|grey|gray|black|white|tan|blue/], ['finish', /flake|solid|metallic|finish|option|type|system|style/],
    ['process', /process|step|how do you|prep|grind|crack|repair|install/], ['estimate', /estimate|visit|consult|book|appointment|measure/],
    ['contact', /contact|call|phone|email|reach|talk/], ['spaces', /garage|basement|shop|warehouse|kitchen|commercial|residential/],
    ['care', /clean|care|maintain|maintenance|mop/]
  ];
  function say(html, who) { var d = document.createElement('div'); d.className = 'msg ' + (who || 'bot'); if (who === 'me') d.textContent = html; else d.innerHTML = html; log.appendChild(d); log.scrollTop = log.scrollHeight; }
  function setChips(list) { chips.innerHTML = ''; list.forEach(function (c) { var b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = c[0]; b.addEventListener('click', function () { say(c[0], 'me'); c[1](); }); chips.appendChild(b); }); }
  function jump(where) {
    if (where === 'build') { goTo(0); closeGuide(); }
    else if (where === 'builder') { var bt = $('#builder'); goTo(5); if (bt) bt.classList.add('open'); closeGuide(); }
    else { var el = document.getElementById(where); if (el) el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); closeGuide(); }
  }
  var MAIN = [
    ['Show me how it’s done', function () { say('Scroll down slowly and watch a garage floor go from bare concrete to gloss, one step at a time.'); setTimeout(function () { jump('build'); }, 900); }],
    ['Design my floor', function () { say('Pick flake, solid colour or metallic and a colour, and the garage floor updates live.'); setTimeout(function () { jump('builder'); }, 900); }],
    ['Get a free estimate', function () { say(A.estimate); setChips(MAIN); }],
    ['Ask a question', function () { say('Sure, type it below. I can help with areas, timing, finishes, colours, insurance and estimates.'); $('#guide-q').focus(); setChips(QUICK); }]
  ];
  var QUICK = [['What does it cost?', function () { say(A.price); }], ['Which areas?', function () { say(A.area); }], ['How long does it take?', function () { say(A.time); }], ['Are you insured?', function () { say(A.insured); }], ['Back to start', function () { say('What would you like to do?'); setChips(MAIN); }]];
  function answer(q) {
    var t = q.toLowerCase();
    for (var i = 0; i < KW.length; i++) if (KW[i][1].test(t)) return A[KW[i][0]];
    if (/^(hi|hey|hello|yo)\b/.test(t)) return 'Hi! I can show you how we build a floor, help you design one, or book a free estimate.';
    if (/thank/.test(t)) return 'Anytime! When you’re ready, the <a href="#quote" data-go="quote">quote form</a> takes a minute.';
    return 'Good question. I don’t have that one yet. Call <a href="tel:2263777713">226-377-7713</a> or add it to the <a href="#quote" data-go="quote">quote form</a> and we’ll answer personally.';
  }
  function openGuide() { var tz = $('#guide-tease'); if (tz) tz.hidden = true; guide.classList.add('open'); $('#guide-panel').hidden = false; $('#guide-fab').setAttribute('aria-expanded', 'true'); if (!log.children.length) { say('Hi, I’m Ridge, your floor guide. Welcome to Stoneridge Epoxy! What would you like to do?'); setChips(MAIN); } }
  function closeGuide() { guide.classList.remove('open'); $('#guide-panel').hidden = true; $('#guide-fab').setAttribute('aria-expanded', 'false'); try { localStorage.setItem('sr_guide', 'seen'); } catch (e) {} }
  if (guide) {
    $('#guide-fab').addEventListener('click', openGuide);
    $('#guide-x').addEventListener('click', closeGuide);
    log.addEventListener('click', function (e) { var a = e.target.closest('a[data-go]'); if (a) { e.preventDefault(); jump(a.getAttribute('data-go')); } });
    $('#guide-ask').addEventListener('submit', function (e) { e.preventDefault(); var q = $('#guide-q').value.trim(); if (!q) return; say(q, 'me'); track('ridge-question', 'Asked Ridge a question'); $('#guide-q').value = ''; setTimeout(function () { say(answer(q)); }, 350); });
    var seen = false; try { seen = localStorage.getItem('sr_guide') === 'seen'; } catch (e) {}
    var tease = $('#guide-tease');
    tease.addEventListener('click', function () { tease.hidden = true; openGuide(); });
    if (!seen) setTimeout(function () {
      if (menu.classList.contains('open')) return;
      if (window.innerWidth < 900) { tease.hidden = false; setTimeout(function () { tease.hidden = true; }, 9000); }
      else openGuide();
    }, 2500);
  }
  var yr = $('#year'); if (yr) yr.textContent = new Date().getFullYear();
})();
