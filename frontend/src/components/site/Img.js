/** Plain <img>: the API already serves WebP in several widths. */
export default function Img({ media, sizes = "100vw", className = "fill", priority = false, alt }) {
  if (!media) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={className}
      src={media.src}
      srcSet={media.srcSet}
      sizes={sizes}
      alt={alt ?? media.alt ?? ""}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
    />
  );
}
