import type { Metadata } from "next";
import StudioMonograph from "@/components/home/StudioMonograph";
import { getStudioMonographProps } from "@/lib/studio-monograph";

export const metadata: Metadata = {
  title: "2027 Studio Monograph & Anatomy · Lab · OlamideVerse",
  description:
    "Prototype 09 uniting Prototype 07's truth-first isometric anatomy and orthogonal dynasty schematic with Prototype 08's 2027 record sleeve monograph.",
};

export default async function Studio2027LabPage() {
  return <StudioMonograph {...await getStudioMonographProps()} />;
}
