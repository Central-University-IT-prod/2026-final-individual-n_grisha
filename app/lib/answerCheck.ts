
function normalize(s: string): string {
  return s
    .toLowerCase()
    .trim()
    .replace(/\s*\([^)]*\)\s*/g, " ")
    .replace(/\s+/g, " ")
    .replace(/^[.,;:!?\-]\s*|\s*[.,;:!?\-]$/g, "")
    .trim();
}

function withoutLeadingArticle(s: string): string {
  return s.replace(/^(the|a|an)\s+/i, "").trim();
}

export function isAnswerCorrect(userAnswer: string, correctAnswer: string): boolean {
  const user = normalize(userAnswer);
  if (!user) return false;

  const correctNorm = normalize(correctAnswer);
  if (user === correctNorm) return true;

  const userNoArticle = withoutLeadingArticle(user);
  const correctNoArticle = withoutLeadingArticle(correctNorm);
  if (userNoArticle && userNoArticle === correctNoArticle) return true;

  const alternatives = correctAnswer
    .split(/[/,]/)
    .map((a) => normalize(a))
    .filter(Boolean);
  if (alternatives.some((alt) => user === alt)) return true;
  if (alternatives.some((alt) => userNoArticle === withoutLeadingArticle(alt))) return true;

  return false;
}
