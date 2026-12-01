import { ContactDetails, ContactForm, ContactHeader } from "@/components/sections/contact";
import JsonLd from "@/components/seo/JsonLd";
import { createPageMetadata } from "@/lib/seo";
import { breadcrumbSchema } from "@/lib/schema";

// Header band (heading + intro), then details on the left and the form on the right — stacked on smaller screens.
// Laptops and up: exactly one screen below the fixed header, the same space above and below. Two rows: the header
// band with a hairline under it, then the split, which takes the rest (details top-left, quick help bottom-left,
// the form's message box grows to fill). min-h keeps short screens from clipping: the section grows instead.
const ContactPage = () => {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: "Contact", path: "/contact" }])} />
      <section className="contact bg-white pb-section pt-[calc(var(--spacing-header)+2.5rem)] md:pt-[calc(var(--spacing-header)+4.5rem)] lg:flex lg:h-svh lg:min-h-[40rem] lg:flex-col lg:pb-[clamp(2rem,5svh,3.5rem)] lg:pt-[calc(var(--spacing-header-bar)+clamp(2rem,5svh,3.5rem))]">
        <div className="container flex animate-panel-in flex-col lg:min-h-0 lg:flex-1">
          <ContactHeader />
          <div className="mt-10 grid gap-14 lg:mt-0 lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:grid-rows-1 lg:gap-24 lg:pt-[clamp(1.5rem,4svh,2.5rem)] xl:gap-32">
            <ContactDetails />
            <ContactForm />
          </div>
        </div>
      </section>
    </>
  );
};

export default ContactPage;

export async function generateMetadata() {
  return createPageMetadata("/contact");
}
