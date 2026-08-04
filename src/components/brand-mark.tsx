import Image from "next/image";

export function BrandMark({
  size = 40,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <Image
      src="/brand/playtravel-logo.png"
      alt="PlayTravel"
      width={size}
      height={size}
      className={className}
    />
  );
}
