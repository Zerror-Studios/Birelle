import { LegalPage } from "@/components/sections/legal";
import JsonLd from "@/components/seo/JsonLd";
import { refundPolicy } from "@/data/legal";
import { createPageMetadata } from "@/lib/seo";
import { breadcrumbSchema } from "@/lib/schema";

const Page = () => (
  <>
    <JsonLd data={breadcrumbSchema([{ name: refundPolicy.title, path: refundPolicy.slug }])} />
    <LegalPage doc={refundPolicy} />
  </>
);

export default Page;

export async function generateMetadata() {
  return createPageMetadata(refundPolicy.slug);
}
