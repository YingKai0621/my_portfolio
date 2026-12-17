import { getTranslations } from "next-intl/server";

import { BeyondHorizonContact } from "@/components/sections/beyond-horizon-contact";

type ContactProps = {
  starlightPreview?: boolean;
};

export async function Contact({ starlightPreview = false }: ContactProps = {}) {
  const t = await getTranslations("Contact");

  return (
    <BeyondHorizonContact
      deferAmbientUntilStarlightSettled={starlightPreview}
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
