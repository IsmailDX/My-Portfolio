"use client";
import React, { useState } from "react";
import type { ColorMode, Language } from "@/lib/preferences";
import AnimatedContainer from "../shared/AnimatedContainer";

type Props = {
  language: Language;
  colorMode: ColorMode;
  onEmailSent: () => void;
};

type Values = { firstName: string; email: string; message: string };
type Field = keyof Values;

// EmailJS identifiers are public by design (they are used from the browser).
const EMAILJS = {
  serviceId: process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID || "service_f8ycjfr",
  templateId: process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID || "template_q4wc9gq",
  publicKey: process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY || "4p4we3TOm95saihiw",
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const text = {
  en: {
    heading: "Get in Touch",
    name: "Your Name",
    namePlaceholder: "What's your name?",
    email: "Your Email",
    emailPlaceholder: "What's your email?",
    message: "Your Message",
    messagePlaceholder: "What do you want to say?",
    submit: "Submit",
    sending: "Sending…",
    nameRequired: "Your Name is required",
    emailRequired: "Email is required",
    emailInvalid: "Invalid email",
    sendFailed: "Something went wrong. Please try again or email me directly.",
  },
  ar: {
    heading: "اتصل بي",
    name: "اسمك",
    namePlaceholder: "اسمك اي يا باشا؟",
    email: "بريدك الالكتروني",
    emailPlaceholder: "ما هو بريدك الإلكتروني؟",
    message: "رسالتك",
    messagePlaceholder: "ماذا تريد أن تقول؟",
    submit: "إرسال",
    sending: "جارٍ الإرسال…",
    nameRequired: "الاسم مطلوب",
    emailRequired: "البريد الإلكتروني مطلوب",
    emailInvalid: "البريد الإلكتروني غير صالح",
    sendFailed: "حدث خطأ. حاول مرة أخرى أو راسلني مباشرة.",
  },
} as const;

const initialValues: Values = { firstName: "", email: "", message: "" };

function validate(values: Values, t: (typeof text)[Language]) {
  const errors: Partial<Record<Field, string>> = {};
  if (values.firstName.trim().length < 2) errors.firstName = t.nameRequired;
  if (!values.email.trim()) errors.email = t.emailRequired;
  else if (!EMAIL_PATTERN.test(values.email.trim()))
    errors.email = t.emailInvalid;
  return errors;
}

const SectionSeven = ({ language, colorMode, onEmailSent }: Props) => {
  const t = text[language];
  const [values, setValues] = useState<Values>(initialValues);
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const errors = validate(values, t);

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  };

  const handleBlur = (
    event: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const name = event.target.name as Field;
    setTouched((current) => ({ ...current, [name]: true }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched({ firstName: true, email: true, message: true });
    if (Object.keys(errors).length > 0 || status === "sending") return;

    setStatus("sending");
    try {
      const response = await fetch(
        "https://api.emailjs.com/api/v1.0/email/send",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            service_id: EMAILJS.serviceId,
            template_id: EMAILJS.templateId,
            user_id: EMAILJS.publicKey,
            template_params: {
              from_name: values.firstName.trim(),
              from_email: values.email.trim(),
              to_name: "Mr. Ismail the Great",
              message: values.message,
            },
          }),
        }
      );
      if (!response.ok) throw new Error(await response.text());

      setValues(initialValues);
      setTouched({});
      setStatus("idle");
      onEmailSent();
    } catch (error) {
      console.error("Failed to send message", error);
      setStatus("error");
    }
  };

  const labelClass = `block mb-2 text-md font-medium ${
    colorMode === "dark" ? "text-white" : "text-black"
  } ${language === "en" ? "text-left" : "arabic text-right"}`;
  // borderStyles sets white text, which is unreadable on the light-mode
  // background, hence the forced dark text there.
  const inputClass = `borderStyles w-full ${
    colorMode === "light" ? "!text-black" : ""
  } ${language === "en" ? "text-left" : "text-right arabic"}`;
  const errorClass = `pt-2 text-red-500 text-xs ${
    language === "ar" ? "arabic text-right" : ""
  }`;
  const errorFor = (field: Field) =>
    touched[field] && errors[field] ? errors[field] : null;

  return (
    <section
      className="w-full h-fit bg-cover bg-no-repeat md:bg-right-bottom bg-center md:bg-fixed flex justify-center
      overflow-hidden select-none bg-[#fafafa]"
      style={{
        // Same URLs as the footer's bg-parallax5/6, so the browser reuses them.
        backgroundImage:
          colorMode === "dark"
            ? "url('/images/formback.webp')"
            : "url('/images/cloud.webp')",
      }}
    >
      <div
        className={`w-full max-w-[2440px] h-full flex flex-col items-start justify-center md:py-[5%] py-[6%] lg:px-32 md:px-24 px-5 space-y-[1%]`}
      >
        <AnimatedContainer
          initialClassName="opacity-0 -mx-36"
          transitionClassName="transition-all duration-[400ms] ease-out"
          whileInViewClassName="opacity-100 -mx-0"
          className={`w-full h-fit mb-4 md:w-[50%]`}
          once
        >
          <h2
            className={`w-full h-fit ${
              colorMode === "dark" ? "text-white" : "text-black"
            } ${
              language === "en"
                ? "sm:text-[30px] text-[25px] font-bold"
                : "sm:text-[35px] text-[30px] arabic font-normal text-right"
            }`}
          >
            {t.heading}
          </h2>
        </AnimatedContainer>
        <form
          className="flex flex-col md:w-[50%] w-full space-y-5"
          onSubmit={handleSubmit}
        >
          <div>
            <AnimatedContainer
              initialClassName="opacity-0 -mx-36"
              transitionClassName="transition-all duration-[400ms] delay-[200ms] ease-out"
              whileInViewClassName="opacity-100 -mx-0"
              className={`w-full h-fit`}
              once
            >
              <label htmlFor="firstName" className={labelClass}>
                {t.name}
              </label>
            </AnimatedContainer>
            <input
              type="text"
              id="firstName"
              name="firstName"
              autoComplete="name"
              className={inputClass}
              placeholder={t.namePlaceholder}
              value={values.firstName}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={!!errorFor("firstName")}
              aria-describedby="firstName-error"
              required
            />
            <div id="firstName-error" className={errorClass}>
              {errorFor("firstName")}
            </div>
          </div>
          <div>
            <AnimatedContainer
              initialClassName="opacity-0 -mx-36"
              transitionClassName="transition-all duration-[400ms] delay-[400ms] ease-out"
              whileInViewClassName="opacity-100 -mx-0"
              className={`w-full h-fit`}
              once
            >
              <label htmlFor="email" className={labelClass}>
                {t.email}
              </label>
            </AnimatedContainer>
            <input
              type="email"
              id="email"
              name="email"
              autoComplete="email"
              className={inputClass}
              placeholder={t.emailPlaceholder}
              value={values.email}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={!!errorFor("email")}
              aria-describedby="email-error"
              required
            />
            <div id="email-error" className={errorClass}>
              {errorFor("email")}
            </div>
          </div>
          <div>
            <AnimatedContainer
              initialClassName="opacity-0 -mx-36"
              transitionClassName="transition-all duration-[400ms] delay-[600ms] ease-out"
              whileInViewClassName="opacity-100 -mx-0"
              className={`w-full h-fit`}
              once
            >
              <label htmlFor="message" className={labelClass}>
                {t.message}
              </label>
            </AnimatedContainer>
            <textarea
              id="message"
              name="message"
              className={`${inputClass} resize-y h-28`}
              placeholder={t.messagePlaceholder}
              value={values.message}
              onChange={handleChange}
              onBlur={handleBlur}
            />
          </div>

          {status === "error" && (
            <p
              role="alert"
              className={`text-red-500 text-sm ${
                language === "ar" ? "arabic text-right" : ""
              }`}
            >
              {t.sendFailed}
            </p>
          )}

          <button
            type="submit"
            disabled={status === "sending"}
            className={`bg-transparent backdrop-blur-lg rounded-lg py-2 px-4 hover:bg-white/10 hover:scale-105
              hover:text-[#f9e686]/90 transition-all duration-200 ease-out active:bg-white/30 active:text-lg focus:outline-none focus:ring-2
               focus:ring-[#f9e686] focus:ring-opacity-50 disabled:opacity-60 disabled:cursor-wait ${
                 colorMode === "light"
                   ? "text-black border border-black"
                   : "text-white border border-white"
               } ${language === "en" ? "" : "arabic"}`}
          >
            <AnimatedContainer
              initialClassName="opacity-0"
              transitionClassName="transition-all duration-[800ms] ease-in-out"
              whileInViewClassName="opacity-100"
              className={`w-full h-fit`}
            >
              {status === "sending" ? t.sending : t.submit}
            </AnimatedContainer>
          </button>
        </form>
      </div>
    </section>
  );
};

export default SectionSeven;
