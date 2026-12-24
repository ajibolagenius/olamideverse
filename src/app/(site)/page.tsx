import StudioMonograph from "@/components/home/StudioMonograph";
import { getStudioMonographProps } from "@/lib/studio-monograph";

export const revalidate = 3600;

export default async function Home() {
  return <StudioMonograph variant="home" {...await getStudioMonographProps()} />;
}
