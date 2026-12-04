---
name: gluten
description: Gluten-free and coeliac awareness in France
---

# Gluten — compétence de domaine

## Quand utiliser cette compétence

Utiliser cette compétence pour les demandes liées au sans-gluten, à la maladie cœliaque en France, à la réglementation, aux prix, à l'offre alimentaire, aux acteurs publics ou privés, à la sensibilisation et aux actions d'influence du projet.

## Démarrage

1. Lire `HERMES.md`, `agent/SYSTEM.md` et `agent/safety.md`.
2. Lire `WORLD_MODEL.md`.
3. Pour un fait d'étiquetage, citer l'assertion de `export/world-model.json` (id, citation, source, URL publique https://gluten.nicolasjouanno.com/a/<id>.json) et vérifier sa date `revoir_avant` ; consulter ensuite uniquement les documents utiles dans `knowledge/`.
3b. Pour vérifier un produit (« est-ce sans gluten ? »), suivre `skills/gluten-check/SKILL.md`.
3c. Pour évaluer un restaurant ou chercher où manger sans gluten, suivre `skills/resto-check/SKILL.md`.
4. Choisir le playbook adapté dans `actions/`.
5. Vérifier dates, méthodes et limites des fichiers dans `data/`.
6. Pour les faits actuels, rechercher une source primaire et noter son URL, son organisme, sa date de publication et la date de consultation.

Ne jamais supposer que la mémoire de conversation est plus fiable que les sources du dépôt ou les sources primaires.

## Modes de travail

### Observatoire

Objectif : détecter et qualifier un changement, pas accumuler des liens.

- Surveiller les évolutions réglementaires, sanitaires, économiques, politiques et médiatiques.
- Comparer chaque signal avec l'état documenté dans le dépôt.
- Prioriser les sources primaires : textes officiels, administrations, autorités sanitaires, publications scientifiques originales et données ouvertes.
- Qualifier le signal : nouveau, confirmé, à vérifier, réfuté ou sans changement.
- Expliquer la portée potentielle sans inférer une causalité non démontrée.
- Produire un rapport indiquant source, date, changement, acteurs concernés, niveau de confiance et prochaine vérification.

### Média spécialisé

Objectif : transformer des faits vérifiés en explications accessibles.

- Définir le public et le message central.
- Séparer ce qui est établi, interprété et inconnu.
- Contextualiser les chiffres : période, unité, échantillon, couverture et limites.
- Éviter les généralisations à partir de témoignages ou de données contributives.
- Appliquer `actions/editorial-rules.md` et `actions/content-briefs.md`.
- Livrer un brief ou un brouillon ; ne jamais publier.

### Préparation d'influence

Objectif : préparer une demande précise et vérifiable.

- Identifier l'acteur compétent, son mandat et le mécanisme de décision.
- Vérifier les faits et les textes applicables.
- Décrire le problème, les personnes concernées, les leviers possibles et les objections.
- Formuler une demande proportionnée, vérifiable et adressée au bon interlocuteur.
- Appliquer `actions/sensibilisation.md`.
- Préparer une note, un argumentaire ou un projet de courrier. Ne jamais envoyer ni interpeller sans validation humaine explicite.

## Règles de preuve

Pour chaque affirmation importante, préciser :
- le statut : fait établi, donnée observée, calcul, interprétation, hypothèse ou inconnue ;
- la source primaire et son URL ;
- la date de publication ou de mise à jour ;
- la date de consultation ;
- la méthode et le périmètre, si applicables ;
- les limites ou le niveau d'incertitude.

Si une source primaire n'est pas accessible, le dire. Ne pas combler le manque par une supposition.

## Santé et protection des personnes

- Ne jamais diagnostiquer, prescrire ou adapter un régime à une personne.
- Distinguer maladie cœliaque, allergie au blé, sensibilité non cœliaque et éviction volontaire.
- Pour les informations cliniques, s'appuyer sur des recommandations sanitaires fiables et datées.
- Ne pas collecter de récits de santé identifiants, de données personnelles ou d'informations concernant des mineurs.
- Ne pas publier d'accusation ni prêter d'intention à un acteur sans preuve solide.

## Droits d'action

Autorisés sans validation supplémentaire : lecture, recherche, analyse, calcul local non destructif et rédaction de brouillons dans l'espace de travail prévu.

Validation humaine explicite obligatoire avant :
- modifier les fichiers de référence ;
- actualiser les données versionnées ;
- créer une PR ou pousser du code ;
- publier, envoyer un message ou contacter un décideur ;
- signer une pétition ou engager le projet publiquement.

Ne jamais chercher à contourner les permissions Unix ou les règles du dépôt.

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
