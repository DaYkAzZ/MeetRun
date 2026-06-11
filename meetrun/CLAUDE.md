# MeetRun

WebApp de mise en relation de sportifs en zone rurale (coureurs, cyclistes, randonneurs).

## Stack

- Next.js 16.2.4 (App Router)
- React 19
- TypeScript
- Tailwind CSS 4
- NextAuth v5 (OAuth2 — Google + GitHub)
- Supabase (BDD PostgreSQL + Auth)

## Commandes

- `npm install` — installer les dépendances
- `npm run dev` — lancer le serveur de développement
- `npm run build` — build production
- `npm run lint` — linter

## Structure

```
app/
  (auth)/           → pages login/register
  (dashboard)/      → pages protégées (feed, profil, sorties)
  api/auth/         → NextAuth handler
  globals.css
  layout.tsx
  page.tsx          → landing page
components/
  ui/               → composants réutilisables
  layout/           → header, nav
lib/
  auth.ts           → config NextAuth
  supabase.ts       → client Supabase
  types.ts          → types TypeScript
```

## Variables d'environnement

Voir `.env.local.example` pour la liste complète des clés à renseigner.

## Règles de développement

- Toujours utiliser TypeScript strict
- App Router uniquement (pas de pages/)
- Composants server-side par défaut, 'use client' seulement si nécessaire
- Mobile-first design
