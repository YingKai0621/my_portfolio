import { getTranslations } from "next-intl/server";

import { BeyondHorizonContact } from "@/components/sections/beyond-horizon-contact";

export async function Contact() {
  const t = await getTranslations("Contact");

  return (
    <BeyondHorizonContact
      copy={{
        label: t("label"),
        heading: t("heading"),
        headingLead: t("headingLead"),
        headingAccent: t("headingAccent"),
        description: t("description"),
        linksLabel: t("linksLabel"),
        githubLabel: t("githubLabel"),
        linkedinLabel: t("linkedinLabel"),
        pauseMotion: t("pauseMotion"),
        resumeMotion: t("resumeMotion"),
      }}
    />
  );
}
