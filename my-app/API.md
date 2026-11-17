# API FreeAds — guide frontend

Ce guide décrit les routes HTTP de l’application Next.js et la façon de les appeler depuis une interface web.

## 1. URL et format

En développement, l’application est généralement disponible sur `http://localhost:3000`. Si le frontend est servi par cette même application, appelle les routes avec leur chemin relatif, par exemple `/api/ads`. Les corps de requête et la majorité des réponses sont en JSON.

Les paramètres `:id`, `:adId` et `:messageId` dans ce document sont des identifiants entiers à remplacer par les valeurs reçues de l’API.

## 2. Authentification

Les routes protégées attendent un JWT dans l’en-tête HTTP :

```http
Authorization: Bearer <token>
```

Le token est obtenu par `POST /api/auth/login` ou `POST /api/auth/register`. Il expire après **7 jours**. Les routes d’administration exigent en plus que le rôle du token soit `admin`.

Exemple de connexion :

```ts
type LoginResponse = {
  token: string;
  user: { id: number; email: string; name: string | null; role: "user" | "admin" };
};

const response = await fetch("/api/auth/login", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email, password }),
});

const result = await response.json();
if (!response.ok || !result.token) {
  throw new Error(result.error ?? "Connexion impossible");
}

const token: string = result.token;
```

Vérifie la présence de `token`, pas seulement `response.ok` : pour un compte inexistant, la route de connexion peut répondre avec un statut 200 et un objet `{ error }`.

Exemple d’appel protégé :

```ts
const response = await fetch("/api/profil", {
  headers: { Authorization: `Bearer ${token}` },
});
const profile = await response.json();
if (!response.ok) throw new Error(profile.error ?? "Erreur API");
```

Ne mets jamais le token dans l’URL. Le frontend doit le transmettre dans l’en-tête pour chaque route protégée.

## 3. Conventions des données

- Rôles : `user`, `admin`.
- Statuts d’annonce : `en_attente`, `active`, `vendue`.
- États d’annonce : `nouveau`, `bon_etat`, `use`.
- Les prix sont des nombres entiers.
- Les suppressions de profil, d’annonce, de catégorie, de localisation, de favori et de message sont généralement logiques : les données sont masquées, pas nécessairement effacées physiquement.
- Les erreurs sont généralement renvoyées sous la forme `{ "error": "..." }`. Les statuts les plus courants sont `400` (entrée invalide), `401` (non connecté), `403` (accès interdit), `404` (introuvable), `409` (conflit) et `500` (erreur serveur).

## 4. Authentification et mot de passe

| Méthode et route | Accès | Corps | Résultat |
|---|---|---|---|
| `POST /api/auth/register` | Public | `{ "name": "...", "email": "...", "password": "...", "picture": "https://..." }` (`picture` facultatif) | `201` avec `{ token, user }`. Envoie aussi un e-mail de bienvenue. |
| `POST /api/auth/login` | Public | `{ "email": "...", "password": "..." }` | `200` avec `{ token, user }` si la connexion réussit. |
| `POST /api/auth/forgot-password` | Public | `{ "email": "..." }` | Réponse générique pour ne pas révéler si le compte existe. Un lien est envoyé si possible. |
| `POST /api/auth/reset-password` | Public | `{ "token": "...", "password": "..." }` | Réinitialise le mot de passe avec un lien valide. |

Le mot de passe doit contenir au moins 8 caractères. Le lien de réinitialisation expire après une heure ; un nouvel envoi est limité si un lien a été créé dans la dernière minute.

## 5. Catégories et localisations

Ces listes sont publiques. Les routes d’écriture nécessitent un token administrateur.

| Méthode et route | Corps | Résultat |
|---|---|---|
| `GET /api/categories` | — | Tableau des catégories actives. |
| `POST /api/categories` | `{ "name": "Électronique" }` | `201`, catégorie créée. Admin. |
| `GET /api/categories/:id` | — | Détail d’une catégorie. |
| `PUT /api/categories/:id` | `{ "name": "Maison" }` | Catégorie modifiée. Admin. |
| `DELETE /api/categories/:id` | — | Désactive cette catégorie. Admin. |
| `DELETE /api/categories` | — | **Désactive toutes les catégories actives.** Admin. Réservée à une action globale explicite. |
| `GET /api/locations` | — | Tableau des localisations actives. |
| `POST /api/locations` | `{ "ville": "Abidjan" }` | `200`, localisation créée. Admin. |
| `GET /api/locations/:id` | — | Détail d’une localisation. |
| `PUT /api/locations/:id` | `{ "ville": "Yamoussoukro" }` | Localisation modifiée. Admin. |
| `DELETE /api/locations/:id` | — | Désactive cette localisation. Admin. |
| `DELETE /api/locations` | — | **Désactive toutes les localisations actives.** Admin. Réservée à une action globale explicite. |

Les listes filtrent les éléments désactivés. Les routes de détail par ID ne font pas toujours ce filtre ; privilégie les listes pour construire les sélecteurs du formulaire d’annonce.

## 6. Annonces

### Lister et rechercher

`GET /api/ads` est public et ne retourne que les annonces actives et non supprimées.

| Paramètre | Type | Description |
|---|---|---|
| `q` | texte | Recherche partielle, sans distinction de casse, dans le titre ; maximum 100 caractères. |
| `categoryId`, `locationId` | entier | Filtre par catégorie ou localisation. |
| `minPrice`, `maxPrice` | entier | Bornes inclusives du prix. `minPrice` ne peut pas dépasser `maxPrice`. |
| `condition` | enum | `nouveau`, `bon_etat` ou `use`. |
| `limit` | entier | Nombre d’éléments ; 5 par défaut, limité entre 1 et 30. |
| `cursor` | entier | ID fourni dans `nextCursor` pour demander la page suivante. |

Exemple avec pagination :

```ts
const params = new URLSearchParams({ q: "vélo", limit: "10" });
const firstPage = await fetch(`/api/ads?${params}`).then(r => r.json());

if (firstPage.hasMore && firstPage.nextCursor !== null) {
  params.set("cursor", String(firstPage.nextCursor));
  const nextPage = await fetch(`/api/ads?${params}`).then(r => r.json());
}
```

La réponse a cette forme :

```json
{
  "ads": [],
  "nextCursor": 123,
  "hasMore": true
}
```

Chaque élément de liste contient notamment sa catégorie, sa localisation, les informations publiques du vendeur et au plus une photo (la photo de couverture).

### Créer, consulter et modifier

| Méthode et route | Accès | Corps / comportement |
|---|---|---|
| `POST /api/ads` | Connecté | Crée une annonce appartenant à l’utilisateur du token. |
| `GET /api/ads/:id` | Public | Détail d’une annonce active ; les annonces en attente ou supprimées répondent `404`. |
| `GET /api/ads/me` | Connecté | Toutes les annonces non supprimées de l’utilisateur, y compris celles en attente. |
| `PUT /api/ads/:id` | Propriétaire | Modifie les champs fournis. Si `photos` est fourni, la liste existante est remplacée. |
| `DELETE /api/ads/:id` | Propriétaire | Désactive l’annonce. |

Exemple de création :

```json
{
  "title": "Vélo de ville",
  "price": 120,
  "description": "En bon état.",
  "condition": "bon_etat",
  "categoryId": 2,
  "locationId": 1,
  "photos": [
    "https://res.cloudinary.com/mon-cloud/image/upload/velo.jpg"
  ]
}
```

`title`, `categoryId`, `locationId` et `photos` sont requis. Une annonce doit contenir de 1 à 3 URL Cloudinary appartenant au cloud configuré. `price` est facultatif, mais s’il est fourni, il doit être un entier positif ou nul. Le statut initial est `en_attente` : un administrateur doit la valider avant qu’elle apparaisse dans la liste publique.

Pour une modification, les champs sont facultatifs. Exemple :

```json
{
  "price": 100,
  "locationId": 3
}
```

## 7. Profil

Toutes les routes nécessitent une connexion et concernent le propriétaire du token ; l’ID n’est pas à envoyer.

| Méthode et route | Corps / résultat |
|---|---|
| `GET /api/profil` | Retourne `picture`, `name` et `email`. |
| `PUT /api/profil` | Modifie un ou plusieurs champs parmi `name`, `email`, `picture`, `password`. |
| `DELETE /api/profil` | Désactive le compte. |

Exemple de mise à jour :

```json
{
  "name": "Nouveau nom",
  "picture": null
}
```

`picture: null` supprime la photo. Un nouveau `picture` doit être une URL Cloudinary valide. Un mot de passe fourni doit avoir au moins 8 caractères ; un e-mail déjà utilisé renvoie `409`.

## 8. Favoris

Toutes ces routes nécessitent une connexion.

| Méthode et route | Corps / résultat |
|---|---|
| `GET /api/favorites` | Liste des favoris actifs de l’utilisateur, avec les données de l’annonce. |
| `POST /api/favorites` | Corps `{ "adId": 123 }`, ajoute un favori (`201`). Un doublon renvoie `409`. |
| `GET /api/favorites/:adId` | Retourne le favori ou `null` si l’utilisateur n’en a pas. |
| `DELETE /api/favorites/:adId` | Retire le favori de la liste de l’utilisateur. |

## 9. Conversations et messages

Toutes ces routes nécessitent une connexion. Seuls les participants peuvent consulter une conversation ou ses messages.

| Méthode et route | Corps / résultat |
|---|---|
| `GET /api/conversations` | Liste des conversations visibles par l’utilisateur. |
| `POST /api/conversations` | Corps `{ "adId": 123 }`. Démarre une conversation avec le propriétaire de l’annonce. Impossible de se contacter soi-même. Une conversation existante est réutilisée. |
| `GET /api/conversations/:id` | Détail de la conversation et des participants ; les messages sont récupérés séparément. |
| `DELETE /api/conversations/:id` | Masque la conversation uniquement pour l’utilisateur courant. |
| `GET /api/conversations/:id/messages` | Messages non supprimés, dans l’ordre chronologique. |
| `POST /api/conversations/:id/messages` | Corps `{ "content": "Bonjour !" }`. Le contenu ne peut pas être vide. |
| `DELETE /api/conversations/:id/messages/:messageId` | Supprime logiquement un message ; seul son expéditeur peut le faire. |

Le contenu des messages est limité à 2 000 caractères par le modèle de données. Le `POST` renvoie le message créé avec l’expéditeur.

## 10. Téléversement Cloudinary

`POST /api/upload/signature` exige une connexion et reçoit :

```json
{ "type": "avatar" }
```

`type` vaut `avatar` ou `ad`. La réponse fournit `signature`, `timestamp`, `folder`, `apiKey` et `cloudName`. Le frontend envoie ensuite le fichier directement à Cloudinary avec ces valeurs, puis utilise l’URL `secure_url` retournée :

```ts
const form = new FormData();
form.append("file", file);
form.append("api_key", signature.apiKey);
form.append("timestamp", String(signature.timestamp));
form.append("folder", signature.folder);
form.append("signature", signature.signature);

const upload = await fetch(
  `https://api.cloudinary.com/v1_1/${signature.cloudName}/image/upload`,
  { method: "POST", body: form }
);
const { secure_url } = await upload.json();
```

Cette URL peut ensuite être envoyée dans `photos` pour une annonce ou dans `picture` pour le profil. La signature autorise uniquement les dossiers prévus par l’API.

## 11. Routes d’administration

Toutes les routes ci-dessous exigent un token avec le rôle `admin`.

| Méthode et route | Fonction |
|---|---|
| `GET /api/admin/dashboard` | Compteurs utilisateurs, annonces, catégories, localisations, conversations, messages et favoris ; inclut les 5 catégories les plus utilisées. |
| `GET /api/admin/user` | Liste les utilisateurs non supprimés. |
| `GET /api/admin/user/:id` | Détail d’un utilisateur non supprimé. |
| `DELETE /api/admin/user/:id` | Désactive l’utilisateur ciblé ; renvoie `200` avec la chaîne JSON `"Utilisateur sipprimé"`. |
| `GET /api/admin/ads/pending` | Liste les annonces en attente. |
| `GET /api/admin/ads/rejected` | Liste les annonces en attente avec un motif de rejet. |
| `PUT /api/admin/ads/:id/validate` | Active l’annonce et efface son motif de rejet. |
| `PUT /api/admin/ads/:id/reject` | Corps `{ "reason": "Motif du rejet" }` ; conserve l’annonce en attente avec le motif. |
| `DELETE /api/admin/ads/:id/delete_rejected_ad` | Désactive une annonce rejetée. |

Le tableau de bord renvoie les sections `users`, `ads`, `categories`, `locations`, `conversations`, `messages`, `favorites` et `topCategories`. Les réponses utilisateur de l’API admin ne contiennent actuellement que `picture`, `name` et `email` ; vérifie la disponibilité de l’ID avant d’alimenter une action qui attend `:id`.

## 12. Points à surveiller côté frontend

- Pour une requête qui peut répondre avec `{ error }`, vérifie **le statut HTTP et le corps**. Certaines erreurs de validation historiques peuvent avoir un statut `200`.
- `GET /api/favorites/:adId` peut renvoyer le JSON `null` avec un statut 200.
- Les suppressions globales de catégories et de localisations désactivent toutes les entrées actives : ne les appelle pas depuis une action utilisateur ordinaire.
- Une annonce n’est pas publique avant sa validation administrative.
- Le téléversement du fichier se fait directement vers Cloudinary ; l’API FreeAds ne reçoit que les URL finales.
- Les réponses et messages d’erreur peuvent varier légèrement d’une route à l’autre ; affiche une erreur générique de secours si `error` est absent.
