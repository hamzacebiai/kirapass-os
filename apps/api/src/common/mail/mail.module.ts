import { Global, Module } from '@nestjs/common';
import { EmailRenderService } from './email-render.service';

/**
 * Global email infrastructure. Exposes {@link EmailRenderService} for rendering
 * React Email templates to HTML/text. No transport and no concrete templates
 * are defined here (infrastructure only).
 */
@Global()
@Module({
  providers: [EmailRenderService],
  exports: [EmailRenderService],
})
export class MailModule {}
