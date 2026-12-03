import "../globals.css";
import { notFound } from "next/navigation";
import App from "@/components/App";
import { LanguageProvider } from "@/components/LanguageProvider";
import { locales } from "@/lib/locales.mjs";
import { getMessages, translate } from "@/lib/dictionaries";
import { loadCatalog } from "@/lib/catalog.server";
import { getSession } from "@/lib/auth.server";
import { readCustomerShop } from "@/lib/commerce.server";

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map(({ code }) => ({ locale: code }));
}

export async function generateMetadata({ params }) {
  const { locale } = await params;
  return {
    title: { default: "LoveReality", template: "%s | LoveReality" },
    description: translate(locale, "Explore the LoveReality clothing store demo."),
  };
}

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children, params }) {
  const { locale } = await params;
  const settings = locales.find(({ code }) => code === locale);
  if (!settings) notFound();
  const [{ products, categories, collections }, session] = await Promise.all([loadCatalog(locale), getSession()]);
  const accountState = session ? await readCustomerShop(session.user.id) : null;

  return (
    <html lang={settings.language}>
      <body>
        <LanguageProvider locale={locale} language={settings.language} messages={getMessages(locale)}>
          <App key={session?.user.id ?? "guest"} products={products} categories={categories} collections={collections} accountState={accountState}>
            {children}
          </App>
        </LanguageProvider>
      </body>
    </html>
  );
}
