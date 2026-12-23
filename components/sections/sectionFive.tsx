import React, { useRef, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperInstance } from "swiper";
import "swiper/css";
import "swiper/css/free-mode";
import "swiper/css/navigation";
import "swiper/css/thumbs";
import { FreeMode, Navigation, Thumbs } from "swiper/modules";
import Image from "next/image";
import { IoChevronBack, IoChevronForward } from "react-icons/io5";
import type { Certificate } from "@/types/sanity";
import type { ColorMode, Language } from "@/lib/preferences";
import { sanityLoader } from "@/lib/sanityImage";
import malenia from "@/public/images/malenia1.webp";
import AnimatedContainer from "../shared/AnimatedContainer";
import SectionHeading from "@/components/shared/SectionHeading";

type Props = {
  language: Language;
  colorMode: ColorMode;
  // Already sorted by `order` in the Sanity query.
  certificates: Certificate[];
};

const SectionFive = ({ language, colorMode, certificates }: Props) => {
  const [thumbsSwiper, setThumbsSwiper] = useState<SwiperInstance | null>(null);
  const prevRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  const heading = (
    <>{language === "en" ? "Certificates" : "الشهادات"}</>
  );
  return (
    <section
      data-defer-bg
      className={`${
        colorMode === "dark" ? "bg-parallax4" : "bg-[#fafafa]"
      } w-full h-fit bg-cover bg-no-repeat md:bg-fixed bg-center flex justify-center overflow-hidden select-none`}
    >
      <div className="w-full max-w-[2440px] h-[77svh] lg:px-32 px-5 flex justify-between relative">
        <AnimatedContainer
          initialClassName="opacity-0 -mx-36"
          transitionClassName="transition-all duration-[400ms] ease-out"
          whileInViewClassName="opacity-100 -mx-0"
          className={`w-fit h-fit`}
          once
        >
          <SectionHeading
            language={language}
            colorMode={colorMode}
            className="lg:w-full lg:h-fit lg:flex hidden lg:absolute lg:top-0 lg:pt-[3%] lg:z-20"
          >
            {heading}
          </SectionHeading>
        </AnimatedContainer>
        <AnimatedContainer
          initialClassName="opacity-0 -mx-96"
          transitionClassName="transition-all duration-[900ms] delay-[300ms] ease-in-out"
          whileInViewClassName="opacity-100 -mx-[110px]"
          className={`w-fit h-fit`}
          once
        >
          <Image
            src={malenia}
            width={700}
            height={700}
            alt=""
            className="lg:w-[45%] lg:h-fit lg:opacity-100 w-0 h-0 opacity-0 absolute bottom-0 lg:-ml-[10%] ml-0 select-none z-10"
          />
        </AnimatedContainer>
        <div className="overflow-hidden pt-[2%] w-fit h-full flex flex-col lg:items-end items-center justify-center gap-7">
          <SectionHeading
            language={language}
            colorMode={colorMode}
            className="lg:hidden w-full"
          >
            {heading}
          </SectionHeading>
          {/* The certificate between two gilded diamond arrows (the same
              buttons as the experience rail), kept clear of its edges. The
              side padding leaves room for the diamonds' outer frame and hover
              zoom, which the column (overflow-hidden) would otherwise cut. */}
          <div
            className={`exp-rail ${
              colorMode === "light" ? "exp-rail-light" : ""
            } lg:w-[56%] w-full flex items-center sm:gap-5 gap-2 px-2`}
          >
            <button
              ref={prevRef}
              type="button"
              aria-label={
                language === "en" ? "Previous certificate" : "الشهادة السابقة"
              }
              className="exp-rail-btn cert-arrow"
            >
              <IoChevronBack aria-hidden="true" />
            </button>
            <div className="flex-1 min-w-0 overflow-hidden">
              <Swiper
                loop={true}
                spaceBetween={10}
                onBeforeInit={(swiper) => {
                  // The buttons sit outside the slider, so hand Swiper the
                  // elements themselves rather than a class selector.
                  const navigation = swiper.params.navigation;
                  if (navigation && typeof navigation === "object") {
                    navigation.prevEl = prevRef.current;
                    navigation.nextEl = nextRef.current;
                  }
                }}
                navigation={{
                  prevEl: prevRef.current,
                  nextEl: nextRef.current,
                }}
                thumbs={{
                  swiper:
                    thumbsSwiper && !thumbsSwiper.destroyed ? thumbsSwiper : null,
                }}
                modules={[FreeMode, Navigation, Thumbs]}
                className="mySwiper3 h-full w-full"
              >
                {certificates.map((item) => (
                  <SwiperSlide className="w-full h-fit" key={item._id}>
                    {item.image && (
                      <Image
                        loader={sanityLoader}
                        src={item.image}
                        // Real size so slides keep their shape before loading.
                        width={item.dimensions?.width ?? 500}
                        height={item.dimensions?.height ?? 500}
                        sizes="(max-width: 1024px) 100vw, 50vw"
                        className="w-full h-full object-contain"
                        alt={item.name}
                        placeholder={item.lqip ? "blur" : "empty"}
                        blurDataURL={item.lqip ?? undefined}
                      />
                    )}
                  </SwiperSlide>
                ))}
              </Swiper>
            </div>
            <button
              ref={nextRef}
              type="button"
              aria-label={language === "en" ? "Next certificate" : "الشهادة التالية"}
              className="exp-rail-btn cert-arrow"
            >
              <IoChevronForward aria-hidden="true" />
            </button>
          </div>
          <div className="h-[20%] lg:w-[73%] w-full pb-1">
            <Swiper
              onSwiper={setThumbsSwiper}
              loop={true}
              spaceBetween={10}
              slidesPerView={4}
              freeMode={true}
              watchSlidesProgress={true}
              modules={[FreeMode, Navigation, Thumbs]}
              className="mySwiper4 h-full w-full rounded-md"
            >
              {certificates.map((item) => (
                <SwiperSlide
                  className="w-full h-fit relative rounded-3xl"
                  key={item._id}
                >
                  <div
                    className="w-full h-full bg-black/70 absolute top-0 left-0 flex justify-center
                      items-center text-center text-white sm:text-lg text-sm select-none sm:rounded-3xl rounded-lg"
                  >
                    {item.name}
                  </div>
                  {item.image && (
                    <Image
                      loader={sanityLoader}
                      src={item.image}
                      width={500}
                      height={500}
                      sizes="(max-width: 1024px) 25vw, 20vw"
                      className="w-full h-full object-cover object-center sm:rounded-3xl rounded-lg"
                      alt=""
                    />
                  )}
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SectionFive;
