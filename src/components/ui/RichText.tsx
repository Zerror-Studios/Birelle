import { Fragment } from "react";
import Link from "next/link";

// Inline formatting for policy copy: **bold**, [label](/path) links, email addresses as mailto links, and
// "[placeholder]" business details (see lib/business.ts) highlighted until they are filled in.
const TOKEN = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\)|\[[^\]]+\]|[\w.+-]+@[\w-]+(?:\.[\w-]+)+)/g;

const linkClass = "text-ink underline underline-offset-4 transition-opacity hover:opacity-60";

const RichText = ({ text }: { text: string }) => (
  <>
    {text.split(TOKEN).map((part, i) => {
      if (i % 2 === 0) return <Fragment key={i}>{part}</Fragment>;

      if (part.startsWith("**")) return <strong key={i} className="font-semibold text-ink">{part.slice(2, -2)}</strong>;

      const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (link)
        return (
          <Link key={i} href={link[2]} className={linkClass}>
            {link[1]}
          </Link>
        );

      if (part.startsWith("["))
        return (
          <mark key={i} title="To be filled in (src/config/site.ts)" className="bg-[#fff36b] px-0.5 text-ink">
            {part}
          </mark>
        );

      return (
        <a key={i} href={`mailto:${part}`} className={linkClass}>
          {part}
        </a>
      );
    })}
  </>
);

export default RichText;
