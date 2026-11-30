import Link from "next/link";

// The site's only two buttons, chosen by what the button does:
//   · goes somewhere (href)   → slate block; on hover the gap opens and an arrow scales in from its left edge.
//     Links off the site (http…) open in a new tab.
//   · does something (action) → deep slate block that turns black on hover. Forms, add to cart, dialogs.
// Layout only (width, margins) through className — the look stays the same everywhere. size="sm" is the
// compact block for tight spots like product cards.

type Base = { children: React.ReactNode; className?: string; size?: "md" | "sm" };

type LinkButtonProps = Base &
  Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "className" | "children"> & { href: string };

type ActionButtonProps = Base &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children"> & { href?: never };

type ButtonProps = LinkButtonProps | ActionButtonProps;

const ease = "ease-[cubic-bezier(0.22,1,0.36,1)]";

const sizes = {
  md: "h-12 px-8 text-sm",
  sm: "h-9 px-5 text-xs",
};

const base = "secondary-font inline-flex items-center justify-center whitespace-nowrap uppercase leading-none text-white";

const linkClasses = `button group ${base} gap-0 bg-deep transition-[gap] duration-500 ${ease} hover:gap-2 aria-disabled:pointer-events-none aria-disabled:opacity-40`;

const actionClasses = `${base} bg-deep transition-colors duration-500 hover:bg-ink disabled:pointer-events-none disabled:opacity-60`;

const isExternal = (href: string) => /^https?:\/\//i.test(href);

const Button = (props: ButtonProps) => {
  if (props.href !== undefined) {
    const { href, children, className = "", size = "md", ...rest } = props;
    const classes = `${linkClasses} ${sizes[size]} ${className}`;
    const content = (
      <>
        {children}
        <span
          aria-hidden="true"
          className={`inline-block w-0 origin-left scale-x-0 overflow-hidden transition-[width,scale] duration-500 ${ease} group-hover:w-3.5 group-hover:scale-x-100`}
        >
          →
        </span>
      </>
    );

    return isExternal(href) ? (
      <a href={href} target="_blank" rel="noopener noreferrer" className={classes} {...rest}>
        {content}
      </a>
    ) : (
      <Link href={href} className={classes} {...rest}>
        {content}
      </Link>
    );
  }

  const { children, className = "", size = "md", type = "button", ...rest } = props;
  return (
    <button type={type} className={`${actionClasses} ${sizes[size]} ${className}`} {...rest}>
      {children}
    </button>
  );
};

export default Button;
