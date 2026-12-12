export const newsCategories = [
  'Company',
  'Product update',
  'Development update',
  'Release',
  'Community',
] as const;
export type NewsCategory = (typeof newsCategories)[number];
