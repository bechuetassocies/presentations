/* Bechu & Associés — version chinoise (/zh/), 09/12/2026. Polices chinoises hébergées dans la médiathèque (sous-ensembles, voir wp-zh/fonts du dépôt).
   Pages chinoises sous /zh/ (fiches : /zh/projects/<même identifiant>/).
   ZHF = fiches projets traduites : ajouter chaque nouvelle fiche ici.
   Dans la grille chinoise, une fiche non traduite renvoie vers sa version anglaise. */
(function () {
  var ZHF = ['inspire", "chateau-de-chengdu", "paris-impression", "amenagement-urbain-de-pingyao", "celap-university", "asari", "trudaine", "tour-d2", "ville-davray", "lycee-francais-de-moscou", "stade-al-shaab-le-corbusier", "cite-internationale-des-art-et-metiers", "lamentin", "empreinte", "la-nuque-de-lelephant-qingdao", "climate-city", "osez-josephine", "alliance-healthcare", "residence-wadi-hills", "estran", "perm-arts-towers", "hotel-de-pourtales", "quartier-edouard-vii", "ileo", "grand-stade-doujda", "hotel-haute-isle", "ile-seguin", "extension-en-mer", "expo-2025-ekaterinburg", "universite-mohammed-vi-polytechnique-de-laayoune", "ferme-algale", "hotel-thalasso-5-etoiles", "tour-testimonio", "oasis-urbaine", "coeur-boise", "faculte-de-medecine-mohammed-vi-de-laayoune", "royal-mansour-academy", "le-hub", "logements-a-istanbul", "moulins-soufflet", "philosophia", "residence-lecourbe", "amiter", "ecoquartier-du-heyritz", "neo-veo", "toul", "ecoquartier-de-coustayrac", "renaude", "upside", "impasse-marie-blanche", "le-new-corner", "quartier-saint-lazare", "republique-aubervilliers", "la-cartoucherie", "karma", "residences-miramar", "hotel-miramar-la-cigale", "nice-meridia", "domaine-des-pins", "11-23-rue-dalsace", "pavillon-gabriel", "pavillon-dauphine", "intown", "lisbonne-murillo", "vendome-cambon-capucines", "123-grenelle", "chateau-de-bercheres", "les-halles-de-montrouge", "skolkovo-innovation-center-district-11", "the-place", "les-mercuriales", "sways", "hotel-dieu-de-marseille", "usine-plastic-omnium", "sceaux", "cite-bergere", "campus-de-lism-dakar", "ecole-sainte-marie-de-neuilly", "clos-saint-louis", "equilis", "gare-lisch", "le-cirque-dhiver", "cigv", "mondo", "hunnu-city'];
  /* ZHR = articles Regards traduits (les 10 plus récents) */
  var ZHR = ['opal-habiter-notre-troisieme-peau", "agence-de-lannee-architecture-masterprize-2026", "manifeste-fondation-palladio-90-pour-cent", "premiere-pierre-residence-embleme-cartoucherie", "de-steria-a-equilis", "hunnu-city-oulan-bator", "bas-carbone-indispensable-non-suffisant", "inspire-trophees-construction-2026", "les-echos-14-rue-bergere", "sibca-2026-grand-palais'];
  var ZHP = ['/zh/', '/zh/projects/', '/zh/agency/', '/zh/contact/', '/zh/volume-abc/', '/zh/regards/'];
  var p = location.pathname;
  var isZH = /^\/zh(\/|$)/.test(p), isEN = /^\/en(\/|$)/.test(p);
  function slugOf(path) { var m = path.match(/^\/(?:en\/)?(?:projets|projects)\/([^\/]+)\/?$/); return m ? m[1] : null; }
  function toZH(path) {
    var s = slugOf(path);
    if (s) return ZHF.indexOf(s) >= 0 ? '/zh/projects/' + s + '/' : null;
    if (path === '/' || path === '/en/') return '/zh/';
    if (/^\/(?:projets|en\/projects)\/?$/.test(path)) return '/zh/projects/';
    if (/^\/(?:agence|en\/agency)\/?$/.test(path)) return '/zh/agency/';
    if (/^\/(?:en\/)?contact\/?$/.test(path)) return '/zh/contact/';
    if (/^\/(?:en\/)?volume-abc\/?$/.test(path)) return '/zh/volume-abc/';
    if (/^\/(?:en\/)?regards\/?$/.test(path)) return '/zh/regards/';
    var r = path.match(/^\/(?:en\/)?regards\/([^\/]+)\/?$/);
    if (r) return ZHR.indexOf(r[1]) >= 0 ? '/zh/regards/' + r[1] + '/' : null;
    return null;
  }
  function fromZH(path, en) {
    var m;
    if (/^\/zh\/?$/.test(path)) return en ? '/en/' : '/';
    if ((m = path.match(/^\/zh\/projects\/([^\/]+)\/?$/))) return (en ? '/en/projects/' : '/projets/') + m[1] + '/';
    if (/^\/zh\/projects\/?$/.test(path)) return en ? '/en/projects/' : '/projets/';
    if (/^\/zh\/agency\/?$/.test(path)) return en ? '/en/agency/' : '/agence/';
    if (/^\/zh\/contact\/?$/.test(path)) return en ? '/en/contact/' : '/contact/';
    if (/^\/zh\/volume-abc\/?$/.test(path)) return en ? '/en/volume-abc/' : '/volume-abc/';
    if ((m = path.match(/^\/zh\/regards\/([^\/]+)\/?$/))) return (en ? '/en/regards/' : '/regards/') + m[1] + '/';
    if (/^\/zh\/regards\/?$/.test(path)) return en ? '/en/regards/' : '/regards/';
    return en ? '/en/' : '/';
  }
  var UI = {
    'Agence': '事务所', 'Projets': '项目', 'Regards': '观点', 'Contact': '联系', 'Menu': '菜单', 'Mentions légales': '法律声明',
    'Siège': '总部', 'Suivre': '关注', 'Actualités': '新闻', 'Fermer': '关闭',
    'Architecture, urbanisme et patrimoine depuis 1902.': '自 1902 年起，深耕建筑、城市规划与遗产保护。',
    'Tous les projets': '全部项目', 'Logement': '住宅', 'Tertiaire': '办公', 'Équipement': '公共设施', 'Patrimoine': '遗产保护',
    'Urbanisme': '城市规划', 'Architecture': '建筑', 'Rénovation': '改造', 'Mixtes': '混合功能', 'Éco-exemplaires': '生态示范',
    'Biomimétisme': '仿生设计', 'Livré': '已建成', 'En cours': '在建', 'Concours': '竞赛', 'Effacer les filtres': '清除筛选',
    'Ordre libre': '精选排序', 'Plus récent': '最新', 'Plus ancien': '最早', 'projets affichés': '个项目', 'projet affiché': '个项目',
    'Filtrer': '筛选', 'Typologie': '类型', 'Statut': '状态', 'Décennie': '年代', 'Géographie': '地区', 'Tri': '排序',
    'Toutes': '全部', 'Tous': '全部', 'Tout': '全部', 'Europe': '欧洲', 'Asie': '亚洲', 'Afrique': '非洲', 'Moyen-Orient': '中东',
    'Amériques': '美洲', 'France': '法国', 'International': '国际', 'Continents': '各大洲', 'Réalisations France': '法国项目',
    'Directrice administrative et financière': '行政与财务总监', 'Architecte, directeur de projets et directeur technique': '建筑师、项目总监兼技术总监',
    'Directeur de projets': '项目总监', 'Architecte, directeur de chantier': '建筑师、工地总监', 'Directrice de chantier': '工地总监',
    'Architecte, chef de projets': '建筑师、项目负责人', 'Architecte chargé de projet, responsable du pôle 3D': '项目建筑师、三维部门负责人',
    'Architecte chargé de projet': '项目建筑师', 'Architecte chargée de projet': '项目建筑师', 'Architecte': '建筑师',
    'Directrice de la communication': '传播总监', 'Responsable IT, DSI': 'IT 负责人、信息系统总监', 'Assistante de direction': '总经理助理',
    'Assistant technique': '技术助理', 'Trophées de la construction': '建筑奖杯（Trophées de la Construction）',
    'Grille': '网格', 'Constellation': '星图', 'Plein écran': '全屏',
    'Les projets de l’agence depuis 1950, en France et dans le monde': '1950 年以来事务所在法国与世界各地的项目',
    "Les projets de l'agence depuis 1950, en France et dans le monde": '1950 年以来事务所在法国与世界各地的项目',
    /* titres et lieux de la grille */
    'Cité internationale de la gastronomie et du vin': '国际美食与葡萄酒城', 'Campus de l’ISM Dakar': '达喀尔 ISM 大学校园',
    'Usine OPmobility': 'OPmobility 工厂', 'CELAP – China Executive Leadership Academy Pudong': '中国浦东干部学院（CELAP）',
    'Gare Lisch': '利什火车站', 'Hôtel-Dieu de Marseille': '马赛主宫医院', 'Skolkovo Innovation Center – District 11': '斯科尔科沃创新中心 · 第 11 区',
    'Les Halles de Montrouge': '蒙鲁日市场', 'Château de Berchères': '贝尔谢尔城堡', 'Château de Chengdu': '成都城堡', 'Hunnu City': 'Hunnu新城', 'Tour D2': 'D2 大厦',
    'Écoquartier du Heyritz': '埃里茨生态街区', '11-23 rue d’Alsace': '阿尔萨斯街 11-23 号', 'Domaine des Pins': '松林庄园',
    'Cirque d’Hiver': '冬季马戏团剧场', 'Résidences Miramar': 'Miramar 公寓', 'Hotel Miramar la Cigale': 'Miramar La Cigale 酒店',
    'École Sainte-Marie de Neuilly': '讷伊圣玛丽学校', 'Quartier Saint-Lazare': '圣拉扎尔街区', 'Ville d’Avray': '阿夫赖城',
    'Aménagement urbain de Pingyao': '平遥城市规划', 'Quartier Édouard VII': '爱德华七世街区', 'Écoquartier de Coustayrac': '库斯泰拉克生态街区',
    'Impasse Marie-Blanche': '玛丽-布朗什巷', 'Logements à Istanbul': '伊斯坦布尔住宅', 'Grand stade d’Oujda': '乌杰达大型体育场',
    'Résidence Lecourbe': '勒库尔布公寓', 'Moulins Soufflet': 'Soufflet 磨坊', 'Faculté de médecine Mohammed VI de Laâyoune': '阿尤恩穆罕默德六世医学院',
    'Tour Testimonio': 'Testimonio 大厦', 'Ferme Algale': '藻类农场', 'Université Mohammed VI Polytechnique de Laâyoune': '阿尤恩穆罕默德六世理工大学',
    'Expo 2025 – Ekaterinburg': '2025 叶卡捷琳堡世博会', 'Extension en mer': '摩纳哥填海扩建', 'Hôtel Haute-Isle': 'Haute-Isle 酒店',
    'Hôtel de Pourtales': '普塔莱斯府邸', 'Île Seguin': '塞甘岛', 'Résidence Wadi Hills': 'Wadi Hills 住宅',
    'Stade al Shaab le corbusier': '巴格达勒·柯布西耶体育馆', 'Lycée Français de Moscou': '莫斯科法国高中',
    'Puteaux · La Défense': '皮托 · 拉德芳斯', 'Dijon': '第戎', 'Saint-Germain-en-Laye': '圣日耳曼昂莱', 'Khosig Valley · Mongolie': 'Khosig Valley · 蒙古',
    'Issy-les-Moulineaux': '伊西莱穆利诺', 'Paris': '巴黎', 'Dakar · Sénégal': '达喀尔 · 塞内加尔', 'Lachelle': '拉谢勒', 'Toulouse': '图卢兹',
    'Laâyoune · Maroc': '阿尤恩 · 摩洛哥', 'Pudong · Chine': '浦东 · 中国', 'Asnières-sur-Seine': '塞纳河畔阿涅尔', 'Marseille': '马赛',
    'Bagnolet': '巴尼奥莱', 'Sceaux': '索镇', 'Montrouge': '蒙鲁日', 'Skolkovo · Russie': '斯科尔科沃 · 俄罗斯', 'Chengdu · Chine': '成都 · 中国',
    'La Défense': '拉德芳斯', 'Strasbourg': '斯特拉斯堡', 'Nice': '尼斯', 'Aubervilliers': '欧贝维利耶', 'Arzon': '阿尔宗', 'Neuilly': '讷伊',
    'Rueil Malmaison': '吕埃-马尔迈松', "Ville d'Avray": '阿夫赖城', 'Pingyao · Chine': '平遥 · 中国', 'Paris 9°': '巴黎第九区', 'Nanterre': '楠泰尔',
    'Pibrac': '皮布拉克', 'Vélizy-Villacoublay': '韦利济-维拉库布莱', 'Beziers': '贝济耶', 'Istanbul · Turquie': '伊斯坦布尔 · 土耳其',
    'Saint Denis': '圣但尼', 'Oujda · Maroc': '乌杰达 · 摩洛哥', 'Corbeil-Essonnes': '科尔贝-埃松', 'Chaville': '沙维尔',
    'Principauté de Monaco': '摩纳哥公国', 'Ekaterinbourg · Russie': '叶卡捷琳堡 · 俄罗斯', 'Perm · Russie': '彼尔姆 · 俄罗斯',
    'Billancourt': '比扬古', 'Ile Seguin': '塞甘岛', 'Biarritz': '比亚里茨', 'Beyrouth · Liban': '贝鲁特 · 黎巴嫩', 'Gennevilliers': '热讷维利耶',
    'Le Lamentin': '拉芒坦', 'Shanghai · Chine': '上海 · 中国', 'Suzhou · Chine': '苏州 · 中国', 'Bagdad': '巴格达', 'Moscou · Russie': '莫斯科 · 俄罗斯'
  };
  var ATTR = { 'Rechercher un projet…': '搜索项目…', 'Projet, client, ville, programme…': '项目、业主、城市、功能…' };

  function tr(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, list = [];
    while ((n = w.nextNode())) list.push(n);
    list.forEach(function (n) { var t = n.nodeValue.trim(); if (t && UI[t]) n.nodeValue = n.nodeValue.replace(t, UI[t]); });
    root.querySelectorAll && root.querySelectorAll('[placeholder],[aria-label],[title]').forEach(function (e) {
      ['placeholder', 'aria-label', 'title'].forEach(function (a) { var v = e.getAttribute(a); if (v && (ATTR[v] || UI[v])) e.setAttribute(a, ATTR[v] || UI[v]); });
    });
  }
  function fixLinks(root) {
    root.querySelectorAll('a[href]').forEach(function (a) {
      if (a.closest('.b-lang, .b-zh-lang') || a.hasAttribute('hreflang')) return;
      var h = a.getAttribute('href'), m = h.match(/^(https?:\/\/[^\/]+)?(\/[^?#]*)([?#].*)?$/);
      if (!m || (m[1] && m[1].indexOf(location.host) < 0)) return;
      var path = m[2], z = toZH(path), s = slugOf(path);
      if (z) a.setAttribute('href', z + (m[3] || ''));
      else if (s && !/^\/en\//.test(path)) a.setAttribute('href', '/en/projects/' + s + '/');
      else { var rr = path.match(/^\/regards\/([^\/]+)\/?$/); if (rr) a.setAttribute('href', '/en/regards/' + rr[1] + '/'); }
    });
  }
  var LS = document.createElement('style'); LS.textContent = '.b-lang{white-space:nowrap}.b-lang a{display:inline!important;padding-left:0!important;padding-right:0!important}' +
    '@media (max-width:768px){html body .main-navigation.toggled .main-nav ul li.b-lang{font-size:12px!important;line-height:1.4!important}' +
    'html body .main-navigation.toggled .main-nav ul li.b-lang>a.b-l{display:inline-block!important;font-size:12px!important;line-height:1.4!important;letter-spacing:.22em!important;font-weight:400!important;font-style:normal!important;padding:10px 0!important;color:#1B1B1B!important;opacity:1!important;border:0!important;text-decoration:none!important;box-shadow:none!important}' +
    'html body .main-navigation.toggled .main-nav ul li.b-lang>a.b-l span{font-style:normal!important;border:0!important;box-shadow:none!important;text-decoration:none!important;background:none!important}' +
    'html body .main-navigation.toggled .main-nav ul li.b-lang>a.b-l::before,html body .main-navigation.toggled .main-nav ul li.b-lang>a.b-l::after{content:none!important;display:none!important}' +
    'html body .main-navigation.toggled .main-nav ul li.b-lang>a.b-l *{display:inline!important}' +
    'html body .main-navigation.toggled .main-nav ul li.b-lang .b-sep{font-size:12px;letter-spacing:.22em;color:#1B1B1B}' +
    'html body .main-navigation.toggled .main-nav ul li.b-lang>a.b-l span[aria-current]{font-weight:700!important;text-decoration:underline!important;text-underline-offset:.3em}}'; document.head.appendChild(LS);
  function run() {
    if (isZH) {
      document.documentElement.lang = 'zh-Hans';
      var U = '/wp-content/uploads/2026/12/', ff = document.createElement('style');
      ff.textContent = '@font-face{font-family:"Noto Sans SC";src:url(' + U + 'noto-sans-sc-light-v2.woff2) format("woff2");font-weight:100 349;font-display:swap}' +
        '@font-face{font-family:"Noto Sans SC";src:url(' + U + 'noto-sans-sc-regular-v2.woff2) format("woff2");font-weight:350 549;font-display:swap}' +
        '@font-face{font-family:"Noto Sans SC";src:url(' + U + 'noto-sans-sc-bold-v2.woff2) format("woff2");font-weight:550 900;font-display:swap}';
      document.head.appendChild(ff);
      var st = document.createElement('style');
      st.textContent = 'html[lang="zh-Hans"] body, html[lang="zh-Hans"] body *{font-family:Altform,"DM Sans","Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif!important}' +
        'html[lang="zh-Hans"] body *{font-style:normal!important}' +
        'html[lang="zh-Hans"] p{line-height:1.9}html[lang="zh-Hans"] h1,html[lang="zh-Hans"] h2,html[lang="zh-Hans"] h3{text-wrap:balance;letter-spacing:.04em!important}' +
        'html[lang="zh-Hans"] h1{font-size:clamp(34px,4.4vw,68px)!important;line-height:1.18!important;font-weight:700!important}' +
        'html[lang="zh-Hans"] h2{line-height:1.3!important}';
      if (/^\/zh\/volume-abc\//.test(p)) st.textContent += 'html body footer.bf{background:#F7F4EF!important}';
      document.head.appendChild(st);
      /* textes en Garamond italique (page Volume ABC) : Altform + Noto Sans SC, sans faux italique */
      var acc = function () { document.querySelectorAll('body *').forEach(function (el) { if (/Garamond/i.test(getComputedStyle(el).fontFamily) && /[\u4e00-\u9fff]/.test(el.textContent)) { el.style.setProperty('font-family', 'Altform,"DM Sans","Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif', 'important'); el.style.setProperty('font-style', 'normal', 'important'); } }); };
      acc(); setTimeout(acc, 1500);
      tr(document.body); fixLinks(document.body);
      var obs = new MutationObserver(function (ms) { ms.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1) { tr(n); fixLinks(n); } else if (n.nodeType === 3 && n.parentNode) tr(n.parentNode); }); }); });
      obs.observe(document.body, { childList: true, subtree: true });
      setTimeout(function () { tr(document.body); fixLinks(document.body); }, 1200);
      document.querySelectorAll('a[rel="home"], .site-logo a, .site-branding a').forEach(function (a) { a.setAttribute('href', '/zh/'); });
    }
    /* sélecteur de langue : ajoute 中文 */
    var here = isZH ? p : toZH(p);
    if (!here || (!isZH && ZHP.indexOf(here) < 0 && !/^\/zh\/(projects|regards)\/.+/.test(here))) return;
    var sw = document.querySelectorAll('.b-lang, .lang-switch, [class*="lang"] a[hreflang]');
    var targets = document.querySelectorAll('.b-lang');
    targets.forEach(function (el) {
      if (el.querySelector('.b-zh-lang')) return;
      /* FR / EN / 中文 : trois liens simples, la langue courante soulignée (même rendu sur ordinateur et dans le menu mobile) */
      var a0 = el.querySelector('a'), alt = a0 ? a0.getAttribute('href') : '/';
      var fr = isZH ? fromZH(p, false) : (isEN ? alt : p), en = isZH ? fromZH(p, true) : (isEN ? p : alt), zh = isZH ? p : here;
      var cur = isZH ? 'zh' : (isEN ? 'en' : 'fr');
      var mk = function (k, t, h, c) { return '<a class="b-l' + (c ? ' ' + c : '') + '" href="' + h + '" hreflang="' + (k === 'zh' ? 'zh-Hans' : k) + '" lang="' + (k === 'zh' ? 'zh-Hans' : k) + '"><span' + (k === cur ? ' aria-current="true"' : '') + '>' + t + '</span></a>'; };
      el.innerHTML = mk('fr', 'FR', fr) + '<span class="b-sep"> / </span>' + mk('en', 'EN', en) + '<span class="b-sep"> / </span>' + mk('zh', '中文', zh, 'b-zh-lang');
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(run, 50); });
  else setTimeout(run, 50);
})();
