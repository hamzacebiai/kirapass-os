import { Global, Module } from '@nestjs/common';
import { ImageService } from './image.service';

/**
 * Global image processing infrastructure. Exposes {@link ImageService} (sharp)
 * for resize/optimize/thumbnail. Pure compute — no I/O, storage, or endpoints.
 */
@Global()
@Module({
  providers: [ImageService],
  exports: [ImageService],
})
export class ImageModule {}
