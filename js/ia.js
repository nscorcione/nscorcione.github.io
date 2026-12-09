/* ==============================================================
   DÉMO DÉTECTION DE SPAM (projet IA, partie I)
   KNN, Naive Bayes et LDA appliqués au SMS tapé par le visiteur.
   Calculs dans ia-core.js. Rien n'est envoyé à un serveur.
   ============================================================== */
(function () {
  "use strict";

  const D = window.IA_DATA, IA = window.IA;
  if (!D || !IA || !document.getElementById("classification")) return;
  const $ = function (id) { return document.getElementById(id); };
  const pct = function (v) { return DEC((v * 100).toFixed(2)) + T(" %", "%"); };

  const sms = IA.preparerSMS(D.sms);

  // Réglages du rapport : KNN avec k = 1 et distance d'ordre p = 3 (meilleur score),
  // Naive Bayes avec un biais de 1e-15 ajouté aux variances.
  const KNN_K = 1, KNN_P = 3, NB_BIAIS = 1e-15;
  const entree = $("spam-input");

  function verdict(id, classe) {
    const el = $(id);
    el.textContent = classe === null ? "·" : classe ? "SPAM" : "HAM";
    el.className = "verdict" + (classe === null ? "" : classe ? " is-spam" : " is-ham");
  }

  function certitude(p) {
    const c = Math.max(p, 1 - p);
    if (c > 0.9999) return T("certitude > 99,99 %", "certainty > 99.99%");
    return T("certitude ", "certainty ") + DEC((c * 100).toFixed(1)) + T(" %", "%");
  }

  function majPrecisions() {
    const k = KNN_K, p = KNN_P;
    const texte = T("Précision sur les 1 115 SMS de test : ", "Accuracy on the 1,115 test messages: ");
    $("a-knn").textContent = texte + pct(D.sms.acc.knn[k + "-" + p]);
    $("a-nb").textContent = texte + pct(D.sms.acc.nb15);
    $("a-lda").textContent = texte + pct(D.sms.acc.lda);
  }

  function echapper(s) {
    return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
  }

  const algos = ["knn", "nb", "lda"];

  function analyser() {
    majPrecisions();
    const texte = entree.value;
    const v = IA.vectoriser(sms, texte);
    if (!v.mots.length) {
      algos.forEach(function (a) { verdict("v-" + a, null); $("d-" + a).innerHTML = "&nbsp;"; });
      $("spam-words").innerHTML = '<span class="faint">' + T("Les mots de votre message apparaîtront ici.", "The words of your message will appear here.") + '</span>';
      return;
    }
    if (!v.x.size) {
      algos.forEach(function (a) { verdict("v-" + a, null); $("d-" + a).textContent = T("aucun mot connu du modèle", "no word known to the model"); });
    } else {
      const k = KNN_K, p = KNN_P;
      const rk = IA.knnSMS(sms, v.x, k, p);
      verdict("v-knn", rk.classe);
      $("d-knn").textContent = T("le SMS le plus proche dans la base est ", "the closest message in the dataset is ") +
        (rk.votesSpam ? T("un spam", "a spam") : T("un message normal", "a normal message"));

      const rn = IA.nbSMS(sms, v.x, NB_BIAIS);
      verdict("v-nb", rn.classe);
      $("d-nb").textContent = certitude(rn.proba);

      const rl = IA.ldaSMS(sms, v.x);
      verdict("v-lda", rl.classe);
      $("d-lda").textContent = certitude(rl.proba);
    }

    // Mots colorés selon leur poids dans la LDA
    const morceaux = texte.split(/([\p{L}\p{N}_]+)/u);
    let max = 0;
    morceaux.forEach(function (m) {
      const i = sms.index.get(m.toLowerCase());
      if (i !== undefined) max = Math.max(max, Math.abs(sms.ldaW[i]));
    });
    $("spam-words").innerHTML = morceaux.map(function (m, j) {
      if (j % 2 === 0 || m.length < 2) return echapper(m);
      const i = sms.index.get(m.toLowerCase());
      if (i === undefined) return '<span class="w-unknown" title="' + T("mot inconnu du modèle", "word unknown to the model") + '">' + echapper(m) + "</span>";
      const w = sms.ldaW[i], f = max ? Math.min(1, Math.abs(w) / max) : 0;
      const coul = w > 0 ? "248,113,113" : "74,222,128";
      return '<span class="w-known" style="background:rgba(' + coul + "," + (0.12 + 0.55 * f).toFixed(2) +
        ')" title="' + T("poids LDA : ", "LDA weight: ") + w.toFixed(3) + '">' + echapper(m) + "</span>";
    }).join("");
  }

  let attente = null;
  entree.addEventListener("input", function () { clearTimeout(attente); attente = setTimeout(analyser, 120); });
  document.querySelectorAll(".chip-btn[data-ex]").forEach(function (b) {
    b.addEventListener("click", function () { entree.value = b.dataset.ex; analyser(); });
  });
  analyser();
})();
