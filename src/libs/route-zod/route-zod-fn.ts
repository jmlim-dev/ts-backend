import { extendZodWithOpenApi, OpenAPIRegistry, ResponseConfig } from "@asteasolutions/zod-to-openapi";
import Router from "@koa/router";
import z, { ZodError, ZodObject } from "zod";
import { Routeconfig, RouteMethod, ZodMiddleware } from "./route-zod-types";

extendZodWithOpenApi(z);

export const registry = new OpenAPIRegistry();

export function route<
  Headers extends ZodObject | undefined,
  Params extends ZodObject | undefined,
  Query extends ZodObject | undefined,
  Body extends ZodObject | undefined,
  ResponseData extends ZodObject | undefined
>(
  router: Router,
  method: RouteMethod,
  path: string,
  routeConfig: Routeconfig<Headers, Params, Query, Body, ResponseData>,
  ...middlewares: ZodMiddleware<Headers, Params, Query, Body, ResponseData>[]
): Router {
  router[method](
    path,
    async (ctx, next) => {
      try {
        ctx.data = { headers: {} as any, params: {} as any, query: {} as any, body: {} as any };
        if (routeConfig.request?.headers) {
          ctx.data.headers = routeConfig.request?.headers?.parse(ctx.req.headers) as any;
        }

        if (routeConfig.request?.params) {
          ctx.data.params = routeConfig.request?.params?.parse(ctx.params) as any;
        }

        if (routeConfig.request?.query) {
          ctx.data.query = routeConfig.request?.query?.parse(ctx.query) as any;
        }

        if (routeConfig.request?.body) {
          ctx.data.body = routeConfig.request?.body?.parse(ctx.request.body) as any;
        }

        await next();
        if (!ctx.status && routeConfig.response?.status) {
          ctx.status = routeConfig.response.status;
        }
      } catch (error) {
        if (error instanceof ZodError) {
          ctx.throw(400, "Invalid Request", error.issues);
        } else {
          console.error(error);
          ctx.throw(500, "Internal Server Error");
        }
      }
    },
    ...middlewares
  );

  if (routeConfig.openapi?.hidden !== false) {
    registry.registerPath({
      method,
      path,
      summary: routeConfig.openapi?.request?.summary,
      description: routeConfig.openapi?.request?.description,
      tags: routeConfig.openapi?.tags,
      request: {
        headers: routeConfig.request?.headers,
        params: routeConfig.request?.params,
        query: routeConfig.request?.query,
        body: routeConfig.request?.body
          ? {
              content: {
                "application/json": { schema: routeConfig.request?.body ?? {} },
              },
            }
          : undefined,
      },
      responses: {
        [routeConfig.response?.status || (method === "post" ? 201 : 200)]: {
          description: "Successful response",
          content: {
            "application/json": {
              schema: routeConfig.response?.data ?? {},
            },
          },
        } satisfies ResponseConfig,
      },
    });
  }

  return router;
}
