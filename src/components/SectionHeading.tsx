type SectionHeadingProps = {
  index: string;
  label: string;
  title: string;
  description?: string;
  id?: string;
};

export function SectionHeading({ index, label, title, description, id }: SectionHeadingProps) {
  const ref = useReveal<HTMLDivElement>();
  return (
    <div className="section-heading reveal" ref={ref}>
      <p className="eyebrow"><span>{index}</span>{label}</p>
      <div className="section-heading-copy">
        <h2 id={id}>{title}</h2>
        {description ? <p>{description}</p> : null}
      </div>
    </div>
  );
}

import { useReveal } from "../hooks/useReveal";

