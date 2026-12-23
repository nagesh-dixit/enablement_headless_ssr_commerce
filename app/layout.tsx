import Link from "next/link";
import "./globals.css";
import { StandaloneProvider } from "@/components/providers/providers";
import SearchBox from "@/components/search-box";
import CartLink from "@/components/cart/cart-link";
import Image from "next/image";
import { fetchCoveoStaticState } from "@/lib/fetch-coveo-static-state";
import { MockServerCartProvider } from "@/components/providers/providers";
import { listings } from "@/lib/listings";

export const metadata = {
  title: "Headless SSR examples",
  description: "Examples of using @coveo/headless-react/ssr-commerce",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { staticState, navigatorContext } = await fetchCoveoStaticState("standaloneEngineDefinition");

  return (
    <html lang="en">
      <body className="app-body">
        <MockServerCartProvider>
          <header className="sticky top-0 z-50 bg-white shadow-md">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between items-center h-16">
                <div className="flex shrink-0 items-center">
                  <Link
                    href="/"
                    className="flex items-center gap-2 text-blue-600 font-bold text-xl hover:text-blue-800 transition-colors"
                  >
                    <Image
                      src="/Coveo_Horizontal_Blue.svg"
                      alt="Coveo Logo"
                      width={120}
                      height={30}
                      className="h-8 w-auto"
                    />
                  </Link>
                </div>

                <nav className="hidden md:flex flex-1 items-center justify-center gap-3 lg:gap-8 px-2 lg:px-6 text-sm lg:text-base whitespace-nowrap">
                  {listings.map(({ slug, label }) => (
                    <Link
                      key={slug}
                      href={`/listing/${slug}`}
                      className="text-gray-700 font-medium hover:text-blue-600 transition-colors duration-200"
                    >
                      {label}
                    </Link>
                  ))}
                </nav>

                <div className="w-full max-w-xs shrink-0 md:w-44 lg:w-80">
                  <div className="bg-white rounded-lg p-1 transition-all duration-200">
                    <StandaloneProvider staticState={staticState} navigatorContext={navigatorContext.marshal}>
                      <SearchBox />
                    </StandaloneProvider>
                  </div>
                </div>

                <div className="ml-3 flex w-12 shrink-0 items-center justify-end">
                  <CartLink />
                </div>
              </div>
            </div>
          </header>
          <div className="p-8">{children}</div>
        </MockServerCartProvider>
      </body>
    </html>
  );
}
