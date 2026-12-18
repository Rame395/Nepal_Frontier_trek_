import Image, { type ImageProps } from "next/image";

const DEFAULT_FALLBACK_IMAGE = "/images/trips/everest.jpg";

export interface SafeImageProps
  extends Omit<ImageProps, "src" | "alt"> {
  src: string | null | undefined;
  alt: string;
  className?: string;
  fallbackSrc?: string;
}

const ALLOWED_REMOTE_HOSTS = new Set(["lh3.googleusercontent.com"]);

function canUseNextImage(src: string): boolean {
  const trimmed = src.trim();
  if (!trimmed) return false;
  if (
    trimmed.startsWith("/images/") &&
    !trimmed.startsWith("//") &&
    !trimmed.includes("?") &&
    !trimmed.includes("..")
  ) {
    return true;
  }
  try {
    const u = new URL(trimmed);
    if (u.protocol === "https:" && ALLOWED_REMOTE_HOSTS.has(u.hostname)) {
      return true;
    }
  } catch {
    // Fall back to standard img element
  }
  return false;
}

/**
 * Renders Next.js <Image> for vetted local `/images/` assets and allowlisted hosts,
 * and falls back safely to a lazy-loaded <img> for uploads, external CMS URLs,
 * or malformed paths without throwing a runtime error.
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
  style,
  unoptimized: _unoptimized,
  fallbackSrc = DEFAULT_FALLBACK_IMAGE,
  ...rest
}: SafeImageProps) {
  const resolvedSrc =
    typeof src === "string" && src.trim() ? src.trim() : fallbackSrc;
  const supported = canUseNextImage(resolvedSrc);

  if (supported && (fill || (width && height))) {
    return (
      <Image
        src={resolvedSrc}
        alt={alt || ""}
        fill={fill}
        width={fill ? undefined : width}
        height={fill ? undefined : height}
        sizes={sizes ?? (fill ? "100vw" : undefined)}
        className={className}
        priority={priority}
        loading={priority ? undefined : loading ?? "lazy"}
        style={style}
        unoptimized={_unoptimized}
        {...rest}
      />
    );
  }

  // Fallback for external URLs, /api/uploads/, malformed paths, or unsized intrinsic containers
  const fallbackStyle = fill
    ? {
        position: "absolute" as const,
        inset: 0,
        width: "100%",
        height: "100%",
        ...style,
      }
    : style;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={resolvedSrc}
      alt={alt || ""}
      width={fill ? undefined : width}
      height={fill ? undefined : height}
      loading={priority ? "eager" : loading ?? "lazy"}
      decoding="async"
      className={className}
      style={fallbackStyle}
    />
  );
}
