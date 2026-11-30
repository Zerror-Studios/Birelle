import { LegalPage } from "@/components/sections/legal";
import JsonLd from "@/components/seo/JsonLd";
import { shippingPolicy } from "@/data/legal";
import { createPageMetadata } from "@/lib/seo";
import { breadcrumbSchema } from "@/lib/schema";

const Page = () => (
  <>
    <JsonLd data={breadcrumbSchema([{ name: shippingPolicy.title, path: shippingPolicy.slug }])} />
    <LegalPage doc={shippingPolicy} />
  </>
);

export default Page;

export async function generateMetadata() {
  return createPageMetadata(shippingPolicy.slug);
}
