import Script from "next/script";
import { googleTagIds } from "@/lib/public/google-tag-manager";

export function GoogleTags({ value }: { value: unknown }) {
  const ids = googleTagIds(value);
  if (!ids.length) return null;
  const containers = ids.filter(id => id.startsWith("GTM-"));
  const destinations = ids.filter(id => !id.startsWith("GTM-"));

  return (
    <>
      <Script id="google-tag-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
          window.gtag = window.gtag || function gtag() { window.dataLayer.push(arguments); };
          window.gtag('js', new Date());`}
      </Script>
      {containers.length > 0 && (
        <Script id="google-tag-manager-start" strategy="afterInteractive">
          {"window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });"}
        </Script>
      )}
      {containers.map(id => (
        <Script key={id} src={`https://www.googletagmanager.com/gtm.js?id=${id}`} strategy="afterInteractive" />
      ))}
      {destinations.map(id => (
        <Script key={id} id={id} strategy="afterInteractive">
          {`window.gtag('config', ${JSON.stringify(id)});`}
        </Script>
      ))}
      {destinations.length > 0 && (
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${destinations[0]}`} strategy="afterInteractive" />
      )}
    </>
  );
}
