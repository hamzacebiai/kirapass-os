import type { ReactElement } from 'react';

/**
 * Reusable contract for a transactional email template. Feature modules
 * implement this to define a concrete email (subject + React body); the body is
 * rendered to HTML/text by {@link EmailRenderService}. No concrete templates
 * are shipped here (infrastructure only).
 */
export interface EmailTemplate<P = Record<string, unknown>> {
  /** Subject line for the given props. */
  subject(props: P): string;
  /** React Email body element for the given props. */
  body(props: P): ReactElement;
}

/** Rendered email payload, ready to hand to any transport (SMTP/provider). */
export interface RenderedEmail {
  subject: string;
  html: string;
  text: string;
}
