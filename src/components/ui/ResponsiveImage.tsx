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

/**
 * Primitiva de imagen adaptable del sistema de diseño VESSEL.
 * Reemplaza a `next/image` con carga nativa, prioridad LCP y modo `fill` sin proxy Node.js.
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
      ...rest
    },
    ref
  ) {
    const fillClasses = fill ? "absolute inset-0 w-full h-full" : "";
    const mergedClassName = [fillClasses, className].filter(Boolean).join(" ");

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
        sizes={sizes}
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
