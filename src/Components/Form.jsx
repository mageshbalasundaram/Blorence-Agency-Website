import React, { useRef, useState } from "react";
import "./form.css";

import emailjs from "@emailjs/browser";
import "tailwindcss/tailwind.css";
import { motion, useReducedMotion } from "framer-motion";
import pencil from "./../assets/pencil.svg";
import form from "./../assets/form-img.svg";

import { mysqlRequest, useMysqlLeads } from "../lib/mysqlLeads";
import { getSupabase } from "../lib/supabase";
import { submitContact, validateContact } from "../lib/contactEnquiry";
import { trackConversion } from "../lib/conversionTracking";

const EMPTY_FORM = {
  name: "",
  email: "",
  brandName: "",
  phoneNumber: "",
  message: "",
  helpNeeded: [],
  brandDescription: "",
  brandLink: "",
  investment: "",
};

const ContactForm = () => {
  const reducedMotion = useReducedMotion();
  const [formData, setFormData] = useState(EMPTY_FORM);
  const pending = useRef(false);
  const submission = useRef(null);

  const [errors, setErrors] = useState({});
  const [formStatus, setFormStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
    setErrors({
      ...errors,
      [name]: "",
    });
  };

  const handleCheckboxChange = (e) => {
    const { value, checked } = e.target;
    if (checked) {
      setFormData({
        ...formData,
        helpNeeded: [...new Set([...formData.helpNeeded, value])],
      });
    } else {
      setFormData({
        ...formData,
        helpNeeded: formData.helpNeeded.filter((item) => item !== value),
      });
    }
    setErrors({
      ...errors,
      helpNeeded: "",
    });
  };



  const handleSubmit = async (event) => {
    event.preventDefault();
    if (pending.current) return;
    setFormStatus(null);

    const validationErrors = validateContact(formData);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length) {
      const field = event.currentTarget.elements.namedItem(Object.keys(validationErrors)[0]);
      (field?.[0] ?? field)?.focus?.();
      return;
    }

    pending.current = true;
    setLoading(true);
    try {
      let serverNotification;
      const result = await submitContact(formData, {
        save: async (lead) => {
          const signal = AbortSignal.timeout(12000);
          let countLead = true;
          if (useMysqlLeads) {
            const fingerprint = JSON.stringify(lead);
            if (submission.current?.fingerprint !== fingerprint) {
              submission.current = { fingerprint, id: crypto.randomUUID(), attempts: 0 };
            }
            submission.current.attempts += 1;
            const result = await mysqlRequest("submit", {
              data: { ...lead, submission_key: submission.current.id }, signal,
            });
            if (result.saved !== true) throw new Error("Enquiry was not saved");
            // A retry after an uncertain save can confirm the same enquiry once.
            // A duplicate on a new submission attempt is not a new conversion.
            countLead = !result.duplicate || submission.current.attempts > 1;
            serverNotification = result.notification;
            submission.current = null;
          } else {
            const { error } = await getSupabase()
              .from("contact_enquiries")
              .insert(lead)
              .abortSignal(signal);
            if (error) throw error;
          }
          if (countLead) trackConversion("generate_lead");
          setFormData(EMPTY_FORM);
          setFormStatus("success");
        },
        notify: (fields) => {
          if (serverNotification !== undefined) {
            if (serverNotification === "failed") throw new Error("Server notification failed");
            return;
          }
          return emailjs.send(
            import.meta.env.VITE_EMAILJS_SERVICE_ID,
            import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
            fields,
            { publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY },
          );
        },
      });
      if (!result.notified) console.warn("Contact enquiry saved, but notification failed.");
    } catch {
      setFormStatus("error");
    } finally {
      pending.current = false;
      setLoading(false);
    }
  };

return (
  <div
    className="flex flex-col  items-center py-10"
    style={{
      background: "#e8fec7",
      backgroundRepeat: "no-repeat",
      backgroundAttachment: "fixed",
      backgroundSize: "cover",
      backgroundPosition: "top",
    }}
  >
    <div className=" max-w-full  relative px-10 flex md:flex-row justify-between gap-5 sm:gap-10 items-center  pt-20">
      <motion.h1
        initial={reducedMotion ? false : { opacity: .85, x: -12 }}
        animate={{
          opacity: 1,
          x: 0,
        }}
        transition={{ duration: .45 }}
        className="text-[10vw] font-bold  md:my-10  py-5"
      >
        Let's Collab
      </motion.h1>
      <motion.img
        initial={reducedMotion ? false : { opacity: .85, y: 12 }}
        animate={{
          opacity: 1,
          y: 0,
        }}
        transition={{ duration: .45 }}
        src={form}
        alt="Blorence design branding | brand building"
        className="size-28 md:size-80"
      />{" "}
    </div>
    <motion.form
      data-clarity-mask="true"
      initial={reducedMotion ? false : { opacity: .9, y: 12 }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{ duration: .45 }}
      onSubmit={handleSubmit}
      className="contact-form md:p-20 p-5 md:z-10 max-w-md mx-5 md:max-w-6xl  md:mx-auto  bg-white rounded-3xl shadow-md space-y-8 pb-20 mb-10 opacity-100"
    >
      <h2 className="text-2xl  md:text-3xl relative font-semibold  text-center mb-10 form-title ">
        <span className="z-10">Project enquiry </span>{" "}
        <img
          src={pencil}
          alt=" contact Form  "
          width={"80px"}
          className="form-pencil absolute left-1/2 bottom-0 z-0 mt-10   "
        />
      </h2>
      <p className="text-center text-sm text-gray-700">
        Prefer email or contacting us from outside India?{" "}
        <a className="font-medium underline" href="mailto:blorencedesign@gmail.com">
          blorencedesign@gmail.com
        </a>
      </p>
      <div>
        <label
          htmlFor="name"
          className="block text-sm md:text-lg font-medium text-gray-700"
        >
          Name*
        </label>
        <input
          type="text"
          id="name"
          name="name"
          autoComplete="name"
          required
          value={formData.name}
          onChange={handleChange}
          placeholder="My name is"
          className={`mt-1 block w-full px-3 py-2  md:w-3/4 md:text-2xl border-b-2 shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm ${errors.name ? "border-red-500" : "border-gray-300"}`}
        />
        {errors.name && (
          <p className="text-red-500 text-sm mt-1">{errors.name}</p>
        )}
      </div>
      <div>
        <label
          htmlFor="email"
          className="block text-sm font-medium md:text-lg text-gray-700"
        >
          Email*
        </label>
        <input
          type="email"
          id="email"
          name="email"
          autoComplete="email"
          required
          value={formData.email}
          onChange={handleChange}
          placeholder="My Email is"
          className={`mt-1 block w-full px-3 py-2 md:w-3/4 md:text-2xl border-b-2 shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm ${errors.email ? "border-red-500" : "border-gray-300"}`}
        />
        {errors.email && (
          <p className="text-red-500 text-sm mt-1">{errors.email}</p>
        )}
      </div>


      <div>
        <label
          htmlFor="phoneNumber"
          className="block text-sm font-medium md:text-lg text-gray-700"
        >
          Phone number (optional)
        </label>
        <input
          type="tel"
          id="phoneNumber"
          name="phoneNumber"
          autoComplete="tel"
          maxLength={64}
          aria-invalid={Boolean(errors.phoneNumber)}
          aria-describedby="phone-help"
          value={formData.phoneNumber}
          onChange={handleChange}
          placeholder="e.g. +44 7700 900123"
          className={`mt-1 block w-full px-3 py-2 md:w-3/4 md:text-2xl border-b-2 shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm ${errors.phoneNumber ? "border-red-500" : "border-gray-300"}`}
        />
        <p id="phone-help" className="text-sm text-gray-600 mt-2">
          Indian 10-digit numbers work as before. For international numbers, include + and your country code. You can leave this blank and we will reply by email.
          {errors.phoneNumber && <span role="alert" className="block text-red-600 mt-1">{errors.phoneNumber}</span>}
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 md:text-lg mb-7">
          I'm looking for help in ...
        </label>
        <div className="flex flex-wrap gap-4 md:gap-x-5 md:gap-y-10 ">
          {[
            "Website",
            "Logo",
            "Branding",
            "Design consultation",
            "Motion Graphics",
            "Social media",
            "Packaging",
            "other",
          ].map((option) => (
            <label key={option} className="cursor-pointer" >
              <input
                type="checkbox"
                name="helpNeeded"
                value={option}
                checked={formData.helpNeeded.includes(option)}
                onChange={handleCheckboxChange}
                aria-label={option}
                className="sr-only peer"
              />
              <span className="px-3 py-1 md:px-5 md:py-3  bg-transparent border border-black md:text-lg hover:border-none hover:bg-blue-400 md:w-3/4 rounded-full peer-focus-visible:ring-2 peer-focus-visible:ring-blue-600 peer-checked:bg-blue-500 peer-checked:border-none">
                {option}
              </span>
            </label>
          ))}
        </div>
        {errors.helpNeeded && (
          <p className="text-red-500 text-sm mt-1">{errors.helpNeeded}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium md:text-lg text-gray-700 mb-7">
          What's your estimated project budget?
        </label>
        <div className="flex flex-wrap  gap-4 md:gap-x-5 md:gap-y-10">
          {["INR 10K - 50K", "50K - 1Lac", "1Lac - 2Lac", "+2Lac", "Not sure / discuss in another currency"].map(
            (option) => (
              <label key={option} className="cursor-pointer max-w-full">
                <input
                  type="radio"
                  name="investment"
                  value={option}
                  checked={formData.investment === option}
                  onChange={handleChange}
                  className="sr-only peer"
                />
                <span className="inline-block max-w-full px-3 py-1 md:px-5 md:py-3 bg-transparent border border-black hover:bg-blue-400 hover:border-none md:text-lg rounded-full peer-focus-visible:ring-2 peer-focus-visible:ring-blue-600 peer-checked:bg-blue-500 peer-checked:border-none">
                  {option}
                </span>
              </label>
            ),
          )}
        </div>
        <p className="text-sm text-gray-600 mt-3">The first four ranges are in INR. Choose the last option if you're unsure or prefer another currency.</p>
        {errors.investment && (
          <p className="text-red-500 text-sm mt-1">{errors.investment}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="brandName"
          className="block  text-sm md:text-lg font-medium text-gray-700"
        >
          Brand Name
        </label>
        <input
          type="text"
          id="brandName"
          name="brandName"
          value={formData.brandName}
          onChange={handleChange}
          placeholder="Your Brand Name"
          className={`mt-1 block w-full px-3 py-2 md:w-3/4 md:text-2xl border-b-2 shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm ${errors.brandName ? "border-red-500" : "border-gray-300"}`}
        />
        {errors.brandName && (
          <p className="text-red-500 text-sm mt-1">{errors.brandName}</p>
        )}
      </div>
      <div>
        <label
          htmlFor="brandDescription"
          className="block text-sm font-medium md:text-lg text-gray-700"
        >
          Brand Description
        </label>
        <textarea
          id="brandDescription"
          name="brandDescription"
          value={formData.brandDescription}
          onChange={handleChange}
          placeholder="Tell us about your brand"
          className={`mt-1 block w-full px-3 py-2 md:w-3/4 md:text-2xl border-b-2  shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm ${errors.brandDescription ? "border-red-500" : "border-gray-300"}`}
        />
        {errors.brandDescription && (
          <p className="text-red-500 text-sm mt-1">
            {errors.brandDescription}
          </p>
        )}
      </div>
      <div>
        <label
          htmlFor="brandLink"
          className="block text-sm font-medium md:text-lg text-gray-700"
        >
          Brand Link
        </label>
        <input
          type="text"
          id="brandLink"
          name="brandLink"
          value={formData.brandLink}
          onChange={handleChange}
          placeholder="Share Links to project files you’d like to share, if any"
          className={`mt-1 block w-full px-3 py-2 md:w-3/4 md:text-2xl border-b-2 shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm ${errors.brandLink ? "border-red-500" : "border-gray-300"}`}
        />
        {errors.brandLink && (
          <p className="text-red-500 text-sm mt-1">{errors.brandLink}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="message"
          className="block text-sm font-medium md:text-lg text-gray-700"
        >
          Message
        </label>
        <textarea
          id="message"
          name="message"
          value={formData.message}
          onChange={handleChange}
          placeholder="Tell us more"
          className={`mt-1 block w-full px-3 py-2 md:w-3/4 md:text-2xl border-b-2 shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm ${errors.message ? "border-red-500" : "border-gray-300"}`}
        />
        {errors.message && (
          <p className="text-red-500 text-sm mt-1">{errors.message}</p>
        )}
      </div>
      <p className="text-sm text-gray-700">
        We use the details you submit to review and respond to your enquiry. Please read our{" "}
        <a href="/privacy&policy" target="_blank" rel="noopener noreferrer" className="font-medium underline">Privacy Policy (opens in a new tab)</a>. Avoid including passwords, payment details or other sensitive information.
      </p>
      <button
        type="submit" disabled={loading}
        className="w-full md:w-auto  md:py-5 md:px-20  inline-flex items-center justify-center px-4 py-2 border border-transparent rounded-full shadow-sm md:text-3xl text-sm font-medium text-white bg-blue-500 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
      >
        {loading ? "Sending..." : "Submit"}
      </button>
      {formStatus === "success" && (
        <p role="status" className="text-green-600 text-sm mt-1 py-1 ">
          ✅ Thank you!

          We've received your enquiry.

          Our team will contact you within 24 hours.
        </p>
      )}
      {formStatus === "error" && (
        <p role="alert" className="text-red-600 text-sm mt-1 py-1">
          We couldn’t confirm your enquiry was saved. Your details are still here.
          If the problem continues, email{" "}
          <a className="underline" href="mailto:blorencedesign@gmail.com">
            blorencedesign@gmail.com
          </a>.
        </p>
      )}
    </motion.form>
  </div>
);

};
export default ContactForm;
