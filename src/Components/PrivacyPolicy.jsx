import React from "react";

const PrivacyPolicy = () => {
  return (
    <div className="max-w-3xl mx-auto p-8 pt-28">
      <h1 className="text-3xl font-bold mb-4">Privacy Policy</h1>
      <p className="mb-6">Last updated: 24 December 2026</p>

      <section className="mb-6">
        <h2 className="text-2xl font-semibold mb-2">1. About this notice</h2>
        <p>
          This notice explains how Blorence Design handles information when you visit
          blorencedesign.com or send us an enquiry.
        </p>
      </section>

      <section className="mb-6">
        <h2 className="text-2xl font-semibold mb-2">2. Information you provide</h2>
        <p>
          You can browse our public pages without completing an enquiry form. When you
          submit an enquiry, we collect your name, email address, optional phone number,
          requested services, project budget preference, message and any brand name,
          description or links you choose to share. We use this information to understand
          your project, manage your enquiry and contact you about it. If you email us
          directly, we receive the contact details and information you include in your message.
        </p>
        <p className="mt-3">
          Please do not include passwords, payment details or sensitive information
          that is not needed for your enquiry.
        </p>
      </section>

      <section className="mb-6">
        <h2 className="text-2xl font-semibold mb-2">3. How enquiries are handled</h2>
        <p>
          Website enquiries are stored in our hosted database, with access to the
          enquiry management dashboard restricted to authorized administrators.
          Enquiry details may also be sent to our team by email notification so we can
          review and respond to requests. Our hosting and email notification services
          process the information needed to provide these functions.
        </p>
        <p className="mt-3">
          The website uses technical request information, including network information,
          to help limit repeated submission and sign-in attempts.
        </p>
      </section>

      <section className="mb-6">
        <h2 className="text-2xl font-semibold mb-2">4. Analytics and cookies</h2>
        <p>
          Our website uses Google Analytics through the Google tag to understand
          website visits and interactions, including confirmation of a saved enquiry and clicks on phone, email and WhatsApp contact options. We do not send the enquiry contents, submission identifiers, or copied contact details in these conversion events. Google Analytics may use cookies or similar
          identifiers and collect information such as browser and device details,
          pages visited and interactions. This helps us understand how the website is
          used. The website also uses a session cookie for administrator sign-in.
        </p>
        <p className="mt-3">
          If you allow optional session analytics, we use Microsoft Clarity to understand
          how visitors navigate public pages, including clicks, scrolling, heatmaps and
          masked session recordings. We use strict text masking, exclude direct enquiry
          and administrator pages, and do not enable Clarity advertising storage. Clarity
          may set analytics cookies after you allow it. Learn about{" "}
          <a className="text-blue-700 underline" href="https://clarity.microsoft.com/privacy">Microsoft Clarity privacy</a>.
        </p>
        <p className="mt-3">
          If you separately allow advertising measurement, Meta Pixel measures visits to eligible public pages. Meta may receive page URLs, browser and device information, cookie identifiers and referral information. We do not send enquiry contents, use automatic advanced matching, or enable server-side Conversions API. Advertising measurement is off by default and you can withdraw consent at any time. See <a className="text-blue-700 underline" href="https://www.facebook.com/privacy/policy/">Meta’s privacy policy</a>.
        </p>
        <p className="mt-3">
          If you separately allow LinkedIn website measurement, the LinkedIn Insight Tag measures visits and interactions on selected public informational pages. LinkedIn may receive page and referral information, device and browser information, cookie identifiers and limited interaction information for advertising measurement, audience insights and relevant ads. We exclude contact, career, administrative, legal and individual portfolio project pages. We do not send enquiry contents or enable server-side conversion tracking. You can withdraw your consent at any time. See <a className="text-blue-700 underline" href="https://www.linkedin.com/legal/privacy-policy">LinkedIn’s privacy policy</a>.
        </p>
        <p className="mt-3">
          <button type="button" className="text-blue-700 underline font-medium" onClick={() => window.dispatchEvent(new Event("blorence:privacy-settings"))}>Manage optional tracking</button>.
          You can withdraw your choice at any time.
        </p>
        <p className="mt-3">
          You can manage cookies through your browser settings. Learn more about{" "}
          <a className="text-blue-700 underline" href="https://support.google.com/analytics/answer/6004245">
            Google Analytics data handling
          </a>
          {" "}and{" "}
          <a className="text-blue-700 underline" href="https://tools.google.com/dlpage/gaoptout">
            Google's Analytics opt-out tool
          </a>.
        </p>
      </section>

      <section className="mb-6">
        <h2 className="text-2xl font-semibold mb-2">5. Privacy questions and requests</h2>
        <p>
          If you have a question about how we handle your information, or want to ask
          about accessing, correcting or deleting information you have provided,
          please email{" "}
          <a className="text-blue-700 underline break-all" href="mailto:blorencedesign@gmail.com">
            blorencedesign@gmail.com
          </a>.
          {" "}Describe your request so we can review it and respond. We may need enough information
          to confirm that the request relates to your own enquiry.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mb-2">6. Updates to this notice</h2>
        <p>
          We may revise this notice as the website and its information-handling practices
          change. The most recent version and its update date will appear on this page.
        </p>
      </section>
    </div>
  );
};

export default PrivacyPolicy;
