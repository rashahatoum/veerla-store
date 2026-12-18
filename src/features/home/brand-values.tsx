import type { ReactNode } from "react";
import { Section } from "@/components/ui/section";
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
      className="size-28"
    >
      {children}
    </svg>
  );
}

/**
 * Four brand pillars (BRAND_GUIDELINES.md → Positioning). On tablets and up
 * they are panels: the hovered one (the first by default) widens and turns
 * Slate — CSS only (.value-panels in globals.css). Phones get a 2×2 grid.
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
    <Section aria-labelledby="values-title" className="pt-0 md:pt-0">
        <SectionHeading id="values-title" eyebrow="WHY VEERLA" title={t.title} />
        <ul className="value-panels grid grid-cols-2 gap-12">
          {values.map((value) => (
            <li
              key={value.label}
              className="flex min-h-200 flex-col justify-between gap-24 overflow-hidden rounded-card border border-line bg-surface p-20 text-ink md:min-h-320 md:p-32"
            >
              <span className="value-icon flex size-64 items-center justify-center rounded-full border border-line-strong text-brand transition-[transform,color,border-color] duration-500 md:size-80">
                {value.icon}
              </span>
              <span className="flex flex-col gap-8">
                <span className="text-lg font-semibold md:text-h3">{value.label}</span>
                <span className="value-text text-sm text-ink-muted transition-colors duration-500">{value.text}</span>
              </span>
            </li>
          ))}
        </ul>
    </Section>
  );
}
