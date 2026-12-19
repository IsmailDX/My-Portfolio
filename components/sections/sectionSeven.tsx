"use client";
import React, { useState } from "react";
import type { ColorMode, Language } from "@/lib/preferences";
import AnimatedContainer from "../shared/AnimatedContainer";
import SectionHeading from "@/components/shared/SectionHeading";
import Embers from "@/components/shared/Embers";
import { CONTACT_EMAIL } from "@/lib/site";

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
    messageRequired: "Please write a message",
    sendFailed: "Your message couldn't be sent right now.",
    emailDirect: "Email me directly instead",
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
    messageRequired: "الرجاء كتابة رسالة",
    sendFailed: "تعذّر إرسال رسالتك الآن.",
    emailDirect: "راسلني مباشرة عبر البريد",
  },
} as const;

const initialValues: Values = { firstName: "", email: "", message: "" };

function validate(values: Values, t: (typeof text)[Language]) {
  const errors: Partial<Record<Field, string>> = {};
  if (values.firstName.trim().length < 2) errors.firstName = t.nameRequired;
  if (!values.email.trim()) errors.email = t.emailRequired;
  else if (!EMAIL_PATTERN.test(values.email.trim()))
    errors.email = t.emailInvalid;
  if (values.message.trim().length < 2) errors.message = t.messageRequired;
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

  // If sending fails, the visitor can still reach me: this opens their email
  // app with what they wrote already filled in.
  const mailtoHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
    `Message from ${values.firstName.trim() || "your website"}`
  )}&body=${encodeURIComponent(values.message)}`;

  return (
    <section
      className="relative w-full h-fit bg-cover bg-no-repeat md:bg-right-bottom bg-center md:bg-fixed flex justify-center
      overflow-hidden select-none bg-[#fafafa]"
      style={{
        // Same URLs as the footer's bg-parallax5/6, so the browser reuses them.
        backgroundImage:
          colorMode === "dark"
            ? "url('/images/formback.webp')"
            : "url('/images/cloud.webp')",
      }}
    >
      {colorMode === "dark" && <Embers count={18} rise="80vh" />}
      <div
        className={`relative z-[1] w-full max-w-[2440px] h-full flex flex-col items-start justify-center md:py-[5%] py-[6%] lg:px-32 md:px-24 px-5 space-y-[1%]`}
      >
        <AnimatedContainer
          initialClassName="opacity-0 -mx-36"
          transitionClassName="transition-all duration-[400ms] ease-out"
          whileInViewClassName="opacity-100 -mx-0"
          className={`w-full h-fit mb-4 md:w-[50%]`}
          once
        >
          <SectionHeading language={language} colorMode={colorMode} className="w-full">
            {t.heading}
          </SectionHeading>
        </AnimatedContainer>
        <form
          className="flex flex-col md:w-[50%] w-full space-y-5"
          onSubmit={handleSubmit}
          // Validation is handled here (with translated messages), not by the
          // browser's tooltips; `required` stays for assistive technology.
          noValidate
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
              aria-invalid={!!errorFor("message")}
              aria-describedby="message-error"
              required
            />
            <div id="message-error" className={errorClass}>
              {errorFor("message")}
            </div>
          </div>

          {status === "error" && (
            <p
              role="alert"
              className={`text-red-500 text-sm ${
                language === "ar" ? "arabic text-right" : ""
              }`}
            >
              {t.sendFailed}{" "}
              <a href={mailtoHref} className="underline underline-offset-2 text-[#f0d898]">
                {t.emailDirect}
              </a>
            </p>
          )}

          <button
            type="submit"
            disabled={status === "sending"}
            className={`er-button w-full ${colorMode === "light" ? "er-light" : ""} ${
              language === "en" ? "" : "arabic"
            }`}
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
