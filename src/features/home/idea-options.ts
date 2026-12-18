// Options of the idea builder (IdeasSection). Content data, not brand tokens:
// the swatch colors stand for fabric colors, like product colors in the catalog.
// Each garment is a simple line drawing on a 200×220 canvas: `shapes` are
// closed outlines filled with the chosen color, `details` are stroked only.

export type GarmentId = "hoodie" | "jacket" | "shirt" | "pants";
export type FabricColorId = "navy" | "sand" | "black" | "grey" | "olive" | "ivory";

export const GARMENTS: Record<GarmentId, { shapes: string[]; details: string[] }> = {
  hoodie: {
    shapes: [
      "M70 46 L46 58 L22 120 L40 126 L58 84 L58 196 L142 196 L142 84 L160 126 L178 120 L154 58 L130 46 Q100 64 70 46 Z",
      "M70 46 C70 22 84 12 100 12 C116 12 130 22 130 46 Q100 64 70 46 Z",
    ],
    details: ["M92 58 V84", "M108 58 V84", "M74 148 H126 L132 178 H68 Z", "M58 186 H142"],
  },
  jacket: {
    shapes: [
      "M72 40 L46 54 L22 122 L40 128 L58 86 L58 198 L142 198 L142 86 L160 128 L178 122 L154 54 L128 40 Q100 50 72 40 Z",
    ],
    details: ["M72 40 L100 84 L128 40", "M100 84 V198", "M68 150 H90", "M110 150 H132", "M58 188 H142"],
  },
  shirt: {
    shapes: [
      "M72 40 L44 52 L26 92 L48 102 L60 78 L60 198 L140 198 L140 78 L152 102 L174 92 L156 52 L128 40 Q100 54 72 40 Z",
    ],
    details: ["M72 40 L90 66 L100 50 L110 66 L128 40", "M100 66 V198", "M112 92 H128 V106 H112 Z"],
  },
  pants: {
    shapes: ["M62 16 H138 L150 206 H112 L100 82 L88 206 H50 Z"],
    details: ["M62 32 H138", "M66 32 Q80 52 64 62", "M134 32 Q120 52 136 62", "M100 32 V82"],
  },
};

/** `dark`: draw the garment's detail lines light so they stay visible. */
export const FABRIC_COLORS: Record<FabricColorId, { hex: string; dark: boolean }> = {
  navy: { hex: "#2c3e55", dark: true },
  sand: { hex: "#cdb89a", dark: false },
  black: { hex: "#26292d", dark: true },
  grey: { hex: "#8a8f94", dark: true },
  olive: { hex: "#5f6346", dark: true },
  ivory: { hex: "#ece6d8", dark: false },
};
