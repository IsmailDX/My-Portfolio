import React from "react";
import Image from "next/image";
import leaf from "@/public/images/leaf.webp";
import type { ColorImage, Content, Experience, Project } from "@/types/sanity";
import type { ColorMode, Language } from "@/lib/preferences";
import { sanityImageUrl } from "@/lib/sanityImage";
import AnimatedContainer from "../shared/AnimatedContainer";
import SectionHeading from "@/components/shared/SectionHeading";
import SkillsInventory from "./skills/SkillsInventory";

type Props = {
  colorImages: ColorImage[];
  language: Language;
  colorMode: ColorMode;
  content: Content[];
  experience: Experience[];
  projects: Project[];
};

const SectionThree = ({
  colorImages,
  language,
  colorMode,
  content,
  experience,
  projects,
}: Props) => {
  const background = colorImages.find(
    (item) => item.colorMode === `${colorMode}3`
  );
  const backgroundUrl = sanityImageUrl(background?.image, { width: 1920 });

  return (
    <section
      id="skills"
      data-defer-bg
      className="relative w-full overflow-hidden lg:min-h-[100svh] flex flex-col justify-center"
    >
      {backgroundUrl && (
        <div
          className="defer-bg absolute inset-0 bg-cover md:bg-fixed bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${backgroundUrl})` }}
        />
      )}
      {/* Darker than before so the inventory reads like the in-game menu,
          with a vignette towards the edges. */}
      <div className="absolute inset-0 bg-black/[0.7]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,transparent_20%,rgba(0,0,0,0.55)_100%)]" />

      <Image
        src={leaf}
        alt=""
        width={700}
        height={500}
        className="absolute left-1/2 -translate-x-1/2 top-0 pt-10 2xl:w-[45%] md:w-[60%] w-[90%] h-fit object-contain z-10 select-none pointer-events-none"
      />

      <div className="relative z-10 w-full mx-auto max-w-[2440px] xl:px-[130px] lg:px-[64px] md:px-[48px] px-[16px] lg:pt-24 pt-24 lg:pb-12 pb-16">
        <AnimatedContainer
          initialClassName="opacity-0 -mx-36"
          transitionClassName="transition-all duration-[400ms] ease-out"
          whileInViewClassName="opacity-100 -mx-0"
          className="w-full h-fit pb-5 md:pb-6"
          once
        >
          <SectionHeading language={language} colorMode="dark" className="w-full">
            {language === "en" ? "Technical skills" : "المهارات التقنية"}
          </SectionHeading>
        </AnimatedContainer>

        <AnimatedContainer
          initialClassName="opacity-0 translate-y-8"
          transitionClassName="transition-all duration-[700ms] delay-[150ms] ease-out"
          whileInViewClassName="opacity-100 translate-y-0"
          className="w-full"
          once
        >
          <SkillsInventory
            skills={content}
            experience={experience}
            projects={projects}
            language={language}
          />
        </AnimatedContainer>
      </div>
    </section>
  );
};

export default SectionThree;
