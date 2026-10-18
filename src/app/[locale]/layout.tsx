import {NextIntlClientProvider, hasLocale} from 'next-intl';
import {notFound} from 'next/navigation';
import {routing} from '@/i18n/routing';
import Navbar from '@/components/common/Navbar/Navbar';
import ReduxProvider from '@/redux/ReduxProvider';
import NotificationContainer from '@/components/common/NotificationContainer';
import GlobalLoadingOverlay from '@/components/common/GlobalLoadingOverlay';
import PageTransitionProvider from '../../components/common/PageTransitionProvider';

/**
 * LocaleLayout component - Provides locale-based layout for the app.
 * Ensures the locale is valid, sets up providers, and renders the main structure.
 */
export default async function LocaleLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{locale: string}>;
}) {
  // Ensure that the incoming `locale` is valid
  const {locale} = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  return (
    <html lang={locale} className="overflow-x-hidden max-w-full">
      <body className="overflow-x-hidden max-w-full min-h-screen">
        <ReduxProvider>
          <GlobalLoadingOverlay />
          <NotificationContainer />
          <NextIntlClientProvider>
            <Navbar />
            <PageTransitionProvider>
              {children}
            </PageTransitionProvider>
          </NextIntlClientProvider>
        </ReduxProvider>
      </body>
    </html>
  );
}