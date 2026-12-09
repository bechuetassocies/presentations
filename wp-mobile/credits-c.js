/* 09/12/2026 — Crédits des fiches en mobile (option C validée par Alisson) :
   l'essentiel en tableau deux colonnes, le reste replié sous « Équipe, labels et crédits ». */
(function () {
  if (!window.matchMedia || !matchMedia('(max-width: 760px)').matches) return;
  var dl = document.querySelector('.project-fiche dl.id-facts');
  if (!dl || dl.dataset.c) return;
  dl.dataset.c = '1';
  var lang = /^\/zh\//.test(location.pathname) ? 'zh' : /^\/en\//.test(location.pathname) ? 'en' : 'fr';
  var ESS = /^(Maîtrise d[’']ouvrage|Programme|Surface|Livraison|Concours|Lauréat|[EÉ]tat d[’']avancement|Statut|Client|Area|Completion|Competition|Winner|Status|Type|Horizon|Phase 1|业主|功能|面积|竣工|竞赛|设计竞赛|中标|状态|项目进展|类型|规划期限|一期)$/;
  var LAB = { fr: 'Équipe, labels et crédits', en: 'Team, labels and credits', zh: '更多项目信息' };
  var rows = [].slice.call(dl.children).filter(function (r) { return r.querySelector('dt'); });
  rows.forEach(function (r) {
    var dd = r.querySelector('dd'); if (!dd) return;
    if (/Distinction|Prix|Award|荣誉|奖/.test(r.querySelector('dt').textContent)) return;
    var parts = dd.innerHTML.split(/<br\s*\/?>/i);
    var sep = function (p) { var i = p.indexOf(' — '); if (i > 0) return [i, 3]; i = p.indexOf('——'); return i > 0 ? [i, 2] : null; };
    if (!parts.some(sep)) return;
    dd.innerHTML = parts.map(function (p) {
      var k = sep(p);
      return k ? '<span class="fc-e"><b>' + p.slice(0, k[0]) + '</b><span>' + p.slice(k[0] + k[1]) + '</span></span>' : '<span class="fc-e">' + p + '</span>';
    }).join('');
  });
  var rest = rows.filter(function (r) { return !ESS.test(r.querySelector('dt').textContent.trim()); });
  dl.classList.add('fc-tab');
  if (rest.length && rest.length < rows.length) {
    var det = document.createElement('details'); det.className = 'fc-more';
    det.innerHTML = '<summary><span>' + LAB[lang] + '</span><i aria-hidden="true">+</i></summary>';
    var dl2 = document.createElement('dl'); dl2.className = 'id-facts fc-tab';
    rest.forEach(function (r) { dl2.appendChild(r); });
    det.appendChild(dl2);
    dl.appendChild(det); /* dans le dl : suit le bloc si un autre script le déplace */
  }
  var st = document.createElement('style');
  st.textContent =
    'html body .project-fiche dl.fc-tab{display:grid!important;grid-template-columns:104px 1fr!important;column-gap:16px!important;row-gap:14px!important;border-top:1px solid #1B1B1B!important;padding-top:16px!important;margin-top:0!important}' +
    'html body .project-fiche dl.fc-tab>div{display:contents!important}' +
    'html body .project-fiche dl.fc-tab dt{font-size:9px!important;letter-spacing:.16em!important;text-transform:uppercase!important;font-weight:700!important;line-height:1.5!important;padding:2px 0 0!important;margin:0!important;border:0!important;color:#1B1B1B!important}' +
    'html body .project-fiche dl.fc-tab dd{font-size:13px!important;line-height:1.42!important;margin:0!important;padding:0!important;border:0!important;color:#1B1B1B!important}' +
    'html body .project-fiche .fc-e{display:block}html body .project-fiche .fc-e+.fc-e{margin-top:7px}html body .project-fiche .fc-e b{display:block;font-weight:700}html body .project-fiche .fc-e span{display:block}' +
    'html body .project-fiche .fc-more{grid-column:1/-1;margin-top:4px;border-top:1px solid #1B1B1B;border-bottom:1px solid #1B1B1B}' +
    'html body .project-fiche .fc-more>summary{list-style:none;cursor:pointer;display:flex;justify-content:space-between;align-items:center;padding:14px 0;font-size:10px;letter-spacing:.2em;text-transform:uppercase;font-weight:700;color:#1B1B1B}' +
    'html body .project-fiche .fc-more>summary::-webkit-details-marker{display:none}html body .project-fiche .fc-more>summary i{font-style:normal;font-size:18px;font-weight:300;letter-spacing:0;transition:transform .2s}' +
    'html body .project-fiche .fc-more[open]>summary i{transform:rotate(45deg)}html body .project-fiche .fc-more>dl.fc-tab{border-top:0!important;padding:4px 0 18px!important}' +
    'html body .project-fiche dl.fc-tab{margin-bottom:0!important}' +
    'html[lang="zh-Hans"] body .project-fiche dl.fc-tab dt{font-size:11px!important;letter-spacing:.06em!important}html[lang="zh-Hans"] body .project-fiche .fc-more>summary{font-size:12px!important;letter-spacing:.08em!important}';
  document.head.appendChild(st);
})();
