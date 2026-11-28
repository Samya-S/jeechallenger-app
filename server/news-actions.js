'use server';

export async function fetchNews() {
  const apiKey = process.env.GNEWS_API_KEY;
  
  if (!apiKey) {
    console.error('GNEWS_API_KEY is not configured on the server');
    throw new Error('Unable to load latest news at the moment. Please check back later.');
  }

  const query = encodeURIComponent('("JEE Main" OR "JEE Advanced" OR "NTA JEE")');
  const response = await fetch(
    `https://gnews.io/api/v4/search?q=${query}&lang=en&country=in&max=10`,
    {
      headers: {
        'X-Api-Key': apiKey,
      },
      next: { revalidate: 3600 } // Cache for 1 hour
    }
  );

  if (!response.ok) {
    console.error(`GNews API error (${response.status}):`, response.statusText);
    throw new Error('Unable to load latest news at the moment. Please check back later.');
  }

  const data = await response.json();
  return data;
}

