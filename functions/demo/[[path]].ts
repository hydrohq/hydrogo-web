export async function onRequest(context: {
  request: Request;
  env: { ASSETS: { fetch: (req: Request | URL) => Promise<Response> } };
}) {
  const url = new URL(context.request.url);
  if (
    url.pathname.startsWith('/demo/assets/') ||
    url.pathname === '/demo/theme-init.js' ||
    url.pathname === '/demo/favicon.svg'
  ) {
    return context.env.ASSETS.fetch(context.request);
  }
  return context.env.ASSETS.fetch(new URL('/demo/index.html', url));
}
