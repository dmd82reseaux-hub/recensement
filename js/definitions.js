/* Définitions et validation des questionnaires du recensement (partagées : site et Apps Script, copiées en Definitions.gs par tools/build.py).
   Toute réponse est contrôlée sur liste blanche. Le contrôle du navigateur sert le confort ; celui du serveur fait foi. */
/* Contact affiché dans la mention d'information (le correspondant Garde nationale-employeurs) */
var Q_CONTACT_DONNEES = "du CNE de Riberolles, correspondant Garde nationale-employeurs du Tarn-et-Garonne (theobald.de-riberolles@def.gouv.fr)";
/* Tranches et libellés alignés sur l'enquête nationale CSA auprès des réservistes (juin 2026), pour comparer le 82 au national */
var Q_TRANCHES_JOURS = ["Aucun", "1 à 20", "21 à 40", "41 à 60", "61 à 80", "81 à 100", "Plus de 100"];
var Q_COMPETENCES = ["Santé", "Numérique et cyber", "Télécoms", "BTP et engins", "Permis C, CE ou D", "CACES", "Logistique", "Maintenance mécanique",
  "Électricité, habilitation électrique", "Énergie", "Sécurité et sûreté", "Secourisme (PSE)", "Télépilote de drone", "Langues étrangères"];
/* Compétence de réserve vers capacité opérationnelle de l'outil */
var Q_COMP_CAPACITE = { "Santé": "SANTE", "Numérique et cyber": "TELECOM", "Télécoms": "TELECOM", "BTP et engins": "ENGINS", "Permis C, CE ou D": "TRANSPORT",
  "CACES": "LOGISTIQUE", "Logistique": "LOGISTIQUE", "Maintenance mécanique": "MAINTENANCE", "Électricité, habilitation électrique": "ENERGIE", "Énergie": "ENERGIE",
  "Sécurité et sûreté": "SECURITE", "Secourisme (PSE)": "SANTE", "Télépilote de drone": "AERO" };

/* Interlocuteur affiché sur la page (pas de lien cliquable : aucune sortie vers un autre site) */
var Q_INTERLOCUTEUR = { nom: "CNE Théobald de Riberolles", titre: "Correspondant Garde nationale-employeurs du Tarn-et-Garonne", courriel: "theobald.de-riberolles@def.gouv.fr", telephone: "" };
/* Restitution aux formations */
var Q_RESTITUTION = "Sur demande, chaque formation peut recevoir les statistiques ou une synthèse des réponses qui la concernent, sans donnée nominative et sans effectif inférieur à 5.";
var Q_SANS_EMPLOI = ["Étudiant", "Demandeur d'emploi", "Retraité"];
var Q_SANS_EMPLOYEUR = Q_SANS_EMPLOI.concat(["Indépendant ou chef d'entreprise"]);
var Q_RC_SEULE = ["Réserve citoyenne"];

var QUESTIONNAIRES = {
  oar: {
    titre: "Questionnaire unités : les réservistes de votre formation",
    intro: [
      { t: "Pourquoi ce questionnaire ?", x: "Correspondant Garde nationale-employeurs du Tarn-et-Garonne, je recense, avec l'appui de la DMD 82, les réserves opérationnelles (armées, gendarmerie, police) et leurs employeurs dans le département. Le but : mieux accompagner ces employeurs et appuyer vos actions de recrutement et de fidélisation." },
      { t: "Ce qui vous est demandé :", x: "une réponse par formation, en chiffres globaux à la date de réponse, sans aucun nom de réserviste. Environ 20 minutes. Les questions sans objet disparaissent d'elles-mêmes selon vos réponses." },
      { t: "Ce que deviennent vos réponses :", x: "des statistiques, restituées à votre formation et comparées au national. Votre adresse (A5) ne sert qu'à vous recontacter." }],
    sections: [
      { titre: "A. Formation", q: [
        { id: "A1", lib: "Formation", type: "formation", obligatoire: true },
        { id: "A1b", lib: "Précisez la formation (nom complet et sigle)", type: "texte", si: { A1: ["Autre formation"] } },
        { id: "A2", lib: "Armée, direction ou service", type: "choix", options: ["Terre", "Marine", "Air et Espace", "Service de santé des armées", "Commissariat", "Gendarmerie", "Police", "Autre"] },
        { id: "A3", lib: "Commune d'implantation de votre unité", type: "commune", si: { A2: ["Gendarmerie", "Police", "Autre"] } },
        { id: "A3b", lib: "Unité ou service précis (brigade, compagnie, escadron, commissariat, service…)", type: "texte", si: { A2: ["Gendarmerie", "Police"] } },
        { id: "A4", lib: "Fonction du répondant", type: "texte", obligatoire: true },
        { id: "A5", lib: "Adresse électronique professionnelle du répondant", type: "courriel", obligatoire: true }] },
      { titre: "B. Effectifs de réserve", q: [
        { id: "B1", lib: "Réservistes sous engagement à servir dans la réserve (ESR) ou contrat équivalent", type: "nombre" },
        { id: "B2", lib: "dont résidant dans le Tarn-et-Garonne", type: "nombre", sauf: { B1: [0] } },
        { id: "B3", lib: "dont officiers (parmi B2)", type: "nombre", sauf: { B1: [0], B2: [0] } },
        { id: "B4", lib: "dont sous-officiers (parmi B2)", type: "nombre", sauf: { B1: [0], B2: [0] } },
        { id: "B5", lib: "dont militaires du rang, ou autres catégories pour la police (parmi B2)", type: "nombre", sauf: { B1: [0], B2: [0] } },
        { id: "B6", lib: "Jours d'activité ou vacations moyens par réserviste sur 12 mois", type: "nombre", sauf: { B1: [0], B2: [0] } },
        { id: "B7", lib: "Part des activités programmées effectivement réalisées (%)", type: "nombre", sauf: { B1: [0], B2: [0] } },
        { id: "B8", lib: "Réservistes estimés disponibles sous 72 h en cas de crise", type: "nombre", sauf: { B1: [0], B2: [0] } },
        { id: "B9", lib: "Si vous la connaissez, répartition des réservistes de B2 par commune de résidence (principales communes)", type: "communesnombres", sauf: { B1: [0], B2: [0] } }] },
      { titre: "C. Situation professionnelle des réservistes de B2", q: [
        { id: "C1", lib: "Salariés du secteur privé", type: "nombre", sauf: { B1: [0], B2: [0] } }, { id: "C2", lib: "Agents publics (État, collectivités, hôpitaux)", type: "nombre", sauf: { B1: [0], B2: [0] } },
        { id: "C3", lib: "Indépendants, chefs d'entreprise, professions libérales", type: "nombre", sauf: { B1: [0], B2: [0] } }, { id: "C4", lib: "Étudiants et alternants", type: "nombre", sauf: { B1: [0], B2: [0] } },
        { id: "C5", lib: "Demandeurs d'emploi", type: "nombre", sauf: { B1: [0], B2: [0] } }, { id: "C6", lib: "Retraités", type: "nombre", sauf: { B1: [0], B2: [0] } }, { id: "C7", lib: "Situation non connue", type: "nombre", sauf: { B1: [0], B2: [0] } }] },
      { titre: "D. Employeurs", q: [
        { id: "D1", lib: "Principaux employeurs, dans le Tarn-et-Garonne, des réservistes de votre formation (aucun nom de réserviste). Ajoutez autant de lignes que nécessaire.", type: "employeurs", sauf: { B1: [0], B2: [0] } },
        { id: "D2", lib: "Refus ou difficultés de libération par l'employeur sur 12 mois : nombre et secteurs concernés", type: "zone", sauf: { B1: [0] } },
        { id: "D3", lib: "Employeurs facilitateurs à valoriser", type: "zone", sauf: { B1: [0] } },
        { id: "D4", lib: "Employeurs à approcher en priorité pour une convention de soutien aux réserves, et pourquoi", type: "zone", sauf: { B1: [0] } }] },
      { titre: "E. Compétences civiles utiles", q: [
        { id: "E1", lib: "Nombre approximatif de réservistes de B2 par compétence civile", type: "competencesnombres", sauf: { B1: [0], B2: [0] } }] },
      { titre: "F. Besoins et attentes", q: [
        { id: "F1", lib: "Postes de réserve vacants, par spécialité", type: "zone" },
        { id: "F2", lib: "Viviers de recrutement que le correspondant Garde nationale-employeurs pourrait vous ouvrir (entreprises, écoles, collectivités)", type: "zone" },
        { id: "F3", lib: "Actions attendues du correspondant Garde nationale-employeurs", type: "multi", options: ["Sensibilisation des employeurs", "Conventions de soutien aux réserves", "Présence sur les salons et forums", "Valorisation des employeurs", "Mise en relation avec des employeurs précis", "Autre"] },
        { id: "F5", lib: "Difficultés rencontrées avec la réserve (recrutement, fidélisation, employeurs, convocations…)", type: "zone" },
        { id: "F4", lib: "Observations libres", type: "zone" }] }
    ],
    mention: "Les réponses sont recueillies par le correspondant Garde nationale-employeurs du Tarn-et-Garonne, avec l'appui de la DMD 82, et exploitées sous forme de statistiques (aucun résultat pour moins de 5 personnes). " + "Sur demande, votre formation peut recevoir les statistiques ou une synthèse des réponses qui la concernent. L'adresse du répondant (A5) ne sert qu'à le recontacter."
  },
  reservistes: {
    titre: "Questionnaire réservistes : votre engagement et votre employeur",
    intro: [
      { t: "Pourquoi ce questionnaire ?", x: "Correspondant Garde nationale-employeurs du Tarn-et-Garonne, je cherche à mieux connaître les réservistes opérationnels et citoyens (armées, gendarmerie, police) qui vivent ou travaillent dans le département, et leurs employeurs." },
      { t: "À quoi servent vos réponses ?", x: "À aider les employeurs à soutenir la réserve (convention de soutien, facilités pour vos absences), à faire reconnaître vos compétences civiles et à savoir sur qui compter en cas de crise dans le département." },
      { t: "Qui voit vos réponses ?", x: "Seuls le correspondant et la DMD 82. Les résultats diffusés sont des statistiques, jamais pour moins de 5 personnes. Votre employeur n'est contacté que si vous l'acceptez, et votre nom n'est cité que si vous le choisissez." },
      { t: "En pratique :", x: "environ 10 minutes. Seules les deux premières questions sont obligatoires ; celles qui ne vous concernent pas disparaissent d'elles-mêmes. Chaque choix « autre » ouvre un champ pour préciser. Une seule réponse par personne. Répondre est facultatif et sans effet sur votre gestion." }],
    sections: [
      { titre: "A. Votre réserve", q: [
        { id: "R0", lib: "Votre réserve", type: "choix", obligatoire: true, options: ["Réserve opérationnelle", "Réserve citoyenne"] },
        { id: "R1", lib: "Armée, direction ou service de rattachement", type: "choix", obligatoire: true, options: ["Terre", "Marine", "Air et Espace", "Service de santé des armées", "Commissariat", "Gendarmerie", "Police", "Autre"] },
        { id: "R0c", lib: "Votre rôle dans la réserve citoyenne", type: "multi", si: { R0: ["Réserve citoyenne"] }, options: ["Rayonnement et lien armée-Nation", "Jeunesse et citoyenneté", "Relations avec les entreprises et le monde économique", "Expertise au profit d'un état-major ou d'un service", "Autre"] },
        { id: "R2", lib: "Grade", type: "choix", options: ["Officier supérieur (ou équivalent)", "Officier subalterne (ou équivalent)", "Sous-officier (ou équivalent)", "Militaire du rang (ou équivalent)"] },
        { id: "R2b", lib: "Dans la réserve opérationnelle, vous servez", type: "choix", sauf: { R0: Q_RC_SEULE }, options: ["Dans une unité de réserve constituée (compagnie, escadron, peloton…)", "En renfort individuel (complément d'une unité d'active, état-major, spécialiste)", "Les deux", "Ne sait pas"] },
        { id: "R3", lib: "Ancienneté dans la réserve", type: "choix", options: ["Moins d'un an", "1 à 2 ans", "3 à 4 ans", "5 à 7 ans", "8 à 15 ans", "Plus de 15 ans"] },
        { id: "R3b", lib: "Votre parcours avant la réserve", type: "multi", options: ["Engagé directement, sans passé militaire, gendarme ou policier", "Ancien militaire d'active", "Ancien gendarme", "Ancien policier", "Ancien appelé du contingent", "Autre"] },
        { id: "R4", lib: "Jours d'activité ou vacations sur les 12 derniers mois", type: "choix", sauf: { R0: Q_RC_SEULE }, options: Q_TRANCHES_JOURS },
        { id: "R4c", lib: "Au titre de la réserve, avez-vous déjà été engagé en opération extérieure (OPEX) ?", type: "choix", sauf: { R0: Q_RC_SEULE }, options: ["Oui, une fois", "Oui, plusieurs fois", "Non"] },
        { id: "R4d", lib: "Seriez-vous volontaire pour une OPEX ?", type: "choix", sauf: { R0: Q_RC_SEULE }, options: ["Oui", "Non, pas actuellement", "Ne sait pas"] },
        { id: "R4e", lib: "Au titre de la réserve, avez-vous déjà été engagé en opération intérieure (OPINT) ou en renfort de sécurité intérieure ?", type: "multi", sauf: { R0: Q_RC_SEULE }, options: ["Sentinelle", "Résilience", "Harpie", "Renfort outre-mer", "Renfort de sécurité intérieure (grands événements, maintien de l'ordre, renfort de brigade ou de commissariat)", "Jamais", "Autre"] },
        { id: "R4f", lib: "Seriez-vous volontaire pour une opération intérieure ou un renfort de sécurité intérieure ?", type: "choix", sauf: { R0: Q_RC_SEULE }, options: ["Oui", "Non, pas actuellement", "Ne sait pas"] },
        { id: "R5", lib: "Jours que vous aimeriez faire par an (mêmes tranches qu'en R4)", type: "choix", sauf: { R0: Q_RC_SEULE }, options: Q_TRANCHES_JOURS },
        { id: "R5b", lib: "Principales raisons de votre engagement (3 au plus)", type: "multi", max: 3, options: ["Servir mon pays", "Être utile à la société", "Défendre des valeurs", "Maintenir un lien avec l'institution (anciens de l'active)", "Compléter mes revenus", "Vivre une expérience militaire ou policière", "Développer de nouvelles compétences", "Sortir de la routine professionnelle", "Faire partie d'un collectif", "Rechercher de l'action", "Relever un défi personnel", "Préparer une reconversion", "Autre"] },
        { id: "R6", lib: "Formation ou unité de rattachement (facultatif)", type: "formation" },
        { id: "R6b", lib: "Précisez la formation ou l'unité", type: "texte", si: { R6: ["Autre formation"] } }] },
      { titre: "B. Vous, où vous vivez et travaillez", q: [
        { id: "R0a", lib: "Tranche d'âge", type: "choix", options: ["17 à 24 ans", "25 à 34 ans", "35 à 49 ans", "50 à 64 ans", "65 ans et plus"] },
        { id: "R0b", lib: "Vous êtes", type: "choix", options: ["Une femme", "Un homme", "Je préfère ne pas répondre"] },
        { id: "R7a", lib: "Vivez-vous dans le Tarn-et-Garonne ?", type: "choix", options: ["Oui", "Non"] },
        { id: "R7", lib: "Commune de résidence", type: "commune", horsListe: false, si: { R7a: ["Oui"] } },
        { id: "R7h", lib: "Lieu de résidence", type: "groupe", si: { R7a: ["Non"] }, champs: [{ cle: "commune", lib: "Commune", type: "texte", max: 100 }, { cle: "departement", lib: "Département", type: "texte", max: 60 }] },
        { id: "R8", lib: "Travaillez-vous dans le Tarn-et-Garonne ?", type: "choix", options: ["Oui", "Non", "Sans activité professionnelle"] },
        { id: "R9", lib: "Commune du lieu de travail", type: "commune", horsListe: false, si: { R8: ["Oui"] } },
        { id: "R9h", lib: "Lieu de travail", type: "groupe", si: { R8: ["Non"] }, champs: [{ cle: "commune", lib: "Commune", type: "texte", max: 100 }, { cle: "departement", lib: "Département", type: "texte", max: 60 }] }] },
      { titre: "C. Votre situation professionnelle", q: [
        { id: "R10", lib: "Situation", type: "choix", options: ["Salarié du privé", "Agent public", "Alternant ou apprenti", "Indépendant ou chef d'entreprise", "Étudiant", "Demandeur d'emploi", "Retraité", "Autre"] },
        { id: "R10e", lib: "Votre école ou CFA (établissement et ville)", type: "texte", si: { R10: ["Étudiant", "Alternant ou apprenti"] } },
        { id: "R10g", lib: "Votre école ou CFA sait-elle que vous êtes réserviste ?", type: "choix", si: { R10: ["Étudiant", "Alternant ou apprenti"] }, options: ["Oui", "Non", "En partie (certains enseignants seulement)"] },
        { id: "R10f", lib: "Votre école ou CFA facilite-t-elle votre engagement ? (la loi prévoit la reconnaissance de l'engagement des étudiants)", type: "multi", si: { R10: ["Étudiant", "Alternant ou apprenti"] }, options: ["Absences autorisées pour vos périodes de réserve", "Aménagement de l'emploi du temps ou des examens", "Validation de crédits ECTS ou d'une unité d'enseignement", "Reconnaissance dans le diplôme (supplément au diplôme, mention)", "Encouragement à s'engager (information, intervenants, partenariat)", "Aucune facilité", "Ne sait pas", "Autre"] },
        { id: "R10j", lib: "Combien de jours d'absence l'école vous accorde-t-elle par an ?", type: "nombre", si: { R10f: ["Absences autorisées pour vos périodes de réserve"] } },
        { id: "R10k", lib: "Combien de crédits ECTS ?", type: "nombre", si: { R10f: ["Validation de crédits ECTS ou d'une unité d'enseignement"] } },
        { id: "R10h", lib: "Accord pour que le correspondant Garde nationale-employeurs présente les réserves à votre école ou CFA (information des étudiants, reconnaissance de l'engagement, partenariat)", type: "choix", si: { R10: ["Étudiant", "Alternant ou apprenti"] },
          options: ["J'autorise le correspondant à contacter mon école sans citer mon nom", "J'autorise le correspondant à contacter mon école en citant mon nom", "Je ne l'autorise pas"],
          optionsSauf: { "J'autorise le correspondant à contacter mon école en citant mon nom": { R10g: ["Non"] } } },
        { id: "R10i", lib: "Contact dans votre école ou CFA (facultatif)", type: "groupe", si: { R10h: ["J'autorise le correspondant à contacter mon école sans citer mon nom", "J'autorise le correspondant à contacter mon école en citant mon nom"] }, champs: [
          { cle: "nom", lib: "Nom", type: "texte", max: 100 }, { cle: "fonction", lib: "Fonction", type: "texte", max: 100 },
          { cle: "courriel", lib: "Adresse électronique professionnelle", type: "courriel" }, { cle: "telephone", lib: "Téléphone professionnel", type: "telephone" }] },
        { id: "R11", lib: "Secteur de votre employeur (ou de votre entreprise)", type: "choix", sauf: { R10: Q_SANS_EMPLOI }, options: ["Industrie", "BTP", "Transport et logistique", "Santé", "Commerce", "Agriculture et agroalimentaire", "Numérique", "Énergie", "Sécurité", "Administration", "Enseignement", "Autre"] },
        { id: "R11b", lib: "Activité précise de votre employeur", type: "choix", sauf: { R10: Q_SANS_EMPLOI }, options: ["Aéronautique et spatial", "Armement, munitions", "Électronique, optronique", "Cybersécurité", "Télécoms et réseaux", "Logiciel et services numériques", "Mécanique, métallurgie, usinage", "Chimie, matériaux", "Textile, habillement, équipements", "Véhicules et engins", "Agroalimentaire", "BTP, génie civil", "Transport de personnes", "Transport de marchandises, logistique", "Énergie (production, distribution)", "Eau, assainissement, déchets", "Santé, hôpital, pharmacie", "Sécurité privée, sûreté", "Banque, assurance", "Conseil, ingénierie", "Commerce, distribution", "Enseignement, formation", "Collectivité territoriale", "Administration de l'État", "Autre"] },
        { id: "R11c", lib: "Votre employeur travaille-t-il avec les armées ou les forces de sécurité ? (informations publiques seulement, rien de protégé)", type: "multi", sauf: { R10: Q_SANS_EMPLOI }, options: ["Fournisseur ou sous-traitant des armées", "Fournisseur de la gendarmerie, de la police ou de la sécurité civile", "Entreprise de l'industrie de défense", "Prestataire sur un site militaire ou de sécurité", "Employeur public de la défense ou de l'Intérieur", "Aucun lien connu", "Ne sait pas", "Autre"] },
        { id: "R12", lib: "Taille de votre employeur", type: "choix", sauf: { R10: Q_SANS_EMPLOI }, options: ["1 à 9 salariés", "10 à 49", "50 à 249", "250 à 999", "1 000 à 4 999", "5 000 et plus", "Ne sait pas"] }] },
      { titre: "D. Votre employeur et la réserve", q: [
        { id: "R13", lib: "Vous êtes-vous fait connaître comme réserviste auprès de votre employeur ?", type: "choix", sauf: { R10: Q_SANS_EMPLOYEUR }, options: ["Oui", "Non", "En partie (mon responsable direct seulement)"] },
        { id: "R14", lib: "Votre employeur accepte-t-il facilement vos absences pour période de réserve ?", type: "choix", sauf: { R10: Q_SANS_EMPLOYEUR, R13: ["Non"], R0: Q_RC_SEULE }, options: ["Oui, tout à fait", "Oui, plutôt", "Non, pas vraiment", "Non, pas du tout"] },
        { id: "R14b", lib: "Ressentez-vous des difficultés pour prendre vos jours de réserve ?", type: "choix", sauf: { R10: Q_SANS_EMPLOYEUR, R13: ["Non"], R0: Q_RC_SEULE }, options: ["Oui, souvent", "Oui, parfois", "Rarement", "Jamais"] },
        { id: "R15", lib: "Facilités accordées par votre employeur au-delà du minimum légal (pour la réserve militaire : 10 jours ouvrés d'absence par an, sans obligation de maintenir le salaire)", type: "multi", sauf: { R10: Q_SANS_EMPLOYEUR, R13: ["Non"], R0: Q_RC_SEULE }, options: ["Jours d'absence supplémentaires", "Maintien du salaire", "Souplesse de planning", "Aucune", "Ne sait pas"] },
        { id: "R15j", lib: "Combien de jours d'absence en plus par an ?", type: "nombre", si: { R15: ["Jours d'absence supplémentaires"] } },
        { id: "R15s", lib: "Maintien du salaire", type: "choix", si: { R15: ["Maintien du salaire"] }, options: ["Total", "Partiel", "Complément de la solde de réserve jusqu'au salaire habituel", "Ne sait pas"] },
        { id: "R15n", lib: "Pendant combien de jours par an au plus ?", type: "nombre", si: { R15: ["Maintien du salaire"] } },
        { id: "R15b", lib: "Connaissez-vous d'autres réservistes dans votre entreprise ou votre organisme ?", type: "choix", sauf: { R10: Q_SANS_EMPLOYEUR }, options: ["Oui", "Non"] },
        { id: "R15d", lib: "Êtes-vous référent réserves auprès de votre employeur, ou seriez-vous volontaire pour l'être ?", type: "choix", sauf: { R10: Q_SANS_EMPLOYEUR }, options: ["Oui, je le suis", "Je serais volontaire", "Non"] },
        { id: "R15c", lib: "Estimez-vous que votre engagement est suffisamment valorisé par votre employeur ?", type: "choix", sauf: { R10: Q_SANS_EMPLOYEUR, R13: ["Non"] }, options: ["Oui, tout à fait", "Oui, plutôt", "Non, pas vraiment", "Non, pas du tout"] },
        { id: "R16", lib: "Votre employeur est-il signataire d'une convention de soutien à la politique de la réserve opérationnelle ?", type: "choix", sauf: { R10: Q_SANS_EMPLOI }, options: ["Oui", "Non", "Ne sait pas"] },
        { id: "R17", lib: "Votre employeur (entreprise d'accueil si vous êtes alternant, votre entreprise si vous êtes indépendant) ; son lieu est celui de votre travail (B)", type: "groupe", sauf: { R10: Q_SANS_EMPLOI }, champs: [
          { cle: "nom", lib: "Nom de l'employeur", type: "texte", max: 200 }, { cle: "siren", lib: "SIREN si vous le connaissez", type: "siren" }] },
        { id: "R18", lib: "Accord pour que le correspondant Garde nationale-employeurs présente la convention de soutien aux réserves opérationnelles à votre employeur (ou à votre entreprise)", type: "choix", sauf: { R10: Q_SANS_EMPLOI },
          options: ["J'autorise le correspondant à contacter mon employeur sans citer mon nom", "J'autorise le correspondant à contacter mon employeur en citant mon nom", "Je ne l'autorise pas"],
          optionsSauf: { "J'autorise le correspondant à contacter mon employeur en citant mon nom": { R13: ["Non"] } } },
        { id: "R18d", lib: "Souhaitez-vous être prévenu avant ce contact ?", type: "choix", si: { R18: ["J'autorise le correspondant à contacter mon employeur sans citer mon nom", "J'autorise le correspondant à contacter mon employeur en citant mon nom"] }, options: ["Oui, prévenez-moi avant (coordonnées en G)", "Non, ce n'est pas nécessaire"] },
        { id: "R18a", lib: "Contact chez votre employeur (facultatif)", type: "groupe", sauf: { R10: Q_SANS_EMPLOYEUR, R18: ["Je ne l'autorise pas"] }, champs: [
          { cle: "nom", lib: "Nom", type: "texte", max: 100 }, { cle: "fonction", lib: "Fonction", type: "texte", max: 100 },
          { cle: "courriel", lib: "Adresse électronique professionnelle", type: "courriel" }, { cle: "telephone", lib: "Téléphone professionnel", type: "telephone" }] },
        { id: "R18c", lib: "Autre contact chez votre employeur (facultatif)", type: "groupe", sauf: { R10: Q_SANS_EMPLOYEUR, R18: ["Je ne l'autorise pas"] }, champs: [
          { cle: "nom", lib: "Nom", type: "texte", max: 100 }, { cle: "fonction", lib: "Fonction", type: "texte", max: 100 },
          { cle: "courriel", lib: "Adresse électronique professionnelle", type: "courriel" }, { cle: "telephone", lib: "Téléphone professionnel", type: "telephone" }] }] },
      { titre: "E. Compétences et disponibilité", q: [
        { id: "R19", lib: "Compétences civiles", type: "multi", options: Q_COMPETENCES },
        { id: "R20", lib: "En cas de crise dans le département, vous pourriez être disponible", type: "choix", sauf: { R0: Q_RC_SEULE }, options: ["Sous 24 h", "Sous 72 h", "Sous une semaine", "Difficilement"] },
        { id: "R21", lib: "Principale contrainte (facultatif)", type: "choix", sauf: { R0: Q_RC_SEULE }, options: ["Professionnelle", "Familiale", "Distance", "Personnelle", "Aucune"] },
        { id: "R21b", lib: "Autres engagements (une personne engagée ailleurs peut être appelée deux fois en cas de crise)", type: "multi", options: ["Engagement associatif ou bénévole", "Encadrement sportif ou éducatif bénévole", "Sapeur-pompier volontaire", "Autre réserve (sanitaire, éducation nationale, pénitentiaire…)", "Réserve communale de sécurité civile", "Scoutisme, encadrement de jeunes", "Organisation humanitaire", "Secourisme, protection civile", "Aucun"] }] },
      { titre: "F. Reconnaissance et attentes", q: [
        { id: "R22d", lib: "Avez-vous déjà reçu une reconnaissance pour votre engagement ?", type: "multi", options: ["Décoration", "Lettre de félicitations ou témoignage de satisfaction", "Reconnaissance par mon employeur (entretien annuel, prime, valorisation des compétences)", "Aucune", "Autre"] },
        { id: "R22e", lib: "Précisez la ou les décorations (et l'année si vous le souhaitez)", type: "texte", si: { R22d: ["Décoration"] } },
        { id: "R22", lib: "Ce qui vous aiderait", type: "multi", options: ["Une convention de soutien signée par mon employeur", "Une meilleure information de mon employeur", "Plus de souplesse dans la programmation", "Des activités plus proches de chez moi", "La reconnaissance de mes compétences civiles", "Une meilleure reconnaissance de mon engagement (décoration, félicitations)", "Autre"] },
        { id: "R22b", lib: "Quelle note donneriez-vous à votre expérience actuelle de réserviste ? (0 à 10)", type: "choix", options: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10"] },
        { id: "R22c", lib: "Comment avez-vous reçu ce questionnaire ?", type: "choix", options: ["Mon OAR ou mon unité", "Mon référent réserve gendarmerie ou police", "Mon employeur", "Réseaux sociaux", "Un autre réserviste", "Autre"] },
        { id: "R23", lib: "Vos suggestions pour les réserves dans le Tarn-et-Garonne (employeurs, activités, recrutement, communication…)", type: "zone" },
        { id: "R23b", lib: "Commentaire libre", type: "zone" }] },
      { titre: "G. Être recontacté (facultatif)", q: [
        { id: "R24", lib: "Vos coordonnées, si vous acceptez que le correspondant vous recontacte", type: "groupe", champs: [
          { cle: "courriel", lib: "Adresse électronique", type: "courriel" }, { cle: "telephone", lib: "Téléphone", type: "telephone" }] },
        { id: "R24b", lib: "Pour quoi pouvons-nous vous recontacter ? (plusieurs choix)", type: "multi", options: ["Recevoir les résultats du recensement", "Être invité aux événements des réserves dans le 82", "Témoigner de mon engagement (Journées nationales des réservistes, salons, employeurs)", "Être le relais des réserves auprès de mon employeur", "Autre"], sansPrecision: true },
        { id: "R24d", lib: "Précisez", type: "texte", si: { R24b: ["Autre"] } },
        { id: "R24c", lib: "J'accepte que mes coordonnées soient transmises aux associations de réservistes du Tarn-et-Garonne", type: "choix", options: ["Oui", "Non"] }] }
    ],
    mention: "Les réponses sont recueillies par le correspondant Garde nationale-employeurs du Tarn-et-Garonne, avec l'appui de la délégation militaire départementale (DMD 82), dans le cadre des relations entre les armées et le monde économique. Elles servent à connaître les réserves opérationnelles et citoyennes (armées, gendarmerie, police) et leurs employeurs dans le département, et à développer les conventions de soutien avec ces employeurs. Seuls le correspondant et la DMD 82 ont accès aux réponses détaillées ; les résultats diffusés sont des statistiques (aucun résultat pour moins de 5 personnes). " + Q_RESTITUTION + " Votre employeur et votre école ne sont contactés qu'avec votre accord (R18, R10h). Les réponses sont conservées jusqu'au recensement suivant, au plus 3 ans ; vos coordonnées (R24) sont supprimées dès qu'elles ne sont plus utiles. Elles ne sont transmises aux associations de réservistes du département que si vous l'acceptez (R24c) ; ces associations en sont alors responsables. Vous pouvez consulter, corriger ou faire supprimer vos réponses auprès " + Q_CONTACT_DONNEES + ", en indiquant la référence affichée après l'envoi. Les réponses sont hébergées par Google (Sheets). Vous pouvez aussi adresser une réclamation à la CNIL."
  }
};

/* Toute commune « Hors du Tarn-et-Garonne » ouvre un champ pour préciser la commune et le département (code de la question suivi de h) */
Object.keys(QUESTIONNAIRES).forEach(function (t) {
  QUESTIONNAIRES[t].sections.forEach(function (s) {
    for (var i = s.q.length - 1; i >= 0; i--) {
      var q = s.q[i];
      if (q.type !== "commune" || q.horsListe === false) continue;
      var si = {}; si[q.id] = ["Hors du Tarn-et-Garonne"];
      s.q.splice(i + 1, 0, { id: q.id + "h", lib: "Hors du Tarn-et-Garonne : précisez", type: "groupe", si: si, champs: [
        { cle: "commune", lib: "Commune", type: "texte", max: 100 }, { cle: "departement", lib: "Département", type: "texte", max: 60 }] });
    }
  });
});

/* Toute question qui propose « Autre » reçoit un champ « Précisez » (code de la question suivi de p), affiché seulement si « Autre » est choisi */
Object.keys(QUESTIONNAIRES).forEach(function (t) {
  QUESTIONNAIRES[t].sections.forEach(function (s) {
    for (var i = s.q.length - 1; i >= 0; i--) {
      var q = s.q[i];
      if (!q.options || q.options.indexOf("Autre") < 0 || q.sansPrecision) continue;
      var si = {}; si[q.id] = ["Autre"];
      s.q.splice(i + 1, 0, { id: q.id + "p", lib: "Précisez « autre »", type: "texte", si: si });
    }
  });
});

/* Bornes des nombres (par défaut 0 à 5 000) */
var Q_MAX = { B6: 365, B7: 100, R15j: 365, R15n: 365, R10j: 365, R10k: 60, nbEmployeur: 500, case: 5000 };
var Q_LONGUEURS = { texte: 200, zone: 2000, A4: 200 };
var Q_EMPLOYEURS_MAX = 50;
/* Lien de l'employeur avec la défense ou la sécurité intérieure (informations publiques) */
var Q_LIENS_DEFENSE = ["Fournisseur des armées", "Fournisseur des forces de sécurité", "Industrie de défense", "Aucun lien connu", "Ne sait pas"];
var Q_CONVENTION = ["Oui", "Non", "Ne sait pas"];
/* Lettres (accents compris), chiffres, espaces et ponctuation courante. Interdits : < > { } [ ] = ` $ \ | ^ ~ * # et toute adresse web. */
var Q_CARACTERES = /^[\p{L}\p{N}\p{Zs} .,'’()\/&:;+°%\-?!"«»@_\n\r]*$/u;
var Q_LIEN = /(https?:|www\.|ftp:|javascript:|data:|\.(com|net|org|ru|cn|xyz|top|io)\b)/i;
var Q_COURRIEL = /^[A-Za-z0-9._%+\-]{1,64}@[A-Za-z0-9.\-]{1,120}\.[A-Za-z]{2,24}$/;
/* Téléphone : chiffres, espaces, points, tirets, + initial ; 9 à 15 chiffres */
var Q_TELEPHONE = /^\+?[0-9][0-9 .\-]{7,22}$/;
function qTelephoneValide(t) { var c = t.replace(/\D/g, ""); return Q_TELEPHONE.test(t) && c.length >= 9 && c.length <= 15; }

function qTexteValide(v, max) {
  if (typeof v !== "string") return "texte attendu";
  var t = v.replace(/\r\n/g, "\n").trim();
  if (t.length > max) return "trop long (" + max + " caractères au plus)";
  if (!Q_CARACTERES.test(t)) return "caractères non autorisés";
  if (Q_LIEN.test(t)) return "les liens ne sont pas acceptés";
  return "";
}
function qEntierValide(v, max) {
  if (typeof v !== "number" || !isFinite(v) || Math.floor(v) !== v || v < 0 || v > max) return "nombre entier de 0 à " + max + " attendu";
  return "";
}
/* Clé de contrôle d'un SIREN (algorithme de Luhn) */
function qSirenValide(s) {
  if (!/^\d{9}$/.test(s)) return false;
  var t = 0;
  for (var i = 0; i < 9; i++) { var c = Number(s.charAt(8 - i)); if (i % 2 === 1) { c *= 2; if (c > 9) c -= 9; } t += c; }
  return t % 10 === 0;
}

/* Affichage conditionnel : une question est sans objet si une réponse précédente figure dans sa liste « sauf ».
   Une question précédente sans réponse ne masque rien. */
function qSansObjet(q, rep) {
  // « si » : la question n'apparaît que si une réponse précédente figure dans la liste
  if (q.si && Object.keys(q.si).some(function (k) {
    var v = rep[k];
    if (v === undefined) return true;
    return Array.isArray(v) ? !v.some(function (x) { return q.si[k].indexOf(x) >= 0; }) : q.si[k].indexOf(v) < 0;
  })) return true;
  if (!q.sauf) return false;
  return Object.keys(q.sauf).some(function (k) { return rep[k] !== undefined && rep[k] !== "" && q.sauf[k].indexOf(rep[k]) >= 0; });
}
function qOptionExclue(q, option, rep) {
  var c = q.optionsSauf && q.optionsSauf[option];
  return !!c && qSansObjet({ sauf: c }, rep);
}

/* Valide une réponse complète. listes = { epcis: [...], formations: [...], communes: [...] }.
   Retourne { ok, erreurs: [{id, message}], propre } ; propre ne contient que des clés connues et des valeurs normalisées. */
function validerReponses(type, rep, listes) {
  var def = QUESTIONNAIRES[type], erreurs = [], propre = {};
  if (!def) return { ok: false, erreurs: [{ id: "", message: "Questionnaire inconnu." }], propre: null };
  if (!rep || typeof rep !== "object" || Array.isArray(rep)) return { ok: false, erreurs: [{ id: "", message: "Réponse illisible." }], propre: null };
  var epcis = (listes && listes.epcis || []).concat(["Hors du Tarn-et-Garonne"]);
  var communes = (listes && listes.communes || []).concat(["Hors du Tarn-et-Garonne"]);
  var questions = {};
  def.sections.forEach(function (s) { s.q.forEach(function (q) { questions[q.id] = q; }); });
  Object.keys(rep).forEach(function (k) { if (!questions[k]) erreurs.push({ id: k, message: "champ inconnu" }); });
  var err = function (id, m) { erreurs.push({ id: id, message: m }); };
  Object.keys(questions).forEach(function (id) {
    var q = questions[id], v = rep[id];
    var vide = v === undefined || v === null || v === "" || (Array.isArray(v) && !v.length) || (typeof v === "object" && !Array.isArray(v) && v !== null && !Object.keys(v).length);
    if (vide) { if (q.obligatoire) err(id, "réponse obligatoire"); return; }
    var e = "";
    switch (q.type) {
      case "formation":
        var formations = (listes && listes.formations || []).filter(function (f) { return f !== "Autre formation"; }).concat(["Autre formation"]);
        if (typeof v !== "string" || formations.indexOf(v) < 0) e = "formation non prévue : choisissez « Autre formation » et précisez"; else propre[id] = v;
        break;
      case "courriel":
        if (typeof v !== "string" || v.trim().length > 120 || !Q_COURRIEL.test(v.trim())) e = "adresse électronique invalide"; else propre[id] = v.trim();
        break;
      case "texte": case "zone":
        e = qTexteValide(v, Q_LONGUEURS[id] || Q_LONGUEURS[q.type]);
        if (!e) propre[id] = String(v).replace(/\r\n/g, "\n").trim();
        break;
      case "nombre":
        e = qEntierValide(v, Q_MAX[id] || Q_MAX["case"]);
        if (!e) propre[id] = v;
        break;
      case "choix":
        if (typeof v !== "string" || q.options.indexOf(v) < 0) e = "choix non prévu"; else propre[id] = v;
        break;
      case "epci":
        if (typeof v !== "string" || epcis.indexOf(v) < 0) e = "intercommunalité non prévue"; else propre[id] = v;
        break;
      case "commune":
        var liste = q.horsListe === false ? communes.filter(function (c) { return c !== "Hors du Tarn-et-Garonne"; }) : communes;
        if (typeof v !== "string" || liste.indexOf(v) < 0) e = "commune non prévue"; else propre[id] = v;
        break;
      case "groupe":
        if (typeof v !== "object" || Array.isArray(v)) { e = "réponse illisible"; break; }
        var g = {}, cles = q.champs.map(function (c) { return c.cle; });
        Object.keys(v).forEach(function (k) { if (cles.indexOf(k) < 0) e = "champ inconnu"; });
        if (e) break;
        q.champs.forEach(function (c) {
          var x = v[c.cle];
          if (x === undefined || x === null || x === "") return;
          if (typeof x !== "string") { e = c.lib + " : texte attendu"; return; }
          x = x.trim();
          if (!x) return;
          if (c.type === "texte") { var t = qTexteValide(x, c.max || 200); if (t) { e = c.lib + " : " + t; return; } }
          else if (c.type === "courriel") { if (x.length > 120 || !Q_COURRIEL.test(x)) { e = c.lib + " : adresse invalide"; return; } }
          else if (c.type === "telephone") { if (!qTelephoneValide(x)) { e = c.lib + " : numéro invalide"; return; } }
          else if (c.type === "siren") { x = x.replace(/\s/g, ""); if (!qSirenValide(x)) { e = c.lib + " : SIREN invalide"; return; } }
          g[c.cle] = x;
        });
        if (!e && Object.keys(g).length) propre[id] = g;
        break;
      case "multi":
        if (!Array.isArray(v) || v.length > q.options.length || v.some(function (x) { return typeof x !== "string" || q.options.indexOf(x) < 0; })) e = "choix non prévu";
        else if (q.max && v.length > q.max) e = q.max + " choix au plus";
        else propre[id] = v.filter(function (x, i) { return v.indexOf(x) === i; });
        break;
      case "epcinombres": case "competencesnombres": case "communesnombres":
        var autorises = q.type === "epcinombres" ? epcis : q.type === "communesnombres" ? communes : Q_COMPETENCES, o = {};
        if (typeof v !== "object" || Array.isArray(v)) { e = "tableau attendu"; break; }
        Object.keys(v).forEach(function (k) {
          if (autorises.indexOf(k) < 0) e = "ligne non prévue";
          else if (qEntierValide(v[k], Q_MAX["case"])) e = qEntierValide(v[k], Q_MAX["case"]);
          else if (v[k] > 0) o[k] = v[k];
        });
        if (!e) propre[id] = o;
        break;
      case "employeurs":
        if (!Array.isArray(v) || v.length > Q_EMPLOYEURS_MAX) { e = Q_EMPLOYEURS_MAX + " employeurs au plus"; break; }
        var lignes = [];
        v.forEach(function (x, i) {
          if (!x || typeof x !== "object" || Array.isArray(x)) { e = "ligne " + (i + 1) + " illisible"; return; }
          Object.keys(x).forEach(function (k) { if (["nom", "commune", "siren", "nb", "conv", "lien"].indexOf(k) < 0) e = "ligne " + (i + 1) + " : champ inconnu"; });
          var l = {};
          if (qTexteValide(x.nom || "", 200) || !String(x.nom || "").trim()) { e = "ligne " + (i + 1) + " : nom d'employeur invalide"; return; }
          l.nom = String(x.nom).trim();
          if (x.commune) { if (qTexteValide(x.commune, 100)) { e = "ligne " + (i + 1) + " : commune invalide"; return; } l.commune = String(x.commune).trim(); }
          if (x.siren) { var s = String(x.siren).replace(/\s/g, ""); if (!qSirenValide(s)) { e = "ligne " + (i + 1) + " : SIREN invalide"; return; } l.siren = s; }
          if (x.nb !== undefined && x.nb !== "") { var n = Number(x.nb); if (qEntierValide(n, Q_MAX.nbEmployeur)) { e = "ligne " + (i + 1) + " : nombre invalide"; return; } l.nb = n; }
          if (x.conv) { if (Q_CONVENTION.indexOf(x.conv) < 0) { e = "ligne " + (i + 1) + " : convention invalide"; return; } l.conv = x.conv; }
          if (x.lien) { if (Q_LIENS_DEFENSE.indexOf(x.lien) < 0) { e = "ligne " + (i + 1) + " : lien non prévu"; return; } l.lien = x.lien; }
          lignes.push(l);
        });
        if (!e) propre[id] = lignes;
        break;
      default: e = "type inconnu";
    }
    if (e) err(id, e);
  });
  // Contrôles particuliers
  if (propre.R18d && propre.R18d.indexOf("Oui") === 0 && !propre.R24) err("R18d", "indiquez une adresse ou un téléphone en G (R24) pour être prévenu");
  if (propre.R10h && propre.R10h.indexOf("J'autorise") === 0 && !propre.R10e) err("R10h", "indiquez aussi votre école ou CFA (R10e)");
  if ((propre.R18a || propre.R18c) && !(propre.R17 && propre.R17.nom)) err(propre.R18a ? "R18a" : "R18c", "indiquez aussi le nom de l'employeur (R17)");
  if (propre.A1 === "Autre formation" && !propre.A1b) err("A1b", "précisez la formation");
  if (propre.R24c === "Oui" && !propre.R24) err("R24c", "indiquez une adresse ou un téléphone en R24 pour qu'ils puissent être transmis");
  if (propre.R24b && !propre.R24) err("R24b", "indiquez une adresse ou un téléphone en R24 pour être recontacté");
  // Questions sans objet compte tenu des réponses précédentes (masquées sur la page) : refusées si elles arrivent quand même
  Object.keys(questions).forEach(function (id) {
    var q = questions[id];
    if (propre[id] === undefined) return;
    if (qSansObjet(q, propre)) err(id, "question sans objet compte tenu de vos réponses");
    else if (q.optionsSauf && typeof propre[id] === "string" && qOptionExclue(q, propre[id], propre)) err(id, "choix incompatible avec vos réponses précédentes");
  });
  if (type === "oar") {
    var n = function (k) { return propre[k] || 0; };
    if (propre.B2 !== undefined && propre.B1 !== undefined && n("B2") > n("B1")) err("B2", "ne peut dépasser B1");
    if (n("B3") + n("B4") + n("B5") > n("B2") && propre.B2 !== undefined) err("B3", "B3 + B4 + B5 ne peut dépasser B2");
    var c = ["C1", "C2", "C3", "C4", "C5", "C6", "C7"].reduce(function (t, k) { return t + n(k); }, 0);
    if (propre.B2 !== undefined && c > n("B2")) err("C1", "la somme de C1 à C7 ne peut dépasser B2");
    if (propre.B8 !== undefined && propre.B2 !== undefined && n("B8") > n("B2")) err("B8", "ne peut dépasser B2");
  }
  return { ok: !erreurs.length, erreurs: erreurs, propre: erreurs.length ? null : propre };
}
