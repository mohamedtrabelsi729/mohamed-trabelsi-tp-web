document.addEventListener("DOMContentLoaded", () => {
  const CLE_STOCKAGE = "tp-web.todo.taches.v1";

  const formulaire = document.getElementById("formulaireAjout");
  const champTache = document.getElementById("champTache");
  const erreurAjout = document.getElementById("erreurAjout");
  const liste = document.getElementById("listeTaches");
  const compteur = document.getElementById("compteur");
  const messageVide = document.getElementById("messageVide");
  const titreVide = document.getElementById("titreVide");
  const texteVide = document.getElementById("texteVide");
  const boutonsFiltre = document.querySelectorAll(".filtre");
  const boutonEffacer = document.getElementById("boutonEffacerTerminees");

  let taches = chargerTaches();
  let filtreActif = "toutes";
  let tacheEnModification = null;

  function chargerTaches() {
    try {
      const donnees = localStorage.getItem(CLE_STOCKAGE);
      if (!donnees) {
        return [];
      }
      const tableau = JSON.parse(donnees);
      if (!Array.isArray(tableau)) {
        return [];
      }
      return tableau
        .filter((tache) => tache && typeof tache.texte === "string")
        .map((tache) => ({
          id: String(tache.id ?? creerId()),
          texte: tache.texte,
          terminee: Boolean(tache.terminee),
        }));
    } catch (erreur) {
      return [];
    }
  }

  function enregistrerTaches() {
    try {
      localStorage.setItem(CLE_STOCKAGE, JSON.stringify(taches));
    } catch (erreur) {
    }
  }

  function creerId() {
    return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  function tachesAffichees() {
    if (filtreActif === "actives") {
      return taches.filter((tache) => !tache.terminee);
    }
    if (filtreActif === "terminees") {
      return taches.filter((tache) => tache.terminee);
    }
    return taches;
  }

  function creerBoutonAction(classe, texte, label, action) {
    const bouton = document.createElement("button");
    bouton.type = "button";
    bouton.className = `tache__bouton ${classe}`;
    bouton.textContent = texte;
    bouton.setAttribute("aria-label", label);
    bouton.dataset.action = action;
    return bouton;
  }

  function creerElementTache(tache) {
    const element = document.createElement("li");
    element.className = "tache";
    element.dataset.id = tache.id;
    remplirElementTache(element, tache);
    return element;
  }

  function remplirElementTache(element, tache) {
    element.textContent = "";
    element.classList.toggle("tache--terminee", tache.terminee);

    const etiquetteCase = document.createElement("label");
    etiquetteCase.className = "tache__case";
    const caseTerminee = document.createElement("input");
    caseTerminee.type = "checkbox";
    caseTerminee.checked = tache.terminee;
    caseTerminee.dataset.action = "basculer";
    caseTerminee.setAttribute(
      "aria-label",
      tache.terminee
        ? `Marquer comme active : ${tache.texte}`
        : `Marquer comme terminée : ${tache.texte}`
    );
    etiquetteCase.appendChild(caseTerminee);
    element.appendChild(etiquetteCase);

    if (tacheEnModification === tache.id) {
      const champ = document.createElement("input");
      champ.type = "text";
      champ.className = "tache__champ";
      champ.value = tache.texte;
      champ.maxLength = 120;
      champ.dataset.action = "champ-modification";
      champ.setAttribute("aria-label", "Modifier la tâche");
      champ.setAttribute("aria-invalid", "false");
      element.appendChild(champ);

      const actions = document.createElement("div");
      actions.className = "tache__actions";
      actions.appendChild(creerBoutonAction("tache__bouton--valider", "✓", "Enregistrer la modification", "valider"));
      actions.appendChild(creerBoutonAction("tache__bouton--annuler", "✕", "Annuler la modification", "annuler"));
      element.appendChild(actions);
      return;
    }

    const boutonTexte = document.createElement("button");
    boutonTexte.type = "button";
    boutonTexte.className = "tache__texte";
    boutonTexte.textContent = tache.texte;
    boutonTexte.dataset.action = "modifier";
    boutonTexte.title = "Cliquer pour modifier";
    element.appendChild(boutonTexte);

    const actions = document.createElement("div");
    actions.className = "tache__actions";
    actions.appendChild(creerBoutonAction("tache__bouton--modifier", "✎", `Modifier : ${tache.texte}`, "modifier"));
    actions.appendChild(creerBoutonAction("tache__bouton--supprimer", "✕", `Supprimer : ${tache.texte}`, "supprimer"));
    element.appendChild(actions);
  }

  function rafraichirTache(id) {
    const tache = trouverTache(id);
    const element = liste.querySelector(`.tache[data-id="${id}"]`);
    if (!tache || !element) {
      afficherListe();
      return;
    }
    remplirElementTache(element, tache);
  }

  function afficherListe() {
    const visibles = tachesAffichees();
    liste.textContent = "";

    visibles.forEach((tache) => {
      liste.appendChild(creerElementTache(tache));
    });

    const restantes = taches.filter((tache) => !tache.terminee).length;
    compteur.textContent = `${restantes} ${restantes > 1 ? "tâches restantes" : "tâche restante"}`;

    if (visibles.length === 0) {
      messageVide.hidden = false;
      if (taches.length === 0) {
        titreVide.textContent = "Votre liste est vide";
        texteVide.textContent = "Ajoutez une première tâche pour commencer votre journée.";
      } else if (filtreActif === "actives") {
        titreVide.textContent = "Tout est terminé !";
        texteVide.textContent = "Aucune tâche active pour le moment. Profitez de votre pause.";
      } else {
        titreVide.textContent = "Aucune tâche terminée";
        texteVide.textContent = "Cochez une tâche pour la retrouver dans ce filtre.";
      }
    } else {
      messageVide.hidden = true;
    }

    boutonEffacer.disabled = !taches.some((tache) => tache.terminee);

    const champActif = liste.querySelector(".tache__champ");
    if (champActif) {
      champActif.focus();
      champActif.setSelectionRange(champActif.value.length, champActif.value.length);
    }
  }

  function ajouterTache(texte) {
    const texteNettoye = texte.trim().replace(/\s+/g, " ");
    if (texteNettoye === "") {
      return false;
    }
    taches.unshift({
      id: creerId(),
      texte: texteNettoye,
      terminee: false,
    });
    enregistrerTaches();
    return true;
  }

  function trouverTache(id) {
    return taches.find((tache) => tache.id === id);
  }

  function basculerTache(id) {
    const tache = trouverTache(id);
    if (tache) {
      tache.terminee = !tache.terminee;
      enregistrerTaches();
      afficherListe();
    }
  }

  function supprimerTache(id) {
    taches = taches.filter((tache) => tache.id !== id);
    if (tacheEnModification === id) {
      tacheEnModification = null;
    }
    enregistrerTaches();
    afficherListe();
  }

  function validerModification(id) {
    const tache = trouverTache(id);
    const champ = liste.querySelector(`.tache[data-id="${id}"] .tache__champ`);

    if (!tache || !champ) {
      return;
    }

    const nouveauTexte = champ.value.trim().replace(/\s+/g, " ");
    if (nouveauTexte === "") {
      champ.classList.add("invalide");
      champ.setAttribute("aria-invalid", "true");
      champ.focus();
      return;
    }

    tache.texte = nouveauTexte;
    tacheEnModification = null;
    enregistrerTaches();
    rafraichirTache(id);
  }

  formulaire.addEventListener("submit", (evenement) => {
    evenement.preventDefault();
    const texte = champTache.value;

    if (texte.trim() === "") {
      erreurAjout.textContent = "Une tâche vide ne peut pas être ajoutée. Écrivez quelques mots.";
      champTache.classList.add("invalide");
      champTache.setAttribute("aria-invalid", "true");
      champTache.focus();
      return;
    }

    if (texte.trim().length > 120) {
      erreurAjout.textContent = "La tâche ne doit pas dépasser 120 caractères.";
      champTache.classList.add("invalide");
      champTache.setAttribute("aria-invalid", "true");
      champTache.focus();
      return;
    }

    ajouterTache(texte);
    erreurAjout.textContent = "";
    champTache.classList.remove("invalide");
    champTache.setAttribute("aria-invalid", "false");
    champTache.value = "";
    tacheEnModification = null;

    if (filtreActif === "terminees") {
      changerFiltre("toutes");
    } else {
      afficherListe();
    }
    champTache.focus();
  });

  champTache.addEventListener("input", () => {
    if (champTache.value.trim() !== "") {
      erreurAjout.textContent = "";
      champTache.classList.remove("invalide");
      champTache.setAttribute("aria-invalid", "false");
    }
  });

  boutonsFiltre.forEach((bouton) => {
    bouton.addEventListener("click", () => {
      changerFiltre(bouton.dataset.filtre);
    });
  });

  function changerFiltre(nouveauFiltre) {
    filtreActif = nouveauFiltre;
    tacheEnModification = null;
    boutonsFiltre.forEach((bouton) => {
      const actif = bouton.dataset.filtre === filtreActif;
      bouton.classList.toggle("est-actif", actif);
      bouton.setAttribute("aria-pressed", String(actif));
    });
    afficherListe();
  }

  liste.addEventListener("click", (evenement) => {
    const bouton = evenement.target.closest("[data-action]");
    if (!bouton || bouton.tagName === "INPUT") {
      return;
    }

    const elementTache = bouton.closest(".tache");
    if (!elementTache) {
      return;
    }
    const id = elementTache.dataset.id;
    const action = bouton.dataset.action;

    if (action === "supprimer") {
      supprimerTache(id);
    } else if (action === "modifier") {
      tacheEnModification = id;
      afficherListe();
    } else if (action === "valider") {
      validerModification(id);
    } else if (action === "annuler") {
      tacheEnModification = null;
      rafraichirTache(id);
    }
  });

  liste.addEventListener("change", (evenement) => {
    const cible = evenement.target;
    if (cible.matches('input[type="checkbox"][data-action="basculer"]')) {
      const elementTache = cible.closest(".tache");
      if (elementTache) {
        basculerTache(elementTache.dataset.id);
      }
    }
  });

  liste.addEventListener("keydown", (evenement) => {
    if (!evenement.target.matches(".tache__champ")) {
      return;
    }
    const elementTache = evenement.target.closest(".tache");
    if (!elementTache) {
      return;
    }

    if (evenement.key === "Enter") {
      evenement.preventDefault();
      validerModification(elementTache.dataset.id);
    } else if (evenement.key === "Escape") {
      tacheEnModification = null;
      afficherListe();
    }
  });

  liste.addEventListener("focusout", (evenement) => {
    if (!evenement.target.matches(".tache__champ")) {
      return;
    }
    const elementTache = evenement.target.closest(".tache");
    if (!elementTache || tacheEnModification !== elementTache.dataset.id) {
      return;
    }

    const boutonClique = evenement.relatedTarget;
    if (boutonClique && elementTache.contains(boutonClique)) {
      return;
    }

    const id = elementTache.dataset.id;
    const champ = evenement.target;
    if (champ.value.trim() === "") {
      tacheEnModification = null;
      rafraichirTache(id);
    } else {
      validerModification(id);
    }
  });

  liste.addEventListener("input", (evenement) => {
    const champ = evenement.target;
    if (champ.matches(".tache__champ") && champ.value.trim() !== "") {
      champ.classList.remove("invalide");
      champ.setAttribute("aria-invalid", "false");
    }
  });

  boutonEffacer.addEventListener("click", () => {
    const nombreTerminees = taches.filter((tache) => tache.terminee).length;
    if (nombreTerminees === 0) {
      return;
    }

    const confirmation = window.confirm(
      `Supprimer définitivement ${nombreTerminees} ${nombreTerminees > 1 ? "tâches terminées" : "tâche terminée"} ?`
    );
    if (!confirmation) {
      return;
    }

    taches = taches.filter((tache) => !tache.terminee);
    tacheEnModification = null;
    enregistrerTaches();
    afficherListe();
  });

  afficherListe();
});