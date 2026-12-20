document.addEventListener("DOMContentLoaded", () => {
  const categories = {
    longueur: {
      libelle: "Longueur",
      valeurExemple: "1",
      depart: "m",
      arrivee: "cm",
      note: "Longueurs : facteurs exacts (1 km = 1 000 m).",
      unites: {
        mm: { nom: "Millimètre", symbole: "mm", facteur: 0.001 },
        cm: { nom: "Centimètre", symbole: "cm", facteur: 0.01 },
        m: { nom: "Mètre", symbole: "m", facteur: 1 },
        km: { nom: "Kilomètre", symbole: "km", facteur: 1000 },
        pouce: { nom: "Pouce", symbole: "in", facteur: 0.0254 },
        pied: { nom: "Pied", symbole: "ft", facteur: 0.3048 },
      },
    },
    masse: {
      libelle: "Masse",
      valeurExemple: "1",
      depart: "kg",
      arrivee: "g",
      note: "Masses : la livre et l’once utilisent les valeurs internationales exactes.",
      unites: {
        mg: { nom: "Milligramme", symbole: "mg", facteur: 0.000001 },
        g: { nom: "Gramme", symbole: "g", facteur: 1 },
        kg: { nom: "Kilogramme", symbole: "kg", facteur: 1000 },
        tonne: { nom: "Tonne", symbole: "t", facteur: 1000000 },
        once: { nom: "Once", symbole: "oz", facteur: 28.349523125 },
        livre: { nom: "Livre", symbole: "lb", facteur: 453.59237 },
      },
    },
    temperature: {
      libelle: "Température",
      valeurExemple: "20",
      depart: "celsius",
      arrivee: "fahrenheit",
      note: "Températures : formules spécifiques (et non un simple facteur).",
      unites: {
        celsius: { nom: "Degré Celsius", symbole: "°C" },
        fahrenheit: { nom: "Degré Fahrenheit", symbole: "°F" },
        kelvin: { nom: "Kelvin", symbole: "K" },
      },
    },
    devise: {
      libelle: "Devise",
      valeurExemple: "100",
      depart: "EUR",
      arrivee: "TND",
      note: "Taux indicatifs : valeur en dinars tunisiens d’une unité de chaque devise (ex. : 1 EUR = 3,38 TND).",
      unites: {
        TND: { nom: "Dinar tunisien", symbole: "DT", tauxEnTND: 1 },
        EUR: { nom: "Euro", symbole: "€", tauxEnTND: 3.38 },
        USD: { nom: "Dollar américain", symbole: "$", tauxEnTND: 2.88 },
        GBP: { nom: "Livre sterling", symbole: "£", tauxEnTND: 3.86 },
        SAR: { nom: "Riyal saoudien", symbole: "SAR", tauxEnTND: 0.77 },
        AED: { nom: "Dirham des Émirats", symbole: "AED", tauxEnTND: 0.78 },
      },
    },
  };

  const boutonsCategorie = document.querySelectorAll(".categorie");
  const champValeur = document.getElementById("valeur");
  const selectDepart = document.getElementById("uniteDepart");
  const selectArrivee = document.getElementById("uniteArrivee");
  const boutonInverser = document.getElementById("boutonInverser");
  const blocTexte = document.querySelector(".champ-texte");
  const uniteSaisie = document.getElementById("uniteSaisie");
  const resultat = document.getElementById("resultat");
  const uniteResultat = document.getElementById("uniteResultat");
  const formule = document.getElementById("formuleConversion");
  const noteCategorie = document.getElementById("noteCategorie");
  const erreurConversion = document.getElementById("erreurConversion");

  let categorieActive = "longueur";

  function formaterNombre(nombre, decimalesMax) {
    return new Intl.NumberFormat("fr-FR", {
      maximumFractionDigits: decimalesMax,
      minimumFractionDigits: 0,
    }).format(nombre);
  }

  function formaterResultat(nombre) {
    if (categorieActive === "devise") {
      return new Intl.NumberFormat("fr-FR", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(nombre);
    }

    if (categorieActive === "temperature") {
      return new Intl.NumberFormat("fr-FR", {
        maximumFractionDigits: 2,
      }).format(nombre);
    }

    return new Intl.NumberFormat("fr-FR", {
      maximumSignificantDigits: 6,
    }).format(nombre);
  }

  function versCelsius(valeur, unite) {
    if (unite === "fahrenheit") {
      return (valeur - 32) * (5 / 9);
    }
    if (unite === "kelvin") {
      return valeur - 273.15;
    }
    return valeur;
  }

  function depuisCelsius(valeur, unite) {
    if (unite === "fahrenheit") {
      return valeur * (9 / 5) + 32;
    }
    if (unite === "kelvin") {
      return valeur + 273.15;
    }
    return valeur;
  }

  function convertir(valeur, depart, arrivee) {
    if (categorieActive === "temperature") {
      return depuisCelsius(versCelsius(valeur, depart), arrivee);
    }

    const unites = categories[categorieActive].unites;

    if (categorieActive === "devise") {
      return (valeur * unites[depart].tauxEnTND) / unites[arrivee].tauxEnTND;
    }

    return (valeur * unites[depart].facteur) / unites[arrivee].facteur;
  }

  function lireValeur() {
    const texte = champValeur.value.trim();

    if (texte === "") {
      return { erreur: "Veuillez saisir une valeur à convertir." };
    }

    const texteNormalise = texte.replace(/\s/g, "").replace(",", ".");

    if (!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(texteNormalise)) {
      return { erreur: "La valeur saisie n’est pas un nombre valide. Exemple : 12,5." };
    }

    const nombre = Number(texteNormalise);
    if (!Number.isFinite(nombre)) {
      return { erreur: "Ce nombre est trop grand pour être converti." };
    }

    if (categorieActive !== "temperature" && nombre < 0) {
      return { erreur: "Pour cette catégorie, la valeur ne peut pas être négative." };
    }

    return { valeur: nombre };
  }

  function afficherErreur(message) {
    erreurConversion.textContent = message;
    blocTexte.classList.toggle("invalide", message !== "");
    champValeur.setAttribute("aria-invalid", String(message !== ""));
    resultat.textContent = "—";
    uniteResultat.textContent = "";
    formule.textContent = "Corrigez la valeur pour obtenir un résultat.";
  }

  function convertirEtAfficher() {
    const lecture = lireValeur();

    if (lecture.erreur) {
      afficherErreur(lecture.erreur);
      return;
    }

    const depart = selectDepart.value;
    const arrivee = selectArrivee.value;
    const unites = categories[categorieActive].unites;
    const valeur = lecture.valeur;

    const resultatBrut = convertir(valeur, depart, arrivee);
    const resultatFormate = formaterResultat(resultatBrut);
    const valeurFormatee = formaterNombre(valeur, 6);

    afficherErreur("");
    resultat.textContent = resultatFormate;
    uniteResultat.textContent = unites[arrivee].symbole;
    formule.textContent =
      `${valeurFormatee} ${unites[depart].symbole} = ${resultatFormate} ${unites[arrivee].symbole}`;
    uniteSaisie.textContent = unites[depart].symbole;
  }

  function remplirUnites(categorie) {
    const configuration = categories[categorie];
    selectDepart.textContent = "";
    selectArrivee.textContent = "";

    Object.keys(configuration.unites).forEach((cle) => {
      const unite = configuration.unites[cle];
      const libelle = `${unite.nom} (${unite.symbole})`;
      selectDepart.add(new Option(libelle, cle));
      selectArrivee.add(new Option(libelle, cle));
    });

    selectDepart.value = configuration.depart;
    selectArrivee.value = configuration.arrivee;
  }

  function changerCategorie(categorie) {
    categorieActive = categorie;
    const configuration = categories[categorie];

    boutonsCategorie.forEach((bouton) => {
      const actif = bouton.dataset.categorie === categorie;
      bouton.classList.toggle("est-active", actif);
      bouton.setAttribute("aria-pressed", String(actif));
    });

    remplirUnites(categorie);
    champValeur.value = configuration.valeurExemple;
    noteCategorie.textContent = configuration.note;
    convertirEtAfficher();
  }

  boutonsCategorie.forEach((bouton) => {
    bouton.addEventListener("click", () => {
      changerCategorie(bouton.dataset.categorie);
    });
  });

  champValeur.addEventListener("input", convertirEtAfficher);
  selectDepart.addEventListener("change", convertirEtAfficher);
  selectArrivee.addEventListener("change", convertirEtAfficher);

  boutonInverser.addEventListener("click", () => {
    const ancienneDepart = selectDepart.value;
    selectDepart.value = selectArrivee.value;
    selectArrivee.value = ancienneDepart;
    convertirEtAfficher();
  });

  changerCategorie("longueur");
});