// Removes personal data before a message is sent to the AI model.
// Links keep their address but lose query strings, which can carry personal tokens.

export interface MaskResult {
  text: string;
  masked: Record<string, number>;
}

const RULES: { label: string; pattern: RegExp }[] = [
  { label: "EMAIL", pattern: /[\w.+-]+@[\w-]+\.[\w.-]+/g },
  { label: "IBAN", pattern: /\bTR\s?\d{2}(?:\s?\d{4}){5}\s?\d{2}\b/gi },
  { label: "CARD", pattern: /\b(?:\d[ -]?){15,18}\d\b/g },
  { label: "ID", pattern: /\b[1-9]\d{10}\b/g },
  { label: "PHONE", pattern: /(?:\+?90[\s-]?)?\(?0?5\d{2}\)?[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}\b/g },
  { label: "PHONE", pattern: /\+\d{1,3}[\s-]?\(?\d{2,4}\)?[\s-]?\d{3}[\s-]?\d{2,4}\b/g },
];

export function maskPersonalData(input: string): MaskResult {
  const masked: Record<string, number> = {};
  let text = input.replace(/(https?:\/\/[^\s?#]+)[?#]\S*/gi, (_m, base: string) => {
    masked.LINK_PARAMS = (masked.LINK_PARAMS ?? 0) + 1;
    return base;
  });
  for (const { label, pattern } of RULES) {
    text = text.replace(pattern, () => {
      masked[label] = (masked[label] ?? 0) + 1;
      return `[${label}]`;
    });
  }
  return { text, masked };
}
