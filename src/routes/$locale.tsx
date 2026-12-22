import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import catalog from "../catalog.gen.json";

export const Route = createFileRoute("/$locale")({
  loader: ({ params: { locale } }) => {
    if (locale !== "en" && locale !== "fr") throw notFound();
    return { locale, entries: catalog[locale] };
  },
  component: Home,
});
function Home() {
  const { locale } = Route.useLoaderData();
  return (
    <main>
      <nav>
        {(["en", "fr"] as const).map((lang) => (
          <Link
            key={lang}
            lang={lang}
            to="/$locale"
            params={{ locale: lang }}
            aria-current={lang === locale ? "page" : undefined}
          >
            {lang.toUpperCase()}
          </Link>
        ))}
      </nav>
      <h1>Nolan Notargiacomo</h1>
    </main>
  );
}
