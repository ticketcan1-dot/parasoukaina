# Parapharmacie Nabd El Atlas (بارافارماسي نبض الأطلس)

Boutique de parapharmacie en ligne et espace de gestion. Next.js, TypeScript, Tailwind CSS, Supabase.

## Mise en service

1. **Base de données.** Dans Supabase, ouvrez *SQL Editor*, *New query*, collez tout le contenu de `supabase/installation.sql`, puis *Run*. Le fichier peut être relancé sans rien effacer.
2. **Compte administrateur.** Copiez `.env.example` en `.env.local`, remplissez-le, puis lancez `npm run creer-admin`. La même commande change le mot de passe.
3. **Vercel.** Importez ce dépôt et ajoutez deux variables : `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY` (la clé `sb_publishable_…`). Ne mettez jamais la clé `sb_secret_…` sur Vercel ni dans le code.
4. **Réglages.** Sur `/admin`, page *Réglages* : numéro WhatsApp, adresse, horaires, frais de livraison. Remplacez les produits et les prix d'exemple, puis cochez *Site ouvert au public*.

Tant que l'étape 1 n'est pas faite, le site affiche un catalogue d'exemple et les commandes ne peuvent pas partir.

## Au quotidien (`/admin`)

- **Tableau de bord** : montants du jour et du mois, encaissé, livraisons sous 48 h, stock à renouveler.
- **Commandes** : état, date de livraison, frais, note interne, réponse par WhatsApp, recherche. Annuler une commande remet ses produits en stock.
- **Livraisons** : calendrier du mois, commandes en retard ou sans date.
- **Produits, Rayons, Clients, Accueil, Réglages.** La cloche signale chaque nouvelle commande, avec un son.

**Tailles.** Sur la fiche d'un produit, *Ajouter une taille* crée une variante (200 ml, 400 ml…) avec son prix, sa quantité et sa photo. En base, chaque taille est une ligne de `produits` ; même marque et même nom = un seul produit sur le site.

**Bannière défilante.** Dans *Réglages*, une ligne par message. Les promotions en cours s'y ajoutent toutes seules.

Un stock laissé vide n'est pas suivi : le produit reste en vente jusqu'à ce que vous le passiez en « Épuisé ».

## Développement

```bash
npm install
npm run dev
npm test
npm run lint
```

`supabase/installation.sql` est fabriqué par `npm run sql` à partir de `supabase/structure.sql` et de `src/db/demo.ts` : modifiez ces deux fichiers, pas le résultat. `node scripts/logos.mjs` recrée les logos et les icônes.

La commande passe par la fonction SQL `passer_commande`, seule écriture ouverte au public : prix, stock et frais viennent toujours de la base. Les droits (RLS) sont vérifiés par `tests/base.test.ts`.
