import { Middleware } from "koa";
import z, { ZodObject } from "zod";

export type RouteMethod = "get" | "post" | "put" | "delete" | "patch" | "options" | "head";

export type Routeconfig<
  Headers extends ZodObject | undefined,
  Params extends ZodObject | undefined,
  Query extends ZodObject | undefined,
  Body extends ZodObject | undefined,
  ResponseData extends ZodObject | undefined
> = {
  request?: {
    headers?: Headers;
    params?: Params;
    query?: Query;
    body?: Body;
  };
  response?: {
    status?: number;
    data?: ResponseData;
  };
  openapi?: {
    hidden?: boolean;
    tags?: string[];
    request?: {
      summary?: string;
      description?: string;
    };
    response?: {
      summary?: string;
      description?: string;
    };
    deprecated?: boolean;
  };
};

export type ZodData<
  Headers extends ZodObject | undefined,
  Params extends ZodObject | undefined,
  Query extends ZodObject | undefined,
  Body extends ZodObject | undefined
> = {
  headers: Headers extends ZodObject ? z.infer<Headers> : {};
  params: Params extends ZodObject ? z.infer<Params> : {};
  query: Query extends ZodObject ? z.infer<Query> : {};
  body: Body extends ZodObject ? z.infer<Body> : {};
};

export type ZodMiddleware<
  Headers extends ZodObject | undefined,
  Params extends ZodObject | undefined,
  Query extends ZodObject | undefined,
  Body extends ZodObject | undefined,
  ResponseData extends ZodObject | undefined
> = Middleware<
  any,
  { data: ZodData<Headers, Params, Query, Body> },
  ResponseData extends ZodObject ? z.infer<ResponseData> : any
>;
