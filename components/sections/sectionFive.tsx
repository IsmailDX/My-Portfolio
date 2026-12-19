import React, { useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperInstance } from "swiper";
import "swiper/css";
import "swiper/css/free-mode";
import "swiper/css/navigation";
import "swiper/css/thumbs";
import { FreeMode, Navigation, Thumbs } from "swiper/modules";
import Image from "next/image";
import { IoIosArrowForward, IoIosArrowBack } from "react-icons/io";
import type { Certificate } from "@/types/sanity";
import type { ColorMode, Language } from "@/lib/preferences";
import { sanityLoader } from "@/lib/sanityImage";
import malenia from "@/public/images/malenia1.webp";
import AnimatedContainer from "../shared/AnimatedContainer";

type Props = {
  language: Language;
  colorMode: ColorMode;
  // Already sorted by `order` in the Sanity query.
  certificates: Certificate[];
};

const SectionFive = ({ language, colorMode, certificates }: Props) => {
  const [thumbsSwiper, setThumbsSwiper] = useState<SwiperInstance | null>(null);

  const heading = (
    <>{language === "en" ? "Certificates" : "الشهادات"}</>
  );
  const headingClass = `${colorMode === "dark" ? "text-white" : "text-black"} ${
    language === "en"
      ? "sm:text-[30px] text-[25px] justify-start font-bold"
      : "sm:text-[35px] text-[30px] justify-end arabic font-normal"
  }`;
  const arrowClass = `${
    colorMode === "dark" ? "text-white" : "text-black"
  } md:w-[60px] md:h-[60px] w-[40px] h-[40px]`;
  const arrowButtonClass = `top-[45%] absolute z-50 duration-500 cursor-pointer select-none lg:bg-transparent ${
    colorMode === "dark" ? "bg-black/30" : ""
  } rounded-full p-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f9e686]/70`;

  return (
    <section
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
          <h2
            className={`lg:w-full lg:h-fit lg:opacity-100 opacity-0 w-0 h-0 lg:absolute lg:top-0 lg:pt-[3%] lg:z-20 sm:pl-0 pl-1 ${headingClass}`}
          >
            {heading}
          </h2>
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
          <h2 aria-hidden="true" className={`lg:w-0 lg:h-0 w-fit h-fit ${headingClass}`}>
            {heading}
          </h2>
          <div className="lg:w-[50%] w-full overflow-hidden">
            <Swiper
              loop={true}
              spaceBetween={10}
              navigation={{
                nextEl: ".button-next-slide",
                prevEl: ".button-prev-slide",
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
                      blurDataURL={item.lqip}
                    />
                  )}
                </SwiperSlide>
              ))}
              <button
                type="button"
                aria-label={language === "en" ? "Next certificate" : "الشهادة التالية"}
                className={`button-next-slide right-0 ${arrowButtonClass}`}
              >
                <IoIosArrowForward aria-hidden="true" className={arrowClass} />
              </button>
              <button
                type="button"
                aria-label={
                  language === "en" ? "Previous certificate" : "الشهادة السابقة"
                }
                className={`button-prev-slide left-0 ${arrowButtonClass}`}
              >
                <IoIosArrowBack aria-hidden="true" className={arrowClass} />
              </button>
            </Swiper>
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
