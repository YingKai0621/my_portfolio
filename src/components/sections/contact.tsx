import { getTranslations } from "next-intl/server";

import { BeyondHorizonContact } from "@/components/sections/beyond-horizon-contact";

type ContactProps = {
  starlightPreview?: boolean;
  livingCosmosPreview?: boolean;
  livingCosmosInitialTime?: number;
  livingCosmosFreeze?: boolean;
};

export async function Contact({
  starlightPreview = false,
  livingCosmosPreview = false,
  livingCosmosInitialTime = 0,
  livingCosmosFreeze = false,
}: ContactProps = {}) {
  const t = await getTranslations("Contact");

  return (
    <BeyondHorizonContact
      deferAmbientUntilStarlightSettled={starlightPreview}
      livingCosmosPreview={livingCosmosPreview}
      livingCosmosInitialTime={livingCosmosInitialTime}
      livingCosmosFreeze={livingCosmosFreeze}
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
        skyAttribution: t("skyAttribution"),
        skyCredit: t("skyCredit"),
      }}
    />
  );
}
