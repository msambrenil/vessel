import React from "react";

export interface ResponsiveImageProps
  extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, "src" | "placeholder"> {
  src: string;
  alt: string;
  fill?: boolean;
  priority?: boolean;
  sizes?: string;
  unoptimized?: boolean;
  placeholder?: "blur" | "empty";
  blurDataURL?: string;
}

function buildResponsiveSrcSet(src: string): string | undefined {
  if (!src || src.startsWith("data:") || src.startsWith("blob:")) return undefined;
  try {
    const parsed = new URL(src);
    if (parsed.hostname === "images.unsplash.com") {
      const widths = [320, 480, 720, 1080];
      return widths
        .map((w) => {
          const clone = new URL(src);
          clone.searchParams.set("w", String(w));
          return `${clone.toString()} ${w}w`;
        })
        .join(", ");
    }
  } catch {
    return undefined;
  }
  return undefined;
}

/**
 * Primitiva de imagen adaptable del sistema de diseño VESSEL.
 * Reemplaza a `next/image` con carga nativa, prioridad LCP, srcSet adaptativo y modo `fill` sin proxy Node.js.
 */
export const ResponsiveImage = React.forwardRef<HTMLImageElement, ResponsiveImageProps>(
  function ResponsiveImage(
    {
      src,
      alt,
      fill = false,
      priority = false,
      sizes,
      unoptimized: _unoptimized,
      placeholder,
      blurDataURL,
      className = "",
      style,
      loading,
      decoding,
      fetchPriority,
      srcSet: explicitSrcSet,
      ...rest
    },
    ref
  ) {
    const fillClasses = fill ? "absolute inset-0 w-full h-full" : "";
    const mergedClassName = [fillClasses, className].filter(Boolean).join(" ");
    const resolvedSrcSet = explicitSrcSet ?? (sizes ? buildResponsiveSrcSet(src) : undefined);

    const mergedStyle: React.CSSProperties | undefined =
      placeholder === "blur" && blurDataURL
        ? {
            backgroundImage: `url("${blurDataURL}")`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            ...style,
          }
        : style;

    return (
      <img
        ref={ref}
        src={src}
        alt={alt}
        srcSet={resolvedSrcSet}
        sizes={resolvedSrcSet ? sizes : undefined}
        loading={loading ?? (priority ? "eager" : "lazy")}
        decoding={decoding ?? "async"}
        fetchPriority={fetchPriority ?? (priority ? "high" : undefined)}
        className={mergedClassName}
        style={mergedStyle}
        {...rest}
      />
    );
  }
);
