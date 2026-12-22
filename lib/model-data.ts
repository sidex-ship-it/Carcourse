export const channels = [
  {
    name: "VK Реклама",
    spend: 24000,
    reach: 32000,
    views: 60000,
    clicks: 1200,
    leads: 30,
  },
  {
    name: "Яндекс Директ",
    spend: 36000,
    reach: 19000,
    views: 40000,
    clicks: 900,
    leads: 45,
  },
];
export const stageNames = ["Показы", "Переходы", "Заявки"];
const percent = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 });
export function rate(current: number, base: number) {
  if (!base) return "—";
  const ratio = (current * 100) / base;
  if (ratio > 0 && ratio < 0.01) return "<0,01%";
  if (ratio > 99.99 && ratio < 100) return ">99,99%";
  return percent.format(ratio) + "%";
}
export function funnelData(fields: string[]) {
  const counts = fields.map((s) => (/^\d{1,9}$/.test(s) ? Number(s) : NaN));
  const invalid = counts.findIndex(
    (v, i) => !Number.isFinite(v) || (i > 0 && v > counts[i - 1]),
  );
  const error =
    invalid < 0
      ? ""
      : !Number.isFinite(counts[invalid])
        ? "Укажите целое число от 0 до 999 999 999."
        : "В этой воронке число действий не может превышать показатель предыдущего этапа.";
  if (error)
    return {
      invalid,
      error,
      counts,
      radii: [0, 0, 0, 0],
      rates: ["—", "—", "—"],
    };
  // Compress the radius scale to keep even a handful of leads inspectable.
  const radii = counts.map(
    (n, i) => 64 - 12 * i + 143 * Math.pow(n / (counts[0] || 1), 0.23),
  );
  return {
    invalid,
    error,
    counts,
    radii: [...radii, 34],
    rates: [
      rate(counts[2], counts[0]),
      rate(counts[1], counts[0]),
      rate(counts[2], counts[1]),
    ],
  };
}
export function budgetData(input: string, fee: number) {
  const ad = /^\d{1,9}$/.test(input) ? Number(input) : null;
  if (ad === null) return null;
  const sum = fee + ad;
  return {
    ad,
    sum,
    share: ad / sum,
    percentages: [rate(ad, sum), rate(fee, sum)],
  };
}
