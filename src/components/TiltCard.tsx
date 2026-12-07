import type { CSSProperties, ElementType, ReactNode } from "react";
import { useMagnetic, useTilt } from "../lib/interaction";

type TiltCardProps = {
  as?: ElementType;
  className?: string;
  children: ReactNode;
  max?: number;
  style?: CSSProperties;
};

/** Glass card with 3D perspective tilt and a light that follows the pointer. */
export function TiltCard({ as: Tag = "div", className = "", children, max = 9, style }: TiltCardProps) {
  const ref = useTilt<HTMLElement>(max);
  return <Tag ref={ref} className={`tilt-card ${className}`.trim()} style={style}>{children}</Tag>;
}

type MagneticLinkProps = {
  className?: string;
  children: ReactNode;
  href: string;
  external?: boolean;
  download?: boolean;
};

/** Anchor that drifts slightly towards the pointer (fine pointers only). */
export function MagneticLink({ className = "", children, href, external, download }: MagneticLinkProps) {
  const ref = useMagnetic<HTMLAnchorElement>();
  return (
    <a
      ref={ref}
      className={className}
      href={href}
      download={download ? true : undefined}
      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
    >
      {children}
    </a>
  );
}
