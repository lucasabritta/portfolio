import { ActionLink, Card, SectionHeading } from "../../primitives";

import styles from "./contact-section.module.css";

export type ContactSectionProps = {
  location: string;
  email: string;
  linkedin: string;
};

export function ContactSection({ location, email, linkedin }: ContactSectionProps) {
  const emailTrim = email.trim();
  const linkedinTrim = linkedin.trim();

  return (
    <section aria-labelledby="contact-heading">
      <SectionHeading id="contact-heading">Contact</SectionHeading>
      <Card as="div" className={styles.contactShell} radius="lg" padding="comfortable">
        <p className={styles.contactLocation}>Based in {location.trim() ? location.trim() : "—"}</p>
        <ul className={styles.contactLinks}>
          <li>
            {emailTrim ? (
              <ActionLink variant="inlineAccent" href={`mailto:${emailTrim}`}>
                {emailTrim}
              </ActionLink>
            ) : (
              <span aria-label="Email not provided">—</span>
            )}
          </li>
          <li>
            {linkedinTrim ? (
              <ActionLink
                variant="inlineAccent"
                href={linkedinTrim}
                icon="linkedin"
                iconSize="sm"
                rel="noopener noreferrer"
                target="_blank"
              >
                LinkedIn
                <span className={styles.visuallyHidden}> (opens in a new tab)</span>
              </ActionLink>
            ) : (
              <span aria-label="LinkedIn not provided">—</span>
            )}
          </li>
        </ul>
      </Card>
    </section>
  );
}
