/* ==============================================================
   LANGUE DE LA PAGE
   index.html est en français (<html lang="fr">), en.html en anglais
   (<html lang="en">). Les scripts des démos utilisent T("texte FR",
   "texte EN") pour afficher leurs messages dans la bonne langue.
   ============================================================== */
(function () {
  "use strict";
  var en = document.documentElement.lang === "en";
  window.LANG = en ? "en" : "fr";
  window.T = function (fr, anglais) { return en ? anglais : fr; };
  // Virgule décimale en français, point en anglais
  window.DEC = function (texte) { return en ? String(texte) : String(texte).replace(".", ","); };

  // Bouton de langue : on garde la section affichée (#projets, #contact…)
  document.addEventListener("click", function (e) {
    var lien = e.target.closest && e.target.closest("a.lang-switch");
    if (!lien || !location.hash) return;
    lien.href = lien.getAttribute("href").split("#")[0] + location.hash;
  });
})();
