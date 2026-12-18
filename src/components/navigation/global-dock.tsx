"use client";

import {
  IconAward,
  IconBriefcase,
  IconCode,
  IconHome,
  IconMail,
  IconTerminal2,
  IconUser,
} from "@tabler/icons-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import { FloatingDock, type DockItem } from "@/components/ui/floating-dock";

const sectionIds = ["home", "about", "work", "expertise", "experience", "playground", "contact"] as const;
type SectionId = (typeof sectionIds)[number];

export function GlobalDock() {
  const locale = useLocale();
  const t = useTranslations("Dock");
  const navRef = useRef<HTMLElement>(null);
  const [activeSection, setActiveSection] = useState<SectionId>("home");
  const [heroPassed, setHeroPassed] = useState(false);
  const [blockedByInteractiveSection, setBlockedByInteractiveSection] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("home");
    const sections = sectionIds
      .map((id) => document.getElementById(id))
      .filter((section): section is HTMLElement => Boolean(section));
    if (!hero || sections.length === 0) return;
    const blockers = ["playground", "contact"]
      .map((id) => document.getElementById(id))
      .filter((section): section is HTMLElement => Boolean(section));

    let frameId = 0;
    const syncNavigation = () => {
      frameId = 0;
      const viewportMarker = window.innerHeight * 0.38;
      const nearest = sections
        .map((section) => ({ section, rect: section.getBoundingClientRect() }))
        .sort((a, b) => {
          const aDistance = a.rect.top <= viewportMarker && a.rect.bottom > viewportMarker
            ? 0
            : Math.min(Math.abs(a.rect.top - viewportMarker), Math.abs(a.rect.bottom - viewportMarker));
          const bDistance = b.rect.top <= viewportMarker && b.rect.bottom > viewportMarker
            ? 0
            : Math.min(Math.abs(b.rect.top - viewportMarker), Math.abs(b.rect.bottom - viewportMarker));
          return aDistance - bDistance;
        })[0];

      if (nearest) setActiveSection(nearest.section.id as SectionId);
      setHeroPassed(hero.getBoundingClientRect().bottom <= 0);

      const topGuard = window.innerHeight * 0.08;
      const bottomGuard = window.innerHeight * 0.92;
      setBlockedByInteractiveSection(blockers.some((section) => {
        const rect = section.getBoundingClientRect();
        return rect.bottom > topGuard && rect.top < bottomGuard;
      }));
    };
    const scheduleSync = () => {
      if (!frameId) frameId = window.requestAnimationFrame(syncNavigation);
    };

    syncNavigation();
    window.addEventListener("scroll", scheduleSync, { passive: true });
    window.addEventListener("resize", scheduleSync);
    window.addEventListener("hashchange", scheduleSync);

    return () => {
      if (frameId) window.cancelAnimationFrame(frameId);
      window.removeEventListener("scroll", scheduleSync);
      window.removeEventListener("resize", scheduleSync);
      window.removeEventListener("hashchange", scheduleSync);
    };
  }, []);

  const visible = heroPassed && (!blockedByInteractiveSection || focusWithin);
  const iconProps = { size: 21, stroke: 1.7 };
  const items: DockItem[] = [
    { title: t("home"), icon: <IconHome {...iconProps} />, href: `/${locale}#home`, active: activeSection === "home" },
    { title: t("about"), icon: <IconUser {...iconProps} />, href: `/${locale}#about`, active: activeSection === "about" },
    { title: t("projects"), icon: <IconBriefcase {...iconProps} />, href: `/${locale}#work`, active: activeSection === "work" },
    { title: t("skillsResearch"), icon: <IconCode {...iconProps} />, href: `/${locale}#expertise`, active: activeSection === "expertise" },
    { title: t("experience"), icon: <IconAward {...iconProps} />, href: `/${locale}#experience`, active: activeSection === "experience" },
    { title: t("playground"), icon: <IconTerminal2 {...iconProps} />, href: `/${locale}#playground`, active: activeSection === "playground" },
    { title: t("contact"), icon: <IconMail {...iconProps} />, href: `/${locale}#contact`, active: activeSection === "contact" },
  ];

  return (
    <nav
      ref={navRef}
      className="global-dock"
      aria-label={t("label")}
      aria-hidden={!visible}
      data-visible={visible ? "true" : "false"}
      inert={!visible ? true : undefined}
      onFocusCapture={() => setFocusWithin(true)}
      onBlurCapture={(event) => {
        if (!navRef.current?.contains(event.relatedTarget as Node | null)) setFocusWithin(false);
      }}
    >
      <FloatingDock
        items={items}
        menuLabel={t("menu")}
        unavailableLabel={t("unavailable")}
      />
    </nav>
  );
}
