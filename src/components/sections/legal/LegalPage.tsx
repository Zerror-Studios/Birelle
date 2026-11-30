import Link from "next/link";
import { policies, type LegalBlock, type LegalDoc } from "@/data/legal";
import { business } from "@/lib/business";
import RichText from "@/components/ui/RichText";
import { formatDate } from "@/utils/date";
import LegalToc from "./LegalToc";

// The PDFs' closing card: who runs the store and how to reach them
const ContactCard = () => (
  <address className="border border-line px-5 py-5 not-italic md:px-6">
    <p className="text-ink">
      <strong className="font-semibold">{business.brand}</strong>, operated by <RichText text={business.company} />
    </p>
    <p className="mt-1">
      <RichText text={business.address} />
    </p>
    <dl className="mt-4 flex flex-col gap-x-8 gap-y-2 sm:flex-row">
      <div className="flex gap-2">
        <dt className="text-muted">Email</dt>
        <dd>
          <RichText text={business.email} />
        </dd>
      </div>
      <div className="flex gap-2">
        <dt className="text-muted">Phone</dt>
        <dd>
          {business.phone.startsWith("[") ? (
            <RichText text={business.phone} />
          ) : (
            <a href={`tel:${business.phone.replace(/[^\d+]/g, "")}`} className="text-ink underline-offset-4 hover:underline">
              {business.phone}
            </a>
          )}
        </dd>
      </div>
    </dl>
  </address>
);

const Block = ({ block }: { block: LegalBlock }) => {
  if (typeof block === "string")
    return (
      <p>
        <RichText text={block} />
      </p>
    );

  if ("list" in block)
    return (
      <ul className="flex flex-col gap-2.5">
        {block.list.map((item) => (
          <li key={item} className="relative pl-5 before:absolute before:left-0 before:top-[0.6em] before:h-px before:w-2.5 before:bg-ink/40">
            <RichText text={item} />
          </li>
        ))}
      </ul>
    );

  if ("table" in block)
    return (
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-ink/30">
            {block.table.head.map((h) => (
              <th key={h} scope="col" className="secondary-font py-3 pr-4 text-xs font-normal uppercase tracking-wide text-ink">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {block.table.rows.map((row) => (
            <tr key={row[0]} className="border-b border-line align-top">
              {row.map((cell, i) => (
                <td key={i} className={`py-3 pr-4 ${i === 0 ? "text-ink" : ""}`}>
                  <RichText text={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    );

  return <ContactCard />;
};

// Shared layout for the four policies: title band, switcher between policies, sticky contents, numbered sections
const LegalPage = ({ doc }: { doc: LegalDoc }) => (
  <article className="legal bg-white pb-section pt-[calc(var(--spacing-header)+2.5rem)] md:pt-[calc(var(--spacing-header)+4.5rem)]">
    <div className="container">
      <header className="max-w-3xl animate-panel-in">
        <p className="text-xs uppercase tracking-wide text-muted">{doc.eyebrow}</p>
        <h1 className="primary-font mt-4 text-3xl font-normal uppercase text-ink md:text-5xl">{doc.title}</h1>
        <p className="mt-5 text-sm leading-relaxed text-muted md:text-base">
          <RichText text={doc.intro} />
        </p>
        <p className="mt-6 text-xs text-muted">
          Last updated <time dateTime={doc.updated}>{formatDate(doc.updated)}</time>
        </p>
      </header>

      {/* Every policy one tap away — payment reviewers and shoppers read them together */}
      <nav aria-label="Policies" className="scroller_none -mx-gutter mt-10 overflow-x-auto px-gutter md:mt-14">
        <ul className="flex min-w-max gap-6 border-b border-line md:gap-8">
          {policies.map((p) => (
            <li key={p.slug}>
              <Link
                href={p.slug}
                aria-current={p.slug === doc.slug ? "page" : undefined}
                className={`-mb-px block border-b py-3 text-xs uppercase tracking-wide transition-colors duration-300 ${
                  p.slug === doc.slug ? "border-ink text-ink" : "border-transparent text-muted hover:text-ink"
                }`}
              >
                {p.short}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-8 grid gap-10 lg:mt-14 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-20 xl:grid-cols-[17rem_minmax(0,1fr)]">
        <aside className="lg:sticky lg:top-[calc(var(--spacing-header)+2rem)] lg:self-start">
          <LegalToc items={doc.sections.map(({ id, title }) => ({ id, title }))} />
        </aside>

        <div className="max-w-3xl">
          {doc.sections.map((section, i) => (
            <section
              key={section.id}
              id={section.id}
              aria-labelledby={`${section.id}-title`}
              className="scroll-mt-[calc(var(--spacing-header)+1.5rem)] border-b border-line py-8 first:pt-0 last:border-b-0 md:py-10"
            >
              <h2 id={`${section.id}-title`} className="flex items-baseline gap-4 text-ink">
                <span className="text-xs tabular-nums text-muted">{String(i + 1).padStart(2, "0")}</span>
                <span className="secondary-font text-base uppercase tracking-wide md:text-lg">{section.title}</span>
              </h2>
              <div className="mt-5 flex flex-col gap-4 text-sm leading-relaxed text-ink/80 md:pl-9 md:text-[0.9375rem]">
                {section.blocks.map((block, j) => (
                  <Block key={j} block={block} />
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  </article>
);

export default LegalPage;
