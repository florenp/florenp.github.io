# Prise de commande

Page web mobile pour composer une commande de boissons et afficher le total.

## Modifier les articles

Éditez uniquement `config.json` :

- `pageTitle` : titre affiché en haut de la page.
- `currency` : code devise, par exemple `EUR`, `USD` ou `CHF`.
- `locale` : format d'affichage, par exemple `fr-FR`.
- `categories` : liste des onglets.
- `items` : liste des articles de la catégorie.
- `id` : identifiant unique pour chaque catégorie et chaque article.
- `price` : prix au format décimal, avec un point (exemple : `3.5`).

Après une modification, poussez le fichier sur la branche `main`. GitHub Actions publiera automatiquement le site.

## Activer GitHub Pages

Dans **Settings > Pages**, choisissez **GitHub Actions** comme source si ce choix n'est pas déjà actif.
