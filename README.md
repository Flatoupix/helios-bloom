# ☀️ HELIOS BLOOM — Cité-Jardin Solarpunk

Un jeu de **puzzle-arcade stratégique Solarpunk** jouable à un pouce sur mobile et à la souris/clavier sur navigateur, sans aucune dépendance externe.

## 🎮 Jouer en ligne

👉 **[Jouer à HELIOS BLOOM sur GitHub Pages](https://flatoupix.github.io/helios-bloom/)**

---

## ✨ Concept & Mécaniques

- **Île flottante 3D de 19 hexagones** : pose ou fais glisser tes capsules sur les terrasses d’argile suspendues dans les nuages.
- **Fusions évolutives (3+) & Cascades** : réunis au moins 3 tuiles identiques connectées pour les fusionner magnétiquement en un monument supérieur tout en libérant de l’espace (*Pousse Sauvage* → *Jardin Hydroponique* → *Serre Art-Nouveau* → *Tour Héliotrope* → *Arbre-Monde* → *Citadelle d’Héliopolis*).
- **Synergies Solarpunk** :
  - 💧 **Rosée & Bassins Cristallins** : irriguent les plantes voisines et multiplient les gains des fusions adjacentes (`×1.5` à `×2`).
  - 🔶 **Prismes & Arches Héliostat** : récoltent l’énergie de la flore et de l’eau voisines pour charger le **Rayon d’Or**.
  - 🐝 **Bourdon Solaire (Joker)** : complète automatiquement la fusion la plus précieuse parmi ses voisins.
- **Pouvoir actif « Rayon d’Or » & Réserve** : mets une capsule de côté (`R` / `Espace`), annule ton dernier coup (`Z`), et déclenche le **Rayon d’Or** (`E`) pour purifier les monolithes arides ou faire évoluer n’importe quelle tuile (`+1 rang`).
- **Reliques Roguelite, Défi du Jour & Herbier** : débloque 1 Relique parmi 3 à chaque palier écologique, relève le **Défi du Jour** (graine quotidienne commune + partage de carte en emojis) et complète l’**Herbier**.
- **Synthétiseur Web Audio procédural** : kalimba boisé, gouttes d’eau et accords pentatoniques Lydiens générés en temps réel.

## Du plateau au code

Le plateau est jouable dans le navigateur. Pour comprendre une cascade, partir des [coordonnées hexagonales](src/hex.js), suivre la résolution dans le [moteur](src/game-engine.js), puis observer le [rendu](src/renderer.js). Le [son](src/audio.js) est isolé des règles.

La répartition entre conception humaine, code personnel et assistance par IA reste à préciser.

## Développement local

Prévoir Python 3 pour le serveur statique et Node.js avec npm pour les [tests du moteur](tests/game-engine.test.js). Aucun paquet applicatif à installer. Lancer les tests dans un second terminal pendant que le serveur tourne.

```bash
# Lancer le serveur local sur http://127.0.0.1:4173
npm start

# Exécuter la suite de tests unitaires
npm test
```
