import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MemoryRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import {
  createHandoutHandler,
  HANDOUT_CONSENT,
  HANDOUT_FILENAME,
  issueToken,
} from "../../supabase/functions/get-holiday-scam-iphone-parents/handout";
import { PDF_BASE64 } from "../../supabase/functions/get-holiday-scam-iphone-parents/pdf-data";
import HolidayScamIphoneParents from "@/pages/HolidayScamIphoneParents";
import FreeDownloads from "@/pages/FreeDownloads";

const secret = "isolated-unit-test-signing-key-not-a-project-credential";
const functionUrl = "https://example.com/functions/v1/get-holiday-scam-iphone-parents";
const PDF_BYTE_LENGTH = 293608;
const decodePdf = () => Uint8Array.from(atob(PDF_BASE64), (character) => character.charCodeAt(0));

interface StoredSubscriber {
  email: string;
  name: string | null;
  source_page: string;
  freebie: string;
  subscribe_clicked: boolean;
  consent: boolean;
  consent_text: string | null;
}

function harness(opts: {
  suppressed?: boolean;
  existing?: { consent: boolean; consent_text: string | null };
} = {}) {
  const rows = new Map<string, StoredSubscriber>();
  const upsert = vi.fn(async (row: StoredSubscriber) => {
    rows.set(row.email, row);
    return { error: null };
  });
  const tokenUpsert = vi.fn(async () => ({ error: null }));
  const rpc = vi.fn();
  const readPdf = vi.fn(async () => decodePdf());
  const client = {
    from: vi.fn((table: string) => {
      if (table === "suppressed_emails") {
        return {
          select: () => ({
            eq: () => ({
              limit: () => ({
                maybeSingle: async () => ({ data: opts.suppressed ? { email: "family@example.com" } : null, error: null }),
              }),
            }),
          }),
        };
      }
      if (table === "subscribers") {
        return {
          upsert,
          select: () => ({
            eq: () => ({
              limit: () => ({
                maybeSingle: async () => ({ data: opts.existing ?? null, error: null }),
              }),
            }),
          }),
        };
      }
      if (table === "email_unsubscribe_tokens") return { upsert: tokenUpsert };
      throw new Error(`Unexpected table: ${table}`);
    }),
    rpc,
  };

  return {
    rows,
    upsert,
    tokenUpsert,
    rpc,
    readPdf,
    client,
    handler: createHandoutHandler({ client, secret, readPdf, cors: {}, functionUrl }),
  };
}

const submit = (body: Record<string, unknown> = { email: "family@example.com" }) =>
  new Request(functionUrl, { method: "POST", body: JSON.stringify(body) });

describe("holiday scam iPhone checklist signup", () => {
  it("upserts the required consent fields and creates an unsubscribe token", async () => {
    const h = harness();
    const res = await h.handler(submit({ email: " Family@Example.com ", name: " Pat " }));
    expect(res.status).toBe(200);
    expect(h.client.from.mock.calls[0][0]).toBe("suppressed_emails");
    expect(h.upsert).toHaveBeenCalledWith(
      {
        email: "family@example.com",
        name: "Pat",
        source_page: "/free-downloads/holiday-scam-iphone-parents",
        freebie: "holiday-scam-iphone-parents",
        subscribe_clicked: false,
        consent: true,
        consent_text: "Enter your email to get the free guide. You'll also get The Edit, our weekly tech picks. Unsubscribe anytime.",
      },
      { onConflict: "email" },
    );
    expect(HANDOUT_CONSENT).toBe("Enter your email to get the free guide. You'll also get The Edit, our weekly tech picks. Unsubscribe anytime.");
    expect(h.tokenUpsert).toHaveBeenCalledWith(
      { email: "family@example.com", token: expect.any(String) },
      { onConflict: "email", ignoreDuplicates: true },
    );
  });

  it("keeps existing consent text for an already consented subscriber", async () => {
    const existingText = "Existing owner-approved consent text.";
    const h = harness({ existing: { consent: true, consent_text: existingText } });
    expect((await h.handler(submit())).status).toBe(200);
    expect(h.rows.get("family@example.com")).toMatchObject({ consent: true, consent_text: existingText });
  });

  it("does not consent a suppressed email and still returns the download", async () => {
    const h = harness({ suppressed: true });
    const res = await h.handler(submit());
    expect(res.status).toBe(200);
    expect((await res.json()).downloadUrl).toContain("token=");
    expect(h.rows.get("family@example.com")).toMatchObject({ consent: false, consent_text: null });
    expect(h.tokenUpsert).toHaveBeenCalledTimes(1);
  });

  it("preserves a suppressed subscriber's existing consent value and text", async () => {
    const h = harness({ suppressed: true, existing: { consent: false, consent_text: "Prior consent text." } });
    expect((await h.handler(submit())).status).toBe(200);
    expect(h.rows.get("family@example.com")).toMatchObject({ consent: false, consent_text: "Prior consent text." });
  });

  it("never calls enqueue_email or any other email queue", async () => {
    const h = harness();
    expect((await h.handler(submit())).status).toBe(200);
    expect(h.rpc).not.toHaveBeenCalled();
    const source = readFileSync("supabase/functions/get-holiday-scam-iphone-parents/handout.ts", "utf8");
    expect(source).not.toContain("enqueue_email");
    expect(source).not.toContain("handoutEmail");
    expect(source).not.toContain("background");
  });

  it("rejects an invalid token with 403 without reading the PDF", async () => {
    const h = harness();
    const res = await h.handler(new Request(`${functionUrl}?token=invalid`));
    expect(res.status).toBe(403);
    expect(h.readPdf).not.toHaveBeenCalled();
  });

  it("decodes the embedded PDF to the exact original bytes", () => {
    const pdf = decodePdf();
    expect(pdf).toHaveLength(PDF_BYTE_LENGTH);
    expect(new TextDecoder().decode(pdf.slice(0, 5))).toBe("%PDF-");
  });

  it("serves the bundled PDF with a one-hour signed token and expected filename", async () => {
    const h = harness();
    const { token, expiresAt } = await issueToken(secret);
    expect(Date.parse(expiresAt) - Date.now()).toBeLessThanOrEqual(3600 * 1000);
    const res = await h.handler(new Request(`${functionUrl}?token=${token}`));
    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toBe("application/pdf");
    expect(res.headers.get("Content-Disposition")).toContain(HANDOUT_FILENAME);
    const bytes = new Uint8Array(await res.arrayBuffer());
    expect(bytes).toHaveLength(PDF_BYTE_LENGTH);
    expect(bytes).toEqual(decodePdf());
  });
});

describe("holiday scam iPhone checklist page", () => {
  const renderPage = (element: React.ReactElement) =>
    renderToStaticMarkup(
      React.createElement(HelmetProvider, null, React.createElement(MemoryRouter, null, element)),
    );

  it("shows the approved form without a subscribe step, checkbox, or Amazon links", () => {
    const html = renderPage(React.createElement(HolidayScamIphoneParents));
    const main = html.match(/<main[\s\S]*<\/main>/)?.[0] ?? "";
    expect(main).toContain("Don&#x27;t Unwrap a Scam");
    expect(main).toContain("Get your free checklist");
    expect(main).toContain(HANDOUT_CONSENT.replace("'", "&#x27;"));
    expect(main).toContain("Free. No spam. Unsubscribe anytime.");
    expect(main).toContain('href="https://www.youtube.com/@ModernTech944"');
    expect(main).not.toContain("sub_confirmation=1");
    expect(main).not.toContain('type="checkbox"');
    expect(main).not.toMatch(/amazon\.com|amzn\.to/i);
    expect(main).not.toMatch(/[\u2013\u2014]/);
  });

  it("puts the new card first on Free Downloads", () => {
    const html = renderPage(React.createElement(FreeDownloads));
    expect(html).toContain('href="/free-downloads/holiday-scam-iphone-parents"');
    expect(html.indexOf("Don't Unwrap a Scam: Free iPhone Safety Checklist for Mom and Dad")).toBeLessThan(
      html.indexOf("Easy Video Calls for Grandma: Free Large-Print Sheet"),
    );
  });

  it("embeds the private PDF without static files, filesystem reads, or storage", () => {
    const index = readFileSync("supabase/functions/get-holiday-scam-iphone-parents/index.ts", "utf8");
    const config = readFileSync("supabase/config.toml", "utf8");
    expect(index).toContain('from "./pdf-data.ts"');
    expect(index).toContain("atob(PDF_BASE64)");
    expect(index).not.toContain("node:fs");
    expect(index).not.toContain("Deno.readFile");
    expect(index).not.toContain("readHandoutFromStorage");
    expect(config).not.toContain("get-holiday-scam-iphone-parents/Dont_Unwrap_a_Scam_iPhone_Checklist.pdf");
  });
});
