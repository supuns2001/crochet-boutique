import { expect, test } from "@playwright/test";

test.describe("Storefront end-to-end flows", () => {
  test("browse shop, filter & sort, open product, add to bag, change qty, reload, and order via bag", async ({
    page,
  }) => {
    // 1. Browse shop
    await page.goto("/shop");
    await expect(
      page.getByRole("heading", { level: 1, name: /Every piece/i }),
    ).toBeVisible();
    await expect(page.locator(".product-grid-shop article")).toHaveCount(5);

    // 2. Filter by Tops and sort Price: low to high
    await page.getByRole("link", { name: "Tops", exact: true }).click();
    await expect(page).toHaveURL(/\/shop\?category=Tops/);
    await expect(page.locator(".product-grid-shop article")).toHaveCount(3);

    await page
      .getByRole("link", { name: "Price: low to high", exact: true })
      .click();
    await expect(page).toHaveURL(/category=Tops/);
    await expect(page).toHaveURL(/sort=price-asc/);
    await expect(
      page.locator(".product-grid-shop article").first(),
    ).toContainText("LKR 6,500");

    // 3. Open product detail page
    await page
      .getByRole("link", { name: "Seafoam Wave Top", exact: true })
      .click();
    await expect(page).toHaveURL(/\/shop\/seafoam-wave-top$/);
    await expect(
      page.getByRole("heading", { level: 1, name: "Seafoam Wave Top" }),
    ).toBeVisible();
    await expect(page.getByText("LKR 15,800").first()).toBeVisible();

    // 4. Select size L and Add to bag
    await page.getByRole("button", { name: "L", exact: true }).click();
    await page.getByRole("button", { name: "Add to bag" }).click();

    await expect(page.getByRole("status")).toContainText(
      "Seafoam Wave Top added to your bag",
    );
    await expect(
      page.locator('header a[href="/bag"]'),
    ).toContainText("1");

    // 5. Navigate to bag and change quantity
    await page.locator('header a[href="/bag"]').click();
    await expect(page).toHaveURL(/\/bag$/);
    await expect(
      page.getByRole("heading", { level: 2, name: "Seafoam Wave Top" }),
    ).toBeVisible();
    await expect(page.getByText(/Size L/)).toBeVisible();

    await page
      .getByRole("button", { name: "Increase quantity of Seafoam Wave Top" })
      .click();

    await expect(page.locator("aside")).toContainText("LKR 31,600");
    await expect(page.locator('header a[href="/bag"]')).toContainText("2");

    // 6. Reload and verify bag persistence from localStorage
    await page.reload();
    await expect(
      page.getByRole("heading", { level: 2, name: "Seafoam Wave Top" }),
    ).toBeVisible();
    await expect(page.getByText(/Size L/)).toBeVisible();
    await expect(page.locator("aside")).toContainText("LKR 31,600");
    await expect(page.locator('header a[href="/bag"]')).toContainText("2");

    // 7. Order via the bag (stub window.open to capture wa.me URL)
    await page.evaluate(() => {
      (window as unknown as { __openedUrl?: string }).__openedUrl = "";
      window.open = ((url?: string | URL) => {
        (window as unknown as { __openedUrl?: string }).__openedUrl = String(
          url ?? "",
        );
        return null;
      }) as typeof window.open;
    });

    await page.getByLabel("Your name (optional)").fill("Nimali");
    await page
      .getByLabel("Order note (optional)")
      .fill("Please deliver by Friday");

    const orderResponsePromise = page.waitForResponse(
      (res) =>
        res.url().endsWith("/api/order") && res.request().method() === "POST",
    );

    await page.getByRole("button", { name: "Send order on WhatsApp" }).click();

    const orderResponse = await orderResponsePromise;
    expect(orderResponse.status()).toBe(200);
    const orderJson = (await orderResponse.json()) as {
      ok: boolean;
      total: number;
      whatsappMessage: string;
    };
    expect(orderJson.ok).toBe(true);
    expect(orderJson.total).toBe(31600);

    await expect(
      page.getByText(/Order verified \(LKR 31,600\)/),
    ).toBeVisible();

    const openedUrl = await page.evaluate(
      () => (window as unknown as { __openedUrl?: string }).__openedUrl ?? "",
    );
    expect(openedUrl).toMatch(/^https:\/\/wa\.me\/\d+\?text=/);
    const decodedMessage = decodeURIComponent(openedUrl.split("?text=")[1]);
    expect(decodedMessage).toContain("Seafoam Wave Top");
    expect(decodedMessage).toContain("size L");
    expect(decodedMessage).toContain("x 2");
    expect(decodedMessage).toContain("LKR 31,600");
    expect(decodedMessage).toContain("Nimali");
    expect(decodedMessage).toContain("Please deliver by Friday");
  });

  test("contact form validates inputs and submits to /api/contact", async ({
    page,
  }) => {
    await page.goto("/contact");
    await expect(
      page.getByRole("heading", { level: 1, name: /Let's talk/i }),
    ).toBeVisible();

    // Empty submission shows inline validation errors
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByText("Please enter your name.")).toBeVisible();
    await expect(
      page.getByText("Please write a short message so we know how to help."),
    ).toBeVisible();

    // Too-short inputs show minimum-length errors
    await page.getByLabel("Your name").fill("A");
    await page.getByLabel("Message").fill("Hi");
    await page.getByRole("button", { name: "Send message" }).click();

    await expect(
      page.getByText("Please enter at least 2 characters."),
    ).toBeVisible();
    await expect(
      page.getByText(
        "Please add a little more detail (at least 10 characters).",
      ),
    ).toBeVisible();

    // Valid inputs pass client validation and submit to POST /api/contact
    await page.getByLabel("Your name").fill("Nimali");
    await page.getByLabel("What is it about?").selectOption("Custom piece");
    await page
      .getByLabel("Message")
      .fill("I would love a terracotta crochet top stitched to my measurements.");

    const contactResponsePromise = page.waitForResponse(
      (res) =>
        res.url().endsWith("/api/contact") &&
        res.request().method() === "POST",
    );

    await page.getByRole("button", { name: "Send message" }).click();
    const contactResponse = await contactResponsePromise;

    // Without RESEND_API_KEY configured locally, endpoint returns 502 with clear error + WhatsApp fallback;
    // with RESEND_API_KEY configured, it returns 200 with success message.
    expect([200, 502]).toContain(contactResponse.status());

    if (contactResponse.status() === 200) {
      await expect(page.locator("form").getByRole("status")).toContainText(
        /Message sent/i,
      );
    } else {
      await expect(page.locator("form").getByRole("alert")).toContainText(
        /could not deliver your message/i,
      );
      await expect(
        page.getByRole("link", { name: /Send via WhatsApp instead/i }),
      ).toBeVisible();
    }
  });

  test("unknown product slug renders brand 404 page", async ({ page }) => {
    await page.goto("/shop/unknown-product-slug");
    await expect(page.getByText("404 · Not found")).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 1, name: /unravelled/i }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Browse the shop/i }),
    ).toBeVisible();
  });
});
