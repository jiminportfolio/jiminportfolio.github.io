import Link from "next/link";
import { site } from "@/content/site";
import { Container } from "@/components/ui/Container";
import { NavLink } from "./NavLink";
import styles from "./SiteHeader.module.css";

/**
 * Fixed to the top of the viewport. The outer bar spans the full width with a
 * solid background so scrolling content never shows through; the inner
 * Container keeps the brand and nav aligned to the page grid.
 */
export function SiteHeader() {
  return (
    <header className={styles.bar}>
      <Container className={styles.inner}>
        <Link href="/" className={styles.brand} aria-label={`${site.name}, home`}>
          ( {site.name} )
        </Link>
        <nav aria-label="Primary" className={styles.nav}>
          {site.nav.map((item) => (
            <NavLink key={item.href} href={item.href}>
              {item.label}
            </NavLink>
          ))}
        </nav>
      </Container>
    </header>
  );
}
