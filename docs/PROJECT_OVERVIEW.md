## Présentation du projet – Plateforme véhicules d’occasion

Cette application permet d’exposer des véhicules d’occasion et de gérer les demandes de devis des clients. Un espace administrateur permet l’ajout et la gestion des véhicules avec toutes leurs caractéristiques. Le site est multilingue (fr, es, it, de, pt, nl) avec l’anglais comme langue par défaut.

### Public cible
- Acheteurs de véhicules d’occasion (grand public)
- Équipe interne (administrateurs, agents commerciaux)

---

## Objectifs
- Présenter un catalogue clair et filtrable de véhicules d’occasion.
- Permettre la collecte de leads via des demandes de devis complètes.
- Optimiser la conversion grâce à des fiches détaillées, des photos, et une expérience multilingue.

---

## Fonctionnalités principales

### Côté Administrateur (Back-office)
- Création/édition/suppression de véhicules
- Gestion des médias (photos multiples, photo principale, réordonnancement)
- Statuts d’annonce (brouillon, publié, réservé, vendu)
- Gestion des caractéristiques détaillées (voir schéma de données)
- Publication multilingue des contenus descriptifs (titre/description par langue si nécessaire)
- Suivi des demandes de devis (liste, statut, export)

### Côté Client (Front-office)
- Liste des véhicules avec pagination et filtres
- Fiches détaillées avec galerie photo
- Formulaire de demande de devis par véhicule
- Sélection/auto-détection de la langue
- Envoi d’emails de confirmation (dans la langue du client)

---

## Internationalisation (i18n)
- Langues supportées: fr, es, it, de, pt, nl (défaut en)
- Détection: segment d’URL, cookie, Accept-Language
- Messages d’interface et emails localisés
- Voir `docs/i18n-nextjs.md` pour l’implémentation technique

---

## Parcours utilisateur
1. Le client consulte la liste des véhicules (filtres par marque, modèle, année, prix, carburant, boîte, etc.).
2. Il ouvre la fiche d’un véhicule pour voir l’ensemble des caractéristiques et les photos.
3. Il remplit le formulaire « Demander un devis » avec ses coordonnées et éventuellement un message.
4. Le système enregistre la demande et notifie l’équipe commerciale; un email de confirmation est envoyé au client (dans sa langue).
5. L’équipe traite la demande, contacte le client et met à jour le statut si besoin (réservé/vendu).

---

## Modèle de données – Véhicule

Champs principaux (exemples, à ajuster selon la base):
- Identité: id, slug, statut (brouillon, publié, réservé, vendu)
- Marque
- Modèle
- Année
- Type de carrosserie (berline, SUV, break, coupé, cabriolet, utilitaire, …)
- Type de carburant (essence, diesel, hybride, électrique, GPL, …)
- Puissance (ch ou kW)
- Boîte de vitesses (manuelle, automatique)
- Nombre de portes
- Couleur extérieure
- Couleur intérieure
- Couleur des sièges
- Matière des sièges (tissu, cuir, alcantara, mixte)
- Kilométrage
- Première immatriculation (date)
- Options / fonctionnalités (liste):
  - Exemples: GPS, caméra de recul, sièges chauffants/ventilés, toit panoramique, régulateur, aide maintien de voie, Apple CarPlay/Android Auto, jantes alliage, phares LED, etc.
- État (neuf/occasion, état général, historique entretien)
- Prix (valeur, devise)
- Photos (URLs, ordre, couverture)
- Descriptions (optionnellement localisées): titre court, description longue par langue
- Métadonnées SEO (titre, description, tags par langue si utilisé)
- Traçabilité: dates de création/mise à jour, créé par/modifié par

Remarques:
- Les contenus textuels exposés au public peuvent être localisés (par exemple un champ descriptif par langue) ou centralisés en anglais avec traduction UI seulement.
- Les valeurs numériques et dates sont stockées en formats neutres (nombre, ISO-8601) et formatées selon la locale à l’affichage.

---

## Modèle de données – Demande de devis

Champs collectés:
- Prénom
- Nom
- Email
- Numéro de téléphone
- Adresse complète: rue, code postal, ville, pays
- Langue préférée (fr, es, it, de, pt, nl, en)
- Référence véhicule (id)
- Message (optionnel)
- Consentement RGPD (case à cocher)
- Statut de la demande (reçue, en cours, traitée)
- Traces: date de soumission, IP, user-agent (optionnel pour sécurité/fraude)

Workflow:
1. Validation des champs côté client et serveur
2. Enregistrement en base
3. Email de confirmation au client (locale choisie)
4. Email/notification interne à l’équipe
5. Suivi du statut dans l’admin

---

## Filtres et recherche
- Marque, Modèle, Année (plage), Prix (plage)
- Carrosserie, Carburant, Boîte de vitesses
- Kilométrage (plage)
- Couleur extérieure/intérieure
- Options clés (ex: climatisation, GPS, …)
- Tri: plus récent, prix croissant/décroissant, kilométrage

---

## Emails
- Confirmation de demande de devis (au client) – localisé
- Notification de nouvelle demande (interne) – langue interne
- Modèles HTML/TXT par langue, variables: {name}, {vehicle}, {idDevis}, …

---

## Sécurité et conformité
- Protection anti-spam (honeypot, rate limiting, reCAPTCHA si nécessaire)
- Stockage chiffré des données sensibles si applicable
- Conformité RGPD: consentement, politique de confidentialité, droit d’accès/suppression

---

## Performance et SEO
- Pages et images optimisées (lazy-load, WebP/AVIF, balises alt)
- Données structurées (schema.org Vehicle) sur les fiches
- hreflang et sitemap multilingue
- Meta par langue, title/description cohérents

---

## Back-office – parcours admin
1. Connexion admin
2. Création d’un véhicule (saisie champs essentiels + photos)
3. Ajout d’options/fonctionnalités
4. Publication
5. Suivi des demandes de devis et changement de statuts

---

## Intégrations et extensions (optionnelles)
- Paiement d’acompte / réservation en ligne
- Export annonces vers plateformes tierces
- Import CSV/Excel depuis outils internes
- Chat/WhatsApp/Click-to-call

---

## Non-fonctionnel
- Disponibilité et sauvegardes de la base
- Observabilité (logs, métriques, alertes)
- Tests unitaires/E2E, tests sur formulaires et i18n
- Accessibilité (labels, contrastes, navigation clavier)

---

## Référence i18n
Consultez `docs/i18n-nextjs.md` pour les détails d’implémentation (middleware, messages, emails localisés, SEO hreflang, etc.).


