"use client";
import React from "react";
import { FaGithub, FaPhoneAlt, FaLinkedin, FaInstagram } from "react-icons/fa";
import { AiOutlineMail } from "react-icons/ai";
import { sendGAEvent } from "@next/third-parties/google";
import type { ColorMode, Language } from "@/lib/preferences";

type Props = {
  colorMode: ColorMode;
  language: Language;
};

const EMAIL = "ismaildxx@gmail.com";
const PHONE = "+971506491630";
const CV_PATH = "/Ismail-Hussein-CV.pdf";

const socials = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/ismailadel/", Icon: FaLinkedin },
  { label: "GitHub", href: "https://github.com/IsmailDX", Icon: FaGithub },
  { label: "Instagram", href: "https://www.instagram.com/ismaildx/", Icon: FaInstagram },
];

const Footer = ({ colorMode, language }: Props) => {
  const iconClass =
    colorMode === "dark"
      ? "text-white group-hover:text-[#f9e686]/90"
      : "text-black group-hover:font-bold";
  const textClass =
    colorMode === "dark"
      ? "text-white/70 group-hover:text-[#f9e686]/90"
      : "text-black/70 group-hover:font-bold";

  return (
    <footer
      className={`w-full h-fit bg-cover bg-no-repeat md:bg-right-bottom bg-center md:bg-fixed flex justify-center
    overflow-hidden select-none bg-[#fafafa] border-t-[1px] border-white/20 backdrop-blur-3xl ${
      colorMode === "dark"
        ? "md:bg-parallax5 bg-parallax2"
        : "md:bg-parallax6 bg-white"
    }  `}
    >
      <div
        className={`w-full max-w-[2440px] h-full flex md:justify-start justify-center sm:py-[5%] py-[8%] lg:px-32 md:px-24 px-5 ${
          colorMode === "dark" ? "text-white" : "text-black"
        }`}
      >
        <div className={`flex flex-col md:items-start items-center space-y-2`}>
          <h2 className={`text-3xl pb-2 ${language === "ar" ? "arabic" : ""}`}>
            {language === "en" ? "Contact Me" : "كلمني يا باشا"}
          </h2>
          <a
            href={`mailto:${EMAIL}`}
            className="flex items-center group hover:scale-105 transition-all duration-100 ease-in-out"
          >
            <AiOutlineMail aria-hidden="true" className={`w-5 h-5 ${iconClass}`} />
            <span className={`pl-2 group-hover:underline select-text ${textClass}`}>
              {EMAIL}
            </span>
          </a>
          <a
            href={`tel:${PHONE}`}
            className="flex items-center group hover:scale-105 transition-all duration-100 ease-in-out"
          >
            <FaPhoneAlt aria-hidden="true" className={`w-4 h-4 ${iconClass}`} />
            <span
              dir="ltr"
              className={`pl-2 group-hover:underline select-text ${textClass}`}
            >
              {PHONE}
            </span>
          </a>
          <div className="w-full pt-2 space-y-[3px]">
            <a
              href={CV_PATH}
              target="_blank"
              rel="noopener noreferrer"
              download="Ismail-Hussein-CV.pdf"
              onClick={() => sendGAEvent({ event: "Download CV", value: "value" })}
              className={`block text-center w-full bg-transparent backdrop-blur-lg rounded-lg py-2 px-4 hover:bg-white/10 hover:scale-105
                transition-all duration-200 ease-out active:bg-white/30 active:text-lg focus:outline-none focus:ring-2
               focus:ring-[#f9e686] focus:ring-opacity-50 ${
                 colorMode === "light"
                   ? "text-black border border-black"
                   : "text-white border border-white hover:text-[#f9e686]/90"
               } `}
            >
              {language === "en" ? "Download CV" : "CV"}
            </a>
            <div className="w-full flex justify-between items-center gap-2">
              {socials.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="group"
                >
                  <div className="backdrop-blur-lg w-fit p-3 mt-4 rounded-lg hover:rounded-full borderStyles transition-all duration-200 ease-in-out group">
                    <Icon aria-hidden="true" className={`w-6 h-6 ${iconClass}`} />
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
