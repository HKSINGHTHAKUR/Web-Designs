import type { CSSProperties, Ref } from 'react'
import { IMAGE_SETS, type ImageName } from '../data/images'
import { cn } from '../utils/cn'

type SmartImageProps = {
  name: ImageName
  alt: string
  sizes?: string
  className?: string
  pictureClassName?: string
  loading?: 'lazy' | 'eager'
  fetchPriority?: 'high' | 'low' | 'auto'
  decoding?: 'async' | 'sync' | 'auto'
  style?: CSSProperties
  onLoad?: () => void
}

/**
 * Responsive AVIF → WebP image. Widths come from the generated image manifest,
 * so every srcset entry points at a real file and intrinsic dimensions reserve space.
 */
export default function SmartImage({
  name,
  alt,
  sizes = '100vw',
  className,
  pictureClassName = 'contents',
  loading = 'lazy',
  fetchPriority,
  decoding = 'async',
  style,
  onLoad,
}: SmartImageProps) {
  const meta = IMAGE_SETS[name]
  const base = `${import.meta.env.BASE_URL}assets/images`
  const srcSet = (ext: 'avif' | 'webp') => meta.widths.map((w) => `${base}/${name}-${w}.${ext} ${w}w`).join(', ')
  const fallback = `${base}/${name}-${meta.widths[Math.min(1, meta.widths.length - 1)]}.webp`

  return (
    <picture className={pictureClassName}>
      <source type="image/avif" srcSet={srcSet('avif')} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet('webp')} sizes={sizes} />
      <img
        src={fallback}
        alt={alt}
        width={meta.width}
        height={meta.height}
        loading={loading}
        decoding={decoding}
        fetchPriority={fetchPriority}
        draggable={false}
        onLoad={onLoad}
        className={cn('block', className)}
        style={style}
      />
    </picture>
  )
}

type CutoutProps = {
  name: 'revuelto-cut-front' | 'revuelto-cut-lit' | 'revuelto-cut-rear'
  alt: string
  sizes?: string
  className?: string
  style?: CSSProperties
  imgRef?: Ref<HTMLImageElement>
}

/** Transparent cut-out of a real Revuelto photograph. Used by the photographic atelier. */
export function Cutout({ name, alt, sizes = '100vw', className, style, imgRef }: CutoutProps) {
  const meta = IMAGE_SETS[name]
  const base = `${import.meta.env.BASE_URL}assets/images`
  const srcSet = (ext: 'avif' | 'webp') => meta.widths.map((w) => `${base}/${name}-${w}.${ext} ${w}w`).join(', ')

  return (
    <picture className="contents">
      <source type="image/avif" srcSet={srcSet('avif')} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet('webp')} sizes={sizes} />
      <img
        ref={imgRef}
        src={`${base}/${name}-${meta.widths[meta.widths.length - 1]}.webp`}
        alt={alt}
        width={meta.width}
        height={meta.height}
        loading="lazy"
        decoding="async"
        draggable={false}
        className={cn('block select-none', className)}
        style={style}
      />
    </picture>
  )
}
