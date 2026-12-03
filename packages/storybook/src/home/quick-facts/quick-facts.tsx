import { ActionLink, Card, SectionHeading } from "../../primitives";

import styles from "./quick-facts.module.css";

export type QuickFact = {
  label: string;
  value: string;
  /** Optional link for the value (e.g. `mailto:`). External links open in a new tab. */
  href?: string;
};

export type QuickFactsProps = {
  facts: readonly QuickFact[];
};

function isExternal(href: string): boolean {
  return /^https?:\/\//i.test(href);
}

/**
 * Short definition list of key facts (role, location, focus, contact). Written for people
 * skimming the page and for answer engines that quote short factual statements.
 */
export function QuickFacts({ facts }: QuickFactsProps) {
  return (
    <section aria-labelledby="quick-facts-heading">
      <SectionHeading id="quick-facts-heading">Quick facts</SectionHeading>
      {facts.length === 0 ? (
        <p className={styles.emptyState} role="status">
          No facts listed.
        </p>
      ) : (
        <Card as="div" className={styles.shell} radius="lg" padding="comfortable">
          <dl className={styles.list}>
            {facts.map((fact) => (
              <div key={fact.label} className={styles.row}>
                <dt className={styles.term}>{fact.label}</dt>
                <dd className={styles.value}>
                  {fact.href ? (
                    <ActionLink
                      variant="inlineAccent"
                      href={fact.href}
                      {...(isExternal(fact.href)
                        ? { target: "_blank", rel: "noopener noreferrer" }
                        : {})}
                    >
                      {fact.value}
                      {isExternal(fact.href) ? (
                        <span className={styles.visuallyHidden}> (opens in a new tab)</span>
                      ) : null}
                    </ActionLink>
                  ) : (
                    fact.value
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </Card>
      )}
    </section>
  );
}
