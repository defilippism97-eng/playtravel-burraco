import Image from "next/image";
import { focalObjectPosition } from "@/lib/focal-position";

export function FocalImage({
  media,
  alt,
  sizes,
  className,
  priority,
}: {
  media: { url: string; focalX: number; focalY: number } | null | undefined;
  alt: string;
  sizes?: string;
  className?: string;
  priority?: boolean;
}) {
  if (!media) return null;
  return (
    <Image
      src={media.url}
      alt={alt}
      fill
      priority={priority}
      sizes={sizes}
      className={className}
      style={{ objectFit: "cover", objectPosition: focalObjectPosition(media) }}
    />
  );
}
