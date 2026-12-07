import type { CSSProperties } from "react";
import { SectionHeading } from "./SectionHeading";
import { TiltCard } from "./TiltCard";
import { useReveal } from "../hooks/useReveal";

const services = [
  { title: "Website Development", text: "Responsive, fast websites for businesses, academies and personal brands.", icon: "M3 5h18v14H3zM3 9h18M7 7h.01M10 7h.01" },
  { title: "Full Stack Development", text: "Interface, API and database built together as one working product.", icon: "M12 3l9 5-9 5-9-5zM3 13l9 5 9-5M3 17.5l9 5 9-5" },
  { title: "Custom Software Development", text: "Software shaped around how your work actually happens.", icon: "M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" },
  { title: "AI Applications", text: "Apps that use AI models to read, write, classify and assist.", icon: "M12 3v3M12 18v3M3 12h3M18 12h3M7 7l2 2M15 15l2 2M17 7l-2 2M9 15l-2 2M9 9h6v6H9z" },
  { title: "AI Chatbots", text: "Conversational assistants that answer questions for your visitors or team.", icon: "M4 5h16v11H9l-5 4zM8 10h8M8 13h5" },
  { title: "WhatsApp Automation", text: "Automatic replies and workflows on the WhatsApp Cloud API.", icon: "M4 20l1.4-4.2A8 8 0 1 1 8.4 18.7zM9 9c0 3 3 6 6 6l1-2-2-1-1 .8c-.8-.4-1.6-1.2-2-2L12 10l-1-2z" },
  { title: "API Development", text: "Clean REST APIs with documentation your other apps can rely on.", icon: "M7 8h10M7 12h10M7 16h6M3 4h18v16H3z" },
  { title: "Database Solutions", text: "Structured data models and PostgreSQL storage that stay maintainable.", icon: "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6" },
  { title: "AI Graphics and Video Solutions", text: "AI-generated images and video for brands, lessons and social content.", icon: "M3 5h18v14H3zM10 9l5 3-5 3zM3 15l5-4 4 3" },
  { title: "Business Automation", text: "Repetitive tasks turned into reliable automatic workflows.", icon: "M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18 3v4h-4M6 21v-4h4" },
];

export function ServicesSection() {
  const gridRef = useReveal<HTMLDivElement>();
  return (
    <section className="services-section content-section" id="services" data-scene="2" aria-labelledby="services-title">
      <SectionHeading
        index="03"
        label="SCENE 03 / SERVICES"
        title="What I can build for you."
        description="Ten ways I can turn an idea into working technology."
        id="services-title"
      />
      <div className="services-grid reveal-stagger" ref={gridRef}>
        {services.map((service, index) => (
          <TiltCard as="article" className="service-card" key={service.title}>
            <span className="service-glow" aria-hidden="true" />
            <div className="service-card-inner" style={{ "--i": index } as CSSProperties}>
              <span className="service-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={service.icon} /></svg>
              </span>
              <span className="service-index" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              <h3>{service.title}</h3>
              <p>{service.text}</p>
            </div>
          </TiltCard>
        ))}
      </div>
    </section>
  );
}
