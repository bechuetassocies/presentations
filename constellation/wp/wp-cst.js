/* Page Projets (FR /projets/, EN /en/projects/, ZH /zh/projects/) — sélecteur Grille / Constellation, 09/12/2026.
   Le globe est hébergé dans la médiathèque du site (fichiers « cst1209-… » dans /wp-content/uploads/2026/12/),
   ce qui le rend accessible depuis la Chine ; il est chargé seulement au premier clic. Secours : GitHub Pages.
   Mise à jour du globe : téléverser de nouvelles copies avec un nouveau préfixe et changer MED ci-dessous.
   Lien direct vers le globe : /projets/#constellation (ou /en/projects/#constellation, /zh/projects/#constellation). */
(function () {
  var meta = document.querySelector('.bechu-page-intro .bechu-meta');
  var rc = document.querySelector('.bechu-results-count');
  var grid = document.getElementById('bechu-grid');
  if (!rc || !grid || document.querySelector('.bp-tools')) return;

  var en = /^\/en\//.test(location.pathname), zh = /^\/zh\//.test(location.pathname);
  var T = zh
    ? { g: '网格', c: '星座', fs: '全屏', lab: '事务所自 1950 年以来在法国及世界各地的项目', tt: '项目星座', grp: '显示方式' }
    : en
    ? { g: 'Grid', c: 'Constellation', fs: 'Full screen', lab: "The agency's projects since 1950, in France and worldwide", tt: 'Constellation of projects', grp: 'Display' }
    : { g: 'Grille', c: 'Constellation', fs: 'Plein écran', lab: "Les projets de l'agence depuis 1950, en France et dans le monde", tt: 'Constellation des projets', grp: 'Affichage' };
  var SRC = 'https://bechuetassocies.github.io/presentations/constellation/';
  var VER = '20261209c'; // secours GitHub : à changer à chaque mise à jour du globe sur GitHub (évite le cache)
  var MED = '/wp-content/uploads/2026/12/cst1209-'; // copies du globe dans la médiathèque
  var NOTO = '/wp-content/uploads/2026/12/noto-sans-sc-regular-v2.woff2';
  function unb64(t) { var s = atob(t.slice(t.indexOf('\n') + 1)), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new TextDecoder('utf-8').decode(u); }
  function txt(u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error(u); return r.text(); }); }
  function load(f) {
    var qs = 'embed&site=' + encodeURIComponent(location.origin) + (en ? '&lang=en' : zh ? '&lang=zh' : '');
    Promise.all([txt(MED + 'index.txt'), txt(MED + 'd3.txt')]).then(function (r) {
      var h = unb64(r[0]), d3s = unb64(r[1]), A = { noto: NOTO };
      ['data', 'archives', 'data-zh', 'archives-zh', 'world-land', 'world-borders', 'land-eu10', 'deps', 'idf', 'countries-lab'].forEach(function (k) { A[k + '.json'] = MED + k + '.txt'; });
      h = h.replace(/url\(fonts\/Altform-(Light|Regular|Bold)\.woff2\)/g, function (m, w) { return 'url(' + MED + 'Altform-' + w + '.woff2)'; })
        .replace('url(fonts/IBMPlexMono-Light.ttf) format("truetype")', function () { return 'url(' + MED + 'IBMPlexMono-Light.woff2) format("woff2")'; })
        .replace('src="symbole-blanc.png"', function () { return 'src="' + MED + 'symbole-blanc.png"'; })
        .replace('<script src="d3.min.js"><' + '/script>', function () {
          return '<script>window.CST_QS=' + JSON.stringify(qs) + ';window.CST_ASSETS=' + JSON.stringify(A) + ';<\/script><script>' + d3s.replace(/<\/script/gi, '<\\/script') + '<\/script>';
        });
      f.srcdoc = h;
    }).catch(function () { f.src = SRC + '?v=' + VER + '&' + qs; });
  }

  var lab = document.createElement('span');
  lab.className = 'bp-cst-lab';
  lab.textContent = T.lab;
  rc.insertBefore(lab, rc.firstElementChild ? rc.firstElementChild.nextSibling : null);

  var box = document.createElement('span');
  box.className = 'bp-tools';
  box.innerHTML =
    '<button type="button" class="bp-fs">' + T.fs + '</button>' +
    '<span class="bp-view" role="group" aria-label="' + T.grp + '">' +
    '<button type="button" data-v="grille" aria-pressed="true">' + T.g + '</button>' +
    '<button type="button" data-v="constellation" aria-pressed="false"><i aria-hidden="true"></i>' + T.c + '</button>' +
    '</span>';
  // Sélecteur placé dans l'en-tête, à côté du titre « Projets » (validé le 09/12), aligné à droite sur la grille
  if (meta) { meta.classList.add('bp-meta'); meta.appendChild(box); } else rc.appendChild(box);
  function align() {
    if (!meta) return;
    box.style.marginRight = '0px';
    if (window.innerWidth <= 700) return;
    var r = rc.getBoundingClientRect(), cs = getComputedStyle(rc);
    var right = r.right - (parseFloat(cs.paddingRight) || 0);
    box.style.marginRight = -(right - box.getBoundingClientRect().right) + 'px';
  }
  align();

  var band = null, frame = null;
  function adm() { var a = document.getElementById('wpadminbar'); return a ? a.offsetHeight : 0; }
  function pads() {
    var cs = getComputedStyle(rc);
    return { l: parseFloat(cs.paddingLeft) || 0, r: parseFloat(cs.paddingRight) || 0 };
  }
  function sendPad() {
    if (!frame || !frame.contentWindow) return;
    var p = pads();
    frame.contentWindow.postMessage({ cst: 'pad', l: p.l, r: p.r }, '*');
  }
  function size() {
    if (!band) return;
    var h = window.innerHeight - adm() - rc.offsetHeight - 24;
    band.style.height = Math.max(520, h) + 'px';
  }
  function build() {
    band = document.createElement('div');
    band.className = 'bp-band';
    frame = document.createElement('iframe');
    frame.title = T.tt;
    frame.setAttribute('allow', 'fullscreen');
    load(frame);
    frame.addEventListener('load', function () { sendPad(); setTimeout(sendPad, 600); setTimeout(sendPad, 2000); });
    band.appendChild(frame);
    grid.parentNode.insertBefore(band, grid);
    size();
  }
  function show(v, scroll) {
    var c = v === 'constellation';
    document.body.classList.toggle('bp-cst', c);
    var bs = box.querySelectorAll('.bp-view button');
    for (var i = 0; i < bs.length; i++) bs[i].setAttribute('aria-pressed', String(bs[i].getAttribute('data-v') === v));
    if (c && !band) build();
    if (band) band.style.display = c ? '' : 'none';
    try { history.replaceState(null, '', c ? '#constellation' : location.pathname + location.search); } catch (e) {}
    if (c) {
      size(); sendPad();
      if (scroll) {
        var y = rc.getBoundingClientRect().top + window.scrollY - adm();
        window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
      }
    }
  }

  box.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.classList.contains('bp-fs')) {
      if (band && band.requestFullscreen) band.requestFullscreen().catch(function () {});
      return;
    }
    show(b.getAttribute('data-v'), true);
  });
  window.addEventListener('resize', function () { align(); size(); sendPad(); });
  window.addEventListener('hashchange', function () { show(location.hash === '#constellation' ? 'constellation' : 'grille', true); });
  if (location.hash === '#constellation') show('constellation', true);
})();
