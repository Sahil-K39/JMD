import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { MapPin, Phone, Mail, Clock, MessageCircle } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { getWhatsAppDirectChatUrl } from "@/lib/whatsapp";
import { settingsQuery } from "@/lib/queries";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact & Hours" },
      { name: "description", content: "Find our address, phone, hours and more." },
    ],
  }),
  loader: ({ context }) => {
    context.queryClient.ensureQueryData(settingsQuery());
  },
  component: Contact,
});

import { FALLBACK_SETTINGS } from "@/lib/fallbackData";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

function Contact() {
  const { data: s } = useSuspenseQuery(settingsQuery());
  const rawHours = (s?.hours ?? {}) as Record<string, string>;
  const getDayHour = (d: string) => {
    const val = rawHours[d] ?? rawHours[d.toLowerCase()];
    if (!val || val.trim() === "" || val.trim().toLowerCase() === "closed") {
      return (FALLBACK_SETTINGS.hours as Record<string, string>)[d] || "11:00 AM - 10:00 PM";
    }
    return val;
  };
  const address = (s?.address && s.address.trim()) ? s.address : FALLBACK_SETTINGS.address;
  const phone = (s?.phone && s.phone.trim()) ? s.phone : FALLBACK_SETTINGS.phone;
  const email = (s?.email && s.email.trim()) ? s.email : FALLBACK_SETTINGS.email;

  return (
    <SiteLayout>
      <div className="mx-auto max-w-4xl px-4 py-16 md:px-6">
        <h1 className="font-display text-5xl">Visit us</h1>
        <div className="mt-8 grid gap-8 md:grid-cols-2">
          <div className="space-y-5">
            {address && (
              <div className="flex gap-3">
                <MapPin className="h-5 w-5 text-primary" />
                <div>
                  <div className="font-medium">Address</div>
                  <div className="text-muted-foreground whitespace-pre-line">{address}</div>
                </div>
              </div>
            )}
            {phone && (
              <div className="flex gap-3">
                <Phone className="h-5 w-5 text-primary" />
                <div>
                  <div className="font-medium">Phone & WhatsApp</div>
                  <div className="flex flex-wrap items-center gap-3">
                    <a href={`tel:${phone}`} className="text-muted-foreground hover:text-primary">
                      {phone}
                    </a>
                    <a
                      href={getWhatsAppDirectChatUrl("Hi JMD Café! I have an inquiry / want to order via WhatsApp.")}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-800 hover:bg-green-200 dark:bg-green-950 dark:text-green-300"
                    >
                      <MessageCircle className="h-3.5 w-3.5 fill-green-600 text-green-600" />
                      Chat on WhatsApp
                    </a>
                  </div>
                </div>
              </div>
            )}
            {email && (
              <div className="flex gap-3">
                <Mail className="h-5 w-5 text-primary" />
                <div>
                  <div className="font-medium">Email</div>
                  <a href={`mailto:${email}`} className="text-muted-foreground hover:text-primary">
                    {email}
                  </a>
                </div>
              </div>
            )}
          </div>
          <div>
            <div className="mb-3 flex items-center gap-2">
              <Clock className="h-5 w-5 text-primary" />
              <div className="font-medium">Hours</div>
            </div>
            <ul className="space-y-1 text-sm">
              {DAYS.map((d) => (
                <li key={d} className="flex justify-between border-b border-border/40 py-1.5">
                  <span>{d}</span>
                  <span className="text-muted-foreground">{getDayHour(d)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </SiteLayout>
  );
}
