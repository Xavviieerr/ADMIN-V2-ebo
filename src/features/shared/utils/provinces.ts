export type ProvinceOption = {
  id: string;
  name: string;
};

/**
 * `/provinces/all` returns some names with trailing whitespace and occasional
 * duplicates. Trim, drop blanks and de-duplicate case-insensitively while
 * keeping the first display casing.
 */
export function normalizeProvinceNames(options: ProvinceOption[]): string[] {
  const seen = new Set<string>();
  const names: string[] = [];

  options.forEach((option) => {
    const name = option.name.trim();
    const key = name.toLowerCase();
    if (!name || seen.has(key)) return;
    seen.add(key);
    names.push(name);
  });

  return names;
}
