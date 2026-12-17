# Galerie photo du club

Un site qui ne sert qu'à une chose : montrer les photos du club et permettre à chacun de les télécharger.

- Tous ceux qui ont le lien peuvent voir les albums, sans compte ni mot de passe.
- On peut télécharger une photo, un album entier (.zip), ou seulement les photos qu'on a choisies.
- Ça marche sur téléphone : sur mobile, « Télécharger » ouvre le menu de partage, d'où l'on peut enregistrer la photo dans sa galerie.
- L'hébergement est gratuit (GitHub Pages).

---

## Espace administrateur (le plus simple)

Ouvrez **`admin.html`** à la fin de l'adresse du site (lien « Espace administrateur » en bas de chaque page) :
https://romerol64.github.io/ALE-Rugby-Galerie/admin.html

On peut y créer un album (date, catégorie, titre, photos), ajouter ou supprimer des photos, renommer ou supprimer un album. Ça marche aussi depuis un téléphone. Les photos sont réduites à 3000 pixels avant l'envoi, ce qui accélère l'envoi et retire les données de localisation (GPS).

**Première connexion :** il faut une clé d'accès GitHub, créée une fois par appareil ou par personne. Les étapes sont rappelées sur la page de connexion :
1. https://github.com/settings/personal-access-tokens/new
2. Nom « Galerie photo », expiration 1 an.
3. Repository access : **Only select repositories** → ce dépôt.
4. Repository permissions → **Contents : Read and write**.
5. Generate token, puis coller la clé dans l'espace administrateur.

Pour un autre bénévole : ajoutez-le comme collaborateur (Settings → Collaborators). Il crée ensuite une clé « classic » (https://github.com/settings/tokens/new) avec la case **public_repo**.

La clé reste enregistrée dans le navigateur de l'appareil. Sur un ordinateur partagé, cliquez sur « Se déconnecter » après usage. Si une clé est perdue ou volée, supprimez-la sur GitHub (Settings → Developer settings) : elle ne marche plus immédiatement.

## Ajouter un album directement sur GitHub (autre méthode)

1. Sur votre ordinateur, mettez les photos dans un dossier nommé comme l'album, par exemple :

   ```
   2026-12-13 Seniors - Victoire contre le XV Voisin
   ```

   Le format est : **date (AAAA-MM-JJ)**, puis **catégorie**, puis **` - Titre`**.
   Les catégories reconnues sont dans `club.json` (Seniors, Jeunes, École de rugby, Tournoi partenaires, Vie du club).
2. Ouvrez le dépôt sur github.com, puis le dossier **`photos`**.
3. Cliquez sur **Add file → Upload files**, puis glissez-déposez **le dossier entier** (pas seulement les photos) dans la page.
   GitHub accepte 100 fichiers par envoi : pour un gros album, faites-le en plusieurs fois, en déposant ensuite les photos restantes dans le dossier de l'album.
4. Cliquez sur **Commit changes**.

Le site se met à jour tout seul en 1 à 3 minutes (onglet **Actions** pour suivre).

**Ajouter des photos à un album existant :** ouvrez son dossier, puis Add file → Upload files.
**Supprimer une photo :** ouvrez-la dans GitHub, puis cliquez sur « … » → Delete file.
**Supprimer un album :** supprimez toutes ses photos.

Formats acceptés : JPG, PNG, WebP. Pas besoin de réduire les photos : le site crée lui-même les miniatures et une version haute définition (2400 px) pour l'affichage et le téléchargement.

> Les albums d'exemple (photos dessinées) sont là pour la démonstration : supprimez-les quand vous ajoutez les vraies photos.

## Personnaliser le club

Modifiez **`club.json`** (cliquez dessus, puis sur le crayon) :

| Champ | Rôle |
|---|---|
| `nom` | Nom du club, affiché en haut |
| `nomCourt` | Nom court, affiché dans le bandeau du haut |
| `logo` | Logo blanc, affiché sur les photos en haut de page (`logo.png`) |
| `logoCouleur` | Logo en couleur, affiché en grand sur l'accueil et en bas de page (`logo-couleur.svg`) |
| `favicon` | Icône de l'onglet et de l'écran d'accueil du téléphone (`favicon.png`) |
| `couleurPrincipale` | Couleur des bandeaux, ex. `#7a1022` |
| `contact` | Adresse pour demander le retrait d'une photo |
| `categories` | Liste des catégories d'albums |

## Mise en ligne (une seule fois)

1. Créez un dépôt sur GitHub et envoyez-y ce dossier.
2. Dans le dépôt : **Settings → Pages → Build and deployment → Source : GitHub Actions**.
3. Lancez la publication : onglet **Actions → Publier la galerie → Run workflow** (ou ajoutez une photo).
4. L'adresse du site s'affiche dans Settings → Pages, de la forme `https://<compte>.github.io/<depot>/`. C'est ce lien que vous partagez au club.

Pour une adresse plus courte (ex. `photos.monclub.fr`), ajoutez un nom de domaine dans Settings → Pages → Custom domain.

## Limites à connaître

- GitHub Pages accepte un site d'environ **1 Go**, soit à peu près **1 500 à 2 000 photos** dans leur version haute définition. Au-delà, archivez les anciennes saisons dans un autre dépôt ou passez à un stockage dédié.
- Le dépôt garde les photos d'origine. GitHub recommande de rester sous quelques Go : n'hésitez pas à ne déposer que les meilleures photos.
- Le lien est public : toute personne qui l'a peut voir les photos. Pour les **mineurs**, assurez-vous d'avoir l'autorisation des parents (droit à l'image) et retirez sans délai toute photo qu'on vous demande d'enlever.

## Pour les techniciens

```bash
npm install
npm run apercu   # construit dist/ et l'ouvre sur http://localhost:3000
```

- `build.js` lit `photos/` et `club.json`, puis génère `dist/` (miniatures WebP, versions HD JPEG, `data.json`, `index.html`).
- `src/index.html` contient toute l'interface (HTML, CSS, JS, sans framework).
- `.github/workflows/publier.yml` reconstruit et publie le site à chaque modification de `main`.
