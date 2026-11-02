import styles from "./ProjectFilter.module.css";

type Props = {
  categories: string[];
  category: string | null;
  favoritesOnly: boolean;
  onCategory: (category: string | null) => void;
  onFavorites: (on: boolean) => void;
  /** True when nothing is filtered (category and favorites both off). */
  showingAll: boolean;
  onShowAll: () => void;
};

/**
 * Browsing control set as plain typography: all, the categories, my favorites.
 * "All" and the categories show their active/hover state in bold. "My Favorites"
 * is the one exception: its "( )" are permanent label text, never added or
 * removed, and only its font-weight changes on hover/active. No boxes, pills,
 * dropdowns or underlines. Placed by its parent, on the same row as the page
 * heading.
 */
export function ProjectFilter({ categories, category, favoritesOnly, onCategory, onFavorites, showingAll, onShowAll }: Props) {
  return (
    <div className={styles.group} role="group" aria-label="Filter projects">
      <Item pressed={showingAll} onClick={onShowAll}>
        All
      </Item>
      {categories.map((name) => (
        <Item key={name} pressed={category === name} onClick={() => onCategory(category === name ? null : name)}>
          {name}
        </Item>
      ))}
      <button type="button" className={styles.favorite} aria-pressed={favoritesOnly} onClick={() => onFavorites(!favoritesOnly)}>
        ( My Favorites )
      </button>
    </div>
  );
}

function Item({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: string }) {
  return (
    <button type="button" className={styles.item} aria-pressed={pressed} onClick={onClick}>
      {children}
    </button>
  );
}
