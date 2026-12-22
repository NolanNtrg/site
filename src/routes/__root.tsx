import { createRootRoute, HeadContent, Scripts, useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";

function Document({ children }: { children: ReactNode }) {
  const locale = useRouterState({
    select: (s) => (s.location.pathname.split("/")[1] === "fr" ? "fr" : "en"),
  });
  return (
    <html lang={locale}>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}
export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Nolan Notargiacomo" },
    ],
  }),
  shellComponent: Document,
  notFoundComponent: () => (
    <main>
      <h1>404</h1>
      <a href="/en">EN</a> · <a href="/fr">FR</a>
    </main>
  ),
});
