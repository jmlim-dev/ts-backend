import { config } from "dotenv";
config({
  quiet: true,
  ...(process.env.NODE_ENV && { path: `.env.${process.env.NODE_ENV}` }),
});

import { OpenApiGeneratorV3 } from "@asteasolutions/zod-to-openapi";
import bodyParser from "@koa/bodyparser";
import Koa from "koa";
import { koaSwagger } from "koa2-swagger-ui";
import { registry } from "./libs/route-zod/route-zod-fn";
import { routers } from "./resources/routers";

async function main() {
  const app = new Koa();

  app.use(bodyParser());
  app.use(
    koaSwagger({
      routePrefix: "/openapi",
      swaggerOptions: {
        spec: new OpenApiGeneratorV3(registry.definitions).generateDocument({
          info: {
            title: "",
            version: "",
          },
          openapi: "3.0.0",
        }) as any,
      },
    })
  );
  for (const router of routers) {
    app.use(router.routes());
  }

  app.listen(3000, () => {
    console.log("listening on port 3000");
  });
}

main();
