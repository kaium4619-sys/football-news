import Script from "next/script";

const NATIVE_BANNER_SRC = "https://bauval.org/21/e111c1765113b0605c7e90ba75403f8b";
const NATIVE_BANNER_CONTAINER_ID = "container-e111c1765113b0605c7e90ba75403f8b";

/**
 * Renders the site-wide native banner ad slot and loads its async script after hydration.
 */
export function NativeBannerAd() {
  return (
    <aside aria-label="Sponsored content" className="w-full">
      <Script
        id="native-banner-ad"
        strategy="afterInteractive"
        async
        fetchPriority="high"
        data-cfasync="false"
        src={NATIVE_BANNER_SRC}
      />
      <div
        id={NATIVE_BANNER_CONTAINER_ID}
        suppressHydrationWarning
        className="container mx-auto px-4 [&:not(:empty)]:py-6"
      />
    </aside>
  );
}
