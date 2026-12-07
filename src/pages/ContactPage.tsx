import { useState, type FormEvent } from "react";
import { PageIntro } from "../components/PageIntro";
import { profileContent, socialContent } from "../data/content";
import { usePublicContent } from "../hooks/usePublicContent";

export function ContactPage() {
  const profile = usePublicContent("profile", profileContent)[0];
  const socials = usePublicContent("socials", socialContent).filter((item) => item.published && item.verified);
  const [status, setStatus] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    if (String(fields.get("website") ?? "").trim()) {
      setStatus("Thanks. Your message is ready in your email app.");
      form.reset();
      return;
    }

    const name = String(fields.get("name") ?? "").trim();
    const email = String(fields.get("email") ?? "").trim();
    const message = String(fields.get("message") ?? "").trim();
    const subject = encodeURIComponent(`Website inquiry from ${name}`);
    const body = encodeURIComponent(`${message}\n\nFrom: ${name}\nEmail: ${email}`);
    setStatus("Your email app should open with a draft. Review it and press Send there; this site has not sent anything.");
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
  }

  if (!profile) return null;

  return (
    <div className="inner-page contact-page">
      <PageIntro
        index="07"
        eyebrow="CONTACT / CONNECT"
        title="Let’s start a conversation."
        description="For software, AI applications, teaching, or project discussions, reach out using the contact option that works for you."
      />
      <div className="contact-page-grid">
        <div className="contact-methods">
          <a className="contact-method-card" href={`mailto:${profile.email}`}>
            <span className="contact-method-icon" aria-hidden="true">@</span>
            <span><small>EMAIL</small><strong>{profile.email}</strong></span>
            <span className="contact-method-arrow" aria-hidden="true">↗</span>
          </a>
          <a className="contact-method-card" href={`https://wa.me/${profile.phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">
            <span className="contact-method-icon" aria-hidden="true">↗</span>
            <span><small>WHATSAPP</small><strong>{profile.phone}</strong></span>
            <span className="contact-method-arrow" aria-hidden="true">↗</span>
          </a>
          {socials.map((social) => (
            <a className="contact-method-card" href={social.url} key={social.slug} target="_blank" rel="noreferrer">
              <span className="contact-method-icon" aria-hidden="true">↗</span>
              <span><small>PUBLIC PROFILE</small><strong>{social.title}</strong></span>
              <span className="contact-method-arrow" aria-hidden="true">↗</span>
            </a>
          ))}
          <p className="contact-location">{profile.location}</p>
        </div>

        <form className="contact-form" onSubmit={handleSubmit}>
          <p className="eyebrow">WRITE A MESSAGE</p>
          <label htmlFor="contact-name">Your name</label>
          <input id="contact-name" name="name" autoComplete="name" required maxLength={100} />
          <label htmlFor="contact-email">Email address</label>
          <input id="contact-email" name="email" type="email" autoComplete="email" required maxLength={254} />
          <label htmlFor="contact-message">Message</label>
          <textarea id="contact-message" name="message" rows={5} required maxLength={3000} />
          <div className="honeypot" aria-hidden="true">
            <label htmlFor="contact-website">Leave this field empty</label>
            <input id="contact-website" name="website" tabIndex={-1} autoComplete="off" />
          </div>
          <button className="button button-primary" type="submit">Prepare email <span aria-hidden="true">↗</span></button>
          <p className="form-status" role="status" aria-live="polite">{status}</p>
          <p className="form-note">This static site prepares a draft in your email app. Nothing is sent or stored by the website.</p>
        </form>
      </div>
    </div>
  );
}
