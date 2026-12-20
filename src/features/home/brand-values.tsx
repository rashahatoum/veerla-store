import type { ReactNode } from "react";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { getDictionary } from "@/i18n/get-dictionary";

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-22"
    >
      {children}
    </svg>
  );
}

/**
 * First band under the hero (owner, 2026-12-20): a Mist → Sand gradient, so
 * it flows out of the Slate hero. Pillars are compact numbered cards: 2×2 on phones, one
 * row of four from lg.
 * Layout (owner): 1 column on phones (icon beside the text), 2 on tablets,
 * 4 on laptops (icon above the text).
 */
export async function BrandValues() {
  const dict = await getDictionary();
  const t = dict.values;

  const values = [
    {
      label: t.original,
      text: t.originalText,
      // Pencil drawing a line: in-house design
      icon: (
        <Icon>
          <path d="M4 20h4L19 9l-4-4L4 16z" />
          <path d="M13.5 6.5l4 4" />
          <path d="M14 20h6" />
        </Icon>
      ),
    },
    {
      label: t.materials,
      text: t.materialsText,
      // Folded fabric
      icon: (
        <Icon>
          <path d="M4 6h12a4 4 0 0 1 0 8H8a4 4 0 0 0 0 8h12" />
          <path d="M4 6v4" />
        </Icon>
      ),
    },
    {
      label: t.details,
      text: t.detailsText,
      // Needle and thread
      icon: (
        <Icon>
          <path d="M19 5 6 18" />
          <path d="M17.5 4.5a1.5 1.5 0 1 1 2 2" />
          <path d="M6 18c-2 1-3 0-2-2 1-2 4-1 5-3" />
        </Icon>
      ),
    },
    {
      label: t.ideas,
      text: t.ideasText,
      // Speech bubble with a spark: customer ideas
      icon: (
        <Icon>
          <path d="M20 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.4A8 8 0 1 1 20 12z" />
          <path d="M12 8.5v3M12 14.5v.01" />
        </Icon>
      ),
    },
  ];

  return (
    <section aria-labelledby="values-title" className="bg-canvas bg-fall py-40">
      <Container>
        <SectionHeading id="values-title" eyebrow="WHY VEERLA" title={t.title} />
        <ul className="grid gap-12 md:grid-cols-2 lg:grid-cols-4 lg:gap-16">
          {values.map((value, index) => (
            <li
              key={value.label}
              className="group relative flex items-start gap-14 rounded-card border border-line bg-surface p-16 text-ink transition-[border-color,box-shadow,translate] duration-500 hover:-translate-y-2 hover:border-accent hover:shadow-soft md:flex-col md:p-24"
            >
              <span className="flex size-44 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand transition-colors duration-500 group-hover:bg-brand group-hover:text-on-brand md:size-48">
                  {value.icon}
              </span>
              {/* Number on the icon line, at the end of the card. */}
              <span aria-hidden="true" className="absolute inset-e-16 top-16 flex h-44 items-center font-numeric text-xs font-semibold text-accent-ink md:inset-e-24 md:top-24 md:h-48">
                0{index + 1}
              </span>
              <span className="flex flex-col gap-6 pe-24 md:pe-0">
                <span className="text-base font-semibold md:text-lg">{value.label}</span>
                <span className="text-xs text-ink-muted md:text-sm">{value.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
