// What React Native styles can't say about the guides: the contents stay beside
// the text, and a title never leaves one word alone on its last line.
export const guideRules = [
  '#guide-contents{position:sticky;top:48px}',
  '#guide-title{text-wrap:balance}',
  '#guide-lead{text-wrap:pretty}',
  '[data-testid=guide-section]{scroll-margin-top:48px}',
  '[data-testid=guide-section]>*{text-wrap:pretty}',
  '[data-testid=guide-code] [data-testid=code]{white-space:pre}',
  '[data-testid=guide-name]{white-space:nowrap}',
]
