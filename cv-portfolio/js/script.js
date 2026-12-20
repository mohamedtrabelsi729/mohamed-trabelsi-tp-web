document.addEventListener("DOMContentLoaded", () => {
  const boutonTheme = document.getElementById("boutonTheme");
  const iconeTheme = boutonTheme.querySelector(".bouton-theme__icone");
  const texteTheme = boutonTheme.querySelector(".bouton-theme__texte");
  const CLE_THEME = "cv-portfolio.theme";

  function appliquerTheme(estSombre) {
    document.body.classList.toggle("sombre", estSombre);
    boutonTheme.setAttribute("aria-pressed", String(estSombre));
    boutonTheme.setAttribute(
      "aria-label",
      estSombre ? "Activer le mode clair" : "Activer le mode sombre"
    );
    iconeTheme.textContent = estSombre ? "☀" : "☾";
    texteTheme.textContent = estSombre ? "Mode clair" : "Mode sombre";
  }

  let themeMemorise = null;
  try {
    themeMemorise = localStorage.getItem(CLE_THEME);
  } catch (erreur) {
  }
  appliquerTheme(themeMemorise === "sombre");

  boutonTheme.addEventListener("click", () => {
    const estSombre = !document.body.classList.contains("sombre");
    appliquerTheme(estSombre);
    try {
      localStorage.setItem(CLE_THEME, estSombre ? "sombre" : "clair");
    } catch (erreur) {
    }
  });

  const boutonRetour = document.getElementById("retourHaut");

  function gererBoutonRetour() {
    boutonRetour.classList.toggle("visible", window.scrollY > 420);
  }

  gererBoutonRetour();
  window.addEventListener("scroll", gererBoutonRetour, { passive: true });

  boutonRetour.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  const blocCompetences = document.getElementById("blocCompetences");

  if ("IntersectionObserver" in window && blocCompetences) {
    const observateur = new IntersectionObserver(
      (entrees, obs) => {
        entrees.forEach((entree) => {
          if (entree.isIntersecting) {
            blocCompetences.classList.add("est-visible");
            obs.unobserve(blocCompetences);
          }
        });
      },
      { threshold: 0.25 }
    );
    observateur.observe(blocCompetences);
  } else if (blocCompetences) {
    blocCompetences.classList.add("est-visible");
  }

  const formulaire = document.getElementById("formulaireContact");
  const statut = document.getElementById("statutFormulaire");

  const champs = {
    nom: {
      element: document.getElementById("nom"),
      erreur: document.getElementById("erreurNom"),
      verifier(valeur) {
        if (valeur.trim().length < 2) {
          return "Veuillez saisir votre nom complet (2 caractères minimum).";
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
          return "Veuillez saisir une adresse e-mail valide, par exemple nom@exemple.com.";
        }
        return "";
      },
    },
    objet: {
      element: document.getElementById("objet"),
      erreur: document.getElementById("erreurObjet"),
      verifier(valeur) {
        if (valeur === "") {
          return "Veuillez choisir l’objet de votre message.";
        }
        return "";
      },
    },
    message: {
      element: document.getElementById("message"),
      erreur: document.getElementById("erreurMessage"),
      verifier(valeur) {
        if (valeur.trim().length < 10) {
          return "Votre message doit contenir au moins 10 caractères.";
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
    statut.classList.remove("succes");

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
      statut.textContent = "Le formulaire contient des erreurs. Merci de les corriger.";
      if (premierChampInvalide) {
        premierChampInvalide.focus();
      }
      return;
    }

    statut.textContent = "Merci ! Votre message est prêt. Je vous répondrai dès que possible.";
    statut.classList.add("succes");
    formulaire.reset();

    Object.values(champs).forEach((champ) => {
      afficherErreur(champ, "");
    });
  });
});