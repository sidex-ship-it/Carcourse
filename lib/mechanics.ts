export const RADIUS = 0.68;
export const ROD_LENGTH = 2.45;
export function mechanism(angle: number, r = RADIUS, length = ROD_LENGTH) {
  if (length <= r || r <= 0) throw new RangeError("Требуется L > r > 0");
  const a = (angle * Math.PI) / 180;
  const x = r * Math.sin(a);
  const y = r * Math.cos(a);
  return {
    crank: { x, y },
    piston: { x: 0, y: y + Math.sqrt(length ** 2 - x ** 2) },
  };
}
export function atBottom(angle: number) {
  const normalized = ((angle % 360) + 360) % 360;
  return Math.abs(normalized - 180) <= 5;
}
export const isPassed = (score: number) =>
  Number.isInteger(score) && score >= 4 && score <= 5;
