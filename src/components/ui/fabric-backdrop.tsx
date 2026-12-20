import Image from "next/image";

/** The brand fabric (the hero photo), reused behind the other Slate bands. */
export const FABRIC_SRC = "/assets/imgs/veerla/hero-fabric.webp";

/**
 * Decorative fabric photo under a Slate veil (owner, 2026-12-20: every dark
 * band repeats the hero fabric). The parent needs `relative isolate
 * overflow-hidden`; the veil keeps on-brand text at 4.5:1 or more.
 */
export function FabricBackdrop() {
  return (
    <>
      <Image src={FABRIC_SRC} alt="" aria-hidden="true" fill sizes="100vw" className="-z-20 object-cover" />
      <div aria-hidden="true" className="fabric-veil absolute inset-0 -z-10" />
    </>
  );
}
