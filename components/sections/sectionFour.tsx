"use client";
import React, { useState } from "react";
import "swiper/css";
import "swiper/css/scrollbar";
import { Swiper, SwiperSlide } from "swiper/react";
import { Scrollbar, FreeMode, Mousewheel, Navigation, Keyboard } from "swiper/modules";
import Image from "next/image";
import border from "@/public/images/border.webp";
import ExperienceCard from "./experience/ExperienceCard";
import ScrollIndicator from "./experience/ScrollIndicator";
import type { Experience } from "@/types/sanity";
import type { ColorMode, Language } from "@/lib/preferences";
import AnimatedContainer from "../shared/AnimatedContainer";
import SectionHeading from "@/components/shared/SectionHeading";

type Props = {
  language: Language;
  colorMode: ColorMode;
  // Already filtered by language and sorted by `order` in the Sanity query.
  experience: Experience[];
};

const BODY_IMAGES = 5;

const SectionFour = ({ language, colorMode, experience }: Props) => {
  // Whether the visitor has scrolled the cards yet (hides the hint), and
  // whether they all fit, in which case there is nothing to scroll.
  const [explored, setExplored] = useState(false);
  const [locked, setLocked] = useState(false);

  return (
    <section
      id="experience"
      data-defer-bg
      className={`${
        colorMode === "dark" ? "bg-parallax2" : "bg-white"
      } w-full h-fit bg-cover bg-no-repeat md:bg-fixed bg-center flex justify-center overflow-visible relative`}
    >
      <Image
        src={border}
        alt=""
        width={1500}
        height={500}
        className="absolute top-0 left-0 w-full h-fit object-contain z-10 -mt-[2%] select-none"
      />
      <div className="w-full max-w-[2440px] lg:px-32 md:px-12 px-5 py-16 flex flex-col space-y-7 overflow-hidden">
        <AnimatedContainer
          initialClassName="opacity-0 -mx-36"
          transitionClassName="transition-all duration-[400ms] ease-out"
          whileInViewClassName="opacity-100 -mx-0"
          className={`w-full h-fit`}
          once
        >
          <SectionHeading
            language={language}
            colorMode={colorMode}
            className="w-full sm:pl-0 pl-1"
          >
            {language === "en" ? "Experience" : "الخبرة"}
          </SectionHeading>
        </AnimatedContainer>
        <div className="w-full h-full">
          {/* Cards per view keep the text column readable beside the
              character (from lg it takes 200–280px of each card). */}
          <Swiper
            dir={language === "ar" ? "rtl" : "ltr"}
            scrollbar={{ el: ".exp-scrollbar", hide: false, draggable: true }}
            navigation={{ prevEl: ".exp-prev", nextEl: ".exp-next" }}
            // Two-finger sideways swipes on a trackpad (or shift + wheel)
            // move the cards; up/down still scrolls the page.
            mousewheel={{ forceToAxis: true, sensitivity: 1 }}
            keyboard={{ enabled: true, onlyInViewport: true }}
            slidesPerView={1.1}
            spaceBetween={20}
            freeMode={true}
            grabCursor={true}
            modules={[Scrollbar, FreeMode, Mousewheel, Navigation, Keyboard]}
            onProgress={(_, progress) => {
              if (progress > 0.02) setExplored(true);
            }}
            onSwiper={(swiper) => setLocked(swiper.isLocked)}
            onLock={() => setLocked(true)}
            onUnlock={() => setLocked(false)}
            breakpoints={{
              680: { slidesPerView: 1.5, spaceBetween: 30 },
              1024: { slidesPerView: 1.4, spaceBetween: 40 },
              1320: { slidesPerView: 2, spaceBetween: 40 },
              1880: { slidesPerView: 3, spaceBetween: 40 },
            }}
            // Lenis leaves sideways gestures over the cards to Swiper.
            data-lenis-prevent-horizontal
            className="w-full exp-swiper"
          >
            {experience.map((exp, index) => (
              <SwiperSlide className="select-none pb-4" key={exp._id}>
                <ExperienceCard
                  experience={exp}
                  colorMode={colorMode}
                  // Character art cycles through body1..body5 by display order.
                  body={(index % BODY_IMAGES) + 1}
                />
              </SwiperSlide>
            ))}
          </Swiper>
          <div className={locked ? "hidden" : ""}>
            <ScrollIndicator
              language={language}
              colorMode={colorMode}
              explored={explored}
              prevClass="exp-prev"
              nextClass="exp-next"
              scrollbarClass="exp-scrollbar"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default SectionFour;
