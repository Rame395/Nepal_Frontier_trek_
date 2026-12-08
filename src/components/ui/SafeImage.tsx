import Image, { type ImageProps } from "next/image";

export interface SafeImageProps
  extends Omit<ImageProps, "src" | "alt"> {
  src: string;
  alt: string;
  className?: string;
}

const ALLOWED_REMOTE_HOSTS = new Set(["lh3.googleusercontent.com"]);

function canUseNextImage(src: string): { supported: boolean; unoptimized: boolean } {
  const trimmed = src.trim();
  if (!trimmed) return { supported: false, unoptimized: true };
  if (trimmed.startsWith("/")) {
    return {
      supported: true,
      unoptimized: trimmed.startsWith("/api/uploads/"),
    };
  }
  try {
    const u = new URL(trimmed);
    if (u.protocol === "https:" && ALLOWED_REMOTE_HOSTS.has(u.hostname)) {
      return { supported: true, unoptimized: false };
    }
  } catch {
    // Fall back to standard img element
  }
  return { supported: false, unoptimized: true };
}

/**
 * Renders Next.js <Image> with AVIF/WebP optimization for local & allowlisted assets,
 * and falls back safely to a lazy-loaded <img> for arbitrary external CMS URLs.
 */
export function SafeImage({
  src,
  alt,
  fill,
  width,
  height,
  sizes,
  className,
  priority,
  loading,
  ...rest
}: SafeImageProps) {
  const { supported, unoptimized } = canUseNextImage(src);

  if (supported && (fill || (width && height))) {
    return (
      <Image
        src={src}
        alt={alt}
        fill={fill}
        width={fill ? undefined : width}
        height={fill ? undefined : height}
        sizes={sizes ?? (fill ? "100vw" : undefined)}
        className={className}
        priority={priority}
        loading={priority ? undefined : loading ?? "lazy"}
        unoptimized={unoptimized}
        {...rest}
      />
    );
  }

  // Fallback for external URLs or unsized intrinsic containers
  const fallbackFillStyle = fill
    ? {
        position: "absolute" as const,
        inset: 0,
        width: "100%",
        height: "100%",
      }
    : undefined;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      width={fill ? undefined : width}
      height={fill ? undefined : height}
      loading={priority ? "eager" : loading ?? "lazy"}
      decoding="async"
      className={className}
      style={fallbackFillStyle}
    />
  );
}
