/* Page publique du recensement. Aucun lien vers un autre site de la DMD, aucune donnée externe hormis le serveur de recensement.
   Rendu sans innerHTML pour les valeurs reçues (textContent), validation locale puis serveur, jeton signé et preuve de travail. */
(function () {
  "use strict";
  var p = new URLSearchParams(location.search), type = p.get("q"), cle = p.get("c") || "";
  var el = document.getElementById("questionnaire"), def = QUESTIONNAIRES[type];
  var demo = !CONFIG.API;
  var ouvertLe = Date.now();

  function n(tag, attrs, enfants) {
    var e = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === "texte") e.textContent = attrs[k];
      else if (k === "classe") e.className = attrs[k];
      else e.setAttribute(k, attrs[k]);
    });
    (enfants || []).forEach(function (c) { if (c) e.appendChild(c); });
    return e;
  }
  function encart() {
    var it = Q_INTERLOCUTEUR, l = [n("strong", { texte: it.nom }), n("span", { texte: it.titre }), n("span", { texte: it.courriel })];
    if (it.telephone) l.push(n("span", { texte: it.telephone }));
    return n("aside", { classe: "bloc interlocuteur" }, [n("p", { classe: "it-titre", texte: "Votre interlocuteur, pour toute question" }), n("div", { classe: "it-lignes" }, l)]);
  }
  function message(titre, texte) {
    el.replaceChildren(n("div", { classe: "bloc" }, [n("h2", { texte: titre }), n("p", { texte: texte })]));
    if (titre !== "Chargement") el.appendChild(encart());
  }

  if (!def || !/^[A-Za-z0-9-]{8,40}$/.test(cle)) { message("Lien incomplet", "Ce lien ne désigne aucun questionnaire. Utilisez le lien reçu de votre OAR, de votre référent réserve ou de la DMD."); return; }

  function appel(action, donnees) {
    if (demo) {
      if (action === "jeton") return Promise.resolve({ ok: true, jeton: "demo", defi: "demo", bits: 12, epcis: ["CA Grand Montauban", "CC Terres des Confluences", "CC Quercy Caussadais", "CC Quercy Vert-Aveyron", "CC Grand Sud Tarn-et-Garonne", "CC Lomagne Tarn-et-Garonnaise", "CC Deux Rives"], communes: ["Castelsarrasin", "Caussade", "Caylus", "Moissac", "Montauban", "Montech", "Nègrepelisse", "Valence"], formations: ["17e RGP", "Pôle de santé (quartier Doumerc)", "GSC", "USID", "DMD 82", "9e RSAM", "Détachement du 3e RMAT", "31e RG", "CIEC Castelsarrasin", "CFIM de la 11e brigade parachutiste (Caylus)", "6e RPIMa", "Groupement de gendarmerie départementale de Tarn-et-Garonne", "Police nationale (Tarn-et-Garonne)", "Autre formation"] });
      return Promise.resolve({ ok: true });
    }
    return fetch(CONFIG.API, { method: "POST", credentials: "omit", referrerPolicy: "no-referrer", body: JSON.stringify(Object.assign({ action: action, type: type, cle: cle }, donnees || {})) })
      .then(function (r) { return r.json(); });
  }

  /* Preuve de travail par tranches, sans figer la page */
  function preuve(defi, bits) {
    return new Promise(function (ok) {
      var c = 0;
      (function tranche() {
        var fin = c + 4000;
        for (; c < fin; c++) if (bitsNuls(sha256(defi + ":" + c)) >= bits) { ok(c); return; }
        setTimeout(tranche, 0);
      })();
    });
  }

  var session = null;
  message("Chargement", "Préparation du questionnaire...");
  appel("jeton").then(function (j) {
    if (!j || !j.ok) { message("Questionnaire indisponible", (j && j.erreur) || "Ce lien n'est plus valide."); return; }
    session = j;
    rendre(j.epcis || [], j.formations || [], j.communes || []);
  }).catch(function () { message("Questionnaire indisponible", "Le serveur ne répond pas. Réessayez plus tard."); });

  function rendre(epcis, formations, communes) {
    var form = n("form", { id: "form-q", novalidate: "novalidate", autocomplete: "off" });
    var intro = Array.isArray(def.intro) ? def.intro.map(function (i) { return n("p", {}, [n("strong", { texte: i.t }), document.createTextNode(" " + i.x)]); }) : [n("p", { texte: def.intro })];
    form.appendChild(n("div", { classe: "bloc" }, [n("h1", { texte: def.titre })].concat(intro)));
    form.appendChild(encart());
    def.sections.forEach(function (s, iS) {
      var bloc = n("div", { classe: "bloc", "data-section": String(iS) }, [n("h2", { texte: s.titre })]);
      s.q.forEach(function (q) {
        var wrap = n("div", { classe: "question", "data-q": q.id });
        var lab = n(q.type === "groupe" ? "div" : "label", q.type === "groupe" ? { classe: "intitule" } : { classe: "intitule", "for": "q-" + q.id }, [n("span", { classe: "code", texte: q.id }), document.createTextNode(" " + q.lib)]);
        if (q.obligatoire) lab.appendChild(n("span", { classe: "obl", texte: " *" }));
        wrap.appendChild(lab);
        wrap.appendChild(champ(q, epcis, communes, formations));
        wrap.appendChild(n("div", { classe: "erreur", role: "alert" }));
        bloc.appendChild(wrap);
      });
      form.appendChild(bloc);
    });
    if (def.mention) form.appendChild(n("div", { classe: "bloc petit muet", texte: def.mention }));
    var piege = n("input", { type: "text", name: "site_web", tabindex: "-1", autocomplete: "off", "aria-hidden": "true", classe: "piege" });
    form.appendChild(piege);
    var msg = n("span", { id: "q-msg", classe: "petit" });
    var bouton = n("button", { classe: "btn principal", type: "submit", texte: "Envoyer mes réponses" });
    form.appendChild(n("div", { classe: "bloc" }, [bouton, document.createTextNode(" "), msg]));
    el.replaceChildren(form);
    form.addEventListener("change", function () { majVisibilite(form); });
    form.addEventListener("input", function (ev) { if (ev.target.type === "number") majVisibilite(form); });
    majVisibilite(form);

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      form.querySelectorAll(".erreur").forEach(function (e) { e.textContent = ""; });
      var rep = lire(form);
      var v = validerReponses(type, rep, { epcis: epcis, formations: formations, communes: communes });
      if (!v.ok) {
        v.erreurs.forEach(function (e) { var z = form.querySelector('[data-q="' + e.id + '"] .erreur'); if (z) z.textContent = e.message; });
        msg.textContent = "Merci de corriger les champs signalés.";
        var premier = form.querySelector(".erreur:not(:empty)"); if (premier) premier.parentNode.scrollIntoView({ block: "center" });
        return;
      }
      bouton.disabled = true; msg.textContent = "Vérification anti-robot en cours...";
      preuve(session.defi, session.bits).then(function (compteur) {
        msg.textContent = "Envoi...";
        return appel("repondre", { jeton: session.jeton, preuve: compteur, reponses: rep, piege: piege.value, duree: Math.round((Date.now() - ouvertLe) / 1000) });
      }).then(function (j) {
        if (!j || !j.ok) {
          bouton.disabled = false;
          msg.textContent = (j && j.erreur) || "Envoi impossible.";
          // Session expirée : on en ouvre une nouvelle sans perdre les réponses déjà saisies.
          if (j && /expirée/.test(j.erreur || "")) {
            bouton.disabled = true; msg.textContent = "Session expirée : renouvellement en cours, vos réponses sont conservées...";
            return appel("jeton").then(function (k) {
              if (!k || !k.ok) { bouton.disabled = false; msg.textContent = (k && k.erreur) || "Envoi impossible."; return; }
              session.jeton = k.jeton; session.defi = k.defi; session.bits = k.bits;
              setTimeout(function () { bouton.disabled = false; msg.textContent = "Vous pouvez renvoyer vos réponses."; }, type === "oar" ? 95000 : 35000);
              msg.textContent = "Session renouvelée, vos réponses sont conservées. Le bouton d'envoi se réactive dans " + (type === "oar" ? "une minute et demie." : "une demi-minute.");
            });
          }
          (j && j.erreurs || []).forEach(function (e) { var z = form.querySelector('[data-q="' + e.id + '"] .erreur'); if (z) z.textContent = e.message; });
          return;
        }
        message("Merci", "Vos réponses ont bien été enregistrées" + (demo ? " (démonstration : rien n'a été envoyé)." : "." +
          (j.reference ? " Référence de votre réponse : " + j.reference + ". Conservez-la : elle permet de retrouver votre réponse pour la corriger ou la supprimer." : "") + " Vous pouvez fermer cette page."));
        window.scrollTo(0, 0);
      }).catch(function () { bouton.disabled = false; msg.textContent = "Envoi impossible : vérifiez votre connexion et réessayez."; });
    });
  }

  function champ(q, epcis, communes, formations) {
    var id = "q-" + q.id, base = { id: id, name: q.id };
    var sel = function (liste) { return n("select", base, [n("option", { value: "", texte: "Choisir" })].concat(liste.map(function (o) { return n("option", { value: o, texte: o }); }))); };
    switch (q.type) {
      case "texte": return n("input", Object.assign({ maxlength: String(Q_LONGUEURS[q.id] || Q_LONGUEURS.texte), type: "text" }, base));
      case "courriel": return n("input", Object.assign({ type: "email", maxlength: "120", autocomplete: "off" }, base));
      case "commune": return sel(q.horsListe === false ? communes : communes.concat(["Hors du Tarn-et-Garonne"]));
      case "groupe":
        return n("div", { classe: "groupe" }, q.champs.map(function (c) {
          var t = c.type === "courriel" ? "email" : c.type === "telephone" ? "tel" : "text";
          var max = c.type === "courriel" ? 120 : c.type === "telephone" ? 24 : c.type === "siren" ? 11 : (c.max || 200);
          var at = { type: t, maxlength: String(max), "data-groupe": q.id, "data-cle": c.cle, id: "q-" + q.id + "-" + c.cle };
          if (c.type === "siren" || c.type === "telephone") at.inputmode = c.type === "siren" ? "numeric" : "tel";
          return n("label", { classe: "sous", "for": at.id }, [n("span", { texte: c.lib }), n("input", at)]);
        }));
      case "zone": return n("textarea", Object.assign({ maxlength: String(Q_LONGUEURS.zone) }, base));
      case "formation": return sel(formations.filter(function (f) { return f !== "Autre formation"; }).concat(["Autre formation"]));
      case "nombre": return n("input", Object.assign({ type: "number", min: "0", max: String(Q_MAX[q.id] || Q_MAX["case"]), step: "1", inputmode: "numeric", classe: "court" }, base));
      case "choix": return sel(q.options);
      case "epci": return sel(epcis.concat(["Hors du Tarn-et-Garonne"]));
      case "multi": return n("div", { classe: "cases" }, q.options.map(function (o) { return n("label", { classe: "case" }, [n("input", { type: "checkbox", name: q.id, value: o }), document.createTextNode(" " + o)]); }));
      case "communesnombres":
        var lignes = [];
        for (var k = 0; k < 10; k++) {
          lignes.push(n("div", { classe: "ligne-commune", "data-ligne-commune": q.id }, [
            n("select", { "aria-label": "Commune", "data-c": "commune" }, [n("option", { value: "", texte: "Commune" })].concat(communes.concat(["Hors du Tarn-et-Garonne"]).map(function (c) { return n("option", { value: c, texte: c }); }))),
            n("input", { type: "number", min: "0", max: String(Q_MAX["case"]), step: "1", inputmode: "numeric", classe: "court", "aria-label": "Nombre de réservistes", placeholder: "Nombre", "data-c": "nb" })]));
        }
        return n("div", { classe: "communes-nb" }, lignes);
      case "epcinombres": case "competencesnombres":
        return n("div", { classe: "deux-col" }, (q.type === "epcinombres" ? epcis : Q_COMPETENCES).map(function (o) {
          return n("label", { classe: "case ligne-nombre" }, [document.createTextNode(o), n("input", { type: "number", min: "0", max: String(Q_MAX["case"]), step: "1", inputmode: "numeric", "data-groupe": q.id, "data-cle": o, classe: "court" })]);
        }));
      case "employeurs":
        var corps = n("tbody");
        var ligneEmp = function (i) {
          return n("tr", { "data-ligne": String(i) }, [
            n("td", {}, [n("input", { "data-c": "nom", maxlength: "200", "aria-label": "Employeur" })]),
            n("td", {}, [n("input", { "data-c": "commune", maxlength: "100", "aria-label": "Commune" })]),
            n("td", {}, [n("input", { "data-c": "siren", maxlength: "11", inputmode: "numeric", "aria-label": "SIREN" })]),
            n("td", {}, [n("input", { "data-c": "nb", type: "number", min: "0", max: "500", classe: "court", "aria-label": "Réservistes" })]),
            n("td", {}, [n("select", { "data-c": "conv", "aria-label": "Convention" }, [n("option", { value: "", texte: "-" })].concat(Q_CONVENTION.map(function (o) { return n("option", { value: o, texte: o }); })))]),
            n("td", {}, [n("select", { "data-c": "lien", "aria-label": "Lien avec la défense ou la sécurité intérieure" }, [n("option", { value: "", texte: "-" })].concat(Q_LIENS_DEFENSE.map(function (o) { return n("option", { value: o, texte: o }); })))])]);
        };
        for (var i = 0; i < 5; i++) corps.appendChild(ligneEmp(i));
        var ajout = n("button", { type: "button", classe: "btn", texte: "Ajouter un employeur" });
        ajout.addEventListener("click", function () {
          var nb = corps.querySelectorAll("tr").length;
          if (nb >= Q_EMPLOYEURS_MAX) { ajout.disabled = true; return; }
          corps.appendChild(ligneEmp(nb));
          if (nb + 1 >= Q_EMPLOYEURS_MAX) ajout.disabled = true;
        });
        return n("div", {}, [n("div", { classe: "defile" }, [n("table", { classe: "donnees", id: id }, [n("thead", {}, [n("tr", {}, ["Employeur", "Commune", "SIREN si connu", "Réservistes", "Convention connue", "Lien défense ou sécurité intérieure"].map(function (t) { return n("th", { texte: t }); }))]), corps])]), ajout]);
    }
    return n("span");
  }

  /* Valeur d'une question, ou undefined si sans réponse */
  function lireQuestion(form, q) {
    if (q.type === "multi") { var l = []; form.querySelectorAll('input[name="' + q.id + '"]:checked').forEach(function (c) { l.push(c.value); }); return l.length ? l : undefined; }
    if (q.type === "communesnombres") {
      var m = {};
      form.querySelectorAll('[data-ligne-commune="' + q.id + '"]').forEach(function (l) {
        var c = l.querySelector('[data-c="commune"]').value, v = l.querySelector('[data-c="nb"]').value;
        if (c && v !== "") m[c] = (m[c] || 0) + Number(v);
      });
      return Object.keys(m).length ? m : undefined;
    }
    if (q.type === "epcinombres" || q.type === "competencesnombres") {
      var o = {}; form.querySelectorAll('[data-groupe="' + q.id + '"]').forEach(function (i) { if (i.value !== "") o[i.dataset.cle] = Number(i.value); });
      return Object.keys(o).length ? o : undefined;
    }
    if (q.type === "groupe") {
      var g = {}; form.querySelectorAll('[data-groupe="' + q.id + '"]').forEach(function (i) { if (i.value.trim() !== "") g[i.dataset.cle] = i.value; });
      return Object.keys(g).length ? g : undefined;
    }
    if (q.type === "employeurs") {
      var lignes = [];
      form.querySelectorAll("tr[data-ligne]").forEach(function (tr) {
        var x = {};
        tr.querySelectorAll("[data-c]").forEach(function (c) { if (c.value !== "") x[c.dataset.c] = c.dataset.c === "nb" ? Number(c.value) : c.value; });
        if (Object.keys(x).length) lignes.push(x);
      });
      return lignes.length ? lignes : undefined;
    }
    var c = form.querySelector('[name="' + q.id + '"]');
    if (!c || c.value === "") return undefined;
    return q.type === "nombre" ? Number(c.value) : c.value;
  }

  /* Vide les champs d'une question masquée */
  function vider(wrap) {
    wrap.querySelectorAll("input, select, textarea").forEach(function (i) {
      if (i.type === "checkbox") i.checked = false; else i.value = "";
    });
  }

  /* Affichage conditionnel : masque les questions sans objet, retire les choix incompatibles, applique les maximums de choix */
  function majVisibilite(form) {
    var rep = {};
    def.sections.forEach(function (s, iS) {
      var visibles = 0;
      s.q.forEach(function (q) {
        var wrap = form.querySelector('[data-q="' + q.id + '"]');
        var cache = qSansObjet(q, rep);
        if (cache && !wrap.hidden) vider(wrap);
        wrap.hidden = cache;
        if (cache) return;
        visibles++;
        if (q.optionsSauf) {
          var sel = wrap.querySelector("select");
          Array.prototype.forEach.call(sel.options, function (o) {
            var exclue = !!o.value && qOptionExclue(q, o.value, rep);
            o.disabled = exclue; o.hidden = exclue;
            if (exclue && o.selected) sel.value = "";
          });
        }
        if (q.type === "multi" && q.max) {
          var cases = wrap.querySelectorAll("input[type=checkbox]"), n = wrap.querySelectorAll("input:checked").length;
          cases.forEach(function (c) { c.disabled = !c.checked && n >= q.max; });
        }
        var v = lireQuestion(form, q);
        if (v !== undefined) rep[q.id] = v;
      });
      var bloc = form.querySelector('[data-section="' + iS + '"]');
      if (bloc) bloc.hidden = visibles === 0;
    });
    return rep;
  }

  function lire(form) { return majVisibilite(form); }
})();
