import type { AcceptedCode, Language } from '../api/types';

// What the editor opens on: the person's newest accepted code in this language if they have some,
// otherwise the problem's starter code.
export function startingCode(
  language: Language,
  starterCode: string,
  accepted: AcceptedCode[],
): string {
  return (
    accepted.find((entry) => entry.language === language)?.code ?? starterCode
  );
}

// The first choice this problem offers, falling back to the first language it lists.
// Callers pass choices in priority order, such as the language last used here, then the usual one.
export function pickLanguage(
  offered: Language[],
  ...choices: (Language | null | undefined)[]
): Language | undefined {
  for (const choice of choices) {
    if (choice && offered.includes(choice)) {
      return choice;
    }
  }
  return offered[0];
}
