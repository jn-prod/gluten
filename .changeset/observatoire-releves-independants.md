---
"gluten": patch
---

Découple les relevés prix et allergènes de l'observatoire : chaque source persiste indépendamment son fichier (écriture atomique, uniquement si le relevé est complet), l'échec d'une source ne perd plus l'autre et laisse son fichier précédent intact, et chaque fichier explicite sa propre fraîcheur (`generated_at` de fin de relevé, `periode.nature`).
