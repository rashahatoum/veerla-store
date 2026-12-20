import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { getDictionary } from "@/i18n/get-dictionary";
import { getPublicSettings } from "@/lib/repositories/settings";
import { IdeaBuilder } from "./idea-builder";

/**
 * Customer-inspired designs (D-010): shoppers sketch an idea — piece, color,
 * a short note — and send it on WhatsApp with a ready message (no new backend).
 * Sits on the hero fabric like the other dark bands (owner, 2026-12-20).
 * The copy says selected ideas MAY inspire a collection; it promises no tailoring.
 */
export async function IdeasSection() {
  const [dict, settings] = await Promise.all([getDictionary(), getPublicSettings()]);
  const t = dict.ideas;

  return (
    <Section id="ideas" aria-labelledby="ideas-title" tone="fabric" fill>
      <SectionHeading id="ideas-title" eyebrow="YOUR IDEA" title={t.title} subtitle={t.text} align="center" tone="dark" />
      <IdeaBuilder labels={t} whatsappNumber={settings.whatsapp_number} />
    </Section>
  );
}
