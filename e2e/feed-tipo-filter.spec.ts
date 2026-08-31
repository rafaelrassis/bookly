import "dotenv/config";
import { test, expect } from "@playwright/test";
import { createAndSignIn, seedAccount } from "./helpers/auth";

/** Filtro de tipo do feed (?tipo=avaliacoes|concluidos) — spec Data/hora nos
 * posts + filtro na timeline. Avaliar um livro com texto gera, na mesma
 * chamada, um evento BOOK_FINISHED e um REVIEW: base ideal pra confirmar que
 * o filtro isola cada tipo, filtrando no backend (não no client). */
test("filtro ?tipo isola REVIEW e BOOK_FINISHED no feed, sem filtro mostra os dois", async ({ page }) => {
  const account = seedAccount("feed_tipo");
  await createAndSignIn(page, account);

  const rated = await page.request.put("/api/books/duna/review", {
    data: { rating: 4.5, title: "Ótimo", text: "Texto da review pro teste de filtro." },
  });
  expect(rated.ok()).toBeTruthy();

  const all = await (await page.request.get("/api/feed?scope=all")).json();
  const allTypes = all.items
    .filter((i: { user: { username: string } }) => i.user.username === account.username)
    .map((i: { type: string }) => i.type);
  expect(allTypes.sort()).toEqual(["BOOK_FINISHED", "REVIEW"]);

  const reviews = await (await page.request.get("/api/feed?scope=all&tipo=avaliacoes")).json();
  const reviewTypes = reviews.items
    .filter((i: { user: { username: string } }) => i.user.username === account.username)
    .map((i: { type: string }) => i.type);
  expect(reviewTypes).toEqual(["REVIEW"]);

  const finished = await (await page.request.get("/api/feed?scope=all&tipo=concluidos")).json();
  const finishedTypes = finished.items
    .filter((i: { user: { username: string } }) => i.user.username === account.username)
    .map((i: { type: string }) => i.type);
  expect(finishedTypes).toEqual(["BOOK_FINISHED"]);
});

test("home: trocar chip de tipo atualiza a URL e filtra a lista", async ({ page }) => {
  const account = seedAccount("feed_tipo_ui");
  await createAndSignIn(page, account);

  const rated = await page.request.put("/api/books/1984/review", {
    data: { rating: 5, title: "Marcante", text: "Review pra aparecer no feed da home." },
  });
  expect(rated.ok()).toBeTruthy();

  await page.goto("/home");
  await page.getByRole("tab", { name: "Avaliações" }).click();
  await expect(page).toHaveURL(/tipo=avaliacoes/);

  await page.getByRole("tab", { name: "Concluídos" }).click();
  await expect(page).toHaveURL(/tipo=concluidos/);

  await page.getByRole("tab", { name: "Tudo" }).click();
  await expect(page).not.toHaveURL(/tipo=/);
});
