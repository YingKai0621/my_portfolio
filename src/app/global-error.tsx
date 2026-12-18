"use client";

import { useSyncExternalStore } from "react";

type SupportedLocale = "en" | "vi";

const COPY = {
  en: {
    description: "The portfolio could not finish starting. You can retry safely or return to the homepage.",
    home: "Return home",
    kicker: "SYSTEM / RECOVERY",
    retry: "Try again",
    title: "The experience paused unexpectedly.",
  },
  vi: {
    description: "Portfolio chưa thể khởi động hoàn tất. Bạn có thể thử lại an toàn hoặc trở về trang chủ.",
    home: "Về trang chủ",
    kicker: "HỆ THỐNG / KHÔI PHỤC",
    retry: "Thử lại",
    title: "Trải nghiệm đã tạm dừng ngoài dự kiến.",
  },
} satisfies Record<SupportedLocale, Record<string, string>>;

function localeFromPathname(pathname: string): SupportedLocale {
  return pathname === "/vi" || pathname.startsWith("/vi/") ? "vi" : "en";
}

function subscribeToLocale() {
  return () => undefined;
}

function getClientLocale(): SupportedLocale {
  return localeFromPathname(window.location.pathname);
}

function getServerLocale(): SupportedLocale {
  return "en";
}

export default function GlobalError() {
  const locale = useSyncExternalStore(
    subscribeToLocale,
    getClientLocale,
    getServerLocale,
  );

  const copy = COPY[locale];

  return (
    <html lang={locale}>
      <head>
        <title>{copy.title}</title>
        <style>{`
          :root { color-scheme: dark; }
          * { box-sizing: border-box; }
          body { margin: 0; background: #080a08; color: #f2f5ef; font-family: system-ui, sans-serif; }
          main { min-height: 100svh; display: grid; place-items: center; padding: clamp(1.25rem, 5vw, 5rem); background: radial-gradient(circle at 70% 20%, rgb(182 255 0 / .08), transparent 28rem), #080a08; }
          section { width: min(100%, 58rem); border-left: 2px solid #b6ff00; padding: clamp(1.5rem, 5vw, 4rem); }
          p { max-width: 58ch; margin: 0; color: rgb(242 245 239 / .72); font-size: clamp(1rem, 1.6vw, 1.2rem); line-height: 1.7; }
          .kicker { margin-bottom: 1rem; color: #b6ff00; font-family: ui-monospace, monospace; font-size: .75rem; font-weight: 700; letter-spacing: .16em; }
          h1 { max-width: 14ch; margin: 0 0 1.25rem; font-size: clamp(2.75rem, 8vw, 7rem); letter-spacing: -.055em; line-height: .96; }
          nav { display: flex; flex-wrap: wrap; gap: .75rem; margin-top: 2rem; }
          button, a { min-height: 2.75rem; display: inline-flex; align-items: center; justify-content: center; border: 1px solid rgb(242 245 239 / .34); padding: .75rem 1.15rem; background: transparent; color: #f2f5ef; font: inherit; font-weight: 700; text-decoration: none; cursor: pointer; }
          button { border-color: #b6ff00; background: #b6ff00; color: #080a08; }
          button:focus-visible, a:focus-visible { outline: 3px solid #f2f5ef; outline-offset: 4px; }
          @media (max-width: 36rem) { section { padding-inline: 1rem; } h1 { font-size: clamp(2.5rem, 14vw, 4.4rem); } }
        `}</style>
      </head>
      <body>
        <main>
          <section aria-labelledby="global-error-title">
            <p className="kicker">{copy.kicker}</p>
            <h1 id="global-error-title">{copy.title}</h1>
            <p>{copy.description}</p>
            <nav aria-label={copy.title}>
              <button onClick={() => window.location.reload()} type="button">
                {copy.retry}
              </button>
              <a href={`/${locale}`}>{copy.home}</a>
            </nav>
          </section>
        </main>
      </body>
    </html>
  );
}
