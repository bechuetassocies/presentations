/* 09/12/2026 — Carré de situation sur les fiches Bechu (FR / EN / ZH), validé par Alisson :
   vignette 88 px, blanc, traits noirs fins, cercle plein. Images : médiathèque, situation-<fiche>.png
   (source et générateur : wp-situation/ du dépôt). Ajouter le nom de chaque nouvelle fiche à SIT. */
(function () {
  var SIT = '11-23-rue-dalsace,123-grenelle,alliance-healthcare,amenagement-urbain-de-pingyao,amiter,asari,campus-de-lism-dakar,celap-university,chateau-de-bercheres,chateau-de-chengdu,cigv,cite-bergere,cite-internationale-des-art-et-metiers,climate-city,clos-saint-louis,coeur-boise,domaine-des-pins,ecole-sainte-marie-de-neuilly,ecoquartier-de-coustayrac,ecoquartier-du-heyritz,empreinte,equilis,estran,expo-2025-ekaterinburg,extension-en-mer,faculte-de-medecine-mohammed-vi-de-laayoune,ferme-algale,gare-lisch,grand-stade-doujda,hotel-de-pourtales,hotel-dieu-de-marseille,hotel-haute-isle,hotel-miramar-la-cigale,hotel-thalasso-5-etoiles,hunnu-city,ile-seguin,ileo,impasse-marie-blanche,inspire,intown,karma,la-cartoucherie,la-nuque-de-lelephant-qingdao,lamentin,le-cirque-dhiver,le-hub,le-new-corner,les-halles-de-montrouge,les-mercuriales,lisbonne-murillo,logements-a-istanbul,lycee-francais-de-moscou,mondo,moulins-soufflet,neo-veo,nice-meridia,oasis-urbaine,osez-josephine,paris-impression,pavillon-dauphine,pavillon-gabriel,perm-arts-towers,philosophia,quartier-edouard-vii,quartier-saint-lazare,renaude,republique-aubervilliers,residence-lecourbe,residence-wadi-hills,residences-miramar,royal-mansour-academy,sceaux,skolkovo-innovation-center-district-11,stade-al-shaab-le-corbusier,sways,the-place,toul,tour-d2,tour-testimonio,trudaine,universite-mohammed-vi-polytechnique-de-laayoune,upside,usine-plastic-omnium,vendome-cambon-capucines,ville-davray';
  var m = location.pathname.match(/^\/(?:en\/projects|zh\/projects|projets)\/([^\/]+)\/?$/);
  if (!m || (',' + SIT + ',').indexOf(',' + m[1] + ',') < 0) return;
  var place = document.querySelector('.project-fiche .id-place');
  if (!place || place.parentNode.classList.contains('sit-row')) return;
  var row = document.createElement('div'); row.className = 'sit-row';
  var img = document.createElement('img');
  img.className = 'sit-map'; img.alt = ''; img.width = 88; img.height = 88; img.decoding = 'async';
  img.src = '/wp-content/uploads/2026/12/situation-' + m[1] + '.png';
  var cs = getComputedStyle(place);
  /* le filet et l'espace au-dessus du lieu passent au-dessus de la ligne vignette + lieu */
  row.style.marginTop = cs.marginTop; row.style.paddingTop = cs.paddingTop; row.style.borderTop = cs.borderTopWidth + ' ' + cs.borderTopStyle + ' ' + cs.borderTopColor;
  row.style.marginBottom = cs.marginBottom;
  place.parentNode.insertBefore(row, place); row.appendChild(img); row.appendChild(place);
  var st = document.createElement('style');
  st.textContent = 'html body .project-fiche .sit-row{display:flex;align-items:flex-end;gap:16px}' +
    'html body .project-fiche .sit-row .sit-map{flex:none;width:88px!important;height:88px!important;border:1px solid #1B1B1B;background:#fff;display:block;margin:0;max-width:none}' +
    'html body .project-fiche .sit-row .id-place{margin:0!important;padding-top:0!important;border-top:0!important}';
  document.head.appendChild(st);
})();
