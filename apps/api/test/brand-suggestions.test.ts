import { afterAll, beforeEach, describe, expect, it } from "vitest";

import { prisma } from "@gc/db";

import type { TestApp } from "./helpers";
import { brandSignUp, call, createFilledDraft, createTestApp, creatorSignUp, signUp } from "./helpers";

let app: TestApp;
let organizer: string;
let maya: string;

type Suggestion = { id: string; name: string; category: string };

const suggestionsFor = async (token: string): Promise<Suggestion[]> =>
  (await call(app, "GET", "/businesses/suggestions", token)).body.brands;

const idOf = (suggestions: Suggestion[], name: string) => {
  const found = suggestions.find((suggestion) => suggestion.name === name);
  if (!found) throw new Error(`No suggestion named ${name} in ${JSON.stringify(suggestions)}`);
  return found.id;
};

beforeEach(async () => {
  app = await createTestApp();
  organizer = (await signUp(app, brandSignUp())).token;
  maya = (await signUp(app, creatorSignUp())).user.id;
  const others = [
    { email: "bella@bakery.test", businessName: "Bella's Bakery", category: "Bakery & brunch" },
    { email: "page@books.test", businessName: "Page & Co", category: "Bookshop" },
    { email: "novel@books.test", businessName: "Novel Idea", category: "Bookshop" },
    { email: "bean@coffee.test", businessName: "Bean There", category: "Coffee shop" },
  ];
  for (const other of others) await signUp(app, brandSignUp(other));
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("brand suggestions", () => {
  it("lists other Veel brands outside the organizer's category, without emails", async () => {
    const suggestions = await suggestionsFor(organizer);

    expect(suggestions.map((suggestion) => suggestion.name).sort()).toEqual([
      "Bella's Bakery",
      "Novel Idea",
      "Page & Co",
    ]);
    expect(JSON.stringify(suggestions)).not.toContain("@");
  });

  it("invites a suggested brand by id and keeps its email hidden from the organizer", async () => {
    const { id } = await createFilledDraft(app, organizer, { creatorIds: [maya], invitedBrands: [] });
    const bella = idOf(await suggestionsFor(organizer), "Bella's Bakery");

    const { status, body } = await call(app, "PATCH", `/campaigns/${id}/brands`, organizer, {
      brands: [],
      veelBrandIds: [bella],
    });

    expect(status).toBe(200);
    expect(body.campaign.brands).toContainEqual(
      expect.objectContaining({ name: "Bella's Bakery", status: "INVITED", email: null, suggestedBusinessId: bella }),
    );
  });

  it("refuses two suggested brands from the same category", async () => {
    const { id } = await createFilledDraft(app, organizer, { creatorIds: [maya], invitedBrands: [] });
    const suggestions = await suggestionsFor(organizer);

    const { status, body } = await call(app, "PATCH", `/campaigns/${id}/brands`, organizer, {
      brands: [],
      veelBrandIds: [idOf(suggestions, "Page & Co"), idOf(suggestions, "Novel Idea")],
    });

    expect(status).toBe(400);
    expect(body.error.message).toContain("one brand per category");
  });
});
