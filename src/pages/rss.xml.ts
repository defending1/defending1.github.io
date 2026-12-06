import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import { getAllTypstDocuments } from '../utils/typst';
import type { APIContext } from 'astro';

export async function GET(context: APIContext) {
  const mdPosts = await getCollection('blog', ({ data }) => !data.draft);
  const typstDocs = getAllTypstDocuments();

  const allItems = [
    ...mdPosts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.pubDate,
      description: post.data.description,
      link: `/blog/${post.id}/`,
    })),
    ...typstDocs.map((doc) => ({
      title: doc.title,
      pubDate: doc.pubDate,
      description: doc.description,
      link: `/typst/${doc.slug}/`,
    })),
  ].sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());

  return rss({
    title: 'Alberto Defendi - Blog & Notes',
    description: 'Articles, essays, and notes on software engineering, mathematics, and systems.',
    site: context.site || 'https://alberto.github.io',
    items: allItems,
    customData: `<language>en-us</language>`,
  });
}
