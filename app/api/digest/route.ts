import { NextResponse } from 'next/server';

type DigestArticle = {
  id?: string;
  title: string;
  description?: string;
  source?: string;
  publishedAt?: string;
  category?: string;
  freshnessMinutes?: number;
  dataSource?: 'newsapi' | 'gnews' | 'mock';
};

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const articles: DigestArticle[] = Array.isArray(body?.articles) ? body.articles : [];
    const context = body?.context || {};

    if (!articles.length) {
      return NextResponse.json({ success: false, error: 'No articles provided' }, { status: 400 });
    }

    const apiKey = process.env.OPENAI_API_KEY;
    const compactArticles = articles.slice(0, 8).map((article, index) => ({
      n: index + 1,
      title: article.title,
      description: article.description || '',
      source: article.source || 'Unknown',
      publishedAt: article.publishedAt || '',
      category: article.category || context.category || 'general',
    }));

    if (apiKey) {
      try {
        const prompt = [
          'Create a concise daily news digest in JSON.',
          'Return keys: title, summary, whyItMatters, highlights (array of 3-5 strings), actionItems (array of 2-4 strings), topStories (array of objects with title, source, whyItMatters).',
          `Context: category=${context.category || 'general'}, source=${context.source || 'mixed'}, location=${context.location || 'global'}, query=${context.query || ''}`,
          `Articles: ${JSON.stringify(compactArticles)}`,
        ].join('\n\n');

        const response = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            response_format: { type: 'json_object' },
            messages: [{ role: 'user', content: prompt }],
            max_tokens: 900,
          }),
        });

        const data = await response.json();
        const content = data?.choices?.[0]?.message?.content;

        if (content) {
          const parsed = JSON.parse(content);
          return NextResponse.json({ success: true, digest: parsed, source: 'openai' });
        }
      } catch (error) {
        console.error('Digest OpenAI error', error);
      }
    }

    const highlights = compactArticles.slice(0, 4).map((article) => article.title);
    return NextResponse.json({
      success: true,
      source: 'mock',
      digest: {
        title: `${context.category || 'Today'} at a glance`,
        summary: `You have ${articles.length} stories in view. The dominant thread is ${context.category || 'the current topic'} with a mix of live and fallback coverage.`,
        whyItMatters: 'This digest helps you scan the feed faster and spot the most useful stories first.',
        highlights,
        actionItems: [
          'Open the top story and read the full article.',
          'Save the most relevant stories to your library.',
          'Refresh if you want the latest live results.',
        ],
        topStories: compactArticles.slice(0, 3).map((article) => ({
          title: article.title,
          source: article.source,
          whyItMatters: article.description || 'Worth a quick read.',
        })),
      },
    });
  } catch (error) {
    console.error('Digest route error', error);
    return NextResponse.json({ success: false, error: 'Internal error' }, { status: 500 });
  }
}