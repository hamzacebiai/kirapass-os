import { Global, Module } from '@nestjs/common';
import { AiProviderService } from './ai-provider.service';

/**
 * Global AI infrastructure. Exposes {@link AiProviderService} which hands out a
 * configured model for future AI features. No endpoints, no feature logic, no
 * model invocations (infrastructure only).
 */
@Global()
@Module({
  providers: [AiProviderService],
  exports: [AiProviderService],
})
export class AiModule {}
