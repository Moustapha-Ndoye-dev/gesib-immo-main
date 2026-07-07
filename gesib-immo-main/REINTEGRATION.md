# Reintegration production

Ce guide est destine au dev qui doit remettre ce projet en production avec son propre compte Supabase.

## 1. Etat actuel du projet

- Frontend: React + Vite + TypeScript.
- Build: `npm run build`, sortie dans `dist`.
- Dossier Supabase: `supabase/` avec migrations SQL et Edge Functions.
- Edge Functions presentes: `create-admin-user` et `delete-admin-user`.
- Projet Supabase actuellement reference dans le code: `btphvtndzckznlcokcnc`.

Important: le frontend pointe encore en dur vers l'ancien Supabase dans `src/integrations/supabase/client.ts`, et `supabase/config.toml` contient aussi l'ancien `project_id`.

## 2. Pre-requis

- Node.js installe.
- Un compte Supabase avec un nouveau projet vide.
- Supabase CLI installee et connectee.
- Un hebergeur frontend: Vercel, Netlify ou autre hebergeur statique compatible Vite.

Installation locale:

```bash
npm install
npm run dev
```

Verification avant livraison:

```bash
npm run lint
npm run build
```

## 3. Creer et lier le nouveau projet Supabase

Dans Supabase, creer un nouveau projet puis recuperer:

- Project ref: la partie dans `https://<project-ref>.supabase.co`
- Project URL
- Anon / publishable key
- Service role key, uniquement pour les Edge Functions et jamais dans le frontend

Depuis la racine du projet:

```bash
supabase login
supabase link --project-ref <NEW_PROJECT_REF>
```

Mettre aussi a jour `supabase/config.toml`:

```toml
project_id = "<NEW_PROJECT_REF>"
```

## 4. Appliquer le schema SQL

Lancer d'abord un dry-run:

```bash
supabase db push --dry-run
```

Si le plan est correct:

```bash
supabase db push
```

Tables principales attendues par l'application:

- `profiles`
- `user_roles`
- `properties`
- `vehicles`
- `services`
- `portfolios`
- `leads`
- `settings`
- `page_views`
- `unique_views`
- `property_interactions`
- `user_sessions`
- `visitor_logs`

Buckets Storage attendus:

- `property-images`
- `portfolio-media`
- `vehicle-images`
- `service-media`

Point de vigilance: les types TypeScript reference `page_views`, `unique_views`, `property_interactions`, `user_sessions` et `visitor_logs`, mais les migrations locales ne contiennent pas de `CREATE TABLE` clair pour ces tables. Avant la prod, verifier leur presence dans Supabase. Si elles manquent, recuperer le schema complet depuis l'ancien projet ou creer une migration dediee avant de deployer.

## 5. Configurer le frontend sur le nouveau Supabase

Le fichier actuel `src/integrations/supabase/client.ts` contient:

```ts
const SUPABASE_URL = "https://btphvtndzckznlcokcnc.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "...";
```

Remplacer par des variables Vite:

```ts
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_PUBLISHABLE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
```

Puis definir ces variables en local et sur l'hebergeur:

```env
VITE_SUPABASE_URL=https://<NEW_PROJECT_REF>.supabase.co
VITE_SUPABASE_ANON_KEY=<NEW_ANON_OR_PUBLISHABLE_KEY>
```

Ne jamais exposer `SUPABASE_SERVICE_ROLE_KEY` dans une variable `VITE_*`.

## 6. Deployer les Edge Functions

Les fonctions locales utilisent:

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

Ces secrets sont disponibles dans l'environnement Supabase hosted. Si besoin, les definir explicitement:

```bash
supabase secrets set SUPABASE_URL=https://<NEW_PROJECT_REF>.supabase.co
supabase secrets set SUPABASE_ANON_KEY=<NEW_ANON_KEY>
supabase secrets set SUPABASE_SERVICE_ROLE_KEY=<NEW_SERVICE_ROLE_KEY>
```

Puis deployer:

```bash
supabase functions deploy create-admin-user
supabase functions deploy delete-admin-user
```

Les fonctions sont configurees dans `supabase/config.toml` avec `verify_jwt = false`, mais elles verifient elles-memes le token utilisateur et le role admin. Ne pas retirer cette verification interne.

## 7. Creer le premier administrateur

La creation d'admins depuis l'interface depend deja d'un admin connecte. Pour le premier admin:

1. Creer l'utilisateur dans Supabase Dashboard > Authentication > Users.
2. Copier son `user_id`.
3. Executer dans le SQL Editor:

```sql
insert into public.profiles (user_id, email, full_name)
values ('<AUTH_USER_ID>', '<ADMIN_EMAIL>', '<ADMIN_FULL_NAME>')
on conflict (user_id) do update set
  email = excluded.email,
  full_name = excluded.full_name;

insert into public.user_roles (user_id, role)
values ('<AUTH_USER_ID>', 'admin')
on conflict (user_id, role) do nothing;
```

Ensuite tester la connexion sur:

```text
/secure200/auth
```

## 8. Deployer le frontend

Build command:

```bash
npm run build
```

Publish directory:

```text
dist
```

Variables a renseigner sur l'hebergeur:

```env
VITE_SUPABASE_URL=https://<NEW_PROJECT_REF>.supabase.co
VITE_SUPABASE_ANON_KEY=<NEW_ANON_OR_PUBLISHABLE_KEY>
```

Les redirections SPA sont deja prevues:

- Vercel: `vercel.json`
- Netlify: `netlify.toml` et `public/_redirects`

## 9. Points a remplacer pour la prod finale

- Domaine public dans `index.html`, `public/sitemap.xml`, `public/robots.txt`, `src/components/SEO.tsx`, `src/components/SimpleSEO.tsx` et `src/utils/analytics.ts`.
- Emails, telephones et liens WhatsApp dans les composants de contact/services.
- Identifiants analytics si Google/Facebook/LinkedIn tracking est utilise.
- Contenu initial dans `settings`, `services`, `properties`, `vehicles` et `portfolios`.

## 10. Checklist de validation

- `npm run build` passe sans erreur.
- Le frontend utilise bien le nouveau `VITE_SUPABASE_URL`.
- Les migrations Supabase sont appliquees.
- Les tables analytics manquantes ont ete recreees si necessaire.
- Les buckets Storage existent et sont publics quand attendu.
- Upload image bien teste dans l'admin.
- Connexion admin OK sur `/secure200/auth`.
- Creation et suppression d'admin OK via les Edge Functions.
- Creation d'un bien immobilier OK.
- Creation d'un vehicule OK.
- Creation d'un portfolio OK.
- Formulaire de contact OK et visible dans `leads`.
- Routes directes fonctionnent apres refresh navigateur.

## References utiles

- Supabase CLI `db push`: https://supabase.com/docs/reference/cli/supabase-db-push
- Supabase Edge Functions et secrets: https://supabase.com/docs/guides/functions/secrets
- Vite variables d'environnement: https://vite.dev/guide/env-and-mode
