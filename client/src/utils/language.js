export const detectLanguage = (text) => {
  if (!text) return 'en';
  const urduPattern = /[\u0600-\u06FF]/;
  const hindiPattern = /[\u0900-\u097F]/;
  if (urduPattern.test(text)) return 'ur';
  if (hindiPattern.test(text)) return 'hi';
  return 'en';
};
