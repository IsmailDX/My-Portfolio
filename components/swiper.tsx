"use client";
import React from "react";
import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import { EffectCards } from "swiper/modules";
import "swiper/css";
import "swiper/css/effect-cards";
import type { Content } from "@/types/sanity";
import { sanityLoader } from "@/lib/sanityImage";

type Props = {
  title: string;
  items: Content[];
};

// Card background switches via CSS breakpoints (bg-card-small / md:bg-card)
// instead of a JS resize listener per carousel.
const SwiperComponent = ({ title, items }: Props) => {
  return (
    <div className="flex flex-col items-center w-full">
      <h3 className="w-fit text-center font-normal text-white pb-3 md:text-[20px] text-[15px]">
        {title}
      </h3>
      <Swiper
        effect={"cards"}
        grabCursor={true}
        modules={[EffectCards]}
        className="md:w-[190px] md:h-[297px] w-[190px] h-[207px]"
        observer={true}
        observeParents={true}
      >
        {items.map((item) => (
          <SwiperSlide
            key={item._id}
            className="bg-center bg-no-repeat bg-card-small md:bg-card flex justify-center items-center w-full h-full text-white select-none"
          >
            <div className="w-full h-full flex flex-col justify-center items-center space-y-4">
              <div className="max-h-[130px] w-24 overflow-hidden flex justify-center">
                {item.image && (
                  <Image
                    loader={sanityLoader}
                    src={item.image}
                    width={500}
                    height={700}
                    alt={item.name}
                    className="object-contain object-center w-fit h-full"
                  />
                )}
              </div>
              <p className="w-[125px] text-center">{item.name}</p>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
};

export default SwiperComponent;
