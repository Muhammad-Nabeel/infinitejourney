"use client";

import Script from "next/script";
import { useEffect } from "react";
import { rememberAdClick } from "@/lib/ad-click";
import { track } from "@/lib/client";
import type { SiteTag } from "@/lib/site-tag";

const PIXEL = process.env.NEXT_PUBLIC_META_PIXEL_ID;
const CLARITY = process.env.NEXT_PUBLIC_CLARITY_ID;

/**
 * GA4 or Google Tag Manager (Admin → Settings → Site Analytics), Meta Pixel and Microsoft Clarity (env), each loaded
 * only when its ID is set. Google's tag loads after hydration; Pixel and Clarity load once the page is idle (lazyOnload), off the LCP path.
 * Events: search (search_*), generate_lead (request forms), newsletter_signup, whatsapp_click, phone_click.
 * The listener below counts every tel: and WhatsApp link once. To name a link in the reports, give it
 * data-track-source; a track() call in its onClick would count the click twice.
 */
export function Analytics({ tag }: { tag: SiteTag | null }) {
  useEffect(rememberAdClick, []);
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.("a");
      if (!a) return;
      const h = a.getAttribute("href") ?? "";
      const params = { page: location.pathname, ...(a.dataset.trackSource ? { source: a.dataset.trackSource } : {}) };
      if (h.startsWith("tel:")) track("phone_click", params);
      else if (/wa\.me\/\d/.test(h)) track("whatsapp_click", params); // with a number: wa.me/?text= only shares a text
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return (
    <>
      {tag?.type === "gtm" ? (
        <Script id="gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${tag.id}');`}
        </Script>
      ) : null}
      {tag?.type === "ga4" ? (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${tag.id}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('js',new Date());gtag('config','${tag.id}');`}
          </Script>
        </>
      ) : null}
      {PIXEL ? (
        <Script id="meta-pixel" strategy="lazyOnload">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${PIXEL}');fbq('track','PageView');`}
        </Script>
      ) : null}
      {CLARITY ? (
        <Script id="clarity" strategy="lazyOnload">
          {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y)})(window,document,"clarity","script","${CLARITY}");`}
        </Script>
      ) : null}
    </>
  );
}
