import type { APIRoute } from 'astro';
import { generateLlmsTxt } from '../lib/llms';

export const GET: APIRoute = async () => {
  return new Response(generateLlmsTxt(), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
    },
  });
};
