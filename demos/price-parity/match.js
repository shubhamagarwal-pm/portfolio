// Reads what a feed gives us: article codes and price text. Runs before the pricing rules. No AI, no guessing.
const CODE = '(?:[A-Z]{2}\\d{4}|[A-Z]\\d{5})';
const FIELD = new RegExp(`^(${CODE})(?:[-_/ ]\\w{1,5})?$`); // allows a size on the end: B75806-UK9
const WORD = new RegExp(`\\b${CODE}\\b`, 'g');

// Returns { code } when sure, { other: code } for a real-looking code that isn't on the list, { person: why } when unsure.
export function matchCode(field, title, known) {
  const raw = String(field ?? '').trim().toUpperCase();
  const inTitle = [...new Set(String(title ?? '').toUpperCase().match(WORD) ?? [])].filter((c) => known.has(c));
  if (!raw) return inTitle.length === 1 ? { code: inTitle[0] } : { person: 'No article code' };
  const code = raw.match(FIELD)?.[1];
  if (!code) return { person: `"${raw}" isn't a valid article code` };
  if (inTitle.some((c) => c !== code)) return { person: `Code says ${code}, title says ${inTitle.find((c) => c !== code)}` };
  return known.has(code) ? { code } : { other: code };
}
