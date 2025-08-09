import Router from "@koa/router";
import { z } from "zod";
import { route } from "../../libs/route-zod/route-zod-fn";

const sampleRouter = new Router();

route(
  sampleRouter,
  "get",
  "/samples",
  {
    openapi: {
      tags: ["samples API"],
    },
    request: {
      query: z.object({
        name: z.string().optional().openapi({ example: "name example" }),
        number: z.coerce.number().optional().openapi({ example: 0 }),
      }),
    },
    response: {
      status: 200,
      data: z.object({
        name: z.string(),
        number: z.number().optional(),
      }),
    },
  },
  async (ctx) => {
    const { name, number } = ctx.data.query;
    ctx.body = { name: name || "Default Sample", number: number ?? Math.random() * 100 };
  }
);

export { sampleRouter };
