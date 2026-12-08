# AS Expertise | site vitrine

Site statique (HTML, CSS, JavaScript sans dépendance) pour AS Expertise, cabinet d'expertise comptable à La Réunion.

## Lancer en local

```bash
python3 -m http.server 8000
```

Puis ouvrir http://localhost:8000.

## Fichiers

- `index.html` : page d'accueil (hero, offres, simulateur, fiscalité locale, méthode, contact, FAQ)
- `styles.css` : charte et mise en page
- `main.js` : menu, onglets, simulateur de tarif, formulaire de contact
- `mentions-legales.html` : page à compléter
- `assets/fonts/` : Bricolage Grotesque (licence OFL), auto-hébergée

## Charte

| Rôle | Nom | Hex |
| --- | --- | --- |
| Fond | Écume | `#EEF3F0` |
| Texte | Basalte | `#16202A` |
| Couleur principale | Lagon | `#0B5C63` |
| Teinte claire | Lagon pâle | `#CFE3DF` |
| Actions, marge du registre | Flamboyant | `#E4472F` |

## À compléter avant mise en ligne

1. Téléphone, e-mail, adresse et horaires : rechercher `data-placeholder` dans `index.html`.
2. Adresse e-mail de réception du formulaire : constante `CABINET_EMAIL` dans `main.js`. Le formulaire ouvre aujourd'hui la messagerie du visiteur (mailto) ; pour un envoi direct, brancher un service de formulaire (Formspree, Netlify Forms, etc.).
3. Grille tarifaire du simulateur : objet `TARIFS` en tête de `main.js`. Les montants actuels sont des valeurs de démonstration.
4. Numéro d'inscription à l'Ordre (pied de page) et toutes les mentions légales.
5. Avis clients et chiffres clés : à ajouter uniquement à partir de données réelles.
