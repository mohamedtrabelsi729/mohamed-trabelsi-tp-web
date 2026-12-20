# mohamed-trabelsi-tp-web

Travaux pratiques de **Programmation Web 1** – ESEN La Manouba, année universitaire 2026–2027.

Le dépôt contient une page d’accueil et cinq mini-projets réalisés uniquement avec HTML, CSS et JavaScript, sans framework ni bibliothèque externe.

## Structure du dépôt

```text
mohamed-trabelsi-tp-web/
├── index.html                  Page d’accueil avec les liens vers les projets
├── css/style.css
├── cv-portfolio/
│   ├── index.html
│   ├── css/style.css
│   ├── js/script.js
│   └── images/mohamed.jpeg
├── restaurant/
│   ├── index.html
│   ├── css/style.css
│   ├── js/script.js
│   └── images/                 Photos des plats et de la salle
├── todo-list/
│   ├── index.html
│   ├── css/style.css
│   └── js/script.js
├── convertisseur/
│   ├── index.html
│   ├── css/style.css
│   └── js/script.js
└── pierre-feuille-ciseaux/
    ├── index.html
    ├── css/style.css
    └── js/script.js
```

## Projets

1. **CV / Portfolio** : présentation avec photo, formation, expériences et stages, dix certifications, compétences animées, projets et formulaire de contact validé en JavaScript. Mode sombre/clair mémorisé et bouton de retour en haut.
2. **Le Jasmin** : site vitrine d’un restaurant tunisien avec carte de six plats, menu hamburger sur mobile, formulaire de réservation validé et pied de page complet.
3. **Ma To-Do List** : ajout, suppression, tâches terminées, compteur, filtres, modification en ligne et sauvegarde dans `localStorage`.
4. **Convertisseur universel** : longueurs, masses, températures et devises, inversion des unités, gestion des erreurs et arrondi lisible.
5. **Pierre–Feuille–Ciseaux** : jeu contre l’ordinateur, scores, égalités, historique des manches, animations et victoire à cinq points.

## Auteur

Le site présente **Mohamed Trabelsi**, étudiant en Licence d’Économie Numérique à l’ESEN La Manouba (e-mail : mtrabelsi729@gmail.com).

- GitHub : https://github.com/mohamedtrabelsi729
- LinkedIn : https://www.linkedin.com/in/trabelsi-mohammed-503227415/

Les informations de la page d’accueil et du CV viennent du CV de l’étudiant : Baccalauréat professionnel en Informatique de gestion, dix certifications et coordonnées réelles.

La photo `cv-portfolio/images/mohamed.jpeg` est celle de l’étudiant. Les images du restaurant ont aussi été créées pour ce projet. Elles sont donc libres d’utilisation dans le cadre de ce TP.

## Tester le site en local

Depuis le dossier du dépôt :

```bash
python3 -m http.server 8000
```

Ouvrez ensuite `http://localhost:8000/` dans le navigateur.

## Déployer sur GitHub Pages

1. Créez un dépôt **public** nommé `mohamed-trabelsi-tp-web` (en minuscules, sans espaces ni accents).
2. Envoyez le contenu de ce dossier sur la branche `main` :

   ```bash
   git init
   git add .
   git commit -m "Ajout des cinq mini-projets de Programmation Web 1"
   git branch -M main
   git remote add origin https://github.com/mohamedtrabelsi729/mohamed-trabelsi-tp-web.git
   git push -u origin main
   ```

3. Dans GitHub : **Settings → Pages → Source : branche `main`, dossier `/ (root)` → Save**.
4. Attendez quelques minutes puis vérifiez :
   - `https://mohamedtrabelsi729.github.io/mohamed-trabelsi-tp-web/`
   - `https://mohamedtrabelsi729.github.io/mohamed-trabelsi-tp-web/cv-portfolio/`
   - `https://mohamedtrabelsi729.github.io/mohamed-trabelsi-tp-web/restaurant/`
   - `https://mohamedtrabelsi729.github.io/mohamed-trabelsi-tp-web/todo-list/`
   - `https://mohamedtrabelsi729.github.io/mohamed-trabelsi-tp-web/convertisseur/`
   - `https://mohamedtrabelsi729.github.io/mohamed-trabelsi-tp-web/pierre-feuille-ciseaux/`

Respectez les minuscules : GitHub Pages distingue `Style.css` de `style.css`.