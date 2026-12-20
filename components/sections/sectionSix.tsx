import React from "react";
import type { Project } from "@/types/sanity";
import type { ColorMode, Language } from "@/lib/preferences";
import AnimatedContainer from "../shared/AnimatedContainer";
import SectionHeading from "@/components/shared/SectionHeading";
import ProjectCard from "./projects/ProjectCard";

type Props = {
  language: Language;
  colorMode: ColorMode;
  // Already sorted by `order` in the Sanity query.
  projects: Project[];
};

const copy = {
  en: {
    heading: "Projects",
    lead: "Real-world work that shows my skills and experience. Each project is described briefly, with a link to its live site.",
  },
  ar: {
    heading: "مشاريع",
    lead: "أعمال حقيقية تعرض مهاراتي وخبرتي. كل مشروع موصوف باختصار مع رابط إلى موقعه المباشر.",
  },
} as const;

// Projects as items in the game's inventory: a heading, a line of lore, then
// a grid of item cards (one column on phones, two on tablets, three on wide
// screens). Light mode turns the cards into parchment.
const SectionSix = ({ language, colorMode, projects }: Props) => {
  const t = copy[language];
  const isArabic = language === "ar";

  return (
    <section
      data-defer-bg
      className={`${
        colorMode === "dark" ? "bg-parallax2" : "bg-white"
      } w-full h-fit bg-cover bg-no-repeat md:bg-fixed bg-center flex justify-center overflow-hidden`}
    >
      <div
        className={`prj-section ${colorMode === "light" ? "prj-light" : ""} ${
          isArabic ? "arabic" : ""
        } w-full max-w-[1680px] flex flex-col md:py-[4.5rem] py-12 lg:px-20 md:px-12 px-4`}
      >
        <AnimatedContainer
          initialClassName="opacity-0 -translate-x-16"
          transitionClassName="transition-all duration-[500ms] ease-out"
          whileInViewClassName="opacity-100 translate-x-0"
          className="w-full h-fit"
          once
        >
          <SectionHeading language={language} colorMode={colorMode} className="w-full">
            {t.heading}
          </SectionHeading>
        </AnimatedContainer>

        <p className="prj-lead" dir={isArabic ? "rtl" : "ltr"}>
          {t.lead}
        </p>

        <ul className="prj-grid">
          {projects.map((project, index) => (
            <ProjectCard key={project._id} project={project} index={index} language={language} />
          ))}
        </ul>
      </div>
    </section>
  );
};

export default SectionSix;
