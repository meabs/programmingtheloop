import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import {
  architectureHref, articleHref, experimentHref, newsHref,
  getPublishedArchitecture, getPublishedArticles, getPublishedExperiments, getPublishedNews,
} from '../lib/collections';
import { toFeedFinding } from '../lib/feed';
import { renderMarkdown } from '../lib/markdown';
import { toResultPoint } from '../lib/results';
import { displayTitle } from '../lib/titles';
import { TOPICS, isTopicId } from '../data/topics';

/** Bump only when a field is renamed, removed or changes meaning. Adding a field doesn't need it. */
const FORMAT = 1;

const topicsOf = (ids: string[] = []) => ids.filter(isTopicId).map((id) => ({ id, title: TOPICS[id].title }));

/** Everything published, as one static file for the app and other readers. Drafts never appear. */
export const GET: APIRoute = async () => {
  const [experiments, articles, architecture, news, docs] = await Promise.all([
    getPublishedExperiments(), getPublishedArticles(), getPublishedArchitecture(), getPublishedNews(),
    getCollection('docs', ({ id, data }) => data.draft !== true && /^(guides\/[^/]+|notes)\/./.test(id)),
  ]);

  const documents = [
    ...experiments.map((e) => ({
      kind: 'experiment', path: experimentHref(e), title: displayTitle(e.data.title), summary: e.data.description,
      date: e.data.publishedOn ?? e.data.date, code: e.data.experimentId, question: e.data.question,
      runs: e.data.runs === undefined ? undefined : String(e.data.runs), agents: e.data.agents,
      topics: topicsOf(e.data.topics), video: e.data.video?.url, html: e.rendered?.html ?? '',
      findings: e.data.findings.filter((f) => f.status !== 'superseded').map((f) => toFeedFinding(f, toResultPoint(f))),
    })),
    ...articles.map((a) => ({
      kind: 'article', path: articleHref(a), title: a.data.title, summary: a.data.subtitle ?? a.data.description,
      date: a.data.date, topics: topicsOf(a.data.topics), video: a.data.video?.url, html: a.rendered?.html ?? '',
    })),
    ...architecture.map((a) => ({
      kind: 'architecture', path: architectureHref(a), title: a.data.title, summary: a.data.subtitle ?? a.data.description,
      date: a.data.date, topics: topicsOf(a.data.topics), video: a.data.video?.url, html: a.rendered?.html ?? '',
    })),
    ...news.map((n) => ({
      kind: 'news', path: newsHref(n), title: n.data.title, summary: n.data.summary, date: n.data.date,
      items: n.data.items.map(({ body, ...item }) => ({ ...item, html: renderMarkdown(body) })),
    })),
    ...docs.map((d) => ({
      kind: d.id.startsWith('notes/') ? 'note' : 'guide', path: `/${d.id}/`, title: d.data.title,
      summary: d.data.description ?? '', html: d.rendered?.html ?? '',
    })),
  ];

  return new Response(JSON.stringify({ format: FORMAT, documents }), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
