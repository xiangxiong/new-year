/* NewYear.games – My 12 Grapes */
(function () {
  'use strict';
  var d = document, W = window;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function qp(k) { try { return new URLSearchParams(location.search).get(k); } catch (e) { return null; } }
  function ls(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }

  var M = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  var MF = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var YEAR = 2027, NY = new Date(YEAR, 0, 1, 0, 0, 0);
  function now() { var a = qp('at'); var t = a ? new Date(a) : null; return t && !isNaN(t) ? new Date(t.getTime() + (Date.now() - T0)) : new Date(); }
  var T0 = Date.now();
  function isNY() { return now() >= NY; }
  var GAME = 'bunch', GR = 'grape';
  var AVC = ['#3B6BFF', '#13A88F', '#D9467A', '#E08A1E', '#8A5CF6', '#0EA5C6'];
  var ARROW = '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1B1203" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var LOCK = '<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#1B1203" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>';
  var CHK = '<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#2DE2FF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>';
  var BACK = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#DDEBF3" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
  var LOGO = '<a class="logo" href="/" aria-label="NewYear.games home"><svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24"><defs><radialGradient id="nyl-g" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#F4FFC4"/><stop offset=".45" stop-color="#AED456"/><stop offset="1" stop-color="#4F7F18"/></radialGradient><radialGradient id="nyl-p" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#FFC2D1"/><stop offset=".45" stop-color="#FF5C86"/><stop offset="1" stop-color="#9E1238"/></radialGradient></defs><path d="M12 6.4q.2-2.4 1.4-3.8" stroke="#C9A267" stroke-width="1.4" fill="none" stroke-linecap="round"/><path d="M12.9 4c1.7-2.2 4.8-2.6 6.8-1.6-1.6 1.8-4.1 2.6-6.8 1.6z" fill="#7CC243"/><circle cx="6.4" cy="9.6" r="3.15" fill="url(#nyl-g)"/><circle cx="12" cy="9.6" r="3.15" fill="url(#nyl-p)"/><circle cx="17.6" cy="9.6" r="3.15" fill="url(#nyl-g)"/><circle cx="9.2" cy="14.6" r="3.15" fill="url(#nyl-p)"/><circle cx="14.8" cy="14.6" r="3.15" fill="url(#nyl-g)"/><circle cx="12" cy="19.6" r="3.15" fill="url(#nyl-p)"/><path d="M20.6 15.2l.6 1.5 1.5.6-1.5.6-.6 1.5-.6-1.5-1.5-.6 1.5-.6z" fill="#FFC548"/></svg><span>NewYear<em>.games</em></span></a>';

  /* ---------------- sky ---------------- */
  function burst(x, y, r, c, n, delay, dur) {
    var h = '';
    for (var i = 0; i < n; i++) {
      var a = Math.round(i * 360 / n + (i * 37 % 9) - 4), len = Math.round(r * (.78 + (i * 53 % 23) / 100));
      h += '<b style="height:' + len + 'px;transform:rotate(' + a + 'deg);background:linear-gradient(0deg,transparent,' + c + '88 40%,#fff)"></b><s style="transform:rotate(' + a + 'deg) translateY(' + len + 'px);box-shadow:0 0 8px 3px ' + c + '"></s>';
    }
    return '<div class="fw" style="left:' + x + '%;top:' + y + '%;animation-delay:' + delay + 's;animation-duration:' + dur + 's">' + h + '</div>';
  }
  function sky() {
    var s = $('.sky'); if (!s || s.dataset.on) return; s.dataset.on = 1;
    var f = [[82, 14, 48, '#FFC548', 24, -1.2, 3.4], [10, 70, 40, '#FF6FB5', 22, -.6, 3.7], [90, 68, 36, '#2DE2FF', 20, -2, 3], [74, 40, 70, '#FFC548', 28, -.8, 3.6], [24, 54, 58, '#FF6FB5', 24, -2.2, 3.9], [62, 64, 46, '#2DE2FF', 22, -1.4, 3.2]];
    var h = '<div class="stars"></div><div class="stars2"></div>';
    f.forEach(function (b) { h += burst.apply(null, b); });
    h += '<div class="earth" style="background-image:url(' + (s.dataset.earth || '') + ')"></div><div class="vig"></div>';
    s.innerHTML = h;
    // each burst moves to a new random spot every loop (it is invisible at the loop boundary);
    // mostly away from the middle of the screen, where the text and cards are
    function place(el) {
      var x, y, t = 0;
      do { x = 3 + Math.random() * 94; y = 5 + Math.random() * 80; t++; } while (t < 8 && x > 22 && x < 78 && y > 22 && y < 78 && Math.random() < .8);
      el.style.left = x.toFixed(1) + '%'; el.style.top = y.toFixed(1) + '%';
      el.style.setProperty('--fs', (.7 + Math.random() * .6).toFixed(2));
    }
    $$('.fw', s).forEach(function (el, i) { if (i > 1) place(el); el.addEventListener('animationiteration', function () { place(el); }); });
  }

  /* ---------------- grapes ---------------- */
  var TONE = { green: ['#F4FFC4', '#AED456', '#5E9220', '#1F3807'], red: ['#F7B3C0', '#A92A4C', '#5C0D27', '#1E030D'] };
  function defs() {
    if ($('#nyDefs')) return;
    var g = '';
    Object.keys(TONE).forEach(function (k) {
      var t = TONE[k];
      g += '<radialGradient id="gb-' + k + '" cx="36%" cy="30%" r="78%"><stop offset="0" stop-color="' + t[0] + '"/><stop offset=".32" stop-color="' + t[1] + '"/><stop offset=".76" stop-color="' + t[2] + '"/><stop offset="1" stop-color="' + t[3] + '"/></radialGradient>' +
        '<radialGradient id="gl-' + k + '" cx="64%" cy="82%" r="46%"><stop offset="0" stop-color="' + t[1] + '" stop-opacity=".85"/><stop offset="1" stop-color="' + t[1] + '" stop-opacity="0"/></radialGradient>';
    });
    g += '<radialGradient id="gw" cx="44%" cy="22%" r="60%"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="bStem" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9C8452"/><stop offset="1" stop-color="#4D3B1E"/></linearGradient>' +
      '<linearGradient id="bLeaf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7FB04A"/><stop offset=".6" stop-color="#3F6E25"/><stop offset="1" stop-color="#244315"/></linearGradient>';
    var e = d.createElement('div');
    e.innerHTML = '<svg id="nyDefs" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' + g + '</defs></svg>';
    d.body.appendChild(e.firstChild);
  }
  // o: {tone, state: filled|plain|next|empty|pick|start|eaten|missed, size, label}
  function grapeInner(o) {
    var s = o.size, st = o.state, tone = TONE[o.tone] ? o.tone : 'red';
    var real = st === 'filled' || st === 'plain' || st === 'next';
    var fx = 'drop-shadow(0 ' + Math.max(1, Math.round(s * .05)) + 'px ' + Math.max(2, Math.round(s * .07)) + 'px rgba(0,0,0,.5))';
    var gF = 'rgba(255,255,255,.045)', gS = 'rgba(255,255,255,.28)', gW = 1.2, dash = '0', gH = .22, top = '', ink = '#fff', lab = o.label || '', labInk = '#9DB2C2';
    if (st === 'next') { top = 'TAP'; lab = ''; fx = 'drop-shadow(0 0 ' + Math.round(s * .22) + 'px rgba(255,236,170,.9))'; }
    if (st === 'pick') { gS = 'rgba(255,255,255,.34)'; }
    if (st === 'start') { gF = 'rgba(255,197,72,.1)'; gS = '#FFC548'; gW = 2.6; gH = .3; fx = 'drop-shadow(0 0 ' + Math.round(s * .16) + 'px rgba(255,180,40,.7))'; top = 'YOU'; ink = '#FFC548'; labInk = '#FFC548'; }
    if (st === 'eaten') { gF = 'rgba(255,255,255,.025)'; gS = 'rgba(255,255,255,.12)'; gH = .08; labInk = '#56687A'; }
    if (st === 'missed') { gF = 'rgba(255,77,77,.06)'; gS = '#FF6B6B'; gW = 1.6; dash = '5 4'; gH = .1; top = 'MISS'; ink = '#FF8A8A'; labInk = '#FF8A8A'; }
    if (real && st !== 'next') lab = '';
    var b = real ?
      '<ellipse cx="50" cy="60" rx="39" ry="45" fill="url(#gb-' + tone + ')"/><ellipse cx="50" cy="60" rx="39" ry="45" fill="url(#gl-' + tone + ')"/><ellipse cx="50" cy="60" rx="39" ry="45" fill="url(#gw)"/>' +
      '<ellipse cx="50" cy="60" rx="38.5" ry="44.5" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width=".8"/><ellipse cx="36" cy="36" rx="9" ry="5" transform="rotate(-38 36 36)" fill="#fff" opacity=".85"/>' +
      '<ellipse cx="39" cy="44" rx="16" ry="10" transform="rotate(-38 39 44)" fill="#fff" opacity=".08"/><circle cx="61" cy="30" r="1.8" fill="#fff" opacity=".45"/><ellipse cx="50" cy="16.5" rx="5" ry="2.6" fill="#5C4527"/><ellipse cx="50" cy="16" rx="2.4" ry="1.2" fill="#8A6C40"/>'
      : '<ellipse cx="50" cy="60" rx="39" ry="45" fill="' + gF + '" stroke="' + gS + '" stroke-width="' + gW + '" stroke-dasharray="' + dash + '"/><path d="M24 40 Q32 22 50 18" fill="none" stroke="#fff" stroke-opacity="' + gH + '" stroke-width="2" stroke-linecap="round"/>';
    var t = '';
    if (top) t += '<b style="font-size:' + Math.max(8, Math.round(s * (top.length > 2 ? .15 : .26))) + 'px;color:' + ink + '">' + top + '</b>';
    if (lab) t += '<i style="font-size:' + Math.max(7, Math.round(s * .13)) + 'px;color:' + labInk + '">' + lab + '</i>';
    return '<svg width="' + s + '" height="' + Math.round(s * 1.1) + '" viewBox="0 0 100 110" style="filter:' + fx + '" aria-hidden="true">' + b + '</svg>' + (t ? '<span class="t">' + t + '</span>' : '');
  }
  // plan: 12 x {state, tone, aria}
  function bunch(plan, s) {
    s = Math.round(s * ((W.innerWidth || 0) >= 960 ? 1.45 : 1) * Math.min(1, Math.max(.78, ((W.innerHeight || 800) - 150) / 650)));
    var rows = [4, 3, 3, 2], step = s * .8, vstep = s * .74, stemH = Math.round(s * .55);
    var Wd = Math.round(3 * step + s + 8), H = Math.round(stemH + 3 * vstep + s * 1.1 + 6);
    var jx = [[0, 2, -2, 1], [3, -2, 1], [-2, 2, 0], [1, -1]], jy = [[2, -1, 0, 3], [-2, 2, 0], [1, -2, 2], [0, 2]];
    var k = 0, tops = [], btn = '';
    rows.forEach(function (n, r) {
      for (var i = 0; i < n; i++) {
        var p = plan[k];
        var x = Math.round(Wd / 2 + (i - (n - 1) / 2) * step - s / 2 + jx[r][i]), y = Math.round(stemH + r * vstep + jy[r][i]);
        if (r === 0) tops.push([x + s / 2, y + s * .08]);
        btn += '<button type="button" class="gr" data-i="' + k + '" style="left:' + x + 'px;top:' + y + 'px;width:' + s + 'px;height:' + Math.round(s * 1.1) + 'px"' + (p.off ? ' disabled' : '') + ' aria-label="' + esc(p.aria || MF[k]) + '">' + grapeInner({ tone: p.tone, state: p.state, size: s, label: M[k] }) + '</button>';
        k++;
      }
    });
    var cx = Wd / 2, hub = stemH * .62;
    var stem = 'M' + (cx + s * .12) + ' 2 Q' + (cx - s * .05) + ' ' + (hub * .5) + ' ' + cx + ' ' + hub;
    tops.forEach(function (t) { stem += ' M' + cx + ' ' + hub + ' Q' + ((cx + t[0]) / 2) + ' ' + (hub + 2) + ' ' + t[0] + ' ' + t[1]; });
    var k2 = s / 100, leafT = 'translate(' + (cx + s * .06) + ' ' + (stemH * .3) + ') rotate(-14) scale(' + (k2 * .95) + ')';
    var tx0 = cx - s * .04, ty0 = hub * .55;
    var tendril = 'M' + tx0 + ' ' + ty0 + ' c' + (-s * .18) + ' ' + (-s * .04) + ' ' + (-s * .3) + ' ' + (s * .08) + ' ' + (-s * .24) + ' ' + (s * .2) + ' c' + (s * .06) + ' ' + (s * .1) + ' ' + (s * .18) + ' ' + (s * .04) + ' ' + (s * .14) + ' ' + (-s * .05);
    var sv = '<svg class="st" width="' + Wd + '" height="' + H + '" viewBox="0 0 ' + Wd + ' ' + H + '" fill="none" stroke-linecap="round" aria-hidden="true">' +
      '<path d="' + tendril + '" stroke="#7E9A45" stroke-width="' + Math.max(1, s * .025) + '"/>' +
      '<g transform="' + leafT + '"><path d="M0 0 C8 -10 18 -14 26 -12 C24 -22 30 -32 40 -34 C42 -26 46 -22 52 -22 C56 -32 66 -36 74 -32 C70 -24 72 -16 80 -12 C88 -14 96 -10 98 -2 C90 2 86 8 86 14 C78 12 70 14 66 20 C58 16 50 18 44 24 C40 16 32 12 24 12 C16 10 8 6 0 0 Z" fill="url(#bLeaf)" stroke="#9CC26A" stroke-opacity=".35"/>' +
      '<path d="M0 0 L40 -28 M0 0 L72 -28 M0 0 L94 -3 M0 0 L64 16 M22 -15 L28 -24 M38 -9 L52 -20 M48 -1 L72 6" stroke="#B5D98A" stroke-opacity=".45" stroke-width="1.1"/></g>' +
      '<path d="' + stem + '" stroke="url(#bStem)" stroke-width="' + Math.max(2.5, s * .085) + '"/></svg>';
    return '<div class="bunch" style="width:' + Wd + 'px;height:' + H + 'px;margin-top:' + Math.round(s * .42) + 'px">' + sv + btn + '</div>';
  }
  var DEMO = ['red', 'red', 'green', 'red', 'green', 'red', 'red', 'red', 'green', 'red', 'green', 'red'];

  /* ---------------- type test ---------------- */
  var TYPES = [
    { max: 2, name: 'Main Quest Era', cls: 'luck', line: 'All luck. You level up, zero distractions.' },
    { max: 5, name: 'Glow-Up Era', cls: 'luck', line: 'Mostly luck. Big upgrades, good people.' },
    { max: 6, name: 'Golden Balance', cls: 'gold', line: 'Half and half. The rare perfect year.' },
    { max: 9, name: 'Main Character Era', cls: 'love', line: 'Mostly love. Your year is full of people.' },
    { max: 12, name: 'Heart Era', cls: 'love', line: 'All love. Crushes, besties, best nights.' }];
  function typeOf(love, n) { if (!n) return null; var x = Math.round(love / n * 12); for (var i = 0; i < TYPES.length; i++) if (x <= TYPES[i].max) return TYPES[i]; return TYPES[4]; }
  function cells(luck, love) { var h = '<div class="cells" aria-hidden="true">'; for (var i = 0; i < 12; i++) h += '<i class="' + (i < luck ? 'g' : i < luck + love ? 'r' : '') + '"></i>'; return h + '</div>'; }
  var LUCKY = ['Start something you will brag about.', 'Say it first.', 'Say yes to every plan.', 'A new friend changes everything.', 'Your glow-up goes public.', 'Summer starts early for you.', 'The trip happens. Pack light.', 'Money finds you. Keep it.', 'Fresh start, top grades.', 'Someone notices. Let them.', 'Win the thing you almost skipped.', 'End the year louder than you started.'];
  // funnel tally (Advent lesson: K first, measure every step). One count per device per step per Beijing day.
  // Game 'fun' tally, field nx_<step>; never more than 6 distinct keys per field (engine drops the rest).
  function dev() { return (W.innerWidth || 0) >= 960 ? 'd' : 'm'; }
  var IAB = /Instagram|FBAN|FBAV|TikTok|musical_ly|Bytedance|Snapchat|Line\//i.test(navigator.userAgent || '');
  function FX(step, v) {
    try {
      var day = new Date(Date.now() + 288e5).toISOString().slice(0, 10), o = ls('ny-fx');
      if (!o || o.d !== day) o = { d: day, s: {} };
      v = v || dev(); var k = step + ':' + v; if (o.s[k]) return; o.s[k] = 1; ls('ny-fx', o);
      if (W.GFS && GFS.pick) Promise.resolve(GFS.pick('fun', day, 'nx_' + step, v)).catch(function () {});
    } catch (e) {}
  }
  // source: f = came from a friend's bunch, a = sent by a partner site (?ref=advent or utm_source=advent...), o = other
  (function () { var r = (qp('ref') || qp('utm_source') || '').toLowerCase(); if (r.indexOf('deco') >= 0) { ls('ny-src', 'd'); var dc = (qp('utm_campaign') || r.replace(/^deco-?/, '')).toLowerCase().replace(/owner_?card/, 'card').replace(/[^a-z0-9]/g, '').slice(0, 8); ls('ny-dp', dc || 'card'); }
    else if (r.indexOf('advent') >= 0) { ls('ny-src', 'a'); var pl = r.replace(/^advent-?/, '').replace(/[^a-z0-9]/g, '').slice(0, 8); ls('ny-ap', pl || 'main'); } })();
  function via() { return ls('ny-via') ? 'f' : ls('ny-src') === 'a' ? 'a' : 'o'; }
  function deco() { return !ls('ny-via') && ls('ny-src') === 'd'; }
  function bv() { return via() === 'a' ? 2 : deco() ? 3 : 1; }  // bunch v: 2 = made by an Advent visitor, 3 = by a decoyourtree visitor
  function hash(s) { var h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }

  /* ---------------- ui helpers ---------------- */
  var APP, toastT;
  function toast(t, ms) { var o = $('.toast'); if (o) o.remove(); var e = d.createElement('div'); e.className = 'toast'; e.setAttribute('role', 'status'); e.textContent = t; d.body.appendChild(e); clearTimeout(toastT); toastT = setTimeout(function () { e.remove(); }, ms || 2600); }
  // desktop: left column = headline + actions, right column = the cards (mobile: display:contents, same order)
  function split(scr) {
    if (!scr) return;
    var L = [], R = [], hit = false;
    Array.prototype.slice.call(scr.children).forEach(function (e) {
      var c = e.classList;
      if (c.contains('top')) return;
      if (c.contains('dock') || c.contains('grow')) return L.push(e);
      if (!hit && (c.contains('glass') || c.contains('pick') || c.contains('stage'))) hit = true;
      (hit ? R : L).push(e);
    });
    if (!R.length) return;
    var l = d.createElement('div'), r = d.createElement('div');
    l.className = 'col-l'; r.className = 'col-r';
    L.forEach(function (e) { l.appendChild(e); }); R.forEach(function (e) { r.appendChild(e); });
    scr.appendChild(l); scr.appendChild(r); scr.classList.add('split');
  }
  function show(h, after) { stopTick(); APP.innerHTML = '<div class="scr">' + h + '</div>'; split(APP.firstChild); W.scrollTo(0, 0); if (after) after(); tick(); }
  var tickT;
  function stopTick() { clearInterval(tickT); }
  function tick() {
    var els = $$('[data-cd]'); if (!els.length) return;
    function up() {
      var ms = NY - now();
      els.forEach(function (e) {
        if (ms <= 0) { e.textContent = 'It’s ' + YEAR + '!'; return; }
        var dd = Math.floor(ms / 864e5), hh = Math.floor(ms / 36e5) % 24, mm = Math.floor(ms / 6e4) % 60, ss = Math.floor(ms / 1e3) % 60;
        var p = function (n) { return n < 10 ? '0' + n : '' + n; };
        e.innerHTML = e.dataset.cd === 'long' ? p(dd) + '<small>D</small>' + p(hh) + '<small>H</small>' + p(mm) + '<small>M</small><span class="gold">' + p(ss) + '</span><small>S</small>' : (dd > 0 ? dd + 'D ' + p(hh) + 'H' : p(hh) + ':' + p(mm) + ':' + p(ss));
      });
    }
    up(); tickT = setInterval(up, 1000);
  }
  function err(e) { var c = e && (e.code || e.error); if (c === 'limit' || c === 'slow_down') return 'Too many tries. Please wait a bit.'; if (c === 'cookies_blocked') return 'Please allow cookies for this site, then reload.'; if (c === 'bad_request' && /link|url/i.test((e && e.message) || '')) return 'Links are not allowed. Add a space after dots.'; if (c === 'duplicate') return 'You already sent this one.'; return 'Something went wrong. Please try again.'; }
  function share(url, text) {
    if (navigator.share) { navigator.share({ title: 'NewYear.games', text: text, url: url }).catch(function () {}); return; }
    copy(url + '', 'Link copied. Paste it in your group chat!');
  }
  function copy(t, msg) {
    var ok = function () { toast(msg || 'Copied'); };
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(ok, function () { prompt('Copy this link:', t); }); else prompt('Copy this link:', t);
  }
  function cbArm() { var x = ls('ny-cb'); if (typeof x !== 'number') { x = Math.floor(Math.random() * 100); ls('ny-cb', x); } return x < 20 ? 'b' : 'a'; }
  function kc() { var o = ls('ny-kc'); return o && o.c; }
  (function () { var c = qp('c'), t = qp('t'); if ((c === 'a' || c === 'b') && t) ls('ny-kc', { c: c, id: t }); })();
  function sURL(id) { var u = location.origin + '/g?t=' + id; return W.GFS && GFS.shareUrl ? GFS.shareUrl(u) : u; }
  function idNum(id) { return parseInt(id, 36); }
  function numId(n) { var s = Math.round(n).toString(36); while (s.length < 10) s = '0' + s; return s; }
  function myBunches() { return ls('ny-b') || []; }
  function rememberBunch(id, name) { var a = myBunches().filter(function (x) { return x.id !== id; }); a.unshift({ id: id, name: name }); ls('ny-b', a.slice(0, 5)); }

  /* ---------------- home + create ---------------- */
  var C = { res: [], own: '', name: '' };
  var PRESETS = ['Get my license', 'Glow up', 'Less screen time', 'Straight A’s', 'Make the team', 'Road trip with friends', 'Save $1,000', 'Learn to cook'];
  var HOME = '';
  /* ---------------- live activity (real numbers only) ---------------- */
  // board 'pulse': each player keeps one row per day bucket; score = unix seconds * 100 + month * 2 + love
  // scope 'k:g-<day>' = people who loaded a grape that day, 'k:b-<day>' = people who made a bunch that day
  function pday() { try { return GFS.today(); } catch (e) { var t = new Date(); return t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2); } }
  function pulse(kind, m, k) { try { if (W.GFS && GFS.score) GFS.score('pulse', Math.floor(Date.now() / 1000) * 100 + (m || 0) * 2 + (k === 'love' ? 1 : 0), 'k:' + kind + '-' + pday()).catch(function () {}); } catch (e) {} }
  function ago(sec) { var d = Math.max(0, Math.floor(Date.now() / 1000) - sec); return d < 60 ? 'just now' : d < 3600 ? Math.floor(d / 60) + ' min ago' : Math.floor(d / 3600) + ' h ago'; }
  var LIVE_T = null;
  function liveHome() {
    var el = $('#live'); if (!el || !W.GFS || !GFS.boards) return;
    var arm = ls('ny-lv'); if (typeof arm !== 'number') { arm = Math.floor(Math.random() * 100); ls('ny-lv', arm); } arm = arm < 20 ? 'a' : 'c';
    FX('lx', arm); if (arm !== 'a') return;
    var ev = [], i = 0;
    function draw(g, b) {
      var n = $('#lvn'), t = $('#lvt'); if (!n || !t) return;
      var parts = []; if (g >= 20) parts.push(g.toLocaleString('en-US') + ' friends loaded grapes'); if (b >= 20) parts.push(b.toLocaleString('en-US') + ' new bunches');
      n.textContent = parts.length ? parts.join(' · ') + ' today' : 'People are loading grapes right now';
      el.hidden = !(parts.length || ev.length);
    }
    function tickEv() {
      var t = $('#lvt'); if (!t || !ev.length) return;
      var e = ev[i++ % ev.length], sec = Math.floor(e / 100), m = Math.floor((e % 100) / 2), love = e % 2;
      t.classList.remove('in'); void t.offsetWidth;
      t.innerHTML = '<span class="dot ' + (love ? 'r' : 'g') + '" style="width:7px;height:7px"></span>A ' + (love ? 'Love' : 'Luck') + ' grape for ' + MF[m] + ' · ' + ago(sec);
      t.classList.add('in');
    }
    function load() {
      var d = pday();
      GFS.boards('pulse', ['k:g-' + d, 'k:b-' + d], 12, { me: false }).then(function (r) {
        var g = r[0] || {}, b = r[1] || {};
        ev = (g.entries || []).map(function (x) { return x.score; }).filter(function (x) { return Date.now() / 1000 - x / 100 < 6 * 3600; });
        draw(g.players || 0, b.players || 0); tickEv();
      }).catch(function () {});
    }
    load(); clearInterval(LIVE_T);
    var c = 0; LIVE_T = setInterval(function () { if (!$('#live')) { clearInterval(LIVE_T); return; } if (d.hidden) return; if (++c % 15 === 0) load(); else tickEv(); }, 4000);
  }

  function home() {
    if (!HOME) HOME = APP.innerHTML;
    stopTick(); APP.innerHTML = HOME;
    split($('.scr', APP));
    if (qp('via') === 'friend') ls('ny-via', 1);
    FX('hv', via() + dev()); if (deco()) { FX('dh', dev()); FX('dp', ls('ny-dp') || 'card'); } if (via() === 'a' && ls('ny-ap')) FX('ap', ls('ny-ap'));
    var hb = $('#hb'); if (hb) hb.innerHTML = bunch(DEMO.map(function (t, i) { return { tone: t, state: [0, 2, 3, 6, 8, 11].indexOf(i) >= 0 ? 'filled' : 'empty', off: 1 }; }), 58);
    var mine = myBunches()[0], mp = $('#mygr');
    if (mine && mp) { mp.hidden = false; mp.href = '/g?t=' + mine.id; }
    tick(); liveHome();
  }
  function create1(again) {
    if (!again) { FX('st', via() + dev()); if (deco()) FX('ds', dev()); var lv = ls('ny-lv'); if (typeof lv === 'number') FX('lt', lv < 20 ? 'a' : 'c'); }
    var all = PRESETS.slice(); C.res.forEach(function (r) { if (all.indexOf(r) < 0) all.push(r); });
    show('<div class="top"><a class="pill back" href="/" data-act="home" aria-label="Back">' + BACK + '</a><div class="prog" aria-hidden="true"><i class="on"></i><i></i></div></div>' +
      '<h1 class="h1">Your <span class="cyan">' + YEAR + '</span><br>resolutions</h1><p class="sub">Pick up to 3.</p>' +
      '<div class="glass"><div class="hl"></div><div class="chips" role="group" aria-label="Resolutions">' +
      all.map(function (r) { var on = C.res.indexOf(r) >= 0; return '<button type="button" class="chip" data-res="' + esc(r) + '" aria-pressed="' + on + '"><span class="ck">' + CHK + '</span>' + esc(r) + '</button>'; }).join('') +
      '<button type="button" class="chip add" data-act="own">+ Write my own</button></div>' +
      '<div id="ownb" hidden style="margin-top:12px"><input class="field" id="ownf" maxlength="40" placeholder="My resolution" aria-label="Write your own resolution"></div></div>' +
      '<div class="grow"></div><div class="dock"><button class="cta" data-act="next1">Next' + ARROW + '</button></div>');
  }
  function create2() {
    show('<div class="top"><button class="pill back" data-act="c1" aria-label="Back">' + BACK + '</button><div class="prog" aria-hidden="true"><i class="on"></i><i class="on"></i></div></div>' +
      '<h1 class="h1">What do your<br>friends <span class="cyan">call you?</span></h1>' +
      '<div class="glass"><div class="hl"></div><label class="label" for="nm">Your first name</label><input class="field" id="nm" maxlength="20" autocomplete="given-name" style="margin-top:10px" value="' + esc(C.name) + '"><div class="err" id="er" role="alert"></div></div>' +
      '<div class="grow"></div><div class="dock"><button class="cta" data-act="make">Create my 12 grapes' + ARROW + '</button></div>', function () { var f = $('#nm'); setTimeout(function () { f.focus(); }, 50); });
  }
  function make() {
    var nm = ($('#nm').value || '').trim(), er = $('#er');
    if (!nm) { er.textContent = 'Type your name first.'; return; }
    if (/\.\w/.test(nm)) { er.textContent = 'Names can’t look like links.'; return; }
    C.name = nm; var b = $('[data-act=make]'); b.disabled = true; b.textContent = 'Creating…';
    if (!W.GFS) { er.textContent = 'Could not connect. Check your internet and try again.'; b.disabled = false; return; }
    GFS.rec.create(GAME, { name: nm.slice(0, 20), res: C.res.slice(0, 3), v: bv() }).then(function (r) {
      FX('mk', via() + dev()); pulse('b'); if (kc()) FX('km', kc()); if (deco()) FX('dm', dev()); if (ls('ny-fa')) FX('fam', dev()); if (ls('ny-fd')) FX('fdm', dev()); rememberBunch(r.id, nm); var na = ncArm(); ls('ny-nca', na); FX('nm', na); location.href = '/g?t=' + r.id + '&new=1' + (na === 'a' ? '&card=1' : '');
    }).catch(function (e) {
      if (e && e.queued) { er.textContent = 'Saved on this device. It will finish when you are back online.'; W.addEventListener('gfs:synced', function (ev) { if (ev.detail && ev.detail.key === e.key && ev.detail.result && ev.detail.result.id) { rememberBunch(ev.detail.result.id, nm); location.href = '/g?t=' + ev.detail.result.id + '&new=1'; } }); return; }
      er.textContent = err(e); b.disabled = false; b.innerHTML = 'Create my 12 grapes' + ARROW;
    });
  }

  /* ---------------- bunch data ---------------- */
  var S = { id: '', b: null, mine: false, slots: [], entries: {}, myG: null };
  function load(id) {
    S.id = id;
    var own = (location.hash.match(/own=([\w-]+)/) || [])[1];
    var first = own ? GFS.rec.claimOwner(GAME, id, own).then(function (r) { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} toast('Welcome back, owner 🔑'); return r; }).catch(function () { return GFS.rec.get(GAME, id); }) : GFS.rec.get(GAME, id);
    return first.then(function (r) {
      if (!r || !r.data) throw { code: 'gone' };
      S.b = r.data; S.mine = !!r.mine && qp('as') !== 'friend'; if (S.mine) rememberBunch(id, r.data.name);
      return GFS.board(GAME, GFS.rec.scope(id), 100).catch(function () { return { entries: [] }; });
    }).then(function (bd) {
      var es = (bd && bd.entries) || [], ids = [];
      S.entries = {};
      es.forEach(function (e) { var g = numId(e.score); ids.push(g); S.entries[g] = e.entry; });
      var meG = bd && bd.me && bd.me.score && qp('as') !== 'friend' ? numId(bd.me.score) : null, loc = ls('ny-m-' + id);
      if (!meG && loc && loc.g) meG = loc.g;
      if (meG && ids.indexOf(meG) < 0) ids.push(meG);
      S.myG = meG;
      return Promise.all(ids.map(function (g) { return GFS.rec.get(GR, g).then(function (r) { return r && r.data && r.data.to === id ? { id: g, d: r.data, t: r.created_at || 0 } : null; }).catch(function () { return null; }); }));
    }).then(function (gs) {
      gs = gs.filter(Boolean).sort(function (a, b) { return a.t - b.t; });
      var slots = []; for (var i = 0; i < 12; i++) slots.push(null);
      gs.forEach(function (g) { var m = g.d.m; if (slots[m]) { m = slots.indexOf(null); if (m < 0) return; } g.m = m; slots[m] = g; });
      S.slots = slots;
    });
  }
  function counts() { var lu = 0, lo = 0; S.slots.forEach(function (g) { if (g) { if (g.d.k === 'love') lo++; else lu++; } }); return { luck: lu, love: lo, n: lu + lo }; }
  function initials() { return '<span class="av" aria-hidden="true">' + S.slots.filter(Boolean).slice(0, 4).map(function (g, i) { return '<span style="background:' + AVC[i % 6] + '">' + esc((g.d.from || '?').charAt(0).toUpperCase()) + '</span>'; }).join('') + '</span>'; }

  /* ---------------- owner ---------------- */
  var RET = null;
  function rsArm() { var x = ls('ny-ab'); if (typeof x !== 'number') { x = Math.floor(Math.random() * 100); ls('ny-ab', x); } return x < 50 ? 'a' : 'c'; }
  function reshared() { if (RET) FX('rs', RET.arm); var nc = ls('ny-nca'); if (nc) FX('ns', nc); }
  function ncArm() { var x = ls('ny-nc'); if (typeof x !== 'number') { x = Math.floor(Math.random() * 100); ls('ny-nc', x); } return x < 20 ? 'a' : 'c'; }
  function owner() {
    if (isNY() && counts().n) return ownerNY();
    var c = counts(), ty = typeOf(c.love, c.n), nm = S.b.name;
    if (RET === null) {
      var lo = ls('ny-n-' + S.id), fresh = qp('new') || qp('card');
      RET = !fresh && c.n < 12 && (!lo || Date.now() - lo.t > 6e5) ? { k: lo ? c.n - lo.n : 0, arm: rsArm() } : false;
      ls('ny-n-' + S.id, { n: c.n, t: Date.now() });
      if (RET) FX('rn', RET.arm);
    }
    var nudge = RET && RET.arm === 'a', left = 12 - c.n;
    var RNEW = '<div class="glass tight rnew"><div class="row"><div><span class="label gold">New</span><b>Your ' + (YEAR - 1) + ', by your friends</b><p class="small" style="margin:2px 0 0">They sum up your year in one word. You get a recap card.</p></div><button class="pill" data-act="Rnew">Try it</button></div></div>';
    var rx = ls('ny-rx'); if (typeof rx !== 'number') { rx = Math.floor(Math.random() * 100); ls('ny-rx', rx); } rx = rx < 20 ? 'a' : 'c'; FX('rx', rx);
    FX('ov', c.n ? (c.n >= 6 ? 'h' : 'l') : 'z'); if (IAB) FX('iab', 'o');
    show('<div class="top">' + LOGO + '<span class="pill"><span class="mono" data-cd="short"></span></span></div>' +
      '<h1 class="h1">Your friends decide<br><span class="cyan">your ' + YEAR + '.</span></h1>' +
      (rx === 'a' && RET && !nudge ? RNEW : '') +
      (nudge ? '<div class="glass tight nudge"><b>' + (RET.k > 0 ? '+' + RET.k + ' new grape' + (RET.k > 1 ? 's' : '') + ' since last time 🍇' : left + ' month' + (left > 1 ? 's are' : ' is') + ' still empty') + '</b><p class="small" style="margin:4px 0 0">' + (RET.k > 0 ? left + ' month' + (left > 1 ? 's' : '') + ' still empty. ' : 'Friends who missed it can still load one. ') + 'Send your card again. It shows your new progress.</p></div>' : '') +
      '<div class="glass"><div class="hl"></div><div class="row"><span class="label">' + c.n + ' / 12 loaded</span>' + initials() + '</div>' +
      '<div class="center" style="margin-top:6px">' + bunch(S.slots.map(function (g, i) { return g ? { tone: g.d.k === 'love' ? 'red' : 'green', state: 'filled', aria: MF[i] + ', sealed by ' + g.d.from } : { state: 'empty', aria: MF[i] + ', empty' }; }), 58) + '</div></div>' +
      '<div class="glass tight"><div class="row"><span class="label">Your type so far</span><span class="mono" style="font-size:11px;font-weight:700"><span style="color:#B6E05A">' + c.luck + ' luck</span> · <span style="color:#FF8BA6">' + c.love + ' love</span></span></div>' +
      (ty ? '<div class="type ' + ty.cls + '">' + ty.name + '</div>' : '<div class="type" style="color:#5E7385">Waiting for grapes</div>') +
      '<div style="margin-top:12px">' + cells(c.luck, c.love) + '</div></div>' +
      (rx === 'a' && !(RET && !nudge) ? RNEW : '') +
      (IAB && !ls('ny-ok-' + S.id) ? '<div class="glass tight iab"><b>Opened inside an app?</b><p class="small" style="margin:4px 0 10px">This browser can forget your grapes. Save your private owner link to open them anywhere.</p><button class="pill" data-act="okey">Copy my owner link 🔑</button></div>' : '') +
      '<div class="center" style="margin:6px 0 4px"><button class="linkbtn" data-act="delb">Delete my grapes</button></div>' +
      '<div class="grow"></div><div class="dock"><button class="cta" data-act="card">' + (nudge ? 'Send my card again' : 'Share my invite card') + ARROW + '</button>' +
      '<div class="center" style="gap:6px;margin-top:8px"><button class="pill ghost" data-act="send">Send link</button><button class="pill ghost" data-act="copy">Copy link</button><button class="pill ghost" data-act="okey">Owner link 🔑</button></div></div>');
    if (qp('card')) { try { history.replaceState(null, '', '/g?t=' + S.id); } catch (e) {} return card(true); }
    if (qp('new')) { toast('Your grapes are ready. Share your invite card!', 3500); try { history.replaceState(null, '', '/g?t=' + S.id); } catch (e) {} }
    if (c.n >= 12) toast('All 12 grapes are loaded! See you at midnight.', 3200);
  }
  function ownerNY() {
    var c = counts(), done = ls('ny-r-' + S.id);
    if (done) return result();
    show('<div class="top">' + LOGO + '<span class="label gold">Happy ' + YEAR + '</span></div>' +
      '<h1 class="h1">It’s ' + YEAR + '.<br><span class="cyan">Eat your grapes.</span></h1><p class="sub">12 chimes. Tap the glowing grape on each one.</p>' +
      '<div class="glass"><div class="hl"></div><div class="center">' + bunch(S.slots.map(function (g, i) { return { tone: g ? (g.d.k === 'love' ? 'red' : 'green') : DEMO[i], state: 'plain', off: 1 }; }), 60) + '</div>' +
      '<div class="row sep"><span class="label">' + c.n + (c.n === 1 ? ' wish' : ' wishes') + ' inside</span><span class="mono small">' + c.luck + ' luck · ' + c.love + ' love</span></div></div>' +
      '<div class="grow"></div><div class="dock"><button class="cta" data-act="rush">Start Grape Rush' + ARROW + '</button><div class="center" style="margin-top:8px"><button class="pill ghost" data-act="skip">Just read my wishes</button></div></div>');
  }

  /* ---------------- grape rush ---------------- */
  var R = null, AC = null;
  function bell(hi) {
    try {
      AC = AC || new (W.AudioContext || W.webkitAudioContext)();
      var t = AC.currentTime;
      [1, 2.76, 5.4].forEach(function (m, i) {
        var o = AC.createOscillator(), g = AC.createGain();
        o.type = 'sine'; o.frequency.value = (hi ? 880 : 523.25) * m;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime([.35, .12, .05][i], t + .01); g.gain.exponentialRampToValueAtTime(0.0001, t + (hi ? .35 : 1.6));
        o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + 1.7);
      });
    } catch (e) {}
  }
  function rush() {
    try { AC = AC || new (W.AudioContext || W.webkitAudioContext)(); AC.resume && AC.resume(); } catch (e) {}
    R = { i: -1, st: [], wish: null, timer: null }; FX('ru');
    for (var k = 0; k < 12; k++) R.st.push('plain');
    rushDraw();
    var n = 3, cd = function () { var b = $('#rb'); if (b) b.innerHTML = '<span class="big">' + n + '</span>'; if (n-- > 0) R.timer = setTimeout(cd, 700); else chime(); };
    cd();
  }
  function rushDraw() {
    var ok = R.st.filter(function (s) { return s === 'eaten'; }).length, miss = R.st.filter(function (s) { return s === 'missed'; }).length;
    var w = R.wish, wh = '';
    if (w !== null) {
      var g = S.slots[w];
      wh = g ? '<div class="row"><span class="label">' + MF[w] + ' · ' + esc(g.d.from) + '</span><span class="tag ' + (g.d.k === 'love' ? 'r' : 'g') + '"><span class="dot ' + (g.d.k === 'love' ? 'r' : 'g') + '" style="width:6px;height:6px"></span>' + (g.d.k === 'love' ? 'LOVE' : 'LUCK') + '</span></div><div class="wish" style="margin-top:10px"></div>'
        : '<div class="label">' + MF[w] + '</div><div class="wish" style="margin-top:10px;color:#9DB2C2">No wish this month. Make your own luck.</div>';
    } else wh = '<div class="label">Get ready</div><div class="wish" style="margin-top:10px;color:#9DB2C2">Tap the glowing grape before the next chime.</div>';
    APP.innerHTML = '<div class="scr" style="animation:none"><div class="top"><span class="label gold">Happy ' + YEAR + '</span><button class="pill" data-act="rskip">Skip</button></div>' +
      '<div style="margin-top:24px;display:flex;align-items:baseline;gap:12px" id="rb"><span class="big">' + Math.max(0, R.i + 1) + '<small>/12</small></span><span class="label">' + ok + ' eaten' + (miss ? ' · ' + miss + ' missed' : '') + '</span></div>' +
      '<div class="pips" aria-hidden="true">' + R.st.map(function (s, i) { return '<i class="' + (s === 'eaten' ? 'ok' : s === 'missed' ? 'miss' : i === R.i ? 'now' : '') + '"></i>'; }).join('') + '</div>' +
      '<div class="glass" aria-live="polite"><div class="hl"></div>' + wh + '</div>' +
      '<div class="stage">' + bunch(S.slots.map(function (g, i) { var s = R.st[i]; return { tone: g ? (g.d.k === 'love' ? 'red' : 'green') : DEMO[i], state: i === R.i && s === 'plain' ? 'next' : s, off: i !== R.i }; }), 62) + '</div>' +
      '<p class="disp" style="text-align:center;font-weight:600;margin:0 0 calc(24px + env(safe-area-inset-bottom,0px))">Tap the glowing grape</p></div>';
    var gw = w !== null && S.slots[w]; if (gw) $('.wish').textContent = gw.d.text;
    var now = $('.gr[data-i="' + R.i + '"]'); if (now && R.st[R.i] === 'plain') now.classList.add('now');
  }
  function chime() {
    if (!R) return;
    if (R.i >= 0 && R.st[R.i] === 'plain') R.st[R.i] = 'missed';
    R.i++;
    if (R.i >= 12) { var sc = R.st.filter(function (s) { return s === 'eaten'; }).length; ls('ny-r-' + S.id, { s: sc, at: Date.now() }); R = null; setTimeout(result, 900); return; }
    bell(false); rushDraw();
    R.timer = setTimeout(chime, 2300);
  }
  function eat(i) {
    if (!R || i !== R.i || R.st[i] !== 'plain') return;
    R.st[i] = 'eaten'; R.wish = i; bell(true);
    try { navigator.vibrate && navigator.vibrate(20); } catch (e) {}
    rushDraw();
  }

  /* ---------------- result ---------------- */
  function result() {
    var c = counts(), ty = typeOf(c.love, c.n), r = ls('ny-r-' + S.id), nm = S.b.name;
    var list = S.slots.map(function (g, i) {
      if (!g) return '';
      return '<li><div class="row"><span class="label">' + MF[i] + ' · <span data-t="f" data-i="' + i + '"></span></span><span class="tag ' + (g.d.k === 'love' ? 'r' : 'g') + '">' + (g.d.k === 'love' ? 'LOVE' : 'LUCK') + '</span></div><div class="wish" style="margin-top:8px" data-t="w" data-i="' + i + '"></div>' +
        (S.mine ? '<button class="linkbtn" data-act="rm" data-i="' + i + '">Remove</button>' : '') + '</li>';
    }).join('');
    show('<div class="top">' + LOGO + '<span class="mono gold" style="font-size:11px;font-weight:700;letter-spacing:.16em">' + YEAR + '</span></div>' +
      '<p class="label" style="margin:28px 0 0">' + esc(nm) + '’s ' + YEAR + ' is</p>' +
      '<h1 class="h1 xl ' + (ty ? ty.cls : '') + '" style="margin-top:8px">' + (ty ? ty.name : 'A fresh start') + '</h1>' +
      '<p class="sub">' + (ty ? ty.line : 'No grapes yet. Send your link to friends.') + '</p>' +
      '<div style="margin-top:16px">' + cells(c.luck, c.love) + '</div><div class="row" style="margin-top:8px;font-size:13px;font-weight:700"><span style="color:#D2F27A">' + c.luck + ' luck</span>' + (r ? '<span class="small">Grape Rush ' + r.s + '/12</span>' : '') + '<span style="color:#FF9AB2">' + c.love + ' love</span></div>' +
      (list ? '<div class="glass"><div class="hl"></div><ul class="list">' + list + '</ul></div>' : '') +
      '<div class="grow"></div><div class="dock"><button class="cta" data-act="story">Share my ' + YEAR + ' type' + ARROW + '</button><div class="center" style="gap:6px;margin-top:8px"><button class="pill ghost" data-act="again">Play again</button><button class="pill ghost" data-act="send">Get more grapes</button></div></div>');
    $$('[data-t]').forEach(function (e) { var g = S.slots[+e.dataset.i]; e.textContent = e.dataset.t === 'f' ? g.d.from : g.d.text; });
  }

  /* ---------------- story image ---------------- */
  function story() {
    FX('ss');
    var c = counts(), ty = typeOf(c.love, c.n), r = ls('ny-r-' + S.id);
    var cv = d.createElement('canvas'); cv.width = 1080; cv.height = 1920; var x = cv.getContext('2d');
    var bg = x.createLinearGradient(0, 0, 0, 1920); bg.addColorStop(0, '#071026'); bg.addColorStop(1, '#02040A'); x.fillStyle = bg; x.fillRect(0, 0, 1080, 1920);
    var nb = x.createRadialGradient(240, 420, 0, 240, 420, 700); nb.addColorStop(0, 'rgba(46,74,160,.35)'); nb.addColorStop(1, 'rgba(46,74,160,0)'); x.fillStyle = nb; x.fillRect(0, 0, 1080, 1920);
    var nb2 = x.createRadialGradient(900, 1200, 0, 900, 1200, 700); nb2.addColorStop(0, 'rgba(160,40,120,.28)'); nb2.addColorStop(1, 'rgba(160,40,120,0)'); x.fillStyle = nb2; x.fillRect(0, 0, 1080, 1920);
    var sd = 12345; var rnd = function () { sd = (sd * 1103515245 + 12345) % 2147483648; return sd / 2147483648; }; for (var i = 0; i < 160; i++) { x.fillStyle = 'rgba(255,255,255,' + (.25 + rnd() * .6) + ')'; x.beginPath(); x.arc(rnd() * 1080, rnd() * 1920, 1 + rnd() * 1.5, 0, 7); x.fill(); }
    function fw(cx, cy, rr, col) { x.strokeStyle = col; x.lineWidth = 4; for (var k = 0; k < 24; k++) { var a = k / 24 * Math.PI * 2; x.globalAlpha = .7; x.beginPath(); x.moveTo(cx + Math.cos(a) * rr * .3, cy + Math.sin(a) * rr * .3); x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); x.stroke(); x.globalAlpha = 1; x.fillStyle = '#fff'; x.beginPath(); x.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 5, 0, 7); x.fill(); } }
    fw(880, 300, 130, '#FFC548'); fw(150, 1500, 110, '#FF6FB5'); fw(950, 1580, 90, '#2DE2FF');
    x.textBaseline = 'alphabetic'; x.fillStyle = '#fff'; x.font = '600 44px Unbounded, sans-serif'; x.fillText('NewYear', 80, 150); var wN = x.measureText('NewYear').width; x.fillStyle = '#2DE2FF'; x.fillText('.games', 80 + wN, 150);
    x.fillStyle = '#7F98AA'; x.font = '500 34px "JetBrains Mono", monospace'; x.fillText((S.b.name + '’s ' + YEAR + ' is').toUpperCase(), 80, 300);
    var name = ty ? ty.name : 'A fresh start', cols = ty && ty.cls === 'luck' ? ['#E8FFB0', '#9ED04A'] : ty && ty.cls === 'gold' ? ['#FFE29A', '#FFB020'] : ['#FFC2D1', '#FF6F91'];
    var tg = x.createLinearGradient(80, 0, 1000, 0); tg.addColorStop(0, cols[0]); tg.addColorStop(1, cols[1]); x.fillStyle = tg; x.font = '700 112px Unbounded, sans-serif';
    var words = name.split(' '), line = '', y = 430, lines = [];
    words.forEach(function (w) { var t = line ? line + ' ' + w : w; if (x.measureText(t).width > 920 && line) { lines.push(line); line = w; } else line = t; }); lines.push(line);
    lines.forEach(function (l) { x.fillText(l, 80, y); y += 124; });
    // bunch
    var rows = [4, 3, 3, 2], s = 150, step = s * .8, vstep = s * .74, k = 0, cx0 = 540, top0 = y + 80;
    x.strokeStyle = '#7A6339'; x.lineWidth = 12; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx0 + 20, top0 - 90); x.quadraticCurveTo(cx0 - 10, top0 - 40, cx0, top0 + 10); x.stroke();
    rows.forEach(function (n, rI) { for (var q = 0; q < n; q++) { var g = S.slots[k], tone = TONE[g ? (g.d.k === 'love' ? 'red' : 'green') : DEMO[k]]; var gx = cx0 + (q - (n - 1) / 2) * step, gy = top0 + rI * vstep + s * .55; var gr = x.createRadialGradient(gx - s * .14, gy - s * .2, 4, gx, gy, s * .6); gr.addColorStop(0, tone[0]); gr.addColorStop(.32, tone[1]); gr.addColorStop(.76, tone[2]); gr.addColorStop(1, tone[3]); x.fillStyle = gr; x.globalAlpha = g ? 1 : .35; x.beginPath(); x.ellipse(gx, gy, s * .39, s * .45, 0, 0, 7); x.fill(); x.globalAlpha = g ? .8 : .25; x.fillStyle = '#fff'; x.beginPath(); x.ellipse(gx - s * .14, gy - s * .24, s * .09, s * .05, -.66, 0, 7); x.fill(); x.globalAlpha = 1; k++; } });
    y = top0 + 3 * vstep + s * 1.2 + 60;
    for (var j = 0; j < 12; j++) { x.fillStyle = j < c.luck ? '#A8DA4E' : j < c.luck + c.love ? '#F25C82' : 'rgba(255,255,255,.12)'; x.beginPath(); x.roundRect ? x.roundRect(80 + j * 78, y, 70, 18, 8) : x.rect(80 + j * 78, y, 70, 18); x.fill(); }
    x.font = '700 40px Manrope, sans-serif'; x.fillStyle = '#D2F27A'; x.fillText(c.luck + ' luck', 80, y + 80); x.fillStyle = '#FF9AB2'; x.textAlign = 'right'; x.fillText(c.love + ' love', 1000, y + 80); x.textAlign = 'left';
    if (r) { x.fillStyle = '#C9DAE4'; x.font = '600 38px Manrope, sans-serif'; x.fillText('Grape Rush: ' + r.s + '/12 before the last chime', 80, y + 160); }
    var by = 1730; var cg = x.createLinearGradient(0, by, 0, by + 110); cg.addColorStop(0, '#FFCB5A'); cg.addColorStop(1, '#F5A114'); x.fillStyle = cg; x.beginPath(); x.roundRect ? x.roundRect(80, by, 600, 110, 55) : x.rect(80, by, 600, 110); x.fill();
    x.fillStyle = '#1B1203'; x.font = '600 40px Unbounded, sans-serif'; x.fillText('What’s your type?', 122, by + 70);
    x.fillStyle = '#BFEFFF'; x.font = '500 30px "JetBrains Mono", monospace'; x.textAlign = 'right'; x.fillStyle = '#7F98AA'; x.font = '500 24px "JetBrains Mono", monospace'; x.fillText('SEARCH', 1000, by + 40); x.fillStyle = '#BFEFFF'; x.font = '700 34px "JetBrains Mono", monospace'; x.fillText('NewYear.games', 1000, by + 86); x.textAlign = 'left';
    cv.toBlob(function (bl) {
      var f = new File([bl], 'my-' + YEAR + '-type.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f], text: 'My ' + YEAR + ' is ' + name + '. What’s yours? Search NewYear.games' }).catch(function () {}); return; }
      var a = d.createElement('a'); a.href = URL.createObjectURL(bl); a.download = f.name; d.body.appendChild(a); a.click(); a.remove(); toast('Image saved. Post it to your story!');
    }, 'image/png');
  }

  /* ---------------- invite card (owner sends their own card to friends) ---------------- */
  function cvBg(x, Wd, Hd) {
    var bg = x.createLinearGradient(0, 0, 0, Hd); bg.addColorStop(0, '#071026'); bg.addColorStop(1, '#02040A'); x.fillStyle = bg; x.fillRect(0, 0, Wd, Hd);
    var nb = x.createRadialGradient(240, 420, 0, 240, 420, 700); nb.addColorStop(0, 'rgba(46,74,160,.35)'); nb.addColorStop(1, 'rgba(46,74,160,0)'); x.fillStyle = nb; x.fillRect(0, 0, Wd, Hd);
    var nb2 = x.createRadialGradient(900, Hd * .62, 0, 900, Hd * .62, 700); nb2.addColorStop(0, 'rgba(160,40,120,.28)'); nb2.addColorStop(1, 'rgba(160,40,120,0)'); x.fillStyle = nb2; x.fillRect(0, 0, Wd, Hd);
    var sd = 777; var rnd = function () { sd = (sd * 1103515245 + 12345) % 2147483648; return sd / 2147483648; };
    for (var i = 0; i < 150; i++) { x.fillStyle = 'rgba(255,255,255,' + (.2 + rnd() * .55) + ')'; x.beginPath(); x.arc(rnd() * Wd, rnd() * Hd, 1 + rnd() * 1.5, 0, 7); x.fill(); }
  }
  function cvFw(x, cx, cy, rr, col) { x.strokeStyle = col; x.lineWidth = 4; for (var k = 0; k < 24; k++) { var a = k / 24 * Math.PI * 2; x.globalAlpha = .6; x.beginPath(); x.moveTo(cx + Math.cos(a) * rr * .3, cy + Math.sin(a) * rr * .3); x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); x.stroke(); x.globalAlpha = 1; x.fillStyle = '#fff'; x.beginPath(); x.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 5, 0, 7); x.fill(); } }
  function cvLogo(x, X, Y, sz) {
    var k = sz * 1.3 / 24, ox = X, oy = Y - sz * 1.02;
    x.save(); x.translate(ox, oy); x.scale(k, k);
    x.strokeStyle = '#C9A267'; x.lineWidth = 1.4; x.lineCap = 'round'; x.beginPath(); x.moveTo(12, 6.4); x.quadraticCurveTo(12.2, 4, 13.4, 2.6); x.stroke();
    x.fillStyle = '#7CC243'; x.beginPath(); x.moveTo(12.9, 4); x.bezierCurveTo(14.6, 1.8, 17.7, 1.4, 19.7, 2.4); x.bezierCurveTo(18.1, 4.2, 15.6, 5, 12.9, 4); x.fill();
    [[6.4, 9.6, 0], [12, 9.6, 1], [17.6, 9.6, 0], [9.2, 14.6, 1], [14.8, 14.6, 0], [12, 19.6, 1]].forEach(function (p) {
      var g = x.createRadialGradient(p[0] - 1.1, p[1] - 1.3, 0, p[0], p[1], 4.7), c = p[2] ? ['#FFC2D1', '#FF5C86', '#9E1238'] : ['#F4FFC4', '#AED456', '#4F7F18'];
      g.addColorStop(0, c[0]); g.addColorStop(.45, c[1]); g.addColorStop(1, c[2]); x.fillStyle = g; x.beginPath(); x.arc(p[0], p[1], 3.15, 0, 7); x.fill(); });
    x.fillStyle = '#FFC548'; x.beginPath(); x.moveTo(20.6, 15.2); x.lineTo(21.2, 16.7); x.lineTo(22.7, 17.3); x.lineTo(21.2, 17.9); x.lineTo(20.6, 19.4); x.lineTo(20, 17.9); x.lineTo(18.5, 17.3); x.lineTo(20, 16.7); x.closePath(); x.fill();
    x.restore(); X += sz * 1.3 + sz * .3;
    x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.fillStyle = '#fff'; x.font = '700 ' + sz + 'px Unbounded, sans-serif'; x.fillText('NewYear', X, Y); var w = x.measureText('NewYear').width; x.fillStyle = '#2DE2FF'; x.fillText('.games', X + w, Y); }
  function cvRR(x, X, Y, w, h, r) { x.beginPath(); if (x.roundRect) x.roundRect(X, Y, w, h, r); else x.rect(X, Y, w, h); }
  function cvFit(x, t, font, px, maxW) { do { x.font = font.replace('$', px); px -= 2; } while (x.measureText(t).width > maxW && px > 20); return px + 2; }
  // big bunch: loaded grapes in color, empty months as dashed outlines with the month name
  function cvBunch(x, cx0, top0, s) {
    var rows = [4, 3, 3, 2], step = s * .8, vstep = s * .74, k = 0;
    x.strokeStyle = '#8A6C40'; x.lineWidth = s * .07; x.lineCap = 'round';
    x.beginPath(); x.moveTo(cx0 - step * 1.7, top0 + s * .2); x.quadraticCurveTo(cx0, top0 - s * .35, cx0 + step * 1.7, top0 + s * .2); x.stroke();
    x.beginPath(); x.moveTo(cx0, top0 - s * .55); x.quadraticCurveTo(cx0 - s * .1, top0 - s * .2, cx0, top0 + s * .02); x.stroke();
    var lf = x.createLinearGradient(cx0, top0 - s * .8, cx0 + s * .8, top0 - s * .2); lf.addColorStop(0, '#7FB04A'); lf.addColorStop(1, '#2E5A1A'); x.fillStyle = lf;
    x.beginPath(); x.ellipse(cx0 + s * .42, top0 - s * .52, s * .38, s * .17, -.45, 0, 7); x.fill();
    rows.forEach(function (n, rI) {
      for (var q = 0; q < n; q++) {
        var g = S.slots[k], gx = cx0 + (q - (n - 1) / 2) * step, gy = top0 + rI * vstep + s * .55;
        if (g) {
          var tone = TONE[g.d.k === 'love' ? 'red' : 'green'], gr = x.createRadialGradient(gx - s * .14, gy - s * .2, 4, gx, gy, s * .6);
          gr.addColorStop(0, tone[0]); gr.addColorStop(.32, tone[1]); gr.addColorStop(.76, tone[2]); gr.addColorStop(1, tone[3]);
          x.fillStyle = gr; x.beginPath(); x.ellipse(gx, gy, s * .39, s * .45, 0, 0, 7); x.fill();
          x.globalAlpha = .75; x.fillStyle = '#fff'; x.beginPath(); x.ellipse(gx - s * .14, gy - s * .24, s * .09, s * .05, -.66, 0, 7); x.fill(); x.globalAlpha = 1;
        } else {
          x.fillStyle = 'rgba(12,20,36,.55)'; x.beginPath(); x.ellipse(gx, gy, s * .39, s * .45, 0, 0, 7); x.fill();
          x.setLineDash([s * .06, s * .05]); x.strokeStyle = 'rgba(45,226,255,.55)'; x.lineWidth = 3; x.stroke(); x.setLineDash([]);
          x.fillStyle = 'rgba(190,239,255,.8)'; x.font = '700 ' + Math.round(s * .17) + 'px "JetBrains Mono", monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(M[k], gx, gy + 2); x.textAlign = 'left'; x.textBaseline = 'alphabetic';
        }
        k++;
      }
    });
    return top0 + 3 * vstep + s * 1.05;
  }
  function inviteCanvas() {
    var Wd = 1080, Hd = 1920, cv = d.createElement('canvas'); cv.width = Wd; cv.height = Hd; var x = cv.getContext('2d'), c = counts(), nm = S.b.name;
    cvBg(x, Wd, Hd); cvFw(x, 900, 250, 120, '#FFC548'); cvFw(x, 140, 1330, 90, '#FF6FB5'); cvFw(x, 960, 1240, 70, '#2DE2FF');
    cvLogo(x, 80, 150, 46);
    x.fillStyle = '#FFC548'; x.font = '700 32px "JetBrains Mono", monospace'; x.fillText('NEW YEAR ' + YEAR + ' · 12 GRAPES', 80, 290);
    var B = cbArm() === 'b', l1 = B ? 'Pick a month' : nm + ' needs', px = cvFit(x, l1, '700 $px Unbounded, sans-serif', 112, 920);
    x.fillStyle = '#fff'; x.font = '700 ' + px + 'px Unbounded, sans-serif'; x.fillText(l1, 80, 420);
    var tg = x.createLinearGradient(80, 0, 900, 0), l2 = B ? 'of my ' + YEAR + '.' : '12 wishes.'; tg.addColorStop(0, '#7CF0FF'); tg.addColorStop(1, '#2DE2FF'); x.fillStyle = tg; x.font = '700 ' + cvFit(x, l2, '700 $px Unbounded, sans-serif', 112, 920) + 'px Unbounded, sans-serif'; x.fillText(l2, 80, 550);
    x.fillStyle = '#C9DAE4'; x.font = '600 42px Manrope, sans-serif';
    if (B) { var s1 = nm + ' lets friends decide ' + YEAR + '.'; x.font = '600 ' + cvFit(x, s1, '600 $px Manrope, sans-serif', 42, 920) + 'px Manrope, sans-serif'; x.fillText(s1, 80, 650); x.font = '600 42px Manrope, sans-serif'; x.fillText('Luck or love? Your wish stays sealed.', 80, 708); }
    else { x.fillText('Load one of my grapes for ' + YEAR + '.', 80, 650); x.fillText('Luck or love? It stays sealed till midnight.', 80, 708); }
    var bottom = cvBunch(x, 540, 890, 172);
    var left = 12 - c.n; x.textAlign = 'center'; x.font = '700 44px Manrope, sans-serif'; x.fillStyle = '#fff';
    x.fillText(c.n ? c.n + ' / 12 loaded · ' + left + (left === 1 ? ' month' : ' months') + ' left' : 'All 12 months are still open', 540, bottom + 40);
    // link pill
    var url = location.host + '/g?t=' + S.id, py = 1600;
    cvRR(x, 80, py, 920, 120, 60); x.fillStyle = 'rgba(255,255,255,.06)'; x.fill(); x.strokeStyle = 'rgba(45,226,255,.5)'; x.lineWidth = 3; x.stroke();
    x.fillStyle = '#BFEFFF'; cvFit(x, url, '700 $px "JetBrains Mono", monospace', 40, 840); x.fillText(url, 540, py + 74);
    x.fillStyle = '#9DB2C2'; x.font = '600 34px Manrope, sans-serif'; x.fillText('or search', 540 - 150, 1810); x.fillStyle = '#fff'; x.font = '700 38px "JetBrains Mono", monospace'; x.fillText('“NewYear.games”', 540 + 120, 1812);
    x.textAlign = 'left';
    return cv;
  }
  var CARD = null;
  function fontsReady() { try { return Promise.race([Promise.all(['700 40px Unbounded', '600 40px Manrope', '700 40px Manrope', '700 40px "JetBrains Mono"'].map(function (f) { return d.fonts.load(f); })), new Promise(function (r) { setTimeout(r, 1500); })]); } catch (e) { return Promise.resolve(); } }
  function card(fresh) {
    FX('cv'); FX('kp', cbArm());
    var bk = ls('ny-back'), back = fresh && bk && Date.now() - bk.t < 6e5 ? bk.n : '';
    show('<div class="top"><button class="pill back" data-act="ob" aria-label="Back">' + BACK + '</button><span class="label">Your invite card</span></div>' +
      (fresh ? '<h1 class="h1">Your grapes<br><span class="cyan">are ready.</span></h1><p class="sub" id="cvs">Send your card to the group chat or your story. Your link comes with it.</p>' : '<h1 class="h1">Send your<br><span class="cyan">card.</span></h1><p class="sub">Post it to your story or drop it in the group chat. Your link comes with it.</p>') +
      '<div class="glass cardbox"><div class="hl"></div><div class="center"><div class="spin" role="status" aria-label="Making your card" id="cvw"></div></div></div>' +
      '<div class="grow"></div><div class="dock"><button class="cta" data-act="cshare">Share my card' + ARROW + '</button>' +
      '<div class="center" style="gap:6px;margin-top:8px"><button class="pill ghost" data-act="csave">Save image</button><button class="pill ghost" data-act="copy">Copy link</button></div></div>');
    if (back) { var cs = $('#cvs'); if (cs) cs.textContent = 'Send it to ' + back + ' first so they can load one back. Then your group chat or story.'; }
    fontsReady().then(function () {
      var cv = inviteCanvas(); CARD = cv;
      var w = $('#cvw'); if (!w) return;
      var im = d.createElement('img'); im.className = 'cardimg'; im.alt = S.b.name + '’s invite card: ' + counts().n + ' of 12 grapes loaded'; im.src = cv.toDataURL('image/png');
      w.replaceWith(im);
    });
  }
  function cardBlob(cb) { (CARD || inviteCanvas()).toBlob(cb, 'image/png'); }
  function cardShare() {
    var arm = cbArm(), u0 = location.origin + '/g?t=' + S.id + '&c=' + arm, url = W.GFS && GFS.shareUrl ? GFS.shareUrl(u0) : u0;
    var txt = (arm === 'b' ? 'Pick a month of my ' + YEAR + ' and load a grape on NewYear.games 🍇 ' : 'Load one of my 12 grapes for ' + YEAR + ' on NewYear.games 🍇 ') + url;
    FX('sh', 'card'); FX('sacard', dev()); reshared(); FX('kc', arm);
    cardBlob(function (bl) {
      var f = new File([bl], 'my-12-grapes-' + YEAR + '.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f], text: txt }).catch(function () {}); return; }
      saveBlob(bl, f.name); copy(url, 'Card saved and link copied. Post the card, paste the link!');
    });
  }
  function saveBlob(bl, name) { var a = d.createElement('a'); a.href = URL.createObjectURL(bl); a.download = name; d.body.appendChild(a); a.click(); a.remove(); }

  /* ---------------- friend -> own bunch in one tap ---------------- */
  // dock shown to a friend after sealing (and on a full bunch): one tap makes their own bunch, then the invite card opens
  function turnDock(nm, alt) {
    var me = ls('ny-from'), mine = myBunches()[0];
    if (mine) return '<div class="dock"><p class="turn">Your bunch needs wishes too.</p><a class="cta" href="/g?t=' + mine.id + '&card=1">Send my invite card' + ARROW + '</a>' +
      (alt ? '<div class="center" style="margin-top:8px"><button class="pill ghost" data-act="' + alt + '">Send ' + esc(nm) + '’s link to others</button></div>' : '') + '</div>';
    if (!me) return '<div class="dock"><p class="turn">Your turn. Let friends decide <span class="love">your</span> ' + YEAR + '.</p><a class="cta" href="/?via=friend">Start my 12 grapes' + ARROW + '</a></div>';
    return '<div class="dock"><p class="turn">Your turn, <span id="tn"></span>. ' + esc(nm) + ' can load one back.</p>' +
      '<button class="cta" data-act="qmake">Make my 12 grapes' + ARROW + '</button><div class="err" id="qer" role="alert"></div>' +
      '<div class="center" style="gap:6px;margin-top:8px"><a class="pill ghost" id="tn2" href="/?via=friend"></a>' +
      (alt ? '<button class="pill ghost" data-act="' + alt + '">Send ' + esc(nm) + '’s link</button>' : '') + '</div></div>';
  }
  function fillTurn() { var me = ls('ny-from') || '', a = $('#tn'), b = $('#tn2'); if (a) a.textContent = me; if (b) b.textContent = 'Not ' + me + '?'; }
  function qmake() {
    var nm = String(ls('ny-from') || '').trim().slice(0, 20), b = $('[data-act=qmake]'), er = $('#qer');
    if (!nm || /\.\w/.test(nm)) { location.href = '/?via=friend'; return; }
    FX('fq', dev());
    if (!W.GFS) { if (er) er.textContent = 'Could not connect. Check your internet and try again.'; return; }
    b.disabled = true; b.textContent = 'Making your grapes…';
    ls('ny-back', { n: S.b.name, t: Date.now() });
    GFS.rec.create(GAME, { name: nm, res: [], v: bv() }).then(function (r) {
      FX('mk', via() + dev()); pulse('b'); if (kc()) FX('km', kc()); if (deco()) FX('dm', dev()); if (ls('ny-fa')) FX('fam', dev()); if (ls('ny-fd')) FX('fdm', dev()); rememberBunch(r.id, nm);
      location.href = '/g?t=' + r.id + '&new=1&card=1';
    }).catch(function (e) {
      if (e && e.queued) { if (er) er.textContent = 'Saved on this device. It will finish when you are back online.'; W.addEventListener('gfs:synced', function (ev) { if (ev.detail && ev.detail.key === e.key && ev.detail.result && ev.detail.result.id) { rememberBunch(ev.detail.result.id, nm); location.href = '/g?t=' + ev.detail.result.id + '&new=1&card=1'; } }); return; }
      if (er) er.textContent = err(e); b.disabled = false; b.innerHTML = 'Make my 12 grapes' + ARROW;
    });
  }

  /* ---------------- friend ---------------- */
  var F = { m: -1, k: '', text: '', from: '' };
  function friend() {
    var nm = S.b.name, c = counts();
    FX('fv', dev()); if (IAB) FX('iab', 'f'); var ko = ls('ny-kc'); if (ko && ko.id === S.id) FX('kv', ko.c); if (S.b.v === 2) { FX('fav', dev()); ls('ny-fa', 1); } if (S.b.v === 3) { FX('fdv', dev()); ls('ny-fd', 1); }
    if (S.myG) { var mine = S.slots.filter(function (g) { return g && g.id === S.myG; })[0]; if (mine) return done(mine.m, mine.d.k); }
    if (c.n >= 12) {
      return show('<div class="top">' + LOGO + '</div><h1 class="h1">' + esc(nm) + '’s bunch<br><span class="cyan">is full.</span></h1><p class="sub">All 12 grapes are loaded. Make your own on NewYear.games and let friends decide your ' + YEAR + '.</p>' +
        '<div class="glass"><div class="hl"></div><div class="center">' + bunch(S.slots.map(function (g) { return { tone: g.d.k === 'love' ? 'red' : 'green', state: 'filled', off: 1 }; }), 58) + '</div></div>' +
        '<div class="grow"></div>' + turnDock(nm, '')); fillTurn(); return;
    }
    if (F.m < 0 || S.slots[F.m]) F.m = S.slots.indexOf(null);
    show('<div class="top">' + LOGO + '<span class="pill"><span class="mono" data-cd="short"></span></span></div>' +
      '<h1 class="h1"><span id="fn"></span> needs<br><span class="cyan">12 wishes.</span></h1><p class="sub">Pick an empty grape. Seal a wish inside.</p>' +
      '<div class="glass"><div class="hl"></div><div class="center">' + bunch(S.slots.map(function (g, i) { return g ? { tone: g.d.k === 'love' ? 'red' : 'green', state: 'filled', aria: MF[i] + ', taken' } : { state: i === F.m ? 'start' : 'pick', aria: MF[i] + (i === F.m ? ', selected' : ', empty') }; }), 62) + '</div>' +
      '<div class="center" style="margin-top:14px"><span class="tag" style="border:1px solid rgba(255,197,72,.55);background:rgba(255,197,72,.1);color:#FFC548;font-size:11px;padding:6px 12px;border-radius:14px">' + MF[F.m].toUpperCase() + '</span></div></div>' +
      '<div class="grow"></div><div class="dock"><button class="cta" data-act="w">Load ' + MF[F.m] + ARROW + '</button><p class="note">Only <span id="fn2"></span> reads it · at midnight · NewYear.games</p>' +
      '<div class="center"><button class="linkbtn" data-act="report">Report</button></div></div>');
    $('#fn').textContent = nm; $('#fn2').textContent = nm;
  }
  function write() {
    var nm = S.b.name;
    show('<div class="top"><button class="pill back" data-act="fv" aria-label="Back">' + BACK + '</button><div class="prog" aria-hidden="true"><i class="on"></i><i class="on"></i></div></div>' +
      '<h1 class="h1"><span id="fn"></span>’s <span class="cyan">' + MF[F.m] + '</span></h1>' +
      '<div class="pick" role="radiogroup" aria-label="Luck or love">' +
      '<button type="button" role="radio" class="opt luck-o" data-k="luck" aria-checked="' + (F.k === 'luck') + '">' + '<span style="position:relative;width:46px;height:51px">' + grapeInner({ tone: 'green', state: 'plain', size: 46 }) + '</span>Luck<small>Goals, wins, glow-ups</small></button>' +
      '<button type="button" role="radio" class="opt love-o" data-k="love" aria-checked="' + (F.k === 'love') + '">' + '<span style="position:relative;width:46px;height:51px">' + grapeInner({ tone: 'red', state: 'plain', size: 46 }) + '</span>Love<small>People, crushes, fun</small></button></div>' +
      '<div class="glass tight"><div class="hl"></div><textarea class="field" id="wt" maxlength="140" placeholder="Your wish for ' + esc(nm) + '’s ' + MF[F.m] + '…" aria-label="Your wish"></textarea>' +
      '<div class="row sep" style="margin-top:12px;padding-top:12px"><span class="cnt" id="wc">0 / 140</span><input class="field" id="fr" maxlength="20" placeholder="Your name" aria-label="Your name" autocomplete="given-name" style="width:55%;min-height:40px;padding:8px 12px;font-size:15px;text-align:right"></div>' +
      '<div class="err" id="er" role="alert"></div></div>' +
      '<div class="grow"></div><div class="dock"><button class="cta" data-act="seal">' + LOCK + 'Seal till midnight</button></div>');
    $('#fn').textContent = nm;
    var wt = $('#wt'), fr = $('#fr'); wt.value = F.text; fr.value = F.from || ls('ny-from') || '';
    wt.addEventListener('input', function () { F.text = wt.value; $('#wc').textContent = wt.value.length + ' / 140'; });
    fr.addEventListener('input', function () { F.from = fr.value; });
    $('#wc').textContent = wt.value.length + ' / 140';
  }
  function seal() {
    var er = $('#er'), text = ($('#wt').value || '').trim(), from = ($('#fr').value || '').trim();
    if (!F.k) { er.textContent = 'Pick Luck or Love first.'; return; }
    if (text.length < 3) { er.textContent = 'Write a wish first.'; return; }
    if (!from) { er.textContent = 'Add your name so they know who sent it.'; $('#fr').focus(); return; }
    var lk = (text + ' ' + from).match(/\S+\.[a-z]{2,}\S*/i); if (lk) { er.textContent = '“' + lk[0] + '” looks like a link. Add a space after the dot.'; return; }
    ls('ny-from', from);
    var b = $('[data-act=seal]'); b.disabled = true; b.textContent = 'Sealing…';
    var id = S.id, m = F.m, k = F.k;
    function linked(gid) {
      ls('ny-m-' + id, { g: gid, m: m, k: k }); ls('ny-via', 1); FX('fs', k); pulse('g', m, k); var ko = ls('ny-kc'); if (ko && ko.id === S.id) FX('ks', ko.c); if (S.b.v === 2) FX('fas', k); if (S.b.v === 3) FX('fds', k);
      return GFS.score(GAME, idNum(gid), GFS.rec.scope(id)).catch(function () {}).then(function () { S.myG = gid; S.slots[m] = { id: gid, m: m, d: { to: id, m: m, k: k, text: text, from: from } }; done(m, k, true); });
    }
    GFS.rec.create(GR, { to: id, m: m, k: k, text: text.slice(0, 140), from: from.slice(0, 20) }).then(function (r) { return linked(r.id); }).catch(function (e) {
      if (e && e.queued) {
        W.addEventListener('gfs:synced', function (ev) { if (ev.detail && ev.detail.key === e.key && ev.detail.result && ev.detail.result.id) linked(ev.detail.result.id); });
        S.slots[m] = { id: 'q', m: m, d: { k: k, from: from, text: text } }; done(m, k, true); toast('Saved on this device. It will send when you are back online.', 4000); return;
      }
      er.textContent = err(e); b.disabled = false; b.innerHTML = LOCK + 'Seal till midnight';
    });
  }
  function done(m, k, fresh) {
    var nm = S.b.name, from = ls('ny-from') || F.from || 'friend', lm = hash(from.toLowerCase() + S.id) % 12, seen = ls('ny-s-' + S.id);
    show('<div class="top">' + LOGO + '<span class="pill" style="color:' + (k === 'love' ? '#FFC2D1' : '#E9F7C8') + '"><span class="dot ' + (k === 'love' ? 'r' : 'g') + '" style="width:6px;height:6px"></span>' + MF[m] + ' sealed</span></div>' +
      '<h1 class="h1">Your <span class="gold">lucky month</span></h1><p class="sub">' + (seen ? 'Here’s your ' + YEAR + ' luck.' : 'Scratch to reveal.') + '</p>' +
      '<div class="glass scratch"><div class="hl"></div><div class="in"><b class="gold" style="font-size:' + (MF[lm].length > 7 ? 38 : MF[lm].length > 5 ? 46 : 54) + 'px">' + MF[lm].toUpperCase() + '</b><span>' + LUCKY[lm] + '</span></div>' + (seen ? '' : '<canvas id="sc" aria-label="Scratch card. Rub to reveal your lucky month."></canvas>') + '</div>' +
      (S.myG && S.myG !== 'q' ? '<div class="center" style="margin:6px 0 4px"><button class="linkbtn" data-act="delg">Delete my wish</button></div>' : '') +
      '<div class="grow"></div>' + turnDock(nm, 'sharefr') );
    fillTurn();
    if (!seen) scratch($('#sc'), function () { ls('ny-s-' + S.id, 1); });
    if (fresh) toast('Sealed! ' + nm + ' opens it at midnight.', 3000);
  }
  function scratch(cv, cb) {
    if (!cv) return;
    var r = cv.getBoundingClientRect(), dpr = Math.min(2, W.devicePixelRatio || 1); cv.width = r.width * dpr; cv.height = r.height * dpr;
    var x = cv.getContext('2d'); x.scale(dpr, dpr);
    var g = x.createLinearGradient(0, 0, r.width, r.height); g.addColorStop(0, '#D9E2EA'); g.addColorStop(.35, '#9AA9B7'); g.addColorStop(.55, '#E9EFF4'); g.addColorStop(1, '#7D8C9A');
    x.fillStyle = g; x.fillRect(0, 0, r.width, r.height);
    x.fillStyle = 'rgba(255,255,255,.35)'; for (var i = 3; i < r.width; i += 6) for (var j = 3; j < r.height; j += 6) x.fillRect(i, j, 1, 1);
    x.fillStyle = '#3E4C58'; x.font = '700 12px "JetBrains Mono", monospace'; x.textAlign = 'center'; x.fillText('SCRATCH HERE', r.width / 2, r.height / 2 + 4);
    x.globalCompositeOperation = 'destination-out'; x.lineWidth = 42; x.lineCap = 'round'; x.lineJoin = 'round';
    var last = null, n = 0, fin = false;
    function pt(e) { var b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }
    function mv(e) { if (!last || fin) return; e.preventDefault(); var p = pt(e); x.beginPath(); x.moveTo(last[0], last[1]); x.lineTo(p[0], p[1]); x.stroke(); last = p; if (++n % 12 === 0) chk(); }
    function chk() { var data = x.getImageData(0, 0, cv.width, cv.height).data, c = 0, t = 0; for (var i = 3; i < data.length; i += 64) { t++; if (data[i] === 0) c++; } if (c / t > .45) { fin = true; cv.style.transition = 'opacity .5s'; cv.style.opacity = 0; setTimeout(function () { cv.remove(); }, 500); cb && cb(); } }
    cv.addEventListener('pointerdown', function (e) { last = pt(e); cv.setPointerCapture && cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', mv);
    cv.addEventListener('pointerup', function () { last = null; chk(); });
    cv.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { fin = true; cv.remove(); cb && cb(); } });
    cv.tabIndex = 0;
  }

  /* ---------------- My 2026, by my friends (recap) ---------------- */
  // records: 'recap' {name, v}; friends add a 'memo' {to, w (one word), text (optional moment), from}, linked on board rec:<recap id> like grapes
  var RG = 'recap', MG = 'memo', RY = YEAR - 1;
  var WORDS = ['Iconic', 'Chaotic', 'Unbothered', 'Glowing', 'Hilarious', 'Loyal', 'Brave', 'Soft', 'Busy', 'Lowkey', 'Legendary', 'Dramatic', 'Creative', 'Kind', 'Wild', 'Focused', 'Sunny', 'Mysterious'];
  var RS = { id: null, r: null, mine: false, memos: [], myM: null }, RF = { w: '', text: '', from: '' };
  function myRecaps() { return ls('ny-rc') || []; }
  function rememberRecap(id, name) { var a = myRecaps().filter(function (x) { return x.id !== id; }); a.unshift({ id: id, name: name }); ls('ny-rc', a.slice(0, 5)); }
  function rLoad(id) {
    RS.id = id;
    var own = (location.hash.match(/own=([\w-]+)/) || [])[1];
    var first = own ? GFS.rec.claimOwner(RG, id, own).then(function (r) { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} toast('Welcome back, owner 🔑'); return r; }).catch(function () { return GFS.rec.get(RG, id); }) : GFS.rec.get(RG, id);
    return first.then(function (r) {
      if (!r || !r.data) throw { code: 'gone' };
      RS.r = r.data; RS.mine = !!r.mine && qp('as') !== 'friend'; if (RS.mine) rememberRecap(id, r.data.name);
      return GFS.board(RG, GFS.rec.scope(id), 100).catch(function () { return { entries: [] }; });
    }).then(function (bd) {
      var ids = ((bd && bd.entries) || []).map(function (e) { return numId(e.score); }), loc = ls('ny-rm-' + id);
      var me = bd && bd.me && bd.me.score && qp('as') !== 'friend' ? numId(bd.me.score) : loc && loc.g;
      if (me && ids.indexOf(me) < 0) ids.push(me);
      RS.myM = me || null;
      return Promise.all(ids.map(function (g) { return GFS.rec.get(MG, g).then(function (r) { return r && r.data && r.data.to === id ? { id: g, d: r.data, t: r.created_at || 0 } : null; }).catch(function () { return null; }); }));
    }).then(function (ms) { RS.memos = ms.filter(Boolean).sort(function (a, b) { return b.t - a.t; }); });
  }
  function rTop() {
    var c = {}; RS.memos.forEach(function (m) { if (WORDS.indexOf(m.d.w) >= 0) c[m.d.w] = (c[m.d.w] || 0) + 1; });
    return Object.keys(c).sort(function (a, b) { return c[b] - c[a] || WORDS.indexOf(a) - WORDS.indexOf(b); }).map(function (w) { return { w: w, n: c[w] }; });
  }
  function rBars(top, max) {
    if (!top.length) return '<p class="small" style="margin:0;color:#9DB2C2">No words yet. Your friends pick them.</p>';
    var hi = top[0].n;
    return top.slice(0, max || 6).map(function (t, i) { return '<div class="rbar"><span class="rw' + (i < 3 ? ' t3' : '') + '">' + t.w + '</span><span class="rt"><i style="width:' + Math.max(8, Math.round(100 * t.n / hi)) + '%"></i></span><span class="mono small">' + t.n + '</span></div>'; }).join('');
  }
  function rOwner() {
    var top = rTop(), n = RS.memos.length, nm = RS.r.name;
    FX('rov', n ? (n >= 3 ? 'h' : 'l') : 'z');
    show('<div class="top">' + LOGO + '<span class="label gold">' + RY + ' recap</span></div>' +
      '<h1 class="h1">Your ' + RY + ',<br><span class="cyan">by your friends.</span></h1>' +
      '<div class="glass"><div class="hl"></div><div class="row"><span class="label">' + n + (n === 1 ? ' friend' : ' friends') + ' weighed in</span></div><div style="margin-top:12px">' + rBars(top) + '</div>' +
      (n < 3 ? '<p class="small" style="margin:12px 0 0;color:#C9DAE4">Your top 3 words show on your card once 3 friends answer.</p>' : '') + '</div>' +
      (RS.memos.filter(function (m) { return m.d.text; }).length ? '<div class="glass tight"><div class="label" style="margin-bottom:8px">Moments they remember</div>' + RS.memos.filter(function (m) { return m.d.text; }).slice(0, 20).map(function (m, i) { return '<div class="memo" data-i="' + i + '"><p class="mt"></p><span class="mono small mf"></span></div>'; }).join('') + '</div>' : '') +
      '<div class="center" style="margin:6px 0 4px"><button class="linkbtn" data-act="Rdel">Delete my recap</button></div>' +
      '<div class="grow"></div><div class="dock"><button class="cta" data-act="Rcard">Share my recap card' + ARROW + '</button>' +
      '<div class="center" style="gap:6px;margin-top:8px"><button class="pill ghost" data-act="Rcopy">Copy link</button><button class="pill ghost" data-act="Rokey">Owner link 🔑</button><a class="pill ghost" href="/">My 12 grapes</a></div></div>');
    RS.memos.filter(function (m) { return m.d.text; }).slice(0, 20).forEach(function (m, i) { var e = $('.memo[data-i="' + i + '"]'); if (!e) return; e.querySelector('.mt').textContent = '“' + m.d.text + '”'; e.querySelector('.mf').textContent = '— ' + m.d.from + ' · ' + m.d.w; });
    if (qp('card')) { try { history.replaceState(null, '', '/r?t=' + RS.id); } catch (e) {} return rCard(true); }
  }
  function rFriend() {
    var nm = RS.r.name;
    FX('rfv', dev());
    if (RS.myM) return rDone();
    show('<div class="top">' + LOGO + '<span class="label gold">' + RY + ' recap</span></div>' +
      '<h1 class="h1"><span id="rn"></span>’s ' + RY + '<br><span class="cyan">in one word?</span></h1><p class="sub">Pick the word that fits. Only <span id="rn2"></span> sees your name.</p>' +
      '<div class="chips rchips" role="radiogroup" aria-label="One word">' + WORDS.map(function (w) { return '<button type="button" class="chip" role="radio" data-act="Rw" data-w="' + w + '" aria-checked="' + (RF.w === w) + '">' + w + '</button>'; }).join('') + '</div>' +
      '<div class="glass tight"><div class="hl"></div><textarea class="field" id="rt" maxlength="140" placeholder="A moment from their ' + RY + ' you’ll remember (optional)" aria-label="A moment you remember"></textarea>' +
      '<div class="row sep" style="margin-top:12px;padding-top:12px"><span class="cnt" id="rc">0 / 140</span><input class="field" id="rf" maxlength="20" placeholder="Your name" aria-label="Your name" autocomplete="given-name" style="width:55%;min-height:40px;padding:8px 12px;font-size:15px;text-align:right"></div>' +
      '<div class="err" id="rer" role="alert"></div></div>' +
      '<div class="grow"></div><div class="dock"><button class="cta" data-act="Rsend">Send my word' + ARROW + '</button><p class="note">My ' + RY + ', by my friends · NewYear.games</p>' +
      '<div class="center"><button class="linkbtn" data-act="Rreport">Report</button></div></div>');
    $('#rn').textContent = nm; $('#rn2').textContent = nm;
    var rt = $('#rt'), rf = $('#rf'); rt.value = RF.text; rf.value = RF.from || ls('ny-from') || '';
    rt.addEventListener('input', function () { RF.text = rt.value; $('#rc').textContent = rt.value.length + ' / 140'; });
    rf.addEventListener('input', function () { RF.from = rf.value; });
  }
  function rSend() {
    var er = $('#rer'), text = ($('#rt').value || '').trim(), from = ($('#rf').value || '').trim();
    if (!RF.w) { er.textContent = 'Pick one word first.'; return; }
    if (!from) { er.textContent = 'Add your name so they know who said it.'; $('#rf').focus(); return; }
    var lk = (text + ' ' + from).match(/\S+\.[a-z]{2,}\S*/i); if (lk) { er.textContent = '“' + lk[0] + '” looks like a link. Add a space after the dot.'; return; }
    ls('ny-from', from);
    var b = $('[data-act=Rsend]'); b.disabled = true; b.textContent = 'Sending…';
    var id = RS.id, w = RF.w, d0 = { to: id, w: w, from: from.slice(0, 20) }; if (text) d0.text = text.slice(0, 140);
    GFS.rec.create(MG, d0).then(function (r) {
      ls('ny-rm-' + id, { g: r.id }); ls('ny-via', 1); FX('rfs', dev());
      return GFS.score(RG, idNum(r.id), GFS.rec.scope(id)).catch(function () {}).then(function () { RS.myM = r.id; RS.memos.unshift({ id: r.id, d: d0, t: Date.now() }); rDone(true); });
    }).catch(function (e) { er.textContent = err(e); b.disabled = false; b.innerHTML = 'Send my word' + ARROW; });
  }
  function rDone(fresh) {
    var nm = RS.r.name, me = ls('ny-from'), mine = myRecaps()[0];
    show('<div class="top">' + LOGO + '<span class="label gold">' + RY + ' recap</span></div>' +
      '<h1 class="h1">What friends<br><span class="cyan">say so far.</span></h1><p class="sub"><span id="rn"></span>’s ' + RY + ' in words.</p>' +
      '<div class="glass"><div class="hl"></div>' + rBars(rTop(), 5) + '</div>' +
      '<div class="grow"></div><div class="dock">' +
      (mine ? '<p class="turn">Now see what friends say about you.</p><a class="cta" href="/r?t=' + mine.id + '&card=1">Send my recap card' + ARROW + '</a>'
        : me ? '<p class="turn">Your turn, <span id="rtn"></span>. What would friends say about <span class="love">your</span> ' + RY + '?</p><button class="cta" data-act="Rq">Get my ' + RY + ' recap' + ARROW + '</button><div class="err" id="rqer" role="alert"></div>'
        : '<p class="turn">What would friends say about <span class="love">your</span> ' + RY + '?</p><a class="cta" href="/r">Get my ' + RY + ' recap' + ARROW + '</a>') +
      '<div class="center" style="margin-top:8px"><a class="pill ghost" href="/?via=friend">Make my 12 grapes for ' + YEAR + '</a></div></div>');
    $('#rn').textContent = nm; var tn = $('#rtn'); if (tn) tn.textContent = me;
    if (fresh) toast('Sent! ' + nm + ' will see it.', 2600);
  }
  function rMake(nm, er, b) {
    nm = String(nm || '').trim().slice(0, 20);
    if (!nm) { if (er) er.textContent = 'Add your name first.'; return; }
    if (/\.\w/.test(nm)) { if (er) er.textContent = 'Names can’t look like links.'; return; }
    if (!W.GFS) { if (er) er.textContent = 'Could not connect. Check your internet and try again.'; return; }
    if (b) { b.disabled = true; b.textContent = 'Making your recap…'; }
    GFS.rec.create(RG, { name: nm, v: ls('ny-via') ? 1 : 0 }).then(function (r) {
      FX('rmk', (ls('ny-via') ? 'f' : 'o') + dev()); if (ls('ny-rm-' + RS.id)) FX('rfm', dev()); rememberRecap(r.id, nm);
      location.href = '/r?t=' + r.id + '&card=1';
    }).catch(function (e) { if (er) er.textContent = err(e); if (b) { b.disabled = false; b.innerHTML = 'Get my ' + RY + ' recap' + ARROW; } });
  }
  function rStart() {
    var mine = myRecaps()[0];
    show('<div class="top">' + LOGO + '<span class="label gold">' + RY + ' recap</span></div>' +
      '<h1 class="h1">Your ' + RY + ',<br><span class="cyan">by your friends.</span></h1><p class="sub">Friends sum up your year in one word and a moment they remember. You get a recap card to post.</p>' +
      '<div class="glass tight"><div class="hl"></div><label class="label" for="rnm">Your first name</label><input class="field" id="rnm" maxlength="20" autocomplete="given-name" placeholder="Your name" style="margin-top:8px"><div class="err" id="rser" role="alert"></div></div>' +
      (mine ? '<div class="center"><a class="pill ghost" href="/r?t=' + mine.id + '">Open my recap</a></div>' : '') +
      '<div class="grow"></div><div class="dock"><button class="cta" data-act="Rmake">Get my ' + RY + ' recap' + ARROW + '</button><p class="note">Free · no sign-up · NewYear.games</p></div>');
    var i = $('#rnm'); i.value = ls('ny-from') || '';
  }
  function rCanvas() {
    var Wd = 1080, Hd = 1920, cv = d.createElement('canvas'); cv.width = Wd; cv.height = Hd; var x = cv.getContext('2d'), top = rTop(), n = RS.memos.length, nm = RS.r.name;
    cvBg(x, Wd, Hd); cvFw(x, 900, 250, 120, '#FFC548'); cvFw(x, 140, 1380, 90, '#FF6FB5'); cvFw(x, 960, 1290, 70, '#2DE2FF');
    cvLogo(x, 80, 150, 46);
    x.fillStyle = '#FFC548'; x.font = '700 32px "JetBrains Mono", monospace'; x.fillText('MY ' + RY + ' · BY MY FRIENDS', 80, 290);
    var l1 = nm + '’s', px = cvFit(x, l1, '700 $px Unbounded, sans-serif', 112, 920);
    x.fillStyle = '#fff'; x.font = '700 ' + px + 'px Unbounded, sans-serif'; x.fillText(l1, 80, 420);
    var tg = x.createLinearGradient(80, 0, 900, 0); tg.addColorStop(0, '#7CF0FF'); tg.addColorStop(1, '#2DE2FF'); x.fillStyle = tg; x.font = '700 112px Unbounded, sans-serif'; x.fillText(RY + '.', 80, 550);
    x.fillStyle = '#C9DAE4'; x.font = '600 42px Manrope, sans-serif'; x.fillText(n >= 3 ? 'In 3 words, by ' + n + ' friends:' : 'Sum it up in one word for me.', 80, 650);
    var show3 = n >= 3, cols = ['#FFC548', '#7CF0FF', '#FF8BA6'];
    for (var i = 0; i < 3; i++) {
      var y = 730 + i * 190, w = show3 && top[i] ? top[i].w : '?';
      cvRR(x, 80, y, 920, 150, 75); x.fillStyle = 'rgba(255,255,255,.06)'; x.fill(); x.strokeStyle = show3 && top[i] ? cols[i] : 'rgba(255,255,255,.25)'; x.lineWidth = 4; x.setLineDash(show3 && top[i] ? [] : [14, 12]); x.stroke(); x.setLineDash([]);
      x.textAlign = 'center'; x.fillStyle = show3 && top[i] ? '#fff' : '#9DB2C2'; x.font = '700 ' + cvFit(x, w, '700 $px Unbounded, sans-serif', 72, 820) + 'px Unbounded, sans-serif'; x.fillText(w, 540, y + 100); x.textAlign = 'left';
    }
    var q = RS.memos.filter(function (m) { return m.d.text; })[0];
    x.textAlign = 'center';
    if (show3 && q) { var t = q.d.text.length > 70 ? q.d.text.slice(0, 68) + '…' : q.d.text; x.fillStyle = '#E8F1F6'; x.font = '600 ' + cvFit(x, '“' + t + '”', '600 $px Manrope, sans-serif', 40, 920) + 'px Manrope, sans-serif'; x.fillText('“' + t + '”', 540, 1370); x.fillStyle = '#9DB2C2'; x.font = '600 34px Manrope, sans-serif'; x.fillText('— ' + q.d.from, 540, 1425); }
    else { x.fillStyle = '#fff'; x.font = '700 44px Manrope, sans-serif'; x.fillText(n ? n + (n === 1 ? ' friend' : ' friends') + ' so far. Add yours.' : 'Be the first to add a word.', 540, 1400); }
    var url = location.host + '/r?t=' + RS.id, py = 1600;
    cvRR(x, 80, py, 920, 120, 60); x.fillStyle = 'rgba(255,255,255,.06)'; x.fill(); x.strokeStyle = 'rgba(45,226,255,.5)'; x.lineWidth = 3; x.stroke();
    x.fillStyle = '#BFEFFF'; cvFit(x, url, '700 $px "JetBrains Mono", monospace', 40, 840); x.fillText(url, 540, py + 74);
    x.fillStyle = '#9DB2C2'; x.font = '600 34px Manrope, sans-serif'; x.fillText('or search', 540 - 150, 1810); x.fillStyle = '#fff'; x.font = '700 38px "JetBrains Mono", monospace'; x.fillText('“NewYear.games”', 540 + 120, 1812);
    x.textAlign = 'left';
    return cv;
  }
  var RCARD = null;
  function rCard(fresh) {
    FX('rcv');
    show('<div class="top"><button class="pill back" data-act="Rob" aria-label="Back">' + BACK + '</button><span class="label">Your recap card</span></div>' +
      '<h1 class="h1">' + (fresh ? 'Your recap<br><span class="cyan">is ready.</span>' : 'Send your<br><span class="cyan">card.</span>') + '</h1><p class="sub">Post it to your story or the group chat. Friends tap the link and add a word.</p>' +
      '<div class="glass cardbox"><div class="hl"></div><div class="center"><div class="spin" role="status" aria-label="Making your card" id="rcw"></div></div></div>' +
      '<div class="grow"></div><div class="dock"><button class="cta" data-act="Rshare">Share my card' + ARROW + '</button>' +
      '<div class="center" style="gap:6px;margin-top:8px"><button class="pill ghost" data-act="Rsave">Save image</button><button class="pill ghost" data-act="Rcopy">Copy link</button></div></div>');
    fontsReady().then(function () {
      var cv = rCanvas(); RCARD = cv; var w = $('#rcw'); if (!w) return;
      var im = d.createElement('img'); im.className = 'cardimg'; im.alt = RS.r.name + '’s ' + RY + ' recap card'; im.src = cv.toDataURL('image/png'); w.replaceWith(im);
    });
  }
  function rURL() { var u = location.origin + '/r?t=' + RS.id; return W.GFS && GFS.shareUrl ? GFS.shareUrl(u) : u; }
  function rShare() {
    var url = rURL(), txt = 'Sum up my ' + RY + ' in one word on NewYear.games ✨ ' + url;
    FX('rsh', 'card');
    (RCARD || rCanvas()).toBlob(function (bl) {
      var f = new File([bl], 'my-' + RY + '-recap.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f], text: txt }).catch(function () {}); return; }
      saveBlob(bl, f.name); copy(url, 'Card saved and link copied. Post the card, paste the link!');
    }, 'image/png');
  }
  function rRoute() {
    var id = qp('t');
    if (!id) return rStart();
    if (!/^[a-z0-9]{6,16}$/.test(id)) return gone();
    show('<div class="top">' + LOGO + '</div><h1 class="h1 sk" role="status">Loading<br><span class="cyan">the recap…</span></h1>'); stopTick();
    if (!W.GFS) return gone('Could not connect. Check your internet and reload.');
    rLoad(id).then(function () { RS.mine ? rOwner() : rFriend(); }).catch(function (e) { gone(e && (e.code === 'gone' || e.code === 'not_found') ? 'This recap link is wrong or was removed.' : 'Could not load this recap. Please reload.'); });
  }
  function rAct(a, t) {
    if (a === 'Rw') { RF.w = t.dataset.w; Array.prototype.forEach.call(APP.querySelectorAll('[data-act=Rw]'), function (c) { c.setAttribute('aria-checked', c === t); }); var er = $('#rer'); if (er) er.textContent = ''; return; }
    if (a === 'Rsend') return rSend();
    if (a === 'Rq') return rMake(ls('ny-from'), $('#rqer'), t);
    if (a === 'Rmake') return rMake(($('#rnm') || {}).value, $('#rser'), t);
    if (a === 'Rcard') return rCard();
    if (a === 'Rob') return rOwner();
    if (a === 'Rshare') return rShare();
    if (a === 'Rsave') { FX('rsh', 'save'); return (RCARD || rCanvas()).toBlob(function (bl) { saveBlob(bl, 'my-' + RY + '-recap.png'); toast('Saved. Post it to your story!'); }, 'image/png'); }
    if (a === 'Rcopy') { FX('rsh', 'copy'); return copy(rURL(), 'Link copied. Send it to your friends!'); }
    if (a === 'Rokey') { return GFS.rec.ownerKey(RG, RS.id).then(function (k) { copy(location.origin + '/r?t=' + RS.id + '#own=' + k, 'Owner link copied. Keep it private: it opens your recap on any phone.'); }).catch(function () { toast('Could not make an owner link. Try again.'); }); }
    if (a === 'Rdel') { if (!confirm('Delete your recap and every word inside? This cannot be undone.')) return; return GFS.rec.remove(RG, RS.id).then(function () { ls('ny-rc', myRecaps().filter(function (x) { return x.id !== RS.id; })); FX('del', 'r'); location.href = '/r'; }).catch(function () { toast('Could not delete. Try again.'); }); }
    if (a === 'Rreport') { if (confirm('Report this recap as abusive or spam?')) GFS.rec.report(RG, RS.id, 'abuse').then(function () { toast('Thanks. We will take a look.'); }).catch(function () { toast('Could not send the report.'); }); return; }
    if (a === 'Rnew') { FX('rxt', dev()); var nb = myRecaps()[0]; if (nb) { location.href = '/r?t=' + nb.id + '&card=1'; return; } return rMake(S.b.name, null, t); }
  }

  /* ---------------- router & events ---------------- */
  function route() {
    if (APP.dataset.view === 'bunch') {
      var id = qp('t');
      if (!id || !/^[a-z0-9]{6,16}$/.test(id)) return gone();
      show('<div class="top">' + LOGO + '</div><h1 class="h1 sk" role="status">Loading<br><span class="cyan">the grapes…</span></h1><div class="glass"><div class="hl"></div><div class="center">' + bunch(DEMO.map(function () { return { state: 'empty', off: 1 }; }), 58) + '</div></div>'); stopTick();
      if (!W.GFS) return gone('Could not connect. Check your internet and reload.');
      load(id).then(function () { S.mine ? owner() : friend(); }).catch(function (e) { gone(e && (e.code === 'gone' || e.code === 'not_found') ? '' : 'Could not load these grapes. Please reload.'); });
    } else if (APP.dataset.view === 'recap') rRoute();
    else if (APP.dataset.view === 'support') return;
    else home();
  }
  function gone(msg) {
    show('<div class="top">' + LOGO + '</div><h1 class="h1">' + (msg ? 'Hmm.' : 'These grapes<br><span class="cyan">are gone.</span>') + '</h1><p class="sub">' + esc(msg || 'The link may be wrong or the bunch was removed.') + '</p><div class="grow"></div><div class="dock"><a class="cta" href="/">Start my 12 grapes' + ARROW + '</a></div>');
  }
  function onClick(e) {
    var t = e.target.closest('[data-act],[data-res],[data-k],.gr'); if (!t || !APP.contains(t)) return;
    var a = t.dataset.act;
    if (a && /^R[a-z]/.test(a)) { e.preventDefault(); return rAct(a, t); }
    if (t.classList.contains('gr')) {
      var i = +t.dataset.i;
      if (R) return eat(i);
      if (APP.dataset.view !== 'bunch' || !S.b) return;
      if (!S.mine && !S.slots[i]) { F.m = i; return friend(); }
      if (S.slots[i]) { t.classList.remove('pop'); void t.offsetWidth; t.classList.add('pop'); toast(isNY() ? MF[i] + ' · from ' + S.slots[i].d.from : '🔒 ' + MF[i] + ' is sealed till midnight' + (S.mine ? ' · from ' + S.slots[i].d.from : '')); }
      return;
    }
    if (t.dataset.res) { var r = t.dataset.res, ix = C.res.indexOf(r); if (ix >= 0) C.res.splice(ix, 1); else { if (C.res.length >= 3) return toast('Pick up to 3'); C.res.push(r); } t.setAttribute('aria-pressed', ix < 0); return; }
    if (t.dataset.k) { F.k = t.dataset.k; $$('.opt').forEach(function (o) { o.setAttribute('aria-checked', o === t); }); var er = $('#er'); if (er) er.textContent = ''; return; }
    if (a === 'start') { e.preventDefault(); return create1(); }
    if (a === 'home') { e.preventDefault(); return home(); }
    if (a === 'own') { var bx = $('#ownb'); bx.hidden = false; var f = $('#ownf'); f.focus(); f.onkeydown = function (ev) { if (ev.key === 'Enter') addOwn(); }; return; }
    if (a === 'next1') { addOwn(true); return create2(); }
    if (a === 'c1') return create1();
    if (a === 'make') return make();
    if (a === 'send' || a === 'sharefr' || a === 'copy' || a === 'okey') { FX('sh', a); FX('sa' + a.slice(0, 4), dev()); if (a !== 'okey' && a !== 'sharefr') reshared(); }
    if (a === 'send' || a === 'sharefr') return share(sURL(S.id), a === 'send' ? 'Load one of my 12 grapes for ' + YEAR + ' on NewYear.games 🍇 Your wish stays sealed till midnight.' : 'Load one of ' + S.b.name + '’s 12 grapes for ' + YEAR + ' on NewYear.games 🍇');
    if (a === 'copy') return copy(sURL(S.id), 'Link copied. Paste it in your group chat!');
    if (a === 'okey') ls('ny-ok-' + S.id, 1);
    if (a === 'okey') { return GFS.rec.ownerKey(GAME, S.id).then(function (k) { copy(location.origin + '/g?t=' + S.id + '#own=' + k, 'Owner link copied. Keep it private: it opens your grapes on any phone.'); }).catch(function () { toast('Could not make an owner link. Try again.'); }); }
    if (a === 'w') return write();
    if (a === 'fv') return friend();
    if (a === 'seal') return seal();
    if (a === 'rush') return rush();
    if (a === 'skip' || a === 'rskip') { if (R) { clearTimeout(R.timer); R = null; } return result(); }
    if (a === 'again') { ls('ny-r-' + S.id, null); return rush(); }
    if (a === 'story') return story();
    if (a === 'card') return card();
    if (a === 'qmake') return qmake();
    if (a === 'ob') return owner();
    if (a === 'cshare') return cardShare();
    if (a === 'csave') { FX('sh', 'save'); FX('sasave', dev()); reshared(); return cardBlob(function (bl) { saveBlob(bl, 'my-12-grapes-' + YEAR + '.png'); toast('Saved. Post it to your story!'); }); }
    if (a === 'delb') { if (!confirm('Delete your 12 grapes and every wish inside? This cannot be undone.')) return; return GFS.rec.remove(GAME, S.id).then(function () { ls('ny-b', myBunches().filter(function (x) { return x.id !== S.id; })); FX('del', 'b'); location.href = '/'; }).catch(function () { toast('Could not delete. Try again.'); }); }
    if (a === 'delg') { if (!confirm('Delete your wish from ' + S.b.name + '’s grapes?')) return; return GFS.rec.remove(GR, S.myG).then(function () { try { localStorage.removeItem('ny-m-' + S.id); } catch (e) {} FX('del', 'g'); location.href = '/g?t=' + S.id; }).catch(function () { toast('Could not delete. Try again.'); }); }
    if (a === 'report') { if (confirm('Report these grapes as abusive or spam?')) GFS.rec.report(GAME, S.id, 'abuse').then(function () { toast('Thanks. We will take a look.'); }).catch(function () { toast('Could not send the report.'); }); return; }
    if (a === 'rm') { var g = S.slots[+t.dataset.i], en = g && S.entries[g.id]; if (!g || !confirm('Remove this wish from your bunch?')) return; (en ? GFS.rec.removeEntry(GAME, S.id, en) : Promise.resolve()).then(function () { S.slots[+t.dataset.i] = null; result(); toast('Removed.'); }).catch(function () { toast('Could not remove it. Try again.'); }); return; }
  }
  function addOwn(quiet) { var f = $('#ownf'); if (!f) return; var v = (f.value || '').trim(); if (!v) return; if (C.res.length >= 3) { if (!quiet) toast('Pick up to 3'); return; } C.res.push(v.slice(0, 40)); if (!quiet) { create1(true); var sc = $('.scr', APP); if (sc) sc.style.animation = 'none'; } }

  function boot() {
    sky();
    APP = $('#app'); if (!APP) return;
    defs();
    APP.addEventListener('click', onClick);
    var ic = $('.intro'); if (ic) ic.addEventListener('click', function (e) { if (e.target.closest('[data-act=start]')) { e.preventDefault(); create1(); } });
    route();
  }
  // public comments are rendered by the engine; mask rude words as they appear
  var RUDE = /\b(f+u+c+k+\w*|sh[i1]t\w*|b[i1]tch\w*|cunt\w*|d[i1]ck\w*|puss(y|ies)|wh[o0]re\w*|slut\w*|fag\w*|n[i1]gg\w*|retard\w*|kys)\b/gi;
  function cmask() { var b = $('[data-gf-comments]'); if (!b) return; b.querySelectorAll('[data-gf-c-name],[data-gf-c-text]').forEach(function (e) { var x = e.textContent, y = x.replace(RUDE, function (w) { return w.charAt(0) + w.slice(1).replace(/./g, '*'); }); if (x !== y) e.textContent = y; }); }
  function cmInit() { var b = $('[data-gf-comments]'); if (b && W.MutationObserver) { new MutationObserver(cmask).observe(b, { childList: true, subtree: true }); cmask(); } }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', cmInit); else cmInit();
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot); else boot();
})();
