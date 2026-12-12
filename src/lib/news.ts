import { getCollection } from 'astro:content';

/** Published news, newest first. */
export async function getNews() {
  const posts = await getCollection('news', ({ data }) => !data.draft);
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}
