/* Stoneridge Epoxy site script. No libraries. The floor picture itself is garage.min.js. */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function toggle(el, cls, on) { if (el) el.classList[on ? 'add' : 'remove'](cls); }
  if (/^#faq/.test(location.hash) && !$('#faq')) location.replace('questions.html'); /* old links */

  /* menu */
  var menu = $('#menu');
  function setMenu(open) { toggle(menu, 'open', open); $('#menu-open').setAttribute('aria-expanded', open ? 'true' : 'false'); document.body.style.overflow = open ? 'hidden' : ''; (open ? $('#menu-close') : $('#menu-open')).focus({ preventScroll: true }); }
  $('#menu-open').addEventListener('click', function () { setMenu(true); });
  $('#menu-close').addEventListener('click', function () { setMenu(false); });
  $$('#menu a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('open')) setMenu(false); });

  /* ---------- floor builder: opening view + 7 steps. Moves only when someone presses Play or a step, never with the scroll ---------- */
  var build = $('#build'), stage = $('.stage'), G = null, FINISHED = 5, PARTS = 8, step = -1, now = -2, playing = null, comparing = false;
  function render() {
    var i = step; if (i === now) return; now = i;
    $$('.cap').forEach(function (c, k) { toggle(c, 'on', k === i + 1); c.setAttribute('aria-hidden', k === i + 1 ? 'false' : 'true'); });
    $$('#line button').forEach(function (b, k) { toggle(b, 'done', k <= i); if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    if (G) G.setStage(i < 0 ? 7 : i); /* 7: the finished floor with nobody on it */
    if (comparing && i >= 0) compare(false);
  }
  function goTo(i) { step = i; render(); }
  function showBuild() { var t = $('#view').getBoundingClientRect(); if (t.top < -40 || t.top > window.innerHeight / 3) build.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }
  function stopPlay() { if (!playing) return; clearInterval(playing); playing = null; toggle($('#play'), 'on', false); $('#play b').textContent = playWord(); }
  function compare(on) {
    if (on && (!G || !$('#ba-before').src)) return;
    comparing = on; $('#compare').hidden = !on; toggle($('#view'), 'comparing', on);
    $('#b-compare').setAttribute('aria-pressed', on ? 'true' : 'false'); $('#b-compare').textContent = on ? 'Close' : 'Before and after';
    if (on) { stopPlay(); goTo(-1); $('#ba-range').focus({ preventScroll: true }); }
  }
  if (build) {
    $$('#line button').forEach(function (b, k) { b.addEventListener('click', function () { stopPlay(); compare(false); goTo(k); }); });
    $('#play').addEventListener('click', function () {
      if (playing) { stopPlay(); return; }
      compare(false);
      if (room !== 'garage') { var b = this; pickRoom('garage').then(function () { goTo(-1); b.click(); }); return; } /* the seven steps are photographed in the garage */
      var k = now >= PARTS - 2 || now < 0 ? 0 : now + 1; goTo(k); toggle(this, 'on', true); $('b', this).textContent = 'Pause';
      playing = setInterval(function () { k += 1; if (k > PARTS - 2) { stopPlay(); return; } goTo(k); }, 2600);
    });
    $('#b-compare').addEventListener('click', function () { compare(!comparing); });
    $('#ba-range').addEventListener('input', function () { $('#compare').style.setProperty('--x', this.value + '%'); });
    render();
  }

  /* rooms: same builder, five kinds of space. The quote form follows the room. */
  var ROOM = {
    garage: ['Garages', 'Sealed so it sweeps clean. Most garages take 1 to 3 days.', 'Garage'],
    basement: ['Basements', 'We check for moisture first, then lay one seamless floor.', 'Basement'],
    shop: ['Shops and showrooms', 'We can often work in sections, so part of the shop stays open.', 'Shop or showroom'],
    warehouse: ['Warehouses', 'Aisles, walkways and zones can be marked right on the floor.', 'Warehouse'],
    kitchen: ['Commercial kitchens', 'The coating can curve up the wall, so a mop reaches all of it.', 'Commercial kitchen']
  };
  var room = stage ? stage.dataset.room : '', asked = (/^#room-(\w+)/.exec(location.hash) || [])[1];
  if (stage && ROOM[asked]) { room = asked; stage.dataset.start = { garage: 'flake:sandstone', basement: 'metallic:coffee', shop: 'flake:domino', warehouse: 'solid:mediumgrey', kitchen: 'solid:brickred' }[asked]; } /* a link from a floor page opens on the floor in that page's picture */
  function playWord() { return room === 'garage' ? 'Watch it built' : 'See how it’s built'; }
  function showRoom() {
    stage.dataset.room = room; $('#room-h').textContent = ROOM[room][0]; $('#room-p').textContent = ROOM[room][1]; if (!playing) $('#play b').textContent = playWord();
    $$('[data-room]', stage).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.room === room ? 'true' : 'false'); });
    if (!/^#quote-/.test(location.hash)) $('#quote-form select[name=space]').value = ROOM[room][2];
  }
  function pickRoom(k) {
    stopPlay(); compare(false); room = k; showRoom(); goTo(-1);
    if (!G) { $('#view').style.backgroundImage = 'url(' + (k === 'garage' ? 'garage-m.jpg' : 'rooms/' + k + '-m.jpg') + ')'; return Promise.resolve(); }
    stage.dataset.loading = '1';
    return G.setRoom(k).then(function (ok) { if (ok) { delete stage.dataset.loading; snapshots(); } }, function () { delete stage.dataset.loading; });
  }
  if (stage) {
    showRoom(); if (room !== 'shop') $('#view').style.backgroundImage = 'url(' + (room === 'garage' ? 'garage-m.jpg' : 'rooms/' + room + '-m.jpg') + ')';
    $$('.rooms button').forEach(function (b) { b.addEventListener('click', function () { if (b.dataset.room !== room) pickRoom(b.dataset.room); }); });
    window.addEventListener('hashchange', function () { var m = /^#room-(\w+)/.exec(location.hash); if (m && ROOM[m[1]]) { pickRoom(m[1]); showBuild(); } });
  }

  /* finish + colour picker */
  var S4 = {
    flake: ['Flake', 'A full broadcast of flake adds texture and hides dust, scuffs and everyday wear.'],
    solid: ['Second coat', 'A second coat of colour builds thickness and gives a clean, uniform finish.'],
    metallic: ['Metallic', 'Metallic pigments are worked by hand into movement and depth, so no two floors match.']
  };
  var pick = { sys: 'flake', col: '' }, picked = false, snapTimer = null;
  function lum(h) { var n = parseInt(h.slice(1), 16); return (n >> 16) * 3 + (n >> 8 & 255) * 6 + (n & 255); }
  function hexes(c) { return c.flakes ? c.flakes : [c.lo || c.base, c.base, c.hi || c.base]; }
  function chip(c) { /* a small drawn sample: real flake shapes, a soft metallic swirl, or the flat colour */
    var n = 96, cv = document.createElement('canvas'), x = cv.getContext('2d'), s = 11; cv.width = cv.height = n;
    var r = function () { s = s * 16807 % 2147483647; return s / 2147483647; };
    x.fillStyle = c.base; x.fillRect(0, 0, n, n);
    if (c.flakes) for (var i = 0; i < 520; i++) {
      x.fillStyle = c.flakes[Math.floor(r() * c.flakes.length)]; var px = r() * n, py = r() * n, a = r() * 6.28; x.beginPath();
      for (var j = 0; j < 5; j++) { var q = a + j * 1.257, m = 3 + r() * 5; x[j ? 'lineTo' : 'moveTo'](px + Math.cos(q) * m, py + Math.sin(q) * m); } x.fill();
    } else if (c.hi) { x.filter = 'blur(5px)'; for (var k = 0; k < 16; k++) { x.strokeStyle = r() > .5 ? c.hi : c.lo; x.globalAlpha = .55; x.lineWidth = 5 + r() * 9; x.beginPath(); x.moveTo(r() * n, r() * n); x.bezierCurveTo(r() * n, r() * n, r() * n, r() * n, r() * n, r() * n); x.stroke(); } }
    return cv;
  }
  function label() { var c = window.SRGarage.FINISHES[pick.sys].colours[pick.col]; return c.label + ' ' + { flake: 'flake', solid: 'solid colour', metallic: 'metallic' }[pick.sys]; }
  function showPick(group) {
    var F = window.SRGarage.FINISHES[pick.sys]; $('#c-name').textContent = F.colours[pick.col].label;
    if (F.groups) F.groups.forEach(function (g) { if (g[1][pick.col]) group = g[0].replace(/\s*\(1\/4"\)/, ''); });
    $('#c-group').textContent = group || { solid: 'Solid colour', metallic: 'Metallic' }[pick.sys];
    $$('#swatches button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.col === pick.col ? 'true' : 'false'); });
    $('#s4-name').textContent = S4[pick.sys][0]; $('#s4-p').textContent = S4[pick.sys][1]; $('#step4').textContent = S4[pick.sys][0];
    var c = F.colours[pick.col], h = hexes(c).slice().sort(function (a, b) { return lum(a) - lum(b); }), st = document.documentElement.style; /* the layer drawing further down wears the same floor */
    document.documentElement.dataset.fin = pick.sys; st.setProperty('--base', c.base); st.setProperty('--k0', h[0]); st.setProperty('--k1', h[h.length >> 1]); st.setProperty('--k2', h[h.length - 1]);
    if ($('#lay-n')) { $('#lay-n').textContent = { flake: 'Flake', solid: 'Colour coat', metallic: 'Metallic' }[pick.sys]; $('#lay-c').textContent = label(); }
  }
  function swatches() {
    var F = window.SRGarage.FINISHES[pick.sys], box = $('#swatches'); box.innerHTML = ''; box.scrollTop = box.scrollLeft = 0;
    (F.groups || [['', F.colours]]).forEach(function (g) {
      if (g[0]) { var h = document.createElement('h3'); h.setAttribute('aria-level', '2'); h.textContent = g[0].replace(/\s*\(1\/4"\)/, ''); box.appendChild(h); }
      Object.keys(g[1]).forEach(function (k) {
        var b = document.createElement('button'); b.type = 'button'; b.dataset.col = k; b.title = g[1][k].label; b.setAttribute('aria-label', g[1][k].label);
        b.appendChild(chip(g[1][k])); b.addEventListener('click', function () { choose(k); }); box.appendChild(b);
      });
    });
  }
  function choose(col) {
    pick.col = col; picked = true; showPick(); G.setFinish(pick.sys, col); snapshots();
    if (now >= 0 && now < 3 && !comparing) { stopPlay(); goTo(-1); } /* show the colour, not the bare slab */
  }
  function snapshots() {
    clearTimeout(snapTimer);
    snapTimer = setTimeout(function () {
      try { $('#ba-before').src = G.snapshot(0, 1600, 900); $('#ba-after').src = G.snapshot(5, 1600, 900); $('#ba-label').textContent = label(); } catch (e) {}
    }, comparing ? 0 : 500);
  }
  function startGarage() {
    if (G || !window.SRGarage || !stage) return;
    var small = window.innerWidth < 760, F = window.SRGarage.FINISHES;
    try { G = window.SRGarage.createGarage($('#garage3d'), { lowPower: small, room: room, onReady: snapshots }); } catch (e) { G = null; toggle(stage, 'nogl', true); return; }
    var st = (stage.dataset.start || 'flake:' + F.flake.def).split(':'); pick.sys = st[0]; pick.col = st[1]; G.setFinish(st[0], st[1]); $$('.tabs button').forEach(function (o) { o.setAttribute('aria-pressed', o.dataset.sys === st[0] ? 'true' : 'false'); }); swatches(); showPick();
    $$('.tabs button').forEach(function (b) {
      b.addEventListener('click', function () {
        pick.sys = b.dataset.sys; $$('.tabs button').forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
        pick.col = F[pick.sys].def; swatches(); choose(pick.col);
      });
    });
    $('#b-quote').addEventListener('click', function () {
      var f = $('#quote-form select[name=finish]'), m = $('#quote-form textarea[name=message]');
      f.value = { flake: 'Flake', solid: 'Solid colour', metallic: 'Metallic' }[pick.sys];
      m.value = ('Floor I designed: ' + label() + '\n' + m.value.replace(/^Floor I designed:.*\n?/, '')).trim();
    });
    now = -2; render();
  }
  if (stage) { if (window.SRGarage) startGarage(); else window.addEventListener('srgarage-ready', startGarage); }

  /* questions page: filter as you type; links to a topic open its first answer */
  var find = $('#qfind');
  if (find) find.addEventListener('input', function () {
    var words = find.value.toLowerCase().split(/\s+/).filter(Boolean), any = false;
    $$('#qlist > section').forEach(function (s) {
      var hit = false;
      $$('details', s).forEach(function (d) { var t = d.textContent.toLowerCase(), ok = words.every(function (w) { return t.indexOf(w) >= 0; }); d.hidden = !ok; d.open = ok && words.length > 0; if (ok) hit = true; });
      s.hidden = !hit; any = any || hit;
    });
    $('#qnone').hidden = any;
  });
  function openTopic() { var s = null; try { s = location.hash && $('#qlist > section' + location.hash); } catch (e) {} if (s) $('details', s).open = true; }
  window.addEventListener('hashchange', openTopic); openTopic();

  /* links such as index.html#quote-basement choose the space in the form */
  function space() { var m = /^#quote-(\w+)/.exec(location.hash), f = $('#quote-form select[name=space]'); if (m && f) f.value = { garage: 'Garage', basement: 'Basement', shop: 'Shop or showroom', warehouse: 'Warehouse', kitchen: 'Commercial kitchen' }[m[1]] || 'Other'; }
  window.addEventListener('hashchange', space); space();

  /* visit + click counter (GoatCounter: free, no cookies, no personal data). Only counts which buttons get used. */
  function track(name, title) {
    try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: name, title: title, event: true }); } catch (e) {}
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a,button') : null;
    if (!a) return;
    var h = a.getAttribute('href') || '';
    if (a.id === 'b-quote') track('click-quote-this-floor', 'Pressed "Get a price for this floor"');
    else if (h.indexOf('tel:') === 0) track('click-call', 'Tapped the phone number');
    else if (h.indexOf('mailto:') === 0) track('click-email', 'Tapped the email address');
    else if (/facebook\.com/.test(h)) track('click-facebook', 'Opened our Facebook');
    else if (/instagram\.com/.test(h)) track('click-instagram', 'Opened our Instagram');
    else if (/#quote/.test(h)) track('click-quote-button', 'Pressed a quote / estimate button');
    else if (a.dataset && a.dataset.room) track('room-' + a.dataset.room, 'Picked a room in the builder');
    else if (a.id === 'play') track('click-watch-build', 'Pressed "Watch it build"');
    else if (a.id === 'b-compare') track('click-before-after', 'Opened "Before and after"');
  }, true);

  /* quote form. No photos: sent in the background. With photos: a normal form post, which is how FormSubmit accepts files. */
  var form = $('#quote-form');
  if (form) {
    var MAX = 5, LIMIT = 9 * 1024 * 1024; /* FormSubmit takes 10 MB in total */
    var input = $('#photos'), list = $('#photo-list'), pmsg = $('#photo-msg'), photos = [], working = 0;
    var msg = $('#form-msg'), btn = form.querySelector('button[type=submit]');
    var total = function () { return photos.reduce(function (n, p) { return n + p.file.size; }, 0); };
    var shrink = function (file, done) {
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        var k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
        c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        c.toBlob(function (b) { done(b ? new File([b], 'floor-photo.jpg', { type: 'image/jpeg' }) : null); }, 'image/jpeg', 0.82);
      };
      img.onerror = function () { URL.revokeObjectURL(url); done(null); };
      img.src = url;
    };
    var draw = function () {
      list.innerHTML = '';
      photos.forEach(function (p, i) {
        var li = document.createElement('li'), im = document.createElement('img'), x = document.createElement('button');
        im.src = p.url; im.alt = 'Photo ' + (i + 1); x.type = 'button'; x.textContent = 'Remove'; x.setAttribute('aria-label', 'Remove photo ' + (i + 1));
        x.addEventListener('click', function () { URL.revokeObjectURL(p.url); photos.splice(photos.indexOf(p), 1); pmsg.textContent = ''; draw(); input.focus(); });
        li.appendChild(im); li.appendChild(x); list.appendChild(li);
      });
      $('#photos-btn').textContent = photos.length ? 'Add another' : 'Add photos';
      input.disabled = photos.length >= MAX; toggle($('.photos-pick'), 'full-up', photos.length >= MAX);
    };
    input.addEventListener('change', function () {
      var picked = Array.prototype.slice.call(input.files), room = MAX - photos.length, bad = 0;
      var note = picked.length > room ? 'Up to 5 photos, so we kept the first ' + room + ' of those.' : '';
      input.value = ''; picked = picked.slice(0, room); working += picked.length;
      if (picked.length) pmsg.textContent = 'Getting your photos ready…';
      picked.forEach(function (f) {
        shrink(f, function (small) {
          working -= 1;
          if (small && total() + small.size <= LIMIT) photos.push({ file: small, url: URL.createObjectURL(small) }); else bad += 1;
          if (!working) { pmsg.textContent = bad ? bad + (bad === 1 ? ' photo' : ' photos') + ' couldn’t be read. Try a JPG or PNG, or a screenshot of it.' : note; draw(); }
        });
      });
    });
    var hidden = function (name, value) { var i = form.querySelector('input[name="' + name + '"]'); if (!i) { i = document.createElement('input'); i.type = 'hidden'; i.name = name; form.appendChild(i); } i.value = value; };
    /* one file box per photo: FormSubmit documents several file boxes, not one box holding several files */
    var attach = function () {
      $$('.sent-photo', form).forEach(function (n) { n.remove(); });
      photos.forEach(function (p, i) {
        var dt = new DataTransfer(), f = document.createElement('input');
        dt.items.add(new File([p.file], 'floor-photo-' + (i + 1) + '.jpg', { type: 'image/jpeg' }));
        f.type = 'file'; f.name = 'photo_' + (i + 1); f.className = 'sent-photo'; f.hidden = true; f.files = dt.files; form.appendChild(f);
      });
      input.disabled = true; /* the visible box is empty; keep it out of the email */
    };
    window.addEventListener('pageshow', function (e) { if (e.persisted) { btn.disabled = false; btn.textContent = 'Request my free estimate'; draw(); } });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (form._honey.value) return;
      if (!form.checkValidity()) { form.reportValidity(); return; }
      if (working) { pmsg.textContent = 'Still getting your photos ready. Try again in a moment.'; return; }
      var data = {};
      new FormData(form).forEach(function (v, k) { if (k.charAt(0) !== '_' && typeof v === 'string') data[k] = v; });
      var subject = 'Website quote request: ' + (data.name || '') + ' (' + (data.city || 'no city') + ')';
      btn.disabled = true; btn.textContent = photos.length ? 'Sending your photos…' : 'Sending…'; msg.className = 'form-msg'; msg.textContent = '';
      hidden('_subject', subject); if (data.email) hidden('_replyto', data.email);
      attach();
      if (photos.length) track('quote-form-photos', 'Sent the quote form with photos'); else track('quote-form-sent', 'Sent the quote form');
      form.submit(); /* FormSubmit shows its spam check, then sends the customer to thanks.html */
    });
  }

  /* Ridge, the tour guide (scripted, runs in the browser, no outside service) */
  var guide = $('#guide'), log = $('#guide-log'), chips = $('#guide-chips');
  var A = {
    area: 'We serve London, Ontario and the surrounding area. Not sure if we cover your town? <a href="#quote" data-go="quote">Send a request</a> or call <a href="tel:2263777713">226-377-7713</a>.',
    price: 'Every floor is different (size, concrete condition, finish), so we price it after a free on-site estimate. No charge, no obligation. <a href="#quote" data-go="quote">Book one here</a>.',
    time: 'Most garages take 1 to 3 days. For shops, warehouses and kitchens it depends on the size, the concrete and your hours, and your quote includes the schedule.',
    finish: 'We do flake, solid colour and metallic floors. Try them in <a href="#build" data-go="builder">Design your floor</a>: pick a room, a finish and a colour, and watch the floor change.',
    insured: 'Yes. Stoneridge Epoxy carries liability insurance.',
    process: 'Here’s how it goes: assess, diamond grind, repair cracks, base coat, flake or colour, a clear topcoat, then we walk the floor with you and hand it over. <a href="#build" data-go="build">Watch it step by step</a>.',
    estimate: 'Estimates are free and done on site. <a href="#quote" data-go="quote">Fill in the short form</a> or call <a href="tel:2263777713">226-377-7713</a>.',
    contact: 'Call <a href="tel:2263777713">226-377-7713</a>, email <a href="mailto:info@stoneridgeepoxy.ca">info@stoneridgeepoxy.ca</a>, or use the <a href="#quote" data-go="quote">quote form</a>.',
    spaces: 'Shops and showrooms, warehouses, commercial kitchens, garages and basements. See them under <a href="#spaces" data-go="spaces">Spaces</a>.',
    colours: 'There are dozens of flake blends, solid colours and metallics. Browse them all in <a href="#build" data-go="builder">Design your floor</a>. We bring real samples to your estimate.',
    repairs: 'Often we can fix just the bad spots, as long as the rest of the coating is holding well. We check that at the free estimate. Send a few photos with the <a href="#quote" data-go="quote">quote form</a> and we can take a first look.',
    match: 'We match colour, flake and sheen as closely as we can, but an exact match isn’t something we can promise. If the look matters most, we can price recoating the whole floor too.',
    warranty: 'Three years on our workmanship. If the coating peels or lifts because of our prep or installation, we fix that area at no charge. <a href="questions.html#warranty" data-go="warranty">See what’s covered and what isn’t</a>.',
    photos: 'Yes please. The <a href="#quote" data-go="quote">quote form</a> takes up to 5 photos: one wide shot of the floor, plus close-ups of cracks, stains or peeling.',
    care: 'Day to day, sweep or dust-mop and wash with a mild cleaner. We’ll go over care for your specific floor when the job’s done.'
  };
  var KW = [
    ['photos', /photo|picture|image/], ['warranty', /warrant|guarant|peel/], ['match', /match|blend in/], ['repairs', /patch|bad spot|spots|\bfix|repair|touch.?up|re-?coat/],
    ['price', /price|cost|how much|\$|quote|charge|expensive|cheap|budget|rate/], ['area', /area|serve|where|town|city|london|travel|come to|location|near/],
    ['time', /how long|time|days|duration|fast|quick|when.*(done|ready)/], ['insured', /insur|liab|covered|bonded/],
    ['colours', /colou?r|blend|shade|grey|gray|black|white|tan|blue/], ['finish', /flake|solid|metallic|finish|option|type|system|style/],
    ['process', /process|step|how do you|prep|grind|crack|install/], ['estimate', /estimate|visit|consult|book|appointment|measure/],
    ['contact', /contact|call|phone|email|reach|talk/], ['spaces', /garage|basement|shop|warehouse|kitchen|commercial|residential/],
    ['care', /clean|care|maintain|maintenance|mop/]
  ];
  function say(html, who) { var d = document.createElement('div'); d.className = 'msg ' + (who || 'bot'); if (who === 'me') d.textContent = html; else d.innerHTML = html; log.appendChild(d); log.scrollTop = log.scrollHeight; }
  function setChips(list) { chips.innerHTML = ''; list.forEach(function (c) { var b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = c[0]; b.addEventListener('click', function () { say(c[0], 'me'); c[1](); }); chips.appendChild(b); }); }
  function jump(where) {
    closeGuide();
    if (build && where === 'build') { stopPlay(); step = -1; showBuild(); $('#play').click(); }
    else if (build && where === 'builder') { stopPlay(); goTo(-1); showBuild(); }
    else if (document.getElementById(where)) document.getElementById(where).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    else location.href = where === 'warranty' ? 'questions.html#warranty' : 'index.html#' + (where === 'builder' ? 'build' : where);
  }
  var MAIN = [
    ['Show me how it’s done', function () { say('Watch a floor go from bare concrete to gloss, one step at a time.'); setTimeout(function () { jump('build'); }, 900); }],
    ['Design my floor', function () { say('Pick a room, then flake, solid colour or metallic, and the floor updates live.'); setTimeout(function () { jump('builder'); }, 900); }],
    ['Get a free estimate', function () { say(A.estimate); setChips(MAIN); }],
    ['Ask a question', function () { say('Sure, type it below. We can help with areas, timing, finishes, colours, insurance and estimates.'); $('#guide-q').focus(); setChips(QUICK); }]
  ];
  var QUICK = [['All questions', function () { location.href = 'questions.html'; }], ['What does it cost?', function () { say(A.price); }], ['Which areas?', function () { say(A.area); }], ['How long does it take?', function () { say(A.time); }], ['Are you insured?', function () { say(A.insured); }], ['Back to start', function () { say('What would you like to do?'); setChips(MAIN); }]];
  function answer(q) {
    var t = q.toLowerCase();
    for (var i = 0; i < KW.length; i++) if (KW[i][1].test(t)) return A[KW[i][0]];
    if (/^(hi|hey|hello|yo)\b/.test(t)) return 'Hi! We can show you how a floor gets built, help you design one, or book a free estimate.';
    if (/thank/.test(t)) return 'Anytime! When you’re ready, the <a href="#quote" data-go="quote">quote form</a> takes a minute.';
    return 'Good question. We don’t have that one here yet. Call <a href="tel:2263777713">226-377-7713</a> or add it to the <a href="#quote" data-go="quote">quote form</a> and we’ll answer personally.';
  }
  function openGuide() { var tz = $('#guide-tease'); if (tz) tz.hidden = true; guide.classList.add('open'); $('#guide-panel').hidden = false; $('#guide-fab').setAttribute('aria-expanded', 'true'); if (!log.children.length) { say('Hi, this is Ridge, your floor guide. Welcome to Stoneridge Epoxy! What would you like to do?'); setChips(MAIN); } }
  function closeGuide() { guide.classList.remove('open'); $('#guide-panel').hidden = true; $('#guide-fab').setAttribute('aria-expanded', 'false'); try { localStorage.setItem('sr_guide', 'seen'); } catch (e) {} }
  if (guide) {
    $('#guide-fab').addEventListener('click', openGuide);
    if ($('#ask-ridge')) $('#ask-ridge').addEventListener('click', openGuide);
    if (build && 'IntersectionObserver' in window) new IntersectionObserver(function (es) { toggle(guide, 'aside', es[0].isIntersecting); }, { rootMargin: '-90px 0px -45% 0px' }).observe(build); /* the builder has its own link to Ridge */
    $('#guide-x').addEventListener('click', closeGuide);
    log.addEventListener('click', function (e) { var a = e.target.closest('a[data-go]'); if (a) { e.preventDefault(); jump(a.getAttribute('data-go')); } });
    $('#guide-ask').addEventListener('submit', function (e) { e.preventDefault(); var q = $('#guide-q').value.trim(); if (!q) return; say(q, 'me'); track('ridge-question', 'Asked Ridge a question'); $('#guide-q').value = ''; setTimeout(function () { say(answer(q)); }, 350); });
    var seen = false; try { seen = localStorage.getItem('sr_guide') === 'seen'; } catch (e) {}
    var tease = $('#guide-tease');
    tease.addEventListener('click', function () { tease.hidden = true; openGuide(); });
    if (!seen) setTimeout(function () {
      if (menu.classList.contains('open') || (build && window.pageYOffset < build.offsetHeight - 200)) return;
      tease.hidden = false; setTimeout(function () { tease.hidden = true; }, 9000);
    }, 2500);
  }
  var yr = $('#year'); if (yr) yr.textContent = new Date().getFullYear();
})();
