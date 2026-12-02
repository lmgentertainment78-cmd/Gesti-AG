# Gesti’AG

Accueil Next.js pour la refonte du site public.

## Démarrage local

Avec Node.js 20.9 ou une version plus récente.

```sh
npm ci
npm run dev
```

Ouvrir http://localhost:3000. Pour vérifier le build de production, lancer `npm run build`.

## Fonctionnalités à relier avant la mise en ligne

- Le bouton de réservation ouvre une demande par e-mail. Les disponibilités et la connexion à l’espace client seront reliées à Supabase.
- Le formulaire newsletter est désactivé tant qu’il n’est pas relié à un service d’inscription.
- La fiche Google est accessible depuis le bloc avis. Les avis, les logos clients et les chiffres manquants restent à renseigner.
- Certaines pages secondaires pointent vers le site actuel. Remplacer ces liens par les futures routes avant la bascule du domaine.
