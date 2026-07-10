import { Injectable } from '@nestjs/common';
import * as sharp from 'sharp';

export interface ResizeOptions {
  width?: number;
  height?: number;
  /** How the image is fitted to the target box. Default: 'cover'. */
  fit?: keyof sharp.FitEnum;
  /** Never scale up beyond the source dimensions. Default: true. */
  withoutEnlargement?: boolean;
}

export interface EncodeOptions {
  /** 1–100. Default: 80. */
  quality?: number;
}

/**
 * Image processing utility built on sharp. Pure buffer-in / buffer-out — it
 * performs no I/O, storage, or HTTP. Reusable across any future feature that
 * needs to resize, optimize, or thumbnail user-supplied images.
 */
@Injectable()
export class ImageService {
  /** Resize an image to the given box. */
  resize(input: Buffer, opts: ResizeOptions): Promise<Buffer> {
    return sharp(input)
      .rotate() // honor EXIF orientation
      .resize({
        width: opts.width,
        height: opts.height,
        fit: opts.fit ?? 'cover',
        withoutEnlargement: opts.withoutEnlargement ?? true,
      })
      .toBuffer();
  }

  /** Re-encode as WebP (good default for web delivery). */
  toWebp(input: Buffer, opts: EncodeOptions = {}): Promise<Buffer> {
    return sharp(input)
      .rotate()
      .webp({ quality: opts.quality ?? 80 })
      .toBuffer();
  }

  /** Re-encode as progressive JPEG. */
  toJpeg(input: Buffer, opts: EncodeOptions = {}): Promise<Buffer> {
    return sharp(input)
      .rotate()
      .jpeg({ quality: opts.quality ?? 80, progressive: true, mozjpeg: true })
      .toBuffer();
  }

  /** Square, cover-cropped thumbnail encoded as WebP. Default size: 256px. */
  thumbnail(input: Buffer, size = 256, opts: EncodeOptions = {}): Promise<Buffer> {
    return sharp(input)
      .rotate()
      .resize({ width: size, height: size, fit: 'cover' })
      .webp({ quality: opts.quality ?? 80 })
      .toBuffer();
  }

  /** Read image metadata (dimensions, format, orientation, …). */
  metadata(input: Buffer): Promise<sharp.Metadata> {
    return sharp(input).metadata();
  }
}
