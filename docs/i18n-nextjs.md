## Intégrer un système de traduction complet (Next.js)

Objectif: mettre en place l’internationalisation (i18n) sur un projet Next.js couvrant frontend, backend (API), base de données et envoi d’emails, avec ces langues: fr, es, it, de, pt, nl et langue par défaut en.

### Stack recommandée
- **Next.js (App Router ou Pages Router)**: fonctionne avec les deux; exemples ci-dessous en App Router, avec notes pour Pages Router.
- **Lib i18n**: `next-intl` (simple, SSR/SSG/Edge-friendly) ou `next-i18next` (compatible i18next). Ce guide utilise `next-intl`.
- **Gestion locale**: via segment de route `[locale]`, cookie `NEXT_LOCALE`, et entête `Accept-Language` en fallback.
- **Formats**: Intl API (dates/nombres/monnaies) + messages JSON.

### Langues cibles
- Locales supportées: `en` (défaut), `fr`, `es`, `it`, `de`, `pt`, `nl`.

---

## 1) Installation

```bash
npm i next-intl
```

Si vous utilisez TypeScript:
```bash
npm i -D @types/react
```

---

## 2) Structure des fichiers

App Router (recommandé):
```txt
app/
  [locale]/
    layout.tsx
    page.tsx
    ...
  layout.tsx
  not-found.tsx
messages/
  en.json
  fr.json
  es.json
  it.json
  de.json
  pt.json
  nl.json
middleware.ts
```

Pages Router (alternatif):
```txt
pages/
  _app.tsx
  index.tsx
  [...path].tsx
messages/
  en.json ...
next.config.js
```

---

## 3) Messages de traduction

Créez `messages/en.json` (référence) puis dupliquez pour les autres langues.

```json
{
  "Common": {
    "siteName": "ByMotors",
    "language": "Language",
    "changeLanguage": "Change language"
  },
  "Home": {
    "title": "Welcome",
    "cta": "Discover our vehicles"
  },
  "Email": {
    "subjectOrder": "Your order {orderId}",
    "greeting": "Hello {name},"
  }
}
```

Exemples: `fr.json`, `es.json`, etc., avec les mêmes clés.

Bonnes pratiques:
- Garder une arborescence stable des clés.
- Variables nommées `{name}` plutôt que indexées.
- Pas de HTML dans les messages, utilisez des wrappers React si besoin.

---

## 4) Middleware (détection et redirection de locale)

`middleware.ts` à la racine du projet pour forcer le segment `/[locale]` et gérer le cookie `NEXT_LOCALE`.

```ts
import createMiddleware from 'next-intl/middleware';

export default createMiddleware({
  locales: ['en', 'fr', 'es', 'it', 'de', 'pt', 'nl'],
  defaultLocale: 'en',
  localePrefix: 'always' // URLs comme /en, /fr, ...
});

export const config = {
  matcher: [
    // Ajoutez les chemins publics à internationaliser
    '/', '/(fr|es|it|de|pt|nl)/:path*', '/(en)/:path*'
  ]
};
```

Notes:
- La première visite peut lire `Accept-Language` pour choisir une locale (géré par `next-intl` si non précisé via cookie).
- Stockez la préférence utilisateur dans `NEXT_LOCALE` et/ou en base si connecté.

---

## 5) Layout racine par locale (App Router)

`app/[locale]/layout.tsx` charge les messages et fournit le contexte.

```tsx
import {NextIntlClientProvider} from 'next-intl';
import {notFound} from 'next/navigation';

export function generateStaticParams() {
  return ['en', 'fr', 'es', 'it', 'de', 'pt', 'nl'].map((locale) => ({locale}));
}

export default async function LocaleLayout({
  children,
  params: {locale}
}: {
  children: React.ReactNode;
  params: {locale: string};
}) {
  let messages;
  try {
    messages = (await import(`../../messages/${locale}.json`)).default;
  } catch (e) {
    notFound();
  }

  return (
    <html lang={locale}>
      <body>
        <NextIntlClientProvider locale={locale} messages={messages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
```

Usage côté pages/components:

```tsx
import {useTranslations} from 'next-intl';

export default function HomePage() {
  const t = useTranslations('Home');
  return <h1>{t('title')}</h1>;
}
```

---

## 6) Navigation et changement de langue

```tsx
import Link from 'next-intl/link';
import {useLocale} from 'next-intl';

export function LanguageSwitcher() {
  const current = useLocale();
  const locales = ['en', 'fr', 'es', 'it', 'de', 'pt', 'nl'];
  return (
    <nav>
      {locales.map((l) => (
        <Link key={l} href="/" locale={l} aria-current={l === current}>
          {l.toUpperCase()}
        </Link>
      ))}
    </nav>
  );
}
```

SEO:
- Rendre `lang` sur `<html>`.
- Ajouter `alternate` hreflang dans `Metadata` ou `_document` pour Pages Router.

---

## 7) Formats: dates, nombres, devises

```tsx
import {useFormatter} from 'next-intl';

export function Price({amount}: {amount: number}) {
  const f = useFormatter();
  return <span>{f.number(amount, {style: 'currency', currency: 'EUR'})}</span>;
}
```

Conseils:
- Toujours formatter côté affichage selon la locale courante.
- Éviter d’enregistrer des valeurs formatées en base; stocker des valeurs brutes (ISO date, nombre, code devise) et formater en sortie.

---

## 8) Backend/API: propagation de la locale

Principe: récupérer la locale depuis le segment d’URL, le cookie `NEXT_LOCALE` ou l’entête `Accept-Language`, puis l’utiliser pour:
- Choisir les messages d’erreur/validation.
- Localiser l’output (ex. formats) si l’API rend du texte.
- Journaliser la locale pour debugging.

App Router – Route Handlers (`app/api/.../route.ts`):
```ts
import {NextRequest, NextResponse} from 'next/server';
import {getRequestConfig} from 'next-intl/server';

export async function GET(req: NextRequest) {
  const {locale} = await getRequestConfig(req);

  // Exemple: messages backend (optionnel)
  const messages = (await import(`../../../messages/${locale}.json`)).default;

  return NextResponse.json({
    message: messages?.Home?.title ?? 'OK',
    locale
  });
}
```

Pages Router – API routes (`pages/api/*.ts`): lire cookie/entête manuellement.

```ts
import type {NextApiRequest, NextApiResponse} from 'next';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const cookieLocale = req.cookies.NEXT_LOCALE;
  const header = req.headers['accept-language'] as string | undefined;
  const locale = cookieLocale ?? header?.split(',')[0]?.split('-')[0] ?? 'en';

  res.status(200).json({locale});
}
```

---

## 9) Base de données: champs localisés

Approches:
- **Colonnes par langue**: `title_en`, `title_fr`, ... Facile, mais peu extensible.
- **Table de traductions** (recommandé):
  - Table principale: `product(id, ...)`
  - Table i18n: `product_i18n(product_id, locale, title, description, ...)` avec `(product_id, locale)` unique.
  - Ajoutez index sur `(product_id, locale)`.

Requêtes:
- Lire par locale demandée, fallback sur `en` si introuvable.
- Permettre au back-office d’éditer chaque locale.

Validation:
- Exiger au moins `en` complète.
- Facultatif: règles de complétude pour locales secondaires.

---

## 10) Emails: templates multi-langues

Stratégie:
- Stocker des templates par locale (fichiers ou DB). Exemple de répertoire:

```txt
emails/
  order-confirmation/
    en.mjml
    fr.mjml
    es.mjml
    ...
```

Pipeline d’envoi:
1. Déterminer la locale du destinataire: préférence utilisateur > cookie > Accept-Language > `en`.
2. Charger le template correspondant; fallback `en`.
3. Injecter les variables (ex. `{name}`, `{orderId}`).
4. Rendre en HTML/TXT et envoyer.

Exemple (Node, pseudo):
```ts
async function sendOrderEmail(user, order) {
  const locale = user.preferredLocale ?? 'en';
  const messages = (await import(`../messages/${locale}.json`).catch(() => import('../messages/en.json'))).default;
  const subject = messages.Email.subjectOrder.replace('{orderId}', order.id);
  const html = renderEmailTemplate('order-confirmation', locale, {name: user.name, orderId: order.id});
  await mailer.send({to: user.email, subject, html});
}
```

Conseils:
- Gérer les fuseaux horaires lors d’inclusions de dates.
- Tester l’affichage RTL si vous ajoutez plus tard des langues RTL.

---

## 11) Stockage et synchronisation de la préférence de langue

Sources possibles:
- Cookie `NEXT_LOCALE` (client anonyme).
- Champ `preferred_locale` sur l’utilisateur (connecté).

Sync:
- À la connexion, si cookie ≠ base, mettez à jour selon la dernière action de l’utilisateur.
- À chaque changement via `LanguageSwitcher`, mettez à jour le cookie et, si connecté, l’utilisateur en base.

---

## 12) Tests

- **Unitaires**: tester les helpers de formatage, la sélection de locale et les fallbacks.
- **E2E**: un scénario par langue pour les pages critiques, vérifier titre, CTA, meta hreflang, cookie.
- **Emails**: snapshot HTML par locale.

---

## 13) SEO et Sitemaps

- Générer un `sitemap.xml` par locale ou unifié avec URLs par langue.
- Utiliser `hreflang` pour chaque variante de page.
- Éviter le contenu dupliqué: rediriger `/` vers `/<locale>` appropriée.

---

## 14) Accessibilité

- Attribuer `lang` sur `<html>`.
- Traduire les labels ARIA, `alt`, `title`.
- Maintenir la cohérence de sens, pas seulement des mots.

---

## 15) Déploiement et performances

- Activer la mise en cache par locale sur CDN/Edge.
- Segmenter les bundles de messages: chargez uniquement la locale active.
- Sur SSR, éviter de charger toutes les locales.

---

## 16) Pages Router: configuration alternative rapide

`next.config.js`:
```js
module.exports = {
  i18n: {
    locales: ['en', 'fr', 'es', 'it', 'de', 'pt', 'nl'],
    defaultLocale: 'en'
  }
};
```

`_app.tsx` (exemple minimal avec `next-intl`):
```tsx
import {NextIntlProvider} from 'next-intl';

function MyApp({Component, pageProps}) {
  const {messages, locale} = pageProps;
  return (
    <NextIntlProvider messages={messages} locale={locale}>
      <Component {...pageProps} />
    </NextIntlProvider>
  );
}

export default MyApp;
```

`getStaticProps`/`getServerSideProps` pour charger `messages` selon la locale.

---

## 17) Checklist de mise en œuvre

- Définir locales: en (défaut), fr, es, it, de, pt, nl.
- Créer `messages/*.json` avec clés alignées.
- Ajouter `middleware.ts` pour la détection/redirect et cookie `NEXT_LOCALE`.
- Fournir le provider i18n dans le layout.
- Implémenter un **LanguageSwitcher** et persistance préférence.
- Adapter API pour lire/propager la locale.
- Modéliser la BD avec table de traductions et fallback en.
- Créer templates email par langue + fallback.
- Ajouter tests (unitaires/E2E) et validations SEO (hreflang, lang, sitemap).

---

## 18) Ressources

- `next-intl` (docs): `https://next-intl-docs.vercel.app/`
- Next.js i18n (Pages Router): `https://nextjs.org/docs/pages/building-your-application/routing/internationalization`
- Intl API MDN: `https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Intl`


