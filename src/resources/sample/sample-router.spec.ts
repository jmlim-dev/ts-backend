import Koa from "koa";
import { describe } from "node:test";
import request from "supertest";
import { sampleRouter } from "./sample-router";

describe("sample router test", () => {
  const app = new Koa();
  app.use(sampleRouter.routes());

  it("should return 400 when number parameter is not a valid number", async () => {
    await request(app.callback()).get("/samples?number=invalid").expect(400);
  });

  it("should return default sample when no query parameters", async () => {
    const response = await request(app.callback()).get("/samples").expect(200);

    expect(response.body).toEqual({
      name: "Default Sample",
      number: expect.any(Number),
    });
  });

  it("should return custom name when name query parameter provided", async () => {
    const response = await request(app.callback()).get("/samples?name=TestSample").expect(200);

    expect(response.body).toEqual({
      name: "TestSample",
      number: expect.any(Number),
    });
  });

  it("should return custom number when number query parameter provided", async () => {
    const response = await request(app.callback()).get("/samples?number=42").expect(200);

    expect(response.body).toEqual({
      name: "Default Sample",
      number: 42,
    });
  });

  it("should return both custom name and number when both query parameters provided", async () => {
    const response = await request(app.callback()).get("/samples?name=CustomSample&number=123").expect(200);

    expect(response.body).toEqual({
      name: "CustomSample",
      number: 123,
    });
  });
});
