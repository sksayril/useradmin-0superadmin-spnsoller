export const SECURITY_QUESTIONS = [
  "What was the name of your first school?",
  "What is your mother's maiden name?",
  "What city were you born in?",
  "What was the name of your first pet?",
  "What is the name of your first business venture?",
] as const;

export const DEMO_SECURITY_QUESTION =
  "What is the name of your first business venture?";
export const DEMO_SECURITY_ANSWER = "cripcccode";

/** Normalizes a security answer so verification is case- and extra-whitespace-insensitive. */
export function normalizeSecurityAnswer(answer: string): string {
  return answer.trim().toLowerCase().replace(/\s+/g, " ");
}
