---
"gluten": patch
---

Régénère les exports publiés (32 assertions, skills trace et leur schéma, `resto-check` à jour) et corrige la CI de validation, qui régénérait les exports avant de les contrôler et laissait donc passer un export périmé. Le contrôle `pnpm run export -- --check` tourne désormais sur les fichiers tels que commités.
