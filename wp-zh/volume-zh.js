/* Volume ABC — version chinoise (/zh/), 09/12/2026. Polices chinoises hébergées dans la médiathèque (sous-ensembles, voir wp-zh/fonts du dépôt).
   Pages chinoises sous /zh/ (fiches : /zh/projects/<même identifiant>/).
   ZH = pages chinoises qui existent : ajouter chaque nouvelle page ici. */
(function () {
  var ZHPROJ = ['inspire', 'olympia-backstages', 'cafe-richelieu-louvre', 'ducasse-sur-seine', 'boutique-chateau-de-versailles', 'ducasse-baccarat', '500-villas-hangzhou', 'chateau-de-chengdu', 'villa-privee-en-crete', 'appartement-prive-neuilly', '2-rue-lamennais', 'residence-etudiante-ivry-gagarine', 'appartement-prive-paris-4', 'appartement-art-deco', 'ducasse-baccarat-bar-midi-minuit', 'le-restaurant-le-jardin-ducasse-baccarat', 'mondo', 'food-court-de-mondo', 'appartement-prive-paris-16', 'la-mondiale', 'galaxie-vendome', 'vendome-cambon-capucines', 'hotel-genovese', '11-23-rue-dalsace', '100-champs-elysees', 'chateaudun-taitbout', 'godot-de-mauroy', 'ordre-des-architectes', 'spallis', 'scribe-opera', 'scribe-mathurins', 'villa-privee-paros', 'cite-bergere', 'sereinis', 'lisbonne-murillo', 'bureaux-ileo', '134-haussmann', 'kendal-rivoli', 'olivier-de-serres', 'intown', 'bureaux-de-direction', 'hotel-marriott-le-bourget', 'tour-d2', 'domaine-les-pins', 'akrame', 'anjou', 'tilsitt', 'le-ruban-bleu', 'theatre-de-puteaux', 'le-grand-cafe-dorleans', 'lolympia', 'parcours-marin-miramar-la-cigale', 'le-cafe-jacques', 'elis-b-puteaux', 'residence-prieure', 'econocom-showroom', 'le-new-corner', 'hotel-nicolai', 'bureau-rue-de-penthievre', 'ecole-culinaire-royal-mansour', 'sceaux', 'appartement-prive-faubourg', 'oberkampf-amelot', 'food-court-dequilis', 'les-3-baudets', '7-iena', 'one', '123-grenelle', 'csu-de-puteaux', 'the-place', 'ecole-jacotot', 'l-imagigraphe', 'ecole-jean-de-la-fontaine', 'ludotheque', 'equilis', 'soju-bar', 'boutique-escada', 'winesitting', 'ducasse-in-alula', 'pavillon-dauphine', 'hotel-miramar-la-cigale', 'pavillon-gabriel', 'riviera-marriott-la-porte-de-monaco', 'hotel-particulier-paris-16', 'appartement-prive-paris-7', 'appartement-prive-paris', 'hotel-christopher', 'food-court-one', 'la-petite-venise', 'appartements-a-arzon', 'upside', 'ville-d-avray', 'lorenz-baumer', 'renaudes', 'les-ombres', '7-vendome', 'centre-international-de-conferences'];
  /* ZHREG = articles Regards traduits (les 10 plus récents) */
  var ZHREG = ['ducasse-baccarat-dans-le-figaro', 'equilis-dans-batinfo', 'equilis-dans-office-et-culture', 'ducasse-baccarat-dans-muuuz', 'premier-prix-du-prix-de-versailles', 'le-jardin-ducasse-baccarat-a-paris', 'ducasse-baccarat-dans-elle-decor', 'ducasse-baccarat-dans-le-point', 'sinspirer-du-monde-du-vivant-le-monde-du-biomimetisme', 'zoom-sur-le-projet-a-ville-davray'];
  var ZH = ['/zh/', '/zh/projects/', '/zh/studio/', '/zh/contact/', '/zh/regards/'].concat(ZHPROJ.map(function (s) { return '/zh/projects/' + s + '/'; })).concat(ZHREG.map(function (s) { return '/zh/regards/' + s + '/'; }));
  var TXT = {
    'Projets': '项目', 'Atelier': '工坊', 'Le studio': '工作室', 'Regards': '观点', 'Contact': '联系',
    'Explorer': '浏览', 'Mentions légales': '法律声明', 'Suivre': '关注',
    'Architecture d’intérieur & design, depuis 35 ans.': '室内建筑与设计，35 年匠心。',
    'Agence-sœur de': '姊妹事务所：', 'Bechu & Associés': '贝叙联合设计（Bechu & Associés）'
  };
  var p = location.pathname;
  var isZH = /^\/zh(\/|$)/.test(p), isEN = /^\/en(\/|$)/.test(p);
  function toZH(path) {
    var m;
    if (path === '/' || path === '/en/') return '/zh/';
    if ((m = path.match(/^\/(?:en\/)?(?:projets|projects)\/([^\/]+)\/?$/))) return '/zh/projects/' + m[1] + '/';
    if (/^\/(?:en\/)?(?:projets|projects)\/?$/.test(path)) return '/zh/projects/';
    if (/^\/(?:le-studio|en\/studio)\/?$/.test(path)) return '/zh/studio/';
    if (/^\/(?:en\/)?contact\/?$/.test(path)) return '/zh/contact/';
    if (/^\/(?:en\/)?regards\/?$/.test(path)) return '/zh/regards/';
    if ((m = path.match(/^\/(?:en\/regards\/)?([^\/]+)\/?$/)) && ZHREG.indexOf(m[1]) >= 0) return '/zh/regards/' + m[1] + '/';
    return null;
  }
  function fromZH(path, lang) {
    var m, en = lang === 'en';
    if (path === '/zh/' || path === '/zh') return en ? '/en/' : '/';
    if ((m = path.match(/^\/zh\/projects\/([^\/]+)\/?$/))) return (en ? '/en/projects/' : '/projets/') + m[1] + '/';
    if (/^\/zh\/projects\/?$/.test(path)) return en ? '/en/projects/' : '/projets/';
    if (/^\/zh\/studio\/?$/.test(path)) return en ? '/en/studio/' : '/le-studio/';
    if (/^\/zh\/contact\/?$/.test(path)) return en ? '/en/contact/' : '/contact/';
    if ((m = path.match(/^\/zh\/regards\/([^\/]+)\/?$/))) return (en ? '/en/regards/' : '/') + m[1] + '/';
    if (/^\/zh\/regards\/?$/.test(path)) return en ? '/en/regards/' : '/regards/';
    return en ? '/en/' : '/';
  }
  function has(path) { return ZH.indexOf(path) >= 0; }

  function run() {
    if (isZH) {
      document.documentElement.lang = 'zh-Hans';
      var U = '/wp-content/uploads/2026/12/';
      var ff = document.createElement('style');
      ff.textContent = '@font-face{font-family:"Noto Sans SC";src:url(' + U + 'noto-sans-sc-regular-v2.woff2) format("woff2");font-weight:100 450;font-display:swap}' +
        '@font-face{font-family:"Noto Sans SC";src:url(' + U + 'noto-sans-sc-medium-v2.woff2) format("woff2");font-weight:451 900;font-display:swap}' +
        '@font-face{font-family:"LXGW WenKai";src:url(' + U + 'lxgw-wenkai-gb-medium-v2.woff2) format("woff2");font-weight:100 900;font-display:swap}';
      document.head.appendChild(ff);
      /* l'accent Garamond italique devient LXGW WenKai (楷体) */
      document.querySelectorAll('body *').forEach(function (el) {
        if (/EB Garamond/i.test(getComputedStyle(el).fontFamily)) el.classList.add('zh-acc');
      });
      var st = document.createElement('style');
      st.textContent =
        'body.v-zh *:not(.zh-acc){font-family:Altform,"Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif!important}' +
        'body.v-zh .zh-acc,body.v-zh .zh-acc *{font-family:"LXGW WenKai","Noto Serif SC",serif!important;font-style:normal!important;font-weight:700!important}' +
        'body.v-zh p{line-height:1.95;letter-spacing:.02em}' +
        'body.v-zh h1,body.v-zh h2,body.v-zh h3{letter-spacing:.06em;font-weight:500!important;text-wrap:balance}' +
        'body.v-zh .zh-acc{text-wrap:balance}' +
        '.v-lang a span{font-size:inherit}';
      document.head.appendChild(st);
      document.body.classList.add('v-zh');
      /* menu et pied de page */
      var nodes = [];
      document.querySelectorAll('header, footer, #site-navigation, .site-footer, .v-foot').forEach(function (s) {
        var w = document.createTreeWalker(s, NodeFilter.SHOW_TEXT, null), n; while ((n = w.nextNode())) nodes.push(n);
      });
      nodes.forEach(function (n) { var t = n.nodeValue.trim(); if (TXT[t]) n.nodeValue = n.nodeValue.replace(t, TXT[t]); });
      document.querySelectorAll('header a[href], footer a[href], #site-navigation a[href], .v-foot a[href]').forEach(function (a) {
        if (a.closest('.v-lang')) return;
        var h = a.getAttribute('href'), m = h.match(/^(https?:\/\/[^\/]+)?(\/[^?#]*)$/);
        if (!m || (m[1] && m[1].indexOf(location.host) < 0)) return;
        var z = toZH(m[2]); if (z && has(z)) a.setAttribute('href', z);
      });
      var logo = document.querySelector('.site-branding a[rel="home"], header a[rel="home"]'); if (logo) { logo.setAttribute('href', '/zh/'); logo.setAttribute('aria-label', 'Volume abc，首页'); }
    }
    /* sélecteur de langue : FR / EN / 中文 */
    var li = document.querySelector('.v-lang');
    var here = isZH ? p : toZH(p);
    if (li && (isZH || (here && has(here)))) {
      var fr = isZH ? fromZH(p, 'fr') : (isEN ? null : p), en = isZH ? fromZH(p, 'en') : (isEN ? p : null);
      var a = li.querySelector('a'); var frHref = fr || (a && !isEN ? p : a.getAttribute('href')); var enHref = en || (a ? a.getAttribute('href') : '/en/');
      if (!isZH && isEN) { frHref = a.getAttribute('href'); enHref = p; }
      li.innerHTML = '<a href="' + frHref + '" hreflang="fr" lang="fr"><span' + (!isZH && !isEN ? ' aria-current="true"' : '') + '>FR</span></a> / ' +
        '<a href="' + enHref + '" hreflang="en" lang="en"><span' + (isEN ? ' aria-current="true"' : '') + '>EN</span></a> / ' +
        '<a href="' + (isZH ? p : here) + '" hreflang="zh-Hans" lang="zh-Hans"><span' + (isZH ? ' aria-current="true"' : '') + '>中文</span></a>';
      var s2 = document.createElement('style'); s2.textContent = '.v-lang{white-space:nowrap}.v-lang a{display:inline;padding:0!important}'; document.head.appendChild(s2);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(run, 0); });
  else setTimeout(run, 0);
})();
