import { test, expect } from "@playwright/test";
import postData from "../../data/post.json";

test.describe("REST API - producer and consumer scenario", () => {
  for (const item of postData) {
    test(`TC_REST_01 POST "${item.title}" and check the 201 response`, async ({
      request,
    }) => {
      const response = await request.post("/posts", { data: item });

      expect(response.status()).toBe(201);

      const body = await response.json();
      expect(body.id).toBeDefined();
      expect(body.title).toBe(item.title);
      expect(body.body).toBe(item.body);
      expect(body.userId).toBe(item.userId);
    });
  }

  test("TC_REST_02 GET existing data (id 1) and check its content", async ({
    request,
  }) => {
    const response = await request.get("/posts/1");

    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body.id).toBe(1);
    expect(body.userId).toBeDefined();
    expect(typeof body.title).toBe("string");
    expect(body.title.length).toBeGreaterThan(0);
  });

  test("TC_REST_03 GET a missing id returns 404", async ({ request }) => {
    const response = await request.get("/posts/9999");

    expect(response.status()).toBe(404);
  });
});
