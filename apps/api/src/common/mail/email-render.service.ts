import { Injectable } from '@nestjs/common';
import type { ReactElement } from 'react';
import { render } from '@react-email/render';
import type {
  EmailTemplate,
  RenderedEmail,
} from './email-template.interface';

/**
 * Renders React email elements to production-ready HTML and a plain-text
 * fallback. Transport-agnostic: it only produces strings — sending is left to
 * whichever provider a future feature wires in (SMTP, Resend, etc.). This keeps
 * the rendering concern isolated and reusable.
 */
@Injectable()
export class EmailRenderService {
  /** Render a React element to inlined, email-client-safe HTML. */
  renderHtml(element: ReactElement): Promise<string> {
    return render(element, { pretty: false });
  }

  /** Render a React element to a plain-text fallback. */
  renderText(element: ReactElement): Promise<string> {
    return render(element, { plainText: true });
  }

  /** Render a full {@link EmailTemplate} (subject + html + text) from props. */
  async renderTemplate<P>(
    template: EmailTemplate<P>,
    props: P,
  ): Promise<RenderedEmail> {
    const element = template.body(props);
    const [html, text] = await Promise.all([
      this.renderHtml(element),
      this.renderText(element),
    ]);
    return { subject: template.subject(props), html, text };
  }
}
