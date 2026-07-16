import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { SiteLayout } from "@/components/site/SiteLayout";
import { settingsQuery } from "@/lib/queries";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Us" },
      { name: "description", content: "Our story and what we serve." },
    ],
  }),
  loader: ({ context }) => {
    context.queryClient.ensureQueryData(settingsQuery());
  },
  component: About,
});

import { FALLBACK_SETTINGS } from "@/lib/fallbackData";

function About() {
  const { data: s } = useSuspenseQuery(settingsQuery());
  const aboutText = (s?.about && s.about.trim().length > 0) ? s.about : FALLBACK_SETTINGS.about;
  return (
    <SiteLayout>
      <div className="mx-auto max-w-3xl px-4 py-16 md:px-6">
        <h1 className="font-display text-5xl">About {s?.name || FALLBACK_SETTINGS.name}</h1>
        {(s?.tagline || FALLBACK_SETTINGS.tagline) && (
          <p className="mt-2 text-lg text-primary">{s?.tagline || FALLBACK_SETTINGS.tagline}</p>
        )}
        <div className="prose prose-neutral mt-6 max-w-none text-foreground/90">
          <p className="whitespace-pre-line leading-relaxed">{aboutText}</p>
        </div>
      </div>
    </SiteLayout>
  );
}
