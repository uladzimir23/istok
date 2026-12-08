import { test, expect } from "@playwright/test";

// ─── Список всех страниц ────────────────────────────────────────────────────

const CATALOG_PAGES = [
  "/katalog/",
  "/kresla/",
  "/komody/",
  "/shkafy/",
  "/stelazhi/",
  "/stoly/",
  "/spalnya/",
  "/korpusnaya/",
];

const PRODUCT_PAGES = [
  // Кресла
  "/kresla/m1/",
  "/kresla/m2/",
  "/kresla/m3/",
  "/kresla/m3-1/",
  "/kresla/m3-g/",
  "/kresla/m4/",
  "/kresla/pm-1/",
  // Комоды
  "/komody/s-4-yaschikami/",
  "/komody/s-dvercey-i-4-yaschikami/",
  "/komody/tumba-tv/",
  // Шкафы
  "/shkafy/dvuhdverny/",
  "/shkafy/dvuhdverny-s-2-yaschikami/",
  "/shkafy/odnodverny/",
  "/shkafy/shkaf-3dv/",
  "/shkafy/shkaf-4dv-2yash/",
  "/shkafy/trehdverny-s-2-yaschikami/",
  // Спальня
  "/spalnya/komod/",
  "/spalnya/shkaf/",
  "/spalnya/stellazh-sofi/",
  "/spalnya/stol-sofi/",
  "/spalnya/takhta/",
  "/spalnya/tumba/",
  // Стеллажи
  "/stelazhi/polka-1-1/",
  "/stelazhi/polka-1-2/",
  "/stelazhi/s-dvercey-i-yaschikami/",
  "/stelazhi/s-dvumya-dvercey/",
  "/stelazhi/s-maloy-dvercey/",
  "/stelazhi/stellazh-1d-ot/",
  "/stelazhi/stellazh-2yash-ot/",
  // Столы
  "/stoly/s-3-yaschikami/",
  "/stoly/s-dvercey/",
  "/stoly/s-dvercey-i-yaschikom/",
];

// ─── Хелпер: все битые img на странице ──────────────────────────────────────

async function getBrokenImages(page: import("@playwright/test").Page): Promise<string[]> {
  // Прокручиваем страницу чтобы триггернуть lazy-load изображений
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  // Ждём пока все img в DOM завершат загрузку (загрузились или ошиблись)
  await page.evaluate(() =>
    Promise.all(
      Array.from(document.querySelectorAll<HTMLImageElement>("img")).map((img) =>
        img.complete
          ? Promise.resolve()
          : new Promise<void>((res) => {
              img.onload = () => res();
              img.onerror = () => res();
            }),
      ),
    ),
  );
  await page.waitForLoadState("networkidle");
  return page.evaluate(() =>
    Array.from(document.querySelectorAll<HTMLImageElement>("img"))
      .filter((img) => !img.complete || img.naturalWidth === 0)
      .map((img) => img.src || img.getAttribute("data-src") || "(no src)"),
  );
}

// ─── Хелпер: 404-ответы для изображений ─────────────────────────────────────

function trackImageErrors(page: import("@playwright/test").Page): () => string[] {
  const errors: string[] = [];
  page.on("response", (resp) => {
    const url = resp.url();
    if (resp.status() === 404 && /\.(png|jpg|jpeg|webp|avif|svg)(\?|$)/i.test(url)) {
      errors.push(`404 ${url}`);
    }
  });
  return () => errors;
}

// ─── ТЕСТЫ: каталожные листинги ─────────────────────────────────────────────

for (const path of CATALOG_PAGES) {
  test(`каталог ${path} — нет битых изображений`, async ({ page }) => {
    const getErrors = trackImageErrors(page);
    await page.goto(path);
    await page.waitForLoadState("networkidle");

    const broken = await getBrokenImages(page);
    const http404 = getErrors();

    expect(broken, `Битые img на ${path}`).toEqual([]);
    expect(http404, `404 img-ресурсы на ${path}`).toEqual([]);
  });
}

// ─── ТЕСТЫ: страницы товаров ─────────────────────────────────────────────────

for (const path of PRODUCT_PAGES) {
  test(`товар ${path} — страница открывается и нет битых фото`, async ({ page }) => {
    const getErrors = trackImageErrors(page);
    await page.goto(path);
    await page.waitForLoadState("networkidle");

    // Страница не 404
    expect(page.url()).not.toContain("not-found");
    const title = await page.title();
    expect(title.length, `Нет title на ${path}`).toBeGreaterThan(0);

    // Нет битых картинок
    const broken = await getBrokenImages(page);
    const http404 = getErrors();

    expect(broken, `Битые img на ${path}`).toEqual([]);
    expect(http404, `404 img-ресурсы на ${path}`).toEqual([]);
  });
}

// ─── ТЕСТ: каждый товар в каталоге имеет хотя бы одно изображение ─────────

for (const path of PRODUCT_PAGES) {
  test(`товар ${path} — есть хотя бы одно фото`, async ({ page }) => {
    await page.goto(path);
    await page.waitForLoadState("networkidle");

    const imgCount = await page.evaluate(() =>
      document.querySelectorAll("img").length,
    );
    expect(imgCount, `Нет ни одного <img> на ${path}`).toBeGreaterThan(0);
  });
}
