import { getTranslations } from "next-intl/server";

import { Container } from "@/components/layout/container";

export async function Contact() {
  const t = await getTranslations("Contact");

  return (
    <section className="contact-section" id="contact" aria-labelledby="contact-title">
      <Container className="contact-section-inner">
        <p className="contact-section-label">{t("label")}</p>
        <h2 id="contact-title">{t("heading")}</h2>
        <p className="contact-section-copy">{t("description")}</p>
        <nav className="contact-section-links" aria-label={t("linksLabel")}>
          <a href="https://linkedin.com/in/duy-luong-909281356/" target="_blank" rel="noopener noreferrer">
            LinkedIn <span aria-hidden="true">↗</span>
          </a>
          <a href="https://github.com/YingKai0621" target="_blank" rel="noopener noreferrer">
            GitHub <span aria-hidden="true">↗</span>
          </a>
        </nav>
      </Container>
    </section>
  );
}
