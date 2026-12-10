import { useState } from "react";
import { SITE_DETAILS } from "../data/siteDetails";

const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";

function Contact() {
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: "idle", message: "" });
  const { phone, email, gstNumber, address, workingHours, web3FormsAccessKey } =
    SITE_DETAILS.contact;
  const companyName = SITE_DETAILS.company.name;

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;

    const form = event.currentTarget;
    const formData = new FormData(form);
    const visitorName = String(formData.get("name") || "").trim();
    const visitorEmail = String(formData.get("email") || "").trim();
    const visitorPhone = String(formData.get("phone") || "").trim();
    const requirement = String(formData.get("message") || "").trim();
    const botcheck = Boolean(formData.get("botcheck"));

    if (botcheck) return;

    if (!web3FormsAccessKey) {
      setStatus({
        type: "error",
        message:
          "Enquiry service is not configured yet. Please email us directly at",
      });
      return;
    }

    setSubmitting(true);
    setStatus({ type: "idle", message: "" });

    try {
      const response = await fetch(WEB3FORMS_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: web3FormsAccessKey,
          subject: `New Packaging Enquiry from ${visitorName || "Website Visitor"} - ${companyName}`,
          from_name: companyName,
          replyto: visitorEmail,
          name: visitorName,
          email: visitorEmail,
          phone: visitorPhone || "Not provided",
          message: requirement,
        }),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        form.reset();
        setStatus({
          type: "success",
          message:
            "Thank you. Your enquiry has been sent to our team, and we will reach out shortly.",
        });
      } else {
        setStatus({
          type: "error",
          message:
            result.message ||
            "Unable to send enquiry right now. Please try again or email us directly.",
        });
      }
    } catch {
      setStatus({
        type: "error",
        message:
          "Network error while sending your enquiry. Please check your connection or email us directly.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="contact-section" id="contact">
      <div className="contact-info">
        <span className="section-tag">LET'S CONNECT</span>

        <h2>
          Let's Build
          <br />
          <span>Something Strong.</span>
        </h2>

        <p>
          Looking for reliable packaging solutions?
          Tell us about your requirements. Let's discuss
          how we can help your business.
        </p>

        <div className="contact-details">
          <div>
            <span>PHONE</span>
            <p>
              <a
                href={`tel:${phone.replace(/\s+/g, "")}`}
                className="contact-link"
              >
                {phone}
              </a>
            </p>
          </div>

          <div>
            <span>EMAIL</span>
            <p>
              <a href={`mailto:${email}`} className="contact-link">
                {email}
              </a>
            </p>
          </div>

          <div>
            <span>GST NUMBER</span>
            <p>{gstNumber}</p>
          </div>

          <div>
            <span>LOCATION</span>
            <p>{address}</p>
          </div>

          {workingHours && (
            <div>
              <span>WORKING HOURS</span>
              <p>{workingHours}</p>
            </div>
          )}
        </div>
      </div>

      <form className="contact-form" onSubmit={handleSubmit}>
        <h3>Send Us an Enquiry</h3>

        <input
          type="checkbox"
          name="botcheck"
          className="hidden-honeypot"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
        />

        <label htmlFor="contact-name">Your Name</label>
        <input
          id="contact-name"
          name="name"
          type="text"
          autoComplete="name"
          placeholder="Enter your name"
          required
        />

        <label htmlFor="contact-email">Email Address</label>
        <input
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="Enter your email"
          required
        />

        <label htmlFor="contact-phone">Phone Number</label>
        <input
          id="contact-phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          placeholder="Enter your phone number"
        />

        <label htmlFor="contact-message">Your Requirement</label>
        <textarea
          id="contact-message"
          name="message"
          rows="4"
          placeholder="Tell us about your packaging requirements"
          required
        />

        <button type="submit" disabled={submitting}>
          {submitting ? "Sending Enquiry..." : "Submit Enquiry"}
        </button>

        {status.type === "success" && (
          <p className="form-notice" role="status">
            {status.message}
          </p>
        )}

        {status.type === "error" && (
          <p className="form-notice form-notice--error" role="alert">
            {status.message}{" "}
            <a href={`mailto:${email}`} className="contact-link">
              {email}
            </a>
          </p>
        )}
      </form>
    </section>
  );
}

export default Contact;
