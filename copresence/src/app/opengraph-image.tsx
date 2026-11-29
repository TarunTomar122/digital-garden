import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from "@/lib/og-image";

export const alt =
  "Tarat — robots, small brains, and AI that does more with less";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderOgImage({
    kicker: "Tarat's Garden",
    title: "Tarat",
    description:
      "Robots, small brains, and AI that does more with less. Currently a student at the University of Edinburgh.",
  });
}
