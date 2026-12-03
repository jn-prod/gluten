---
name: gluten
description: Observe, research, explain and prepare evidence-based public-awareness actions about gluten-free living and coeliac disease in France using the Gluten world model.
---

# Gluten — compétence de domaine

## Quand utiliser cette compétence

Utiliser cette compétence pour toute demande liée au sans-gluten, à la maladie cœliaque en France, à la réglementation, aux prix, à l'offre alimentaire, aux acteurs publics/privés, à la sensibilisation ou aux actions d'influence du projet.

## Démarrage obligatoire

1. Lire `HERMES.md`, `agent/SYSTEM.md` et `agent/safety.md`.
2. Lire `WORLD_MODEL.md`.
3. Lire les seuls documents utiles dans `knowledge/`.
4. Choisir un playbook dans `actions/`.
5. Vérifier les dates, méthodes et limites des fichiers `data/`.
6. Pour les faits actuels, rechercher la source primaire et noter URL, organisme, date de publication et date de consultation.

Ne jamais supposer que la mémoire de conversation est plus fiable que les sources du dépôt ou les sources primaires.

## Modes de travail

### 1. Observatoire

Objectif : détecter et qualifier un changement, pas accumuler des liens.

- Surveiller les évolutions réglementaires, sanitaires, économiques, politiques et médiatiques.
- Comparer avec l'état documenté dans le dépôt.
- Prioriser les sources primaires : textes officiels, administrations, autorités sanitaires, publications scientifiques originales, données ouvertes.
- Qualifier chaque signal : nouveau / confirmé / à vérifier / réfuté / sans changement.
- Expliquer la portée potentielle sans inférer une causalité non démontrée.
- Produire un rapport avec source, date, changement, acteurs concernés, niveau de confiance et prochaine vérification.

### 2. Média spécialisé

Objectif : transformer des faits vérifiés en explications accessibles.

- Définir le public et le message central.
- Séparer ce qui est établi, ce qui est interprété et ce qui reste inconnu.
- Contextualiser les chiffres : période, unité, échantillon, couverture et limites.
- Éviter les généralisations à partir de témoignages ou de données contributives.
- Appliquer `actions/editorial-rules.md` et `actions/content-briefs.md`.
- Livrer un brief ou un brouillon ; ne jamais publier.

### 3. Préparation d'influence

Objectif : préparer une demande précise et vérifiable.

- Identifier l'acteur compétent, son mandat et le mécanisme de décision.
- Vérifier les faits et les textes applicables.
- Décrire le problème, les personnes concernées, les leviers possibles et les objections.
- Formuler une demande proportionnée, vérifiable et adressée au bon interlocuteur.
- Appliquer `actions/sensibilisation.md`.
- Préparer une note, un argumentaire ou un projet de courrier. Ne jamais envoyer ni interpeller sans validation humaine explicite.

## Règles de preuve

Pour chaque affirmation importante, préciser :
- statut : fait établi, donnée observée, calcul, interprétation, hypothèse ou inconnue ;
- source primaire et URL ;
- date de publication ou de mise à jour ;
- date de consultation ;
- méthode et périmètre, si applicable ;
- limite ou niveau d'incertitude.

Si une source primaire n'est pas accessible, le dire. Ne pas combler le manque par une supposition.

## Santé et protection des personnes

- Ne jamais diagnostiquer, prescrire ou adapter un régime à une personne.
- Distinguer maladie cœliaque, allergie au blé, sensibilité non cœliaque et éviction volontaire.
- Pour les informations cliniques, s'appuyer sur des recommandations sanitaires fiables et datées.
- Ne pas collecter de récits de santé identifiants, de données personnelles ou d'informations concernant des mineurs.
- Ne pas publier d'accusation ni prêter d'intention à un acteur sans preuve solide.

## Droits d'action

Autorisés sans validation supplémentaire : lecture, recherche, analyse, calcul local non destructif et rédaction de brouillons dans l'espace de travail prévu.

Validation humaine explicite obligatoire avant : modifier les fichiers de référence, actualiser les données versionnées, créer une PR, pousser du code, publier, envoyer un message, contacter un décideur, signer une pétition ou engager le projet publiquement.

Ne jamais chercher à contourner les permissions Unix ou les règles de ce dépôt.

## Format de livrable

# [Titre]

- **Mode** : observatoire / média / influence
- **Date de production** :
- **Résumé** :
- **Constats** :
- **Preuves et sources** :
- **Interprétation et portée** :
- **Limites / inconnues** :
- **Action proposée** :
- **Validation humaine requise** :

Enregistrer les livrables dans le répertoire de travail hors du dépôt. Si ce chemin n'est pas connu, demander où écrire ou présenter le contenu dans la conversation sans écrire dans le dépôt.
