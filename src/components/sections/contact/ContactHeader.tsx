// The page's header band. Laptops and up: heading on the left, intro on the right, on the same columns as the
// details and form below, with a hairline underneath. Smaller screens: heading then intro, stacked.
const ContactHeader = () => (
  <header className="contact-header lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-end lg:gap-24 lg:border-b lg:border-line lg:pb-[clamp(1.25rem,3.5svh,2.25rem)] xl:gap-32">
    <h1 className="primary-font text-4xl font-normal uppercase leading-none text-ink md:text-6xl">Contact us</h1>
    <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted lg:mt-0 lg:max-w-md">
      A question about an order, a fit or a piece you have your eye on? Send us a message — we read every one.
    </p>
  </header>
);

export default ContactHeader;
