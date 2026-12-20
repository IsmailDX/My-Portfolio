"use client";
import React from "react";
import Image from "next/image";
import { PortableText } from "@portabletext/react";
import type { ColorImage, Content, Media } from "@/types/sanity";
import type { ColorMode, Language } from "@/lib/preferences";
import { sanityLoader } from "@/lib/sanityImage";
import border from "@/public/images/border.webp";
import AnimatedContainer from "../shared/AnimatedContainer";
import SectionHeading from "@/components/shared/SectionHeading";

type Props = {
  items: Media[];
  content: Content[];
  colorImages: ColorImage[];
  language: Language;
  colorMode: ColorMode;
  // True once the intro loading screen is gone, so the title art animates in
  // when the visitor can actually see it.
  introReady: boolean;
  // Called when the title artwork has loaded (or failed).
  onTitleArtLoad: () => void;
};

const BodyImage = ({ image }: { image: ColorImage }) => (
  <>
    {image.image && (
      <Image
        loader={sanityLoader}
        src={image.image}
        alt=""
        width={1000}
        height={1000}
        sizes="(max-width: 640px) 90vw, 45vw"
        className="w-full h-full object-cover select-none"
        placeholder={image.lqip ? "blur" : "empty"}
        blurDataURL={image.lqip}
      />
    )}
    <Image
      src={border}
      alt=""
      width={1000}
      height={1000}
      className="w-fit h-fit absolute lg:-top-4 -top-2 select-none"
    />
    <Image
      src={border}
      alt=""
      width={1000}
      height={1000}
      className="w-fit h-fit absolute lg:-bottom-4 -bottom-2  -right-[35%] select-none"
    />
  </>
);

const SectionOne = ({
  items,
  content,
  colorImages,
  language,
  colorMode,
  introReady,
  onTitleArtLoad,
}: Props) => {
  const hero = items.find((item) => item.language === language);
  const bodyImage = colorImages.find(
    (item) => item.name === `section1BodyImage-1-${colorMode}`
  );
  const body = content.find((item) => item.name === `section1Body-${language}`);

  if (!hero) return null;

  return (
    <section>
      <div
        className={`w-full h-full flex justify-center relative bg-cover md:bg-fixed bg-center bg-no-repeat bg-white${
          colorMode === "dark" ? " bg-parallax" : ""
        }`}
      >
        {/* Slides in with a transform rather than a margin: same motion, but
            it doesn't re-layout the page every frame (no layout shift). */}
        <AnimatedContainer
          initialClassName="opacity-0 translate-x-36"
          transitionClassName="transition-all delay-[300ms] duration-[600ms]"
          whileInViewClassName="opacity-100 translate-x-0"
          className={`absolute w-full h-fit flex-shrink object-contain z-10 select-none ${
            language === "ar"
              ? "md:w-[450px] sm:w-[400px] sm:pl-0 w-[300px] px-[12%]"
              : "lg:w-[830px] md:w-[720px] sm:w-[600px] w-[500px]"
          }`}
          active={introReady}
          once
        >
          {hero.image && (
            <Image
              loader={sanityLoader}
              src={hero.image}
              alt=""
              width={720}
              height={720}
              sizes={
                language === "ar"
                  ? "(max-width: 640px) 300px, 450px"
                  : "(max-width: 640px) 500px, 830px"
              }
              className={`absolute object-contain z-10 select-none ${
                language === "ar"
                  ? "md:w-[450px] sm:w-[400px] w-[300px] sm:-top-56 -top-36"
                  : "lg:w-[830px] md:w-[720px] sm:w-[600px] w-[500px] lg:-top-48 md:-top-44 sm:-top-36 -top-24"
              }`}
              onLoad={onTitleArtLoad}
              onError={onTitleArtLoad}
              priority
            />
          )}
        </AnimatedContainer>
        <div className="relative w-full h-full max-w-[2440px]">
          <AnimatedContainer
            initialClassName="opacity-0"
            transitionClassName="transition-all duration-[700ms]"
            whileInViewClassName="opacity-100"
            className={`w-full h-fit absolute sm:top-44 top-24 flex flex-col justify-center items-center text-center`}
            once
          >
            {language === "ar" ? (
              <>
                <h1 className={`sm:text-[45px] text-4xl ${colorMode} arabic pt-5`}>
                  إسماعيل حسين
                </h1>
                <p className={`text-[#dab05e] sm:text-xl text-lg arabic`}>
                  مبرمج تطبيقات
                </p>
              </>
            ) : (
              <>
                <h1 className={`sm:text-[45px] text-3xl ${colorMode} font-bold`}>
                  Ismail Hussein
                </h1>
                <p
                  className={`text-[#dab05e] font-mantinia sm:text-xl text-lg uppercase`}
                >
                  Software Developer
                </p>
              </>
            )}
          </AnimatedContainer>

          <div
            className={`relative pt-52 sm:pb-20 pb-10 sm:top-[37%] top-[22%] lg:px-[90px] md:px-[80px] sm:px-[40px] px-[20px]
            w-full h-fit flex sm:flex-row flex-col sm:items-start ${
              language === "en"
                ? "items-start sm:pt-72 "
                : "items-end sm:pt-80 pt-0"
            }
            md:space-x-30 sm:space-x-10 space-y-10 overflow-hidden`}
          >
            {/* Arabic layout: image on the left (hidden on mobile). */}
            {bodyImage && (
              <AnimatedContainer
                initialClassName="sm:opacity-0 sm:-ml-48"
                transitionClassName="sm:transition-all sm:duration-[600ms]"
                whileInViewClassName="sm:opacity-100 sm:ml-0"
                className={`h-fit ${
                  language === "en"
                    ? "opacity-0 w-0 h-0"
                    : "sm:opacity-100 sm:w-full sm:h-[500px] w-0 h-0"
                }`}
                once
              >
                <div
                  className={`relative ${
                    language === "en"
                      ? "sm:opacity-0 opacity-100 sm:w-[0px] sm:h-[0px] w-0"
                      : "opacity-100 sm:w-full sm:h-[500px] w-0 h-0"
                  }`}
                >
                  {language === "ar" && <BodyImage image={bodyImage} />}
                </div>
              </AnimatedContainer>
            )}

            {body && (
              <AnimatedContainer
                initialClassName="opacity-0 -ml-48"
                transitionClassName="transition-all duration-[600ms] delay-[300ms]"
                whileInViewClassName="opacity-100 ml-0"
                className={`lg:w-[60%] w-fit h-fit`}
                once
              >
                <div
                  className={`flex flex-col w-fit h-full pt-5 space-y-6 ${
                    language === "en"
                      ? "items-start justify-start"
                      : "items-end arabic text-right"
                  }`}
                >
                  <SectionHeading
                    language={language}
                    colorMode={colorMode}
                    className="w-full"
                  >
                    {body.header}
                  </SectionHeading>
                  <div
                    className={`${
                      language === "en" ? "text-[16px]" : "text-[20px]"
                    } max-w-[520px] ${
                      colorMode === "light" ? "text-black" : "text-white"
                    }`}
                  >
                    {body.content && <PortableText value={body.content} />}
                  </div>
                </div>
              </AnimatedContainer>
            )}

            {/* English layout (and all mobile): image on the right/below. */}
            {bodyImage && (
              <AnimatedContainer
                initialClassName="opacity-0 -mr-48"
                transitionClassName="transition-all duration-[600ms] delay-[400ms]"
                whileInViewClassName="opacity-100 mr-0"
                className={`w-full h-fit ${
                  language === "en"
                    ? "opacity-100 sm:w-full sm:h-[500px] w-full h-[150px]"
                    : "sm:opacity-0 opacity-100 sm:w-[0px] sm:h-[0px] w-full h-[150px]"
                }`}
                once
              >
                <div
                  className={`relative ${
                    language === "en"
                      ? "opacity-100 sm:w-full sm:h-[500px] w-full h-[150px]"
                      : "sm:opacity-0 opacity-100 sm:w-[0px] sm:h-[0px] w-full h-[150px]"
                  }`}
                >
                  <BodyImage image={bodyImage} />
                </div>
              </AnimatedContainer>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default SectionOne;
