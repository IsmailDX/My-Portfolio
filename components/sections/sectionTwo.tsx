import React from "react";
import type { ColorImage, Education } from "@/types/sanity";
import type { ColorMode, Language } from "@/lib/preferences";
import { sanityImageUrl } from "@/lib/sanityImage";
import AnimatedContainer from "../shared/AnimatedContainer";

type Props = {
  colorImages: ColorImage[];
  language: Language;
  colorMode: ColorMode;
  education: Education[];
};

const SectionTwo = ({ colorImages, language, colorMode, education }: Props) => {
  const background = colorImages.find(
    (item) => item.name === `section2BackImage-1-${colorMode}`
  );
  const backgroundUrl = sanityImageUrl(background?.image, { width: 1920 });

  return (
    <section>
      <div className="relative w-full h-full overflow-hidden flex justify-center">
        {backgroundUrl && (
          <div
            className="absolute w-full h-full bg-cover md:bg-fixed bg-center bg-no-repeat bg-white z-10"
            style={{ backgroundImage: `url(${backgroundUrl})` }}
          />
        )}

        <div
          className="w-full h-fit top-0 left-0 lg:px-[130px] md:px-[80px] sm:px-[40px] px-[20px]
        flex flex-col py-14 relative z-10 space-y-10 max-w-[2440px]"
        >
          <AnimatedContainer
            initialClassName="opacity-0 -mx-36"
            transitionClassName="transition-all duration-[600ms]"
            whileInViewClassName="opacity-100 -mx-0"
            className={`w-full h-fit`}
            once
          >
            <h2
              className={`w-full flex font-bold text-white ${
                language === "en"
                  ? "text-[30px] justify-start"
                  : "text-[35px] justify-end arabic"
              }`}
            >
              {language === "en" ? "Education" : "التعليم"}
            </h2>
          </AnimatedContainer>

          <AnimatedContainer
            initialClassName="opacity-0 my-36"
            transitionClassName="transition-all duration-[1200ms] ease-out delay-300"
            whileInViewClassName="opacity-100 my-0"
            className={`w-full h-fit`}
            once
          >
            <div className="flex lg:flex-row flex-col gap-6">
              {education.map((item) => {
                const imageUrl = sanityImageUrl(item.image, {
                  width: 900,
                  quality: 60,
                });
                return (
                  <div
                    key={item._id}
                    className={`w-full lg:h-[210px] h-[190px] py-6 sm:px-10 px-5 flex flex-col ${
                      language === "en"
                        ? "items-start text-left"
                        : "items-end text-right arabic"
                    } justify-center rounded-lg relative
                      overflow-hidden border-[3px] border-white/20 hover:border-white/70 hover:scale-105 transition-all duration-300`}
                  >
                    {imageUrl && (
                      <div
                        className="absolute inset-0 bg-cover bg-center bg-no-repeat -z-10 blur-[2px]"
                        style={{ backgroundImage: `url(${imageUrl})` }}
                      />
                    )}
                    <div
                      className={`absolute inset-0 w-full h-full ${
                        colorMode === "dark" ? "bg-[#041414]/50" : "bg-black/30"
                      } z-0`}
                    />

                    <div className="z-10 text-white">
                      <AnimatedContainer
                        initialClassName="opacity-0 -mx-36"
                        transitionClassName="transition-all duration-[600ms] delay-300 ease-out"
                        whileInViewClassName="opacity-100 -mx-0"
                        className={`w-full h-fit`}
                        once
                      >
                        <h3 className="sm:text-2xl text-lg font-bold">
                          {item.name}
                        </h3>
                      </AnimatedContainer>
                      <AnimatedContainer
                        initialClassName="opacity-0 -mx-36"
                        transitionClassName="transition-all duration-[600ms] delay-[500ms] ease-out"
                        whileInViewClassName="opacity-100 -mx-0"
                        className={`w-full h-fit`}
                        once
                      >
                        <p className="sm:text-xl text-base">{item.schoolName}</p>
                      </AnimatedContainer>
                      <AnimatedContainer
                        initialClassName="opacity-0 -mx-36"
                        transitionClassName="transition-all duration-[600ms] delay-[700ms] ease-out"
                        whileInViewClassName="opacity-100 -mx-0"
                        className={`w-full h-fit`}
                        once
                      >
                        <p className="sm:text-lg text-sm">{item.graduateDate}</p>
                      </AnimatedContainer>
                      <AnimatedContainer
                        initialClassName="opacity-0 -mx-36"
                        transitionClassName="transition-all duration-[600ms] delay-[900ms] ease-out"
                        whileInViewClassName="opacity-100 -mx-0"
                        className={`w-full h-fit`}
                        once
                      >
                        <p className="sm:text-base text-sm">
                          {item.graduateLocation}
                        </p>
                      </AnimatedContainer>
                    </div>
                  </div>
                );
              })}
            </div>
          </AnimatedContainer>
        </div>
      </div>
    </section>
  );
};

export default SectionTwo;
