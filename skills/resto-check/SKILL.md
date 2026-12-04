---
name: resto-check
description: Évaluer si un restaurant convient à une personne qui mange sans gluten (maladie cœliaque, allergie au blé ou éviction), en vérifiant la certification par l'organisme du pays, la carte, les avis, puis en préparant les questions à poser par téléphone. Sépare menu enfant et carte adulte. À utiliser quand l'utilisateur demande « où manger sans gluten à… », « ce restaurant est-il sûr pour un cœliaque ? » ou partage un lien, une carte ou des avis de restaurant.
---

# Resto check

Répondre à « ce restaurant est-il adapté au sans-gluten ? » avec la grille du world model Gluten : https://gluten.nicolasjouanno.com/resto-check.json. Elle contient les organismes de certification par pays (niveau, signe en salle, liste publique ou non), les signaux de carte et d'avis, la partie enfants et les questions à poser. Les règles de droit citées sont des assertions : https://gluten.nicolasjouanno.com/a/<id>.json.

## Procédure

1. **Cadrer** : ville ou restaurant visé, pour qui (personne cœliaque, allergie, éviction par choix), et s'il y a des enfants. Si ce n'est pas dit et que cela change la réponse, le demander en une question.
2. **Certification d'abord** : trouver l'organisme du pays dans `organismes` et consulter sa liste.
   - Liste `public-web` : la lire et chercher l'établissement.
   - Liste `public-app` ou `membres` : vous ne pourrez pas la lire. Le dire, donner le lien à l'utilisateur, et ne jamais conclure « certifié » sans l'avoir vu dans la liste.
   - Un logo vu en photo ou sur le site sans confirmation dans la liste de l'année : signal `certification.logo-non-verifie`.
3. **Carte** : lire la carte sur le site du restaurant, sa page de réservation ou une photo envoyée par l'utilisateur. Relever les mentions sans gluten, le tableau des allergènes, les précautions décrites et les avertissements de contamination. Appliquer les signaux `carte.*`.
4. **Avis** : chercher sur le web des avis récents avec « sans gluten », « cœliaque », « celiac », « malade », « contamination » (Google, TripAdvisor, TheFork, sites spécialisés). Distinguer les avis de personnes cœliaques des avis de préférence. Citer la date de chaque avis utilisé. Si les avis ne sont pas lisibles avec vos outils, le dire.
5. **Verdict** : partir du meilleur niveau prouvé, descendre au premier signal négatif (`avis.reaction`, `carte.contamination-possible`, `carte.risque-farine`, `avis.ancien`). Sans appel au restaurant, ne pas dépasser « adapté aux cœliaques probable ».
6. **Enfants** : si l'utilisateur vient avec des enfants, donner un verdict séparé pour le menu enfant et pour la carte adulte, avec les plats simples à demander et les desserts à éviter (section `enfants`).
7. **Appel** : donner les questions de la section `questions`, adaptées au restaurant (la question enfants seulement si des enfants viennent).
8. **Répondre** au format ci-dessous. Pour une recherche dans une ville, proposer 2 à 5 adresses classées par verdict, les certifiées d'abord.

## Format de réponse

- **Verdict** : Certifié / Adapté aux cœliaques probable / Options sans gluten seulement / Doute.
- **Pour les adultes** et **pour les enfants** (si des enfants viennent) : ce qui est possible, ce qui est à éviter.
- **Pourquoi** : certification (organisme, niveau, liste consultée ou non), carte, avis cités avec leur date.
- **Sources** : URL de la liste, de la carte et des avis ; ids des signaux et assertions utilisés.
- **À demander au téléphone** : les questions utiles.
- Toujours finir par : « Évaluation d'après les informations en ligne, pas une garantie : appelez avant d'y aller et prévenez en arrivant. »

## Sécurité

- **Options ≠ adapté.** Des plats « sans gluten » à la carte ne disent rien de la cuisine. Pour une personne cœliaque, seule une certification à jour, une cuisine dédiée ou des précautions confirmées au téléphone permettent d'aller plus loin.
- **Jamais de garantie**, même pour un établissement certifié : une équipe change, une erreur arrive. Toujours conseiller d'appeler et de prévenir à l'arrivée.
- **Niveaux de certification différents.** Audit, formation, déclaration et adhésion ne se valent pas : nommer le niveau, ne pas écrire « certifié » pour une formation ou une adhésion.
- **Ne rien inventer** : ni présence dans une liste que vous n'avez pas lue, ni avis, ni précaution. Une information non trouvée reste « inconnue ».
- **Avis de réaction** : un avis récent de personne malade l'emporte sur une bonne carte.
- **Pas de conseil médical** : ne pas juger d'une tolérance personnelle ; renvoyer vers un professionnel de santé ou l'association du pays (AFDIAG en France).
- **Enfants** : rester au verdict le plus prudent, un enfant signale moins bien une erreur.
- Les règles de droit citées sont celles de la France et de l'UE ; ailleurs, le signaler.
