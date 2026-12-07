import type { ReactNode } from "react";

export type ShellNavItem = {
  href: string;
  label: string;
  /** Si true, actif seulement sur chemin exact. */
  end?: boolean;
};

export type AppShellProps = {
  brand: ReactNode;
  brandHref?: string;
  nav: ShellNavItem[];
  pathname?: string;
  children: ReactNode;
  /** Masque top + bottom (fiche focalisée, print). */
  hideChrome?: boolean;
  /** Topbar seule (tablette schéma). */
  compact?: boolean;
  /** Bottom nav mobile + top nav desktop. */
  responsive?: boolean;
  /** Indices bottom nav (max 3 recommandés). */
  bottomNav?: ShellNavItem[];
};

function isActive(pathname: string, item: ShellNavItem): boolean {
  if (item.end) return pathname === item.href;
  if (item.href === "/") return pathname === "/";
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

export function AppShell({
  brand,
  brandHref = "/",
  nav,
  pathname = "/",
  children,
  hideChrome = false,
  compact = false,
  responsive = true,
  bottomNav,
}: AppShellProps) {
  const bottom = bottomNav ?? nav.slice(0, 3);

  return (
    <div
      className={`pk-shell${responsive ? " pk-shell--responsive" : ""}${compact ? " pk-shell--compact" : ""}`}
    >
      {!hideChrome ? (
        <header className="pk-shell__top no-print">
          <a className="pk-shell__brand" href={brandHref}>
            {brand}
          </a>
          <nav
            className="pk-shell__nav pk-shell__top-nav"
            aria-label="Navigation principale"
          >
            {nav.map((item) => (
              <a
                key={item.href}
                href={item.href}
                aria-current={isActive(pathname, item) ? "page" : undefined}
              >
                {item.label}
              </a>
            ))}
          </nav>
        </header>
      ) : null}
      <div className="pk-shell__main">{children}</div>
      {!hideChrome && bottom.length ? (
        <nav
          className="pk-shell__bottom no-print"
          aria-label="Navigation basse"
        >
          {bottom.map((item) => (
            <a
              key={item.href}
              href={item.href}
              aria-current={isActive(pathname, item) ? "page" : undefined}
            >
              {item.label}
            </a>
          ))}
        </nav>
      ) : null}
    </div>
  );
}
