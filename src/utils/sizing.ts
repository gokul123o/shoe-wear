const UK_TO_EU_MAP: Record<number, number> = {
  3: 35.5,
  3.5: 36,
  4: 37,
  4.5: 37.5,
  5: 38,
  5.5: 38.5,
  6: 39,
  6.5: 40,
  7: 41,
  7.5: 41.5,
  8: 42,
  8.5: 42.5,
  9: 43,
  9.5: 44,
  10: 44.5,
  10.5: 45,
  11: 46,
  11.5: 46.5,
  12: 47,
  13: 48,
};

export function getEuFromUk(size: number): number {
  if (size >= 35) return size;
  if (UK_TO_EU_MAP[size] !== undefined) return UK_TO_EU_MAP[size];
  return Math.round((size + 33.5) * 2) / 2;
}

export function formatDualSize(size: number): {
  uk: string;
  eu: string;
  label: string;
} {
  if (size >= 35) {
    return {
      uk: `EU ${size}`,
      eu: `EU ${size}`,
      label: `EU ${size}`,
    };
  }
  const eu = getEuFromUk(size);
  return {
    uk: `UK ${size}`,
    eu: `EU ${eu}`,
    label: `UK ${size} / EU ${eu}`,
  };
}
