document.addEventListener("DOMContentLoaded", () => {
  const CHOIX = {
    pierre: { nom: "Pierre", emoji: "✊" },
    feuille: { nom: "Feuille", emoji: "✋" },
    ciseaux: { nom: "Ciseaux", emoji: "✌️" },
  };

  const ORDRE = ["pierre", "feuille", "ciseaux"];
  const POINTS_POUR_GAGNER = 5;
  const DELAI_ORDINATEUR = 450;

  const COUPS_BATTUS = {
    pierre: "ciseaux",
    feuille: "pierre",
    ciseaux: "feuille",
  };

  const boutonsChoix = document.querySelectorAll(".bouton-choix");
  const boutonRejouer = document.getElementById("boutonRejouer");
  const texteRejouer = document.getElementById("texteRejouer");

  const mainJoueur = document.getElementById("choixJoueur");
  const mainOrdinateur = document.getElementById("choixOrdinateur");

  const affichageScoreJoueur = document.getElementById("scoreJoueur");
  const affichageScoreOrdinateur = document.getElementById("scoreOrdinateur");
  const affichageScoreEgalites = document.getElementById("scoreEgalites");
  const jaugeJoueur = document.getElementById("jaugeJoueur");
  const jaugeOrdinateur = document.getElementById("jaugeOrdinateur");

  const messageManche = document.getElementById("messageManche");
  const detailManche = document.getElementById("detailManche");

  const listeHistorique = document.getElementById("historique");
  const historiqueVide = document.getElementById("historiqueVide");
  const nombreManches = document.getElementById("nombreManches");

  let scoreJoueur = 0;
  let scoreOrdinateur = 0;
  let scoreEgalites = 0;
  let nombreDeManches = 0;
  let partieTerminee = false;
  let mancheEnCours = false;
  let minuteurManche = null;

  function choixOrdinateur() {
    const indice = Math.floor(Math.random() * ORDRE.length);
    return ORDRE[indice];
  }

  function determinerResultat(choixJoueur, choixOrdi) {
    if (choixJoueur === choixOrdi) {
      return "egalite";
    }
    if (COUPS_BATTUS[choixJoueur] === choixOrdi) {
      return "gagne";
    }
    return "perdu";
  }

  function animerMain(element) {
    element.classList.remove("animation");
    void element.offsetWidth;
    element.classList.add("animation");
  }

  function animerScore(element) {
    element.classList.remove("animation");
    void element.offsetWidth;
    element.classList.add("animation");
  }

  function mettreAJourScores() {
    affichageScoreJoueur.textContent = String(scoreJoueur);
    affichageScoreOrdinateur.textContent = String(scoreOrdinateur);
    affichageScoreEgalites.textContent = String(scoreEgalites);
    jaugeJoueur.style.width = `${(scoreJoueur / POINTS_POUR_GAGNER) * 100}%`;
    jaugeOrdinateur.style.width = `${(scoreOrdinateur / POINTS_POUR_GAGNER) * 100}%`;
  }

  function desactiverChoix(estDesactive) {
    boutonsChoix.forEach((bouton) => {
      bouton.disabled = estDesactive;
    });
  }

  function ajouterALHistorique(choixJoueur, choixOrdi, resultat) {
    const element = document.createElement("li");
    element.className = "manche";

    const numero = document.createElement("span");
    numero.className = "manche__numero";
    numero.textContent = String(nombreDeManches);
    numero.setAttribute("aria-hidden", "true");

    const detail = document.createElement("span");
    detail.className = "manche__detail";

    const libelleResultat = {
      gagne: "Vous",
      perdu: "Ordinateur",
      egalite: "Égalité",
    };
    const badge = document.createElement("span");
    badge.className = `manche__badge manche__badge--${resultat}`;
    badge.textContent = { gagne: "Gagné", perdu: "Perdu", egalite: "Égalité" }[resultat];

    detail.append(
      `Manche ${nombreDeManches} : `,
      `${CHOIX[choixJoueur].emoji} contre ${CHOIX[choixOrdi].emoji} — `
    );
    const strong = document.createElement("strong");
    strong.textContent =
      resultat === "egalite" ? "match nul" : `${libelleResultat[resultat]} marque`;
    detail.appendChild(strong);

    element.append(numero, detail, badge);
    listeHistorique.appendChild(element);
    listeHistorique.scrollTop = listeHistorique.scrollHeight;

    historiqueVide.hidden = true;
    nombreManches.textContent = `${nombreDeManches} ${nombreDeManches > 1 ? "manches jouées" : "manche jouée"}`;
  }

  function terminerPartie() {
    partieTerminee = true;
    desactiverChoix(true);
    texteRejouer.textContent = "Rejouer";

    if (scoreJoueur >= POINTS_POUR_GAGNER) {
      messageManche.textContent = "🏆 Vous remportez la partie !";
      messageManche.className = "annonce__resultat gagne";
      detailManche.textContent = "Cinq points : beau travail ! Cliquez sur « Rejouer » pour une nouvelle partie.";
    } else {
      messageManche.textContent = "L’ordinateur remporte la partie…";
      messageManche.className = "annonce__resultat perdu";
      detailManche.textContent = "Pas de chance cette fois. Cliquez sur « Rejouer » pour prendre votre revanche.";
    }
  }

  function terminerManche(choixJoueur) {
    const choixOrdi = choixOrdinateur();
    const resultat = determinerResultat(choixJoueur, choixOrdi);

    mainOrdinateur.textContent = CHOIX[choixOrdi].emoji;
    animerMain(mainOrdinateur);

    nombreDeManches += 1;

    if (resultat === "gagne") {
      scoreJoueur += 1;
      animerScore(affichageScoreJoueur);
      messageManche.textContent = "Gagné ! 🎉";
      messageManche.className = "annonce__resultat gagne";
      detailManche.textContent =
        `${CHOIX[choixJoueur].nom} bat ${CHOIX[choixOrdi].nom.toLowerCase()}. Vous marquez un point.`;
    } else if (resultat === "perdu") {
      scoreOrdinateur += 1;
      animerScore(affichageScoreOrdinateur);
      messageManche.textContent = "Perdu !";
      messageManche.className = "annonce__resultat perdu";
      detailManche.textContent =
        `${CHOIX[choixOrdi].nom} bat ${CHOIX[choixJoueur].nom.toLowerCase()}. L’ordinateur marque un point.`;
    } else {
      scoreEgalites += 1;
      animerScore(affichageScoreEgalites);
      messageManche.textContent = "Égalité !";
      messageManche.className = "annonce__resultat";
      detailManche.textContent = `Vous avez choisi ${CHOIX[choixJoueur].nom.toLowerCase()} tous les deux. Aucun point.`;
    }

    mettreAJourScores();
    ajouterALHistorique(choixJoueur, choixOrdi, resultat);

    mancheEnCours = false;

    if (scoreJoueur >= POINTS_POUR_GAGNER || scoreOrdinateur >= POINTS_POUR_GAGNER) {
      terminerPartie();
    } else {
      desactiverChoix(false);
    }
  }

  function jouer(choixJoueur) {
    if (partieTerminee || mancheEnCours) {
      return;
    }

    mancheEnCours = true;
    desactiverChoix(true);

    mainJoueur.textContent = CHOIX[choixJoueur].emoji;
    animerMain(mainJoueur);
    mainOrdinateur.textContent = "…";
    mainOrdinateur.classList.remove("animation");

    messageManche.textContent = "L’ordinateur réfléchit…";
    messageManche.className = "annonce__resultat";
    detailManche.textContent = `Vous avez choisi ${CHOIX[choixJoueur].nom.toLowerCase()}.`;

    minuteurManche = window.setTimeout(() => {
      minuteurManche = null;
      terminerManche(choixJoueur);
    }, DELAI_ORDINATEUR);
  }

  function reinitialiserPartie() {
    if (minuteurManche !== null) {
      window.clearTimeout(minuteurManche);
      minuteurManche = null;
    }

    scoreJoueur = 0;
    scoreOrdinateur = 0;
    scoreEgalites = 0;
    nombreDeManches = 0;
    partieTerminee = false;
    mancheEnCours = false;

    mainJoueur.textContent = "❔";
    mainOrdinateur.textContent = "❔";
    mainJoueur.classList.remove("animation");
    mainOrdinateur.classList.remove("animation");

    messageManche.textContent = "À vous de jouer !";
    messageManche.className = "annonce__resultat";
    detailManche.textContent = "Choisissez pierre, feuille ou ciseaux ci-dessous.";

    listeHistorique.textContent = "";
    historiqueVide.hidden = false;
    nombreManches.textContent = "0 manche jouée";

    texteRejouer.textContent = "Réinitialiser la partie";
    desactiverChoix(false);
    mettreAJourScores();
    boutonRejouer.blur();
  }

  boutonsChoix.forEach((bouton) => {
    bouton.addEventListener("click", () => {
      jouer(bouton.dataset.choix);
    });
  });

  boutonRejouer.addEventListener("click", reinitialiserPartie);

  mettreAJourScores();
});