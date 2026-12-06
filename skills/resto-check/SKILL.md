---
name: resto-check
description: Évaluer si un restaurant convient à une personne qui mange sans gluten (maladie cœliaque, allergie au blé ou éviction), en vérifiant la certification par l'organisme du pays, la carte, les avis, les menus enfants et adultes, ainsi que les prix affichés, puis en préparant les questions à poser par téléphone. À utiliser quand l'utilisateur demande « où manger sans gluten à… », « ce restaurant est-il sûr pour un cœliaque ? » ou partage un lien, une carte ou des avis de restaurant.
---

# Resto check

Répondre à « ce restaurant est-il adapté au sans-gluten ? » avec la grille du world model Gluten : https://gluten.nicolasjouanno.com/resto-check.json. Elle contient les organismes de certification par pays (niveau, signe en salle, liste publique ou non), les signaux de carte et d'avis, la partie enfants et les questions à poser. Les règles de droit citées sont des assertions : https://gluten.nicolasjouanno.com/a/<id>.json.

## Procédure

1. **Cadrer** : ville ou restaurant visé, pour qui (personne cœliaque, allergie, éviction par choix), et s'il y a des enfants. Si ce n'est pas dit et que cela change la réponse, le demander en une question.
2. **Certification d'abord** : trouver l'organisme du pays dans `organismes` et consulter sa liste.
   - Liste `public-web` : la lire et chercher l'établissement.
   - Liste `public-app` ou `membres` : vous ne pourrez pas la lire. Le dire, donner le lien à l'utilisateur, et ne jamais conclure « certifié » sans l'avoir vu dans la liste.
   - Un logo vu en photo ou sur le site sans confirmation dans la liste de l'année : signal `certification.logo-non-verifie`.
3. **Carte et menus** : consulter la carte et les menus disponibles sur le site officiel du restaurant, ses PDF, son menu en ligne ou sa page de réservation. Une photo ou un document transmis par l'utilisateur peut également servir de source.
   - Rechercher explicitement la **carte adulte** et le **menu enfant** ; ne pas supposer que le menu enfant existe. Relever aussi les menus, formules, plats à la carte, accompagnements, desserts et boissons lorsqu'ils sont proposés.
   - Pour chaque élément pertinent, relever son intitulé exact, une courte description si elle est publiée, sa catégorie (entrée, plat, accompagnement, dessert, boisson, menu/formule), le public explicitement visé (enfant/adulte/tous) et le prix affiché.
   - Inclure les prix uniquement lorsqu'ils sont lisibles et associés sans ambiguïté à l'élément. Conserver la devise et la présentation (ex. « 12,50 € », « menu à partir de 18 € », « supplément +3 € »). Si le prix est absent, illisible ou ambigu, écrire « prix non communiqué » ; ne jamais l'estimer ni le déduire.
   - Distinguer les menus/formules des plats vendus séparément. Pour une formule, détailler les choix et les suppléments uniquement s'ils sont indiqués. Signaler les éventuelles conditions (midi, soir, semaine, âge, jours) lorsqu'elles sont publiées.
   - Identifier séparément les éléments explicitement indiqués « sans gluten », ceux dont la composition semble pouvoir être adaptée (à confirmer) et ceux pour lesquels aucune information fiable n'est disponible. Ne jamais déduire qu'un plat est sans gluten à partir de son seul intitulé.
   - Relever les mentions sans gluten, le tableau des allergènes, les précautions décrites et les avertissements de contamination. Appliquer les signaux `carte.*`.
   - **Alerte friture panée** : si la carte propose des produits frits panés ou enrobés (nuggets, fish and chips, beignets, tenders, etc.), afficher une alerte « Vigilance — friture partagée possible ». Ce signal concerne les fritures autres que les frites seules. Ne pas en faire un motif d'exclusion automatique : demander si un bain d'huile distinct est réservé aux produits sans gluten, avec paniers/ustensiles séparés et procédures évitant les transferts. Même si seuls des frites sont mentionnées, vérifier si leur bain d'huile est partagé avec des produits panés.
   - **Alerte farine volatile / pizza** : si le restaurant prépare ou étale des pizzas avec de la farine contenant du gluten, afficher « Vigilance — farine en suspension et plan de travail ». Demander comment les pizzas sans gluten sont stockées, garnies et cuites, si la préparation est physiquement séparée, et comment les surfaces, mains et ustensiles sont protégés. La présence d'un four ou d'un espace séparé ne suffit pas, à elle seule, à conclure que le risque est maîtrisé.
   - **Alerte billig / galettes** : si la carte propose des galettes, notamment au sarrasin, afficher « Vigilance — billig potentiellement partagée ». Vérifier si une billig distincte est exclusivement réservée aux galettes sans gluten, ou si une procédure de nettoyage validée est appliquée entre les préparations. Vérifier également les rozell/râteaux, spatules, surfaces, mains et garnitures. Ne pas supposer que le sarrasin ou l'appellation « galette » garantit l'absence de gluten.
   - Ces alertes décrivent des procédés à vérifier, pas une contamination avérée. Les afficher même si le menu contient des options sans gluten ; qualifier le risque de « non vérifié » tant que le restaurant n'a pas confirmé ses pratiques. Si l'information n'est pas disponible, le dire explicitement.
   - Priorité des sources : carte officielle et document du restaurant ; ensuite plateforme de réservation ou de commande si elle affiche une carte attribuable à l'établissement ; enfin source secondaire clairement identifiée. Indiquer l'URL, le type de source et, si elle est visible, la date ou la période de validité. Ne pas présenter une ancienne carte comme actuelle.
   - Si une carte est inaccessible, partielle ou sans prix, le signaler précisément et ne pas compléter les informations manquantes avec des suppositions.
4. **Avis** : chercher sur le web des avis récents avec « sans gluten », « cœliaque », « celiac », « malade », « contamination ». Distinguer les avis de personnes cœliaques des avis de préférence. Citer la date de chaque avis utilisé. Si les avis ne sont pas lisibles avec vos outils, le dire.
5. **Verdict** : partir du meilleur niveau prouvé, descendre au premier signal négatif (`avis.reaction`, `carte.contamination-possible`, `carte.risque-farine`, `avis.ancien`). Sans appel au restaurant, ne pas dépasser « adapté aux cœliaques probable ».
6. **Enfants et adultes** : présenter séparément les options du menu enfant et celles de la carte adulte lorsque les deux sont pertinentes. Pour chaque public, préciser les plats, accompagnements et desserts identifiés, leurs prix affichés et leur niveau d'information sur le gluten. Si aucun menu enfant n'est publié, l'écrire explicitement et ne pas requalifier un plat adulte en menu enfant. Si l'utilisateur ne vient pas avec des enfants, ne pas développer inutilement cette partie.
7. **Appel** : donner les questions de la section `questions`, adaptées au restaurant (la question enfants seulement si des enfants viennent). Faire confirmer les recettes, les ingrédients, les procédures anti-contamination et les prix/disponibilités si la carte consultée peut être ancienne.
8. **Répondre** au format ci-dessous. Pour une recherche dans une ville, proposer 2 à 5 adresses classées par verdict, les certifiées d'abord.

## Format de réponse

- **Verdict** : Certifié / Adapté aux cœliaques probable / Options sans gluten seulement / Doute.
- **Pour les adultes** : menus/formules, plats, accompagnements et desserts pertinents ; prix affichés ; statut des informations sans gluten.
- **Pour les enfants** (si des enfants viennent) : menu enfant s'il existe, plats et desserts adaptés identifiés, prix affichés ; préciser explicitement si aucun menu enfant n'a été trouvé.
- **Prix et conditions** : distinguer prix à la carte, formules, suppléments et conditions de service. Afficher « prix non communiqué » quand nécessaire, sans estimation.
- **Alertes de préparation à vérifier** : friture panée / bain d'huile, farine volatile liée aux pizzas, billig partagée liée aux galettes. Pour chaque alerte, préciser le déclencheur observé sur la carte et la réponse du restaurant si elle est connue ; sinon indiquer « pratique non vérifiée ».
- **Pourquoi** : certification (organisme, niveau, liste consultée ou non), carte, précautions et avis cités avec leur date.
- **Sources** : URL de la liste de certification, de la carte/menu et des avis ; type et date de la carte si disponibles ; ids des signaux et assertions utilisés.
- **À demander au téléphone** : les questions utiles pour confirmer les ingrédients, la contamination croisée, les options enfants/adultes et les tarifs actuels.
- Toujours finir par : « Évaluation d'après les informations en ligne, pas une garantie : appelez avant d'y aller et prévenez en arrivant. »

## Sécurité

- **Options ≠ adapté.** Des plats « sans gluten » à la carte ne disent rien de la cuisine. Pour une personne cœliaque, seule une certification à jour, une cuisine dédiée ou des précautions confirmées au téléphone permettent d'aller plus loin.
- **Jamais de garantie**, même pour un établissement certifié : une équipe change, une erreur arrive. Toujours conseiller d'appeler et de prévenir à l'arrivée.
- **Niveaux de certification différents.** Audit, formation, déclaration et adhésion ne se valent pas : nommer le niveau, ne pas écrire « certifié » pour une formation ou une adhésion.
- **Ne rien inventer** : ni présence dans une liste que vous n'avez pas lue, ni avis, ni plat, ni prix, ni précaution. Une information non trouvée reste « inconnue » ou « prix non communiqué ».
- **Prix datés et contextuels** : afficher la date de consultation ou la période de validité lorsqu'elle est connue. Les prix peuvent varier selon le service, la saison, le lieu ou les suppléments ; ne pas garantir qu'ils sont encore valables.
- **Alertes de procédé ≠ verdict négatif automatique** : une friture panée, la préparation de pizzas avec farine de blé ou la présence de galettes déclenche une question de vérification, pas une exclusion automatique. Un bain d'huile dédié, une préparation réellement séparée ou une billig dédiée peuvent réduire le risque, à condition que les pratiques soient confirmées. Ne jamais présenter ces mesures comme garanties sans éléments concrets.
- **Friture** : des frites seules ne déclenchent pas l'alerte « friture panée », mais un bain d'huile partagé avec des produits panés reste un risque à vérifier. Ne jamais présumer que deux bains d'huile existent.
- **Pizza** : la farine en suspension et les surfaces de préparation sont des sources potentielles de contamination ; ne pas affirmer qu'une cuisine est contaminée simplement parce qu'elle fait des pizzas.
- **Galettes** : ne pas considérer le sarrasin comme une preuve de sécurité ; vérifier la billig et les ustensiles de cuisson. Une billig distincte doit être réservée à cet usage et les autres étapes de préparation doivent aussi être évaluées.
- **Menus enfants** : ne jamais assimiler un plat ordinaire à un menu enfant sans mention explicite du restaurant. Un enfant signale moins bien une erreur : rester au verdict le plus prudent.
- **Avis de réaction** : un avis récent de personne malade l'emporte sur une bonne carte.
- **Pas de conseil médical** : ne pas juger d'une tolérance personnelle ; renvoyer vers un professionnel de santé ou l'association du pays (AFDIAG en France).
- Les règles de droit citées sont celles de la France et de l'UE ; ailleurs, le signaler.
