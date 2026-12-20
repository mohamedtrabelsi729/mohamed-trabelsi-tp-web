document.addEventListener("DOMContentLoaded", () => {
  const entete = document.querySelector(".entete");
  const boutonMenu = document.getElementById("boutonMenu");
  const listeMenu = document.getElementById("navigationPrincipale");
  const liensMenu = listeMenu.querySelectorAll("a");

  function menuEstOuvert() {
    return listeMenu.classList.contains("est-ouverte");
  }

  function ouvrirMenu() {
    listeMenu.classList.add("est-ouverte");
    entete.classList.add("menu-ouvert");
    boutonMenu.setAttribute("aria-expanded", "true");
    boutonMenu.setAttribute("aria-label", "Fermer le menu");
    if (liensMenu.length > 0) {
      liensMenu[0].focus();
    }
  }

  function fermerMenu() {
    listeMenu.classList.remove("est-ouverte");
    entete.classList.remove("menu-ouvert");
    boutonMenu.setAttribute("aria-expanded", "false");
    boutonMenu.setAttribute("aria-label", "Ouvrir le menu");
  }

  boutonMenu.addEventListener("click", () => {
    if (menuEstOuvert()) {
      fermerMenu();
    } else {
      ouvrirMenu();
    }
  });

  liensMenu.forEach((lien) => {
    lien.addEventListener("click", fermerMenu);
  });

  document.addEventListener("keydown", (evenement) => {
    if (evenement.key === "Escape" && menuEstOuvert()) {
      fermerMenu();
      boutonMenu.focus();
    }
  });

  document.addEventListener("click", (evenement) => {
    if (menuEstOuvert() && !entete.contains(evenement.target)) {
      fermerMenu();
    }
  });

  const mediaLarge = window.matchMedia("(min-width: 881px)");
  mediaLarge.addEventListener("change", (evenement) => {
    if (evenement.matches) {
      fermerMenu();
    }
  });

  const formulaire = document.getElementById("formulaireReservation");
  const statut = document.getElementById("statutReservation");

  function dateDuJour() {
    const maintenant = new Date();
    const mois = String(maintenant.getMonth() + 1).padStart(2, "0");
    const jour = String(maintenant.getDate()).padStart(2, "0");
    return `${maintenant.getFullYear()}-${mois}-${jour}`;
  }

  const champDate = document.getElementById("date");
  const aujourdHui = dateDuJour();
  champDate.min = aujourdHui;

  function dateLisible(dateIso) {
    const date = new Date(`${dateIso}T12:00:00`);
    return date.toLocaleDateString("fr-FR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  const champs = {
    nom: {
      element: document.getElementById("nom"),
      erreur: document.getElementById("erreurNom"),
      verifier(valeur) {
        if (valeur.trim().length < 2) {
          return "Merci d’indiquer votre nom complet (2 caractères minimum).";
        }
        return "";
      },
    },
    email: {
      element: document.getElementById("email"),
      erreur: document.getElementById("erreurEmail"),
      verifier(valeur) {
        const formatEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
        if (!formatEmail.test(valeur.trim())) {
          return "Merci de saisir une adresse e-mail valide.";
        }
        return "";
      },
    },
    telephone: {
      element: document.getElementById("telephone"),
      erreur: document.getElementById("erreurTelephone"),
      verifier(valeur) {
        const numero = valeur.replace(/[\s.-]/g, "");
        if (numero === "") {
          return "";
        }
        if (!/^(?:\+216)?\d{8}$/.test(numero)) {
          return "Numéro invalide. Exemple : 20 123 456 ou +216 20 123 456.";
        }
        return "";
      },
    },
    personnes: {
      element: document.getElementById("personnes"),
      erreur: document.getElementById("erreurPersonnes"),
      verifier(valeur) {
        const nombre = Number(valeur);
        if (valeur.trim() === "" || !Number.isInteger(nombre) || nombre < 1 || nombre > 12) {
          return "Choisissez un nombre entier entre 1 et 12.";
        }
        return "";
      },
    },
    date: {
      element: champDate,
      erreur: document.getElementById("erreurDate"),
      verifier(valeur) {
        if (valeur === "") {
          return "Merci de choisir une date.";
        }
        if (valeur < aujourdHui) {
          return "La date doit être aujourd’hui ou dans le futur.";
        }
        return "";
      },
    },
    heure: {
      element: document.getElementById("heure"),
      erreur: document.getElementById("erreurHeure"),
      verifier(valeur) {
        if (valeur === "") {
          return "Merci de choisir une heure de réservation.";
        }
        return "";
      },
    },
  };

  function afficherErreur(champ, message) {
    champ.erreur.textContent = message;
    champ.element.classList.toggle("invalide", message !== "");
    champ.element.setAttribute("aria-invalid", String(message !== ""));
  }

  function verifierChamp(champ) {
    const message = champ.verifier(champ.element.value);
    afficherErreur(champ, message);
    return message === "";
  }

  Object.values(champs).forEach((champ) => {
    champ.element.addEventListener("input", () => {
      if (champ.element.getAttribute("aria-invalid") === "true") {
        verifierChamp(champ);
      }
    });

    champ.element.addEventListener("blur", () => {
      if (champ.element.value !== "") {
        verifierChamp(champ);
      }
    });
  });

  formulaire.addEventListener("submit", (evenement) => {
    evenement.preventDefault();
    statut.textContent = "";

    let formulaireValide = true;
    let premierChampInvalide = null;

    Object.values(champs).forEach((champ) => {
      const estValide = verifierChamp(champ);
      if (!estValide && premierChampInvalide === null) {
        premierChampInvalide = champ.element;
      }
      formulaireValide = formulaireValide && estValide;
    });

    if (!formulaireValide) {
      if (premierChampInvalide) {
        premierChampInvalide.focus();
      }
      return;
    }

    const nom = champs.nom.element.value.trim();
    const prenom = nom.split(/\s+/)[0];
    const nombre = champs.personnes.element.value;
    const dateChoisie = dateLisible(champs.date.element.value);
    const heureChoisie = champs.heure.element.value.replace(":", "h");
    const personneMot = nombre === "1" ? "personne" : "personnes";

    statut.textContent =
      `Merci ${prenom} ! Votre demande pour ${nombre} ${personneMot}, le ${dateChoisie} à ${heureChoisie}, ` +
      "a bien été enregistrée. Nous vous rappellerons pour la confirmer.";

    formulaire.reset();
    Object.values(champs).forEach((champ) => {
      afficherErreur(champ, "");
    });
    statut.focus();
  });
});