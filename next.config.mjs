/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  reactCompiler: true,
  reactStrictMode: true,
  i18n: {
    locales: ['en', 'fr', 'es', 'it', 'de', 'pt', 'nl'],
    defaultLocale: 'en'
  }
};

export default nextConfig;
