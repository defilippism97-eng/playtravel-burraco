export function focalObjectPosition(
  media: { focalX: number; focalY: number } | null | undefined,
) {
  const x = media?.focalX ?? 0.5;
  const y = media?.focalY ?? 0.5;
  return `${x * 100}% ${y * 100}%`;
}
