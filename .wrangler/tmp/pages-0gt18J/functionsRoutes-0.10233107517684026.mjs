import { onRequest as __demo___path___ts_onRequest } from "/Users/arda/Development/hydrohq/web/functions/demo/[[path]].ts"

export const routes = [
    {
      routePath: "/demo/:path*",
      mountPath: "/demo",
      method: "",
      middlewares: [],
      modules: [__demo___path___ts_onRequest],
    },
  ]