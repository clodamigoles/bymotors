## Design System – Admin Champagne

Ce document décrit le design utilisé dans l’application d’administration. Il synthétise les décisions visuelles, les composants UI, les principes de mouvement et d’accessibilité afin d’assurer la cohérence et la maintenabilité.

### Principes directeurs
- **Sobriété élégante**: interface minimaliste, contrastes contrôlés, accent premium inspiré du champagne.
- **Lisibilité prioritaire**: typographies nettes, hiérarchies claires, espaces respirants.
- **Mode sombre soigné**: l’UI est optimisée pour le dark, avec un light prêt si nécessaire.
- **Micro-interactions**: transitions douces et feedback immédiat sans distraction.

### Technologies & fondations
- **Tailwind CSS**: système utilitaire avec thèmes étendus (couleurs, polices, ombres, animations).
- **Framer Motion**: animations d’apparition, survol et transitions d’état.
- **Lucide Icons**: pictogrammes nets et cohérents pour la navigation et les actions.

### Couleurs
- **Palette principale**: basée sur des gris neutres (zinc) pour structure et lisibilité.
- **Accent Champagne**: teintes dorées disponibles via `theme.extend.colors.champagne`.

Référence de configuration:
```1:23:/media/steven/TemSave1/OldDoc/Documents/code/nextjs/admin.champshop/tailwind.config.js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
    './app/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        champagne: {
          50: '#fefce8',
          100: '#fef9c3',
          200: '#fef08a',
          300: '#fde047',
          400: '#facc15',
          500: '#eab308',
          600: '#ca8a04',
          700: '#a16207',
          800: '#854d0e',
          900: '#713f12',
        },
      },
```

- **Variables de thème (HSL)**: base claire/sombre, bordures et états.
```3:23:/media/steven/TemSave1/OldDoc/Documents/code/nextjs/admin.champshop/styles/globals.css
:root {
  --background: 0 0% 100%;
  --foreground: 240 10% 3.9%;
  --card: 0 0% 100%;
  --card-foreground: 240 10% 3.9%;
  --popover: 0 0% 100%;
  --popover-foreground: 240 10% 3.9%;
  --primary: 240 5.9% 10%;
  --primary-foreground: 0 0% 98%;
  --secondary: 240 4.8% 95.9%;
  --secondary-foreground: 240 5.9% 10%;
  --muted: 240 4.8% 95.9%;
  --muted-foreground: 240 3.8% 46.1%;
  --accent: 240 4.8% 95.9%;
  --accent-foreground: 240 5.9% 10%;
  --destructive: 0 84.2% 60.2%;
  --destructive-foreground: 0 0% 98%;
  --border: 240 5.9% 90%;
  --input: 240 5.9% 90%;
  --ring: 240 5.9% 10%;
  --radius: 0.5rem;
}
```

### Typographie
- **Sans-serif**: `Inter` pour le texte courant (lisible, moderne).
- **Display (titres)**: `Playfair Display` disponible pour des titres premium.
- Taille et graisse pilotées par Tailwind (`text-sm`, `text-base`, `font-semibold`, etc.).

### Espaces, surfaces et élévation
- **Cartes**: bords arrondis, bordures neutres, fonds adaptés au thème, état hover subtil.
```9:14:/media/steven/TemSave1/OldDoc/Documents/code/nextjs/admin.champshop/components/ui/Card.js
className={`bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 transition-all ${className}`}
```
- **Glassmorphism** (optionnel ciblé): pour overlays ou surfaces premium.
```106:114:/media/steven/TemSave1/OldDoc/Documents/code/nextjs/admin.champshop/styles/globals.css
/* Glassmorphism */
.glass {
  backdrop-filter: blur(12px);
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
}
```
- **Ombres dorées** (accentuation rare): halo doux pour éléments mis en avant.
```59:62:/media/steven/TemSave1/OldDoc/Documents/code/nextjs/admin.champshop/tailwind.config.js
boxShadow: {
  'gold': '0 0 30px rgba(251, 191, 36, 0.3)',
  'gold-lg': '0 0 60px rgba(251, 191, 36, 0.4)',
},
```

### Composants UI clés
- **Boutons**: variantes `primary`, `secondary`, `outline`, `ghost`, `danger`; micro-animations au survol/tap; état loading.
```34:49:/media/steven/TemSave1/OldDoc/Documents/code/nextjs/admin.champshop/components/ui/Button.js
const baseClasses = 'inline-flex ... focus:ring-zinc-400 ...';
<motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} />
```
- **Badges**: variantes `default`, `primary`, `success`, `warning`, `danger`, `info`.
```1:7:/media/steven/TemSave1/OldDoc/Documents/code/nextjs/admin.champshop/components/ui/Badge.js
const variants = {
  default: 'bg-zinc-100 dark:bg-zinc-800 ...',
  primary: 'bg-zinc-900/10 dark:bg-white/10 ...',
  success: 'bg-green-500/10 ...',
}
```
- **Inputs**: labels clairs, icône optionnelle, feedback d’erreur explicite, focus visible.
```16:26:/media/steven/TemSave1/OldDoc/Documents/code/nextjs/admin.champshop/components/ui/Input.js
<input className={`... focus:ring-2 ... bg-white dark:bg-zinc-900 ...`} />
```
- **Table**: en-têtes discrets, lignes séparées, hover en option pour lignes cliquables.
```31:38:/media/steven/TemSave1/OldDoc/Documents/code/nextjs/admin.champshop/components/ui/Table.js
<th className={`px-6 py-3 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider`}>
```
- **Stats Card**: bloc sombre, icône colorée, tendance (up/down) avec code couleur.
```31:41:/media/steven/TemSave1/OldDoc/Documents/code/nextjs/admin.champshop/components/ui/StatsCard.js
<motion.div className="relative overflow-hidden bg-zinc-900 rounded-lg ..." />
```

### Layout & navigation
- **Sidebar fixe** (lg+), **overlay mobile** avec blur, badges pour états (stock bas, contacts non lus, etc.).
```65:75:/media/steven/TemSave1/OldDoc/Documents/code/nextjs/admin.champshop/components/layout/AdminLayout.js
<aside className="fixed ... w-72 bg-zinc-50 dark:bg-[#0a0a0a] border-r ..." />
```
- **Header collant**: fond translucide, blur, bordure; actions (menu, notifications).
```146:154:/media/steven/TemSave1/OldDoc/Documents/code/nextjs/admin.champshop/components/layout/AdminLayout.js
<header className="sticky top-0 ... bg-white/80 dark:bg-[#09090b]/80 backdrop-blur-md border-b ..." />
```
- **Contenu**: padding réactif, apparitions animées.
```168:175:/media/steven/TemSave1/OldDoc/Documents/code/nextjs/admin.champshop/components/layout/AdminLayout.js
<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} />
```

### Mouvement & interactions
- **Animations Tailwind étendues**: fade-in, slide, shimmer, pulse/bounce lents.
```28:36:/media/steven/TemSave1/OldDoc/Documents/code/nextjs/admin.champshop/tailwind.config.js
animation: {
  'fade-in': 'fadeIn 0.5s ease-in-out',
  'fade-in-up': 'fadeInUp 0.5s ease-out',
  'slide-in-right': 'slideInRight 0.3s ease-out',
}
```
- **Effets utilitaires**: `hover-lift`, `hover-glow`, `transition-smooth`.
```126:147:/media/steven/TemSave1/OldDoc/Documents/code/nextjs/admin.champshop/styles/globals.css
.hover-lift:hover { transform: translateY(-0.25rem); }
.hover-glow:hover { box-shadow: 0 0 30px rgba(251, 191, 36, 0.3); }
```

### Thème & mode sombre
- **Gestion de thème**: `ThemeContext` applique la classe `dark` selon préférence système ou choix utilisateur.
```18:26:/media/steven/TemSave1/OldDoc/Documents/code/nextjs/admin.champshop/contexts/ThemeContext.js
const applyTheme = (isDark) => {
  if (isDark) { root.classList.add('dark'); } else { root.classList.remove('dark'); }
}
```
- **Base dark**: `html { color-scheme: dark; }` et variables `.dark { ... }` assurent un rendu soigné du système et des scrollbars.

### Accessibilité
- **Focus visible**: anneaux de focus (`focus:ring-2`) cohérents sur les contrôles.
- **Contrastes**: palette dark/clair pensée pour la lisibilité.
- **Ciblage tactile**: tailles et espacements généreux sur éléments cliquables.

### Bonnes pratiques d’usage
- Utiliser les variantes de composants avant d’ajouter des styles ad hoc.
- Réserver l’accent « champagne » pour mettre en valeur des éléments clés.
- Préférer les utilitaires d’animation existants (Framer/Tailwind) pour la cohérence.
- Respecter les espaces (`px-`, `py-`, `gap-`) afin de maintenir une grille visuelle régulière.

—
