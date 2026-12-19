import React from "react";
import Image from "next/image";
import leaf from "@/public/images/leaf.webp";
import type { ColorImage, Content } from "@/types/sanity";
import type { ColorMode, Language } from "@/lib/preferences";
import { sanityImageUrl } from "@/lib/sanityImage";
import SwiperComponent from "../swiper";
import AnimatedContainer from "../shared/AnimatedContainer";

type Props = {
  colorImages: ColorImage[];
  language: Language;
  colorMode: ColorMode;
  content: Content[];
};

const groups = [
  { title: "FrontEnd development", keyword: "frontend", delay: "sm:delay-[300ms] ease-out" },
  { title: "Data Analysis/Science", keyword: "Data", delay: "sm:delay-[500ms] ease-in-out" },
  { title: "Other", keyword: "Other", delay: "sm:delay-[700ms] ease-in-out" },
];

const SectionThree = ({ colorImages, language, colorMode, content }: Props) => {
  const background = colorImages.find(
    (item) => item.colorMode === `${colorMode}3`
  );
  const backgroundUrl = sanityImageUrl(background?.image, { width: 1920 });

  return (
    <section>
      <div className="w-full md:h-[100svh] sm:h-[75svh] h-[150svh] relative flex justify-center overflow-hidden">
        <Image
          src={leaf}
          alt=""
          width={700}
          height={500}
          className="absolute 2xl:pt-[5%] pt-10 object-center 2xl:w-[45%] md:w-[60%] w-[90%] h-fit object-contain z-10 select-none"
        />
        {backgroundUrl && (
          <div
            className="absolute top-0 left-0 w-full h-full bg-cover md:bg-fixed bg-center bg-no-repeat"
            style={{ backgroundImage: `url(${backgroundUrl})` }}
          />
        )}

        {/* Matches the previous look, where six stacked 15% overlays
            (one per section image) compounded to ~62% black. */}
        <div className="absolute w-full h-full bg-black/[0.62]" />

        <div
          className="absolute w-full h-full flex flex-col sm:justify-center justify-evenly md:pt-36 pt-[13%]
              md:space-y-7 sm:space-y-3 max-w-[2440px] lg:px-[130px] md:px-[80px] sm:px-[40px] px-[20px]"
        >
          <AnimatedContainer
            initialClassName="opacity-0 -mx-36"
            transitionClassName="transition-all duration-[400ms] ease-out"
            whileInViewClassName="opacity-100 -mx-0"
            className={`w-full h-fit`}
            once
          >
            <h2
              className={`w-full flex text-white sm:pt-0 pt-[15%] ${
                language === "en"
                  ? "sm:text-[30px] text-[25px] justify-start font-bold"
                  : "sm:text-[35px] text-[30px] justify-end arabic font-normal"
              }`}
            >
              {language === "en" ? "Technical skills" : "المهارات التقنية"}
            </h2>
          </AnimatedContainer>
          <div
            className="w-full sm:h-full h-full sm:max-h-[400px] flex sm:flex-row sm:justify-evenly lg:items-start
              flex-col justify-evenly items-center md:space-y-0 lg:px-[12%] md:px-[0px] sm:px-[0px] px-[20px] md:pb-10"
          >
            {groups.map((group) => (
              <AnimatedContainer
                key={group.keyword}
                initialClassName="opacity-0 sm:my-36 mx-10"
                transitionClassName={`transition-all duration-[600ms] ${group.delay}`}
                whileInViewClassName="opacity-100 sm:my-0 mx-0"
                className={`w-full h-fit`}
                once
              >
                <SwiperComponent
                  title={group.title}
                  items={content.filter((item) => item.header === group.keyword)}
                />
              </AnimatedContainer>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default SectionThree;
