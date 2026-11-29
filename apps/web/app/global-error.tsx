"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";

/** Kök düzeni de çöktüğünde gösterilen son çare sayfası; hata Sentry'ye bildirilir. */
export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  useEffect(() => { Sentry.captureException(error); }, [error]);
  return (
    <html lang="tr">
      <body style={{ fontFamily: "system-ui, sans-serif", display: "grid", placeItems: "center", minHeight: "100svh", margin: 0, padding: 24, textAlign: "center" }}>
        <div>
          <h1 style={{ fontSize: 22, marginBottom: 8 }}>Bir şeyler ters gitti</h1>
          <p style={{ opacity: 0.7, marginBottom: 20 }}>Sorun bize bildirildi. Sayfayı yenileyip tekrar dene.</p>
          <button type="button" onClick={() => window.location.reload()} style={{ padding: "10px 20px", borderRadius: 999, border: "1px solid #ccc", background: "transparent", cursor: "pointer" }}>Yenile</button>
        </div>
      </body>
    </html>
  );
}
