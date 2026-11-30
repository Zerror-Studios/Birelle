import { ContactDetails, ContactForm } from "@/components/sections/contact";
import JsonLd from "@/components/seo/JsonLd";
import { createPageMetadata } from "@/lib/seo";
import { breadcrumbSchema } from "@/lib/schema";

// Title and details on the left (sticky on desktop), the form on the right — stacked on smaller screens
const ContactPage = () => {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: "Contact", path: "/pages/contact" }])} />
      <section className="contact bg-white pb-section pt-[calc(var(--spacing-header)+2.5rem)] md:pt-[calc(var(--spacing-header)+4.5rem)]">
        <div className="container grid animate-panel-in gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-24 xl:gap-32">
          <ContactDetails />
          <ContactForm />
        </div>
      </section>
    </>
  );
};

export default ContactPage;

export async function generateMetadata() {
  return createPageMetadata("/pages/contact");
}
