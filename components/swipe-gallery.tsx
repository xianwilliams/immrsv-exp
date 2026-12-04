"use client";
import type { ProjectImage } from "@/lib/project-galleries";
import "./swipe-gallery.css";

/** Native touch scrolling, with no image modal or click-to-expand step. */
export function SwipeGallery({
  images,
  label,
}: {
  images: ProjectImage[];
  label: string;
}) {
  return (
    <div
      className="swipe-gallery"
      role="region"
      aria-label={label}
      tabIndex={0}
    >
      {images.map((image, index) => (
        <img
          key={`${image.src}-${index}`}
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          loading={index ? "lazy" : "eager"}
          style={{ objectPosition: image.position }}
        />
      ))}
    </div>
  );
}
