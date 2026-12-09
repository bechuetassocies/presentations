/* Page Projets (FR /projets/, EN /en/projects/) — sélecteur Grille / Constellation, 09/12/2026.
   Le globe est servi par GitHub Pages (bechuetassocies/presentations/constellation) et chargé seulement au premier clic.
   Lien direct vers le globe : /projets/#constellation (ou /en/projects/#constellation). */
(function () {
  var en0 = /^\/en\//.test(location.pathname);
  var meta = document.querySelector('.bechu-page-intro .bechu-meta');
  if (meta && !meta.querySelector('.bpj-intro')) {
    meta.insertAdjacentHTML('beforeend', en0
      ? '<div class="bpj-intro"><p class="l1">Urban planning, housing, offices, public facilities, historic monuments.</p><p class="l2">Cross-disciplinary expertise serving every project</p></div>'
      : '<div class="bpj-intro"><p class="l1">Urbanisme, logement, tertiaire, équipement, monuments historiques.</p><p class="l2">Une expertise transversale au service de chaque projet</p></div>');
  }
  var rc = document.querySelector('.bechu-results-count');
  var grid = document.getElementById('bechu-grid');
  if (!rc || !grid || document.querySelector('.bp-tools')) return;

  var en = /^\/en\//.test(location.pathname);
  var T = en
    ? { g: 'Grid', c: 'Constellation', fs: 'Full screen', lab: "The agency's projects since 1950, in France and worldwide", tt: 'Constellation of projects', grp: 'Display' }
    : { g: 'Grille', c: 'Constellation', fs: 'Plein écran', lab: "Les projets de l'agence depuis 1950, en France et dans le monde", tt: 'Constellation des projets', grp: 'Affichage' };
  var SRC = 'https://bechuetassocies.github.io/presentations/constellation/';
  var VER = '20261209c'; // à changer à chaque mise à jour du globe sur GitHub (évite le cache)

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
  rc.appendChild(box);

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
    frame.src = SRC + '?v=' + VER + '&embed&site=' + encodeURIComponent(location.origin) + (en ? '&lang=en' : '');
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
  window.addEventListener('resize', function () { size(); sendPad(); });
  window.addEventListener('hashchange', function () { show(location.hash === '#constellation' ? 'constellation' : 'grille', true); });
  if (location.hash === '#constellation') show('constellation', true);
})();
