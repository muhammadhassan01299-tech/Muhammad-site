type PageIntroProps = {
  index: string;
  eyebrow: string;
  title: string;
  description: string;
};

export function PageIntro({ index, eyebrow, title, description }: PageIntroProps) {
  const ref = useReveal<HTMLElement>();
  return (
    <header className="page-intro reveal" ref={ref}>
      <p className="eyebrow"><span>{index}</span>{eyebrow}</p>
      <h1>{title}</h1>
      <p>{description}</p>
    </header>
  );
}
import { useReveal } from "../hooks/useReveal";

