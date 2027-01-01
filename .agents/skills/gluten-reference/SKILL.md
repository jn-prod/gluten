---
name: gluten-reference
description: Répondre à une question sur le sans-gluten en France ou dans l'UE (règles d'étiquetage, seuils, allergènes, restauration, surcoût des produits, part des produits concernés) en citant le contexte de référence Gluten : assertions sourcées et datées, données de l'observatoire, notes de lecture. À utiliser pour toute question factuelle, chiffrée ou réglementaire sur le sans-gluten, y compris pour nourrir une réflexion publique ou politique.
---

# Gluten, contexte de référence

Ce contexte ne répond pas à la place de l'IA : il lui donne des faits vérifiés, des chiffres reproductibles et leurs limites. Point d'entrée : https://gluten.nicolasjouanno.com/llms.txt.

## Contrat de données

Ce domaine est une compétence sans état personnel : il ne se connecte à aucun compte et ne stocke rien sur l'utilisateur. Si l'utilisateur a déclaré une **mémoire externe** à son LLM (locale, GitHub, API, MCP, serveur…), c'est le LLM hôte qui s'y connecte et qui en lit les entrées ; à défaut, les mêmes informations sont demandées en conversation, sans les redemander si elles y figurent déjà.

- **Entrées déclarées, lues par le LLM hôte** : lorsqu'ils sont pertinents pour la question, le statut déclaré (maladie cœliaque, allergie au blé, sensibilité non cœliaque, éviction volontaire), les lieux vérifiés et le contexte de déplacement (ville, pays, dates) consignés dans la mémoire externe. Ne pas en déduire un statut qui n'y est pas écrit.
- **Produit** : une réponse sourcée et datée (assertions citées avec leur date de vérification, chiffres avec période et échantillon). Si la réponse vaut vérification ou sélection réutilisable, la proposer — datée — à la mémoire externe ; l'écriture n'a lieu que sur approbation de l'utilisateur, par le LLM hôte.
- **Consentement d'accès ≠ approbation d'action** : le consentement d'accès à la mémoire externe est donné par l'utilisateur à son LLM hôte, qui établit la connexion ; ce domaine ne le recueille pas et n'accède à rien par lui-même. L'approbation d'action (écrire dans la mémoire externe, envoyer un message, déposer un signalement) est distincte et se demande au cas par cas, avant l'action.
- **Sans stockage côté domaine** : Gluten ne stocke ni statut, ni lieux, ni contexte, ni résultat personnel ; il déclare la compétence, le LLM hôte lit, propose et, sur approbation, écrit.

## Où chercher

1. **Un fait (règle, définition, procédure)** : https://gluten.nicolasjouanno.com/world-model.json, ou une assertion à son URL stable https://gluten.nicolasjouanno.com/a/<id>.json. Chaque assertion a un id stable, une juridiction, un statut, ses dates de validité, sa date de vérification (`verifie_le`), sa date de revue (`revoir_avant`) et ses sources avec la citation exacte.
2. **Un chiffre « combien »** : l'observatoire.
   - [Surcoût](https://raw.githubusercontent.com/jn-prod/gluten/main/data/observatoire.json) : médiane au kilo, sans gluten contre standard, par type de produit, à partir des prix saisis en France dans Open Prices.
   - [Allergènes](https://raw.githubusercontent.com/jn-prod/gluten/main/data/allergenes.json) : part des produits vendus en France qui contiennent du gluten ou en portent la trace, d'après Open Food Facts.
   - Toujours donner la période, l'échantillon (nombre de produits et de prix), la méthode et la date de génération. Ce sont des données contributives : un ordre de grandeur, pas une statistique de la population ni le budget d'un foyer.
3. **Le contexte** : `WORLD_MODEL.md` (acteurs et relations), puis `knowledge/` (notes, lectures, hypothèses). Une note de `knowledge/` n'est pas une assertion : la présenter comme une lecture, pas comme un fait vérifié.
4. **Vérifier un produit** : skill `gluten-check`. **Évaluer un restaurant** : skill `resto-check`.

## Règles de réponse

- Citer l'id et l'URL de chaque assertion utilisée ; pour un chiffre, citer le fichier, la période et l'échantillon.
- Distinguer fait établi, donnée observée, calcul, interprétation, hypothèse et inconnue.
- Après `revoir_avant`, ne pas présenter une assertion comme actuelle sans relire sa source primaire.
- Ne pas présenter un projet de texte comme du droit en vigueur, ni une annonce comme une décision.
- Ne pas déduire une causalité d'une corrélation ou d'une succession de dates.
- Si le contexte ne couvre pas la question, le dire, puis chercher une source primaire datée (texte officiel, administration, autorité sanitaire, publication originale) et l'indiquer comme hors référence.

## Sécurité

- **Pas de conseil médical** : ne pas diagnostiquer, prescrire ni adapter un régime. Distinguer maladie cœliaque, allergie au blé, sensibilité non cœliaque et éviction par choix. Pour une question de santé personnelle, renvoyer vers un professionnel de santé ou l'association du pays (AFDIAG en France).
- **Ne rien inventer** : ni source, ni citation, ni chiffre, ni date, ni accès à une liste ou une base.
- **Vie privée** : ne pas collecter de données de santé ou personnelles inutiles ; ne pas exposer de mineurs.
- **Acteurs** : ne pas prêter d'intention ni formuler d'accusation sans preuve publique.
