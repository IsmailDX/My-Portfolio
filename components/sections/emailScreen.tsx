import React from "react";
import Image from "next/image";
import emailImage from "@/public/images/email-mess.webp";

type Props = {
  show: boolean;
};

const EmailScreen = ({ show }: Props) => {
  if (!show) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="w-screen h-[100dvh] fixed z-50 select-none flex justify-center items-center animate-fade-in"
    >
      <span className="sr-only">Message sent</span>
      <Image
        src={emailImage}
        alt=""
        sizes="100vw"
        className="w-screen h-full object-cover"
      />
    </div>
  );
};

export default EmailScreen;
