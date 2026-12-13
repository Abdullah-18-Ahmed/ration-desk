import Link from "next/link";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/families", label: "Families" },
  { href: "/stock", label: "Stock" },
  { href: "/distribution", label: "Distribution" },
  { href: "/report", label: "Report" },
] as const;

export type Screen = (typeof LINKS)[number]["href"];

/** The menu on every screen. `current` is the screen the user is on. */
export default function Menu({ current }: { current: Screen }) {
  return (
    <header className="menu">
      <div className="menu-inner">
        <span className="brand">Ration Desk</span>
        <nav aria-label="Main menu">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} aria-current={link.href === current ? "page" : undefined}>
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
