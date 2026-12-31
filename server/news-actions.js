'use server';

export async function fetchNews() {
  const baseUrl = process.env.NEWS_ENGINE_URL?.replace(/\/+$/, '');
  const apiKey = process.env.NEWS_ENGINE_SECRET;

  if (!baseUrl || !apiKey) {
    console.error('NEWS_ENGINE_URL or NEWS_ENGINE_SECRET is not configured on the server');
    throw new Error('Unable to load latest news at the moment. Please check back later.');
  }

  const response = await fetch(`${baseUrl}/news?offset=0&limit=99`, {
    headers: {
      'X-Api-Key': apiKey,
    },
    next: { revalidate: 600 }, // Revalidate every 10 minutes
  });

  if (!response.ok) {
    console.error(`News Engine API error (${response.status}):`, response.statusText);
    throw new Error('Unable to load latest news at the moment. Please check back later.');
  }

  const data = await response.json();
  return { articles: Array.isArray(data?.articles) ? data.articles : [] };
}

