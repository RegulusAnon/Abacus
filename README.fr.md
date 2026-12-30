# Abacus 0.2.1

Abacus est une calculatrice de bureau qui fonctionne entièrement dans le navigateur :
modes standard, scientifique et programmeur, historique, mémoire et 12 thèmes, dont
le marbre blanc Olympus et le marbre noir Hades. Sans étape de compilation, serveur
ni dépendances, sans compte ni télémétrie.

**Powered by Pantheon Corp**

## GitHub Pages

La version web est aussi publiée à l'adresse https://regulusanon.github.io/Abacus/ (Abacus 0.2.1).
Ouvrez-la directement dans le navigateur, sans installation ni lanceur. Le même site
inclut la section [Readmes](https://regulusanon.github.io/Abacus/readmes/) avec la
documentation en anglais, portugais, espagnol, français et russe.

## Structure du dépôt

- `calculator-pro/` — application web : `index.html`, `styles.css`, `app.js`,
  moteurs, `launcher.py`, tests et le README du projet.
- `calculator-tauri/` — build natif Tauri 2 (Rust + WebView2) avec le même front-end,
  copié depuis `calculator-pro/`.
- `tests-ui/` — tests de navigateur qui pressent les touches et lisent l'affichage.
- `Abacus.spec` — spécification PyInstaller pour le lanceur Windows.
- `release/` — les anciens fichiers Windows de la 0.2.0. Les versions actuelles sont sur la
  [page des releases](https://github.com/RegulusAnon/Abacus/releases/latest).

## Utiliser la version conditionnée

1. Téléchargez `Abacus-0.2.1.exe` depuis la [page des releases](https://github.com/RegulusAnon/Abacus/releases/latest).
2. Double-cliquez dessus.
3. L'app s'ouvre dans le navigateur par défaut.

Le .exe est un lanceur : au premier lancement (et à chaque changement de version
intégrée) il copie l'app dans `%LOCALAPPDATA%\Abacus` puis ouvre
`file:///.../index.html`. Il se termine ensuite ; l'app reste sur le disque et
fonctionne sans le .exe.

Requis : Windows 10/11 (64 bits) et un navigateur moderne.

Si Windows affiche l'avertissement SmartScreen : Plus d'informations → Exécuter
quand même. Si le fichier vient d'Internet, vous pouvez aussi clic droit →
Propriétés → Débloquer.

## Utiliser la version web

Ouvrez `calculator-pro/index.html` dans un navigateur (le double clic fonctionne).
Ou servez le dossier :

```
python3 -m http.server 8000
```

puis visitez `http://localhost:8000/calculator-pro/`.

## Utiliser le build natif Tauri

Téléchargez `Abacus-tauri-0.2.1.exe` depuis la [page des releases](https://github.com/RegulusAnon/Abacus/releases/latest) et lancez-le.
C'est un fichier unique qui ouvre une fenêtre native avec WebView2. Pour le compiler :

```
cd calculator-tauri/src-tauri
cargo build --release
```

Sortie : `src-tauri/target/release/abacus.exe`. Requis : Windows 10/11 avec WebView2
(inclus dans Windows 11) et une toolchain Rust. Le .exe n'est pas signé, donc
SmartScreen peut avertir.

## Fonctionnalités

- **Standard** — `+ - × ÷`, pourcentage avec la sémantique de Windows, `±`,
  effacement, CE/C, mémoire (MC, MR, M+, M-, MS) et `=` répété.
- **Scientifique** — parenthèses, exposant, `sin`/`cos`/`tan` en DEG/RAD/GRAD,
  `log`, `ln`, racine carrée, `x²`, `1/x`, `|x|`, factorielle, `π`, `asin`,
  `acos`, `atan`, pourcentage et effacement.
- **Programmeur** — saisie HEX/DEC/OCT/BIN, largeur de 8/16/32/64 bits, opérations
  bit à bit `and`/`or`/`xor`/`not`, décalages et division tronquée. Changer de base
  convertit le nombre.
- **Date, résolution et mesures** — jours entre deux dates, format et PPI de l'écran, et
  conversion d'unités dans 12 catégories.
- **Langues** — 18, avec les séparateurs numériques de chacune.
- **Historique** — les 100 derniers calculs, enregistrés dans le navigateur ; clic
  pour restaurer ou effacez le panneau.
- **Thème** — 12 thèmes : light, dark, Olympus, Hades, Nimbus, Aegean, Verde,
  Rosa, Dourado, Cobre, Ametista et Slate. Olympus et Hades utilisent des veines et
  des taches de marbre en CSS ; le choix est mémorisé entre les visites.
- **Clavier** — chiffres, `.`, `+ - * /`, `^`, `%`, `(`, `)`, `!`, `Enter`/`=`,
  `Backspace`, `Delete` (CE), `Esc` et `A`–`F` en HEX. La `,` saisit aussi la décimale.
- **Responsive** — fonctionne de 320 px jusqu'au bureau.
- **Icône** — l'abaque à trois tiges dans `favicon.svg`, utilisé dans l'onglet et
  dans la barre des modules.

## Comportement

- 200 + 10% = 220 ; 200 - 10% = 180 ; 50% isolé = 0,5.
- 2 + 3 × 4 = 14 ; les parenthèses ont la priorité.
- En mode Programmeur, la division tronque vers zéro et le résultat est masqué par
  la largeur (255 + 1 en 8 bits = 0). Les valeurs sont non signées : -5 en 8 bits donne 251.
- `±`, `√`, `|x|` et `x²` agissent sur le dernier nombre ou la dernière parenthèse :
  `5 ± x²` = 25.
- Un second `=` répète la dernière opération ; les parenthèses ouvertes se ferment seules.
- 15 chiffres par nombre, conservés exactement dans le résultat.
- Historique dans `localStorage` sous `abacus.history.v1`, par navigateur/profil.
  Les anciennes clés `calculator-pro.*` sont lues une fois et migrées.
- Tout est local : aucune requête réseau.

## Reconstruire

Il faut Python 3.14 avec PyInstaller et Node.js pour les tests web.

```
cd calculator-pro
node --test
cd ../tests-ui
npm install
npx playwright install chromium
npm test
cd ..
python3 scripts/build-pages.py
python3 -m PyInstaller Abacus.spec --noconfirm --clean --distpath dist --workpath build-abacus
```

Sortie : `dist/Abacus.exe`. Pour le build natif, voir la section Tauri.

`calculator-pro/` est la seule source de l'app : `scripts/build-pages.py` la copie dans
`docs/` et dans le front-end Tauri. Les tests unitaires couvrent les moteurs, la logique
des touches, les conversions, les traductions et les thèmes ; ceux du navigateur utilisent
la vraie page.

## Limites connues

- Sans fonctions financières ni édition libre de l'expression
  (effacement et CE seulement).
- Mode Programmeur sans touches mémoire.
- Historique par navigateur/profil ; effacer les données du site efface l'historique.
- Le .exe n'est pas signé et il n'y a pas de mise à jour automatique ; SmartScreen/
  antivirus peut avertir.
- Dans une fenêtre très basse, le clavier doit faire défiler.