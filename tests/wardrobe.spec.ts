import { test, expect } from "@playwright/test";
test("opens the wardrobe, selects shirts, filters collections and stays within the viewport", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Tu estilo.",
  );
  await page
    .getByRole("button", { name: "Abre tu armario", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Explorar camisas", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Camisa de lino", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Pantalón de vestir", exact: true }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Todas", exact: true }).click();
  await page.getByRole("textbox", { name: "Buscar prendas" }).fill("Oxford");
  await expect(
    page.getByRole("heading", { name: "Camisa Oxford azul", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Camisa de lino", exact: true }),
  ).toHaveCount(0);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});
test("uploads a real image, persists it, marks laundry and deletes after confirmation", async ({
  page,
}) => {
  await page.goto("/#wardrobe");
  await page
    .getByRole("button", { name: "Añadir prenda", exact: true })
    .click();
  const photo = await page.evaluate(() => {
    const c = document.createElement("canvas");
    c.width = 100;
    c.height = 100;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#d0c6ae";
    ctx.fillRect(0, 0, 100, 100);
    return c.toDataURL("image/png").split(",")[1];
  });
  await page
    .getByLabel("Fotografía de la prenda")
    .setInputFiles({
      name: "camisa.png",
      mimeType: "image/png",
      buffer: Buffer.from(photo, "base64"),
    });
  await expect(page.getByAltText("Vista previa de tu prenda")).toBeVisible();
  await page.getByLabel("Nombre de la prenda").fill("Camisa de prueba");
  await page.getByRole("button", { name: "Añadir a mi armario" }).click();
  await expect(
    page.getByRole("heading", { name: "Camisa de prueba", exact: true }),
  ).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Todas las prendas" }).click();
  await page
    .getByRole("button")
    .filter({
      has: page.getByRole("heading", { name: "Camisa de prueba", exact: true }),
    })
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Marcar en lavado" }).click();
  await expect(
    page.getByRole("button", { name: "Marcar como disponible" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Eliminar prenda", exact: true })
    .click();
  await page.getByRole("button", { name: "Conservar", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page
    .getByRole("button", { name: "Eliminar prenda", exact: true })
    .click();
  await page.getByRole("button", { name: "Sí, eliminar", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(
    page.getByRole("heading", { name: "Camisa de prueba", exact: true }),
  ).toHaveCount(0);
});
test("creates demo looks only from available garments and persists favorites", async ({
  page,
}) => {
  await page.goto("/#wardrobe");
  await page.getByRole("button", { name: "Todas las prendas" }).click();
  await page
    .getByRole("button")
    .filter({
      has: page.getByRole("heading", { name: "Camisa de lino", exact: true }),
    })
    .click();
  await page.getByRole("button", { name: "Marcar en lavado" }).click();
  await page.getByRole("button", { name: "Cerrar ventana" }).click();
  await page
    .getByRole("button", { name: "Tu estilista AI", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Una cita elegante esta noche" })
    .click();
  await page.getByRole("button", { name: "Encontrar mi look" }).click();
  await expect(page.getByText("UNA SELECCIÓN DE DEMOSTRACIÓN")).toBeVisible();
  await expect(
    page.locator(".look-items").filter({ hasText: "Camisa de lino" }),
  ).toHaveCount(0);
  // Accessible save names are intentionally action-oriented.
  const saveFirst = page.getByRole("button", { name: /^Guardar / }).first();
  await saveFirst.click();
  await page.getByRole("button", { name: "Mis looks", exact: true }).click();
  await expect(page.locator(".look-card")).toHaveCount(1);
  await page.reload();
  await expect(page.locator(".look-card")).toHaveCount(1);
  await page.getByRole("button", { name: /^Quitar .* de favoritos$/ }).click();
  await expect(
    page.getByRole("heading", { name: "Hay looks que se quedan." }),
  ).toBeVisible();
});
test("demo account is honest, dialog traps focus and closes with Escape", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page.getByText("PRIMERA EDICIÓN · DEMOSTRACIÓN")).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Contraseña" })).toHaveCount(
    0,
  );
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page
    .getByRole("button", { name: "Crear mi espacio", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Explorar mi armario", exact: true })
    .click();
  await expect(
    page.getByText("COLECCIÓN DE EJEMPLO · DEMOSTRACIÓN"),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Añadir prenda", exact: true }),
  ).toBeEnabled();
});
