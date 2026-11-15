import type { APIRoute } from 'astro';
import { generateLlmsFullTxt } from '../lib/llms';

export const GET: APIRoute = async () => {
  return new Response(generateLlmsFullTxt(), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
    },
  });
};
