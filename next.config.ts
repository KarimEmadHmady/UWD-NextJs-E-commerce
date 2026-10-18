import {NextConfig} from 'next';
import createNextIntlPlugin from 'next-intl/plugin';
 
/** @type {import('next').NextConfig} */
const nextConfig: NextConfig = {
  images: {
    domains: [
      "images.unsplash.com",
      "eljokerstores.com", 
      "vlegko.ru",
      "backend.roxy-shawerma.com",
      "*.roxy-shawerma.com",
    ],
  },
};
 
const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');
export default withNextIntl(nextConfig);