/**
 * Profile photos for Astro's image tool (plan I2). site-content.json names the photo files
 * ("assets/photos/profile-photo.png"); this maps those paths to imported images, so the build
 * makes small WebP versions. The original PNG files are not changed.
 */
import type { ImageMetadata } from 'astro';

const files = import.meta.glob<{ default: ImageMetadata }>('../../assets/photos/*.{png,jpg,jpeg,webp}', {
  eager: true,
});

export function photoFor(jsonPath: string): ImageMetadata {
  const key = `../../${jsonPath.replace(/^\//, '')}`;
  const file = files[key];
  if (!file) throw new Error(`Photo not found for "${jsonPath}" (looked for ${key})`);
  return file.default;
}
