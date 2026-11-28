import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MemoryRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import {
  createHandoutHandler,
  issueToken,
  validToken,
  signupInput,
  HANDOUT_CONSENT,
  HANDOUT_BUCKET,
  HANDOUT_STORAGE_PATH,
  HANDOUT_FILENAME,
  handoutEmail,
  readHandoutFromStorage,
} from "../../supabase/functions/get-video-calls-grandma/handout";
import { issueToken as issueKidsToken } from "../../supabase/functions/get-kids-tablet-handout/handout";
import { SUBSCRIBE_CONSENT_LINE } from "@/lib/subscribers";
import VideoCallsGrandma from "@/pages/VideoCallsGrandma";
import FreeDownloads from "@/pages/FreeDownloads";

const secret = "isolated-unit-test-signing-key-not-a-project-credential";
const pdfPath = "supabase/functions/get-video-calls-grandma/Easy_Video_Calls_for_Grandma.pdf";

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
  saveError?: boolean;
  queueError?: boolean;
  suppressed?: boolean;
  existing?: Record<string, { consent: boolean; consent_text: string | null }>;
} = {}) {
  const rows = new Map<string, StoredSubscriber>();
  if (opts.existing) {
    for (const [email, val] of Object.entries(opts.existing)) {
      rows.set(email, {
        email,
        name: null,
        source_page: "/the-edit",
        freebie: "newsletter",
        subscribe_clicked: false,
        consent: val.consent,
        consent_text: val.consent_text,
      });
    }
  }
  const upsert = vi.fn(async (row: StoredSubscriber) => {
    if (!opts.saveError) rows.set(row.email, row);
    return { error: opts.saveError ? { code: "failure" } : null };
  });
  const rpc = vi.fn(async () => ({ error: opts.queueError ? { message: "disabled" } : null }));
  const work: Promise<void>[] = [];
  const readPdf = vi.fn(async () => new Uint8Array(readFileSync(pdfPath)));
  const client = {
    from: vi.fn((table: string) => {
      if (table === "subscribers") {
        return {
          upsert,
          select: () => ({
            eq: (_col: string, email: string) => ({
              limit: () => ({
                maybeSingle: async () => {
                  const found = rows.get(email);
                  return { data: found ? { consent: found.consent, consent_text: found.consent_text } : null, error: null };
                },
              }),
            }),
          }),
        };
      }
      return {
        upsert: async () => ({ error: null }),
        select: () => ({
          eq: () => ({
            limit: () => ({
              maybeSingle: async () => ({
                data: opts.suppressed ? { email: "family@example.com" } : null,
                error: null,
              }),
            }),
            single: async () => ({ data: { token: "isolated-unsubscribe-token" }, error: null }),
          }),
        }),
      };
    }),
    rpc,
  };
  return {
    rows,
    upsert,
    rpc,
    readPdf,
    work,
    client,
    handler: createHandoutHandler({
      client,
      secret,
      readPdf,
      cors: {},
      functionUrl: "https://example.com/functions/v1/get-video-calls-grandma",
      background: (p) => { work.push(p); },
    }),
  };
}

const submit = (body: Record<string, unknown>) =>
  new Request("https://example.com/functions/v1/get-video-calls-grandma", {
    method: "POST",
    body: JSON.stringify(body),
  });

describe("protected video calls for grandma handout", () => {
  it("rejects invalid emails and requires subscribeClicked to be true", async () => {
    const h = harness();
    for (const email of ["", "not-an-email", "a@b", "a".repeat(256) + "@example.com"]) {
      expect((await h.handler(submit({ email, subscribeClicked: true, newsletter: false }))).status).toBe(400);
    }
    expect((await h.handler(submit({ email: "family@example.com", subscribeClicked: false, newsletter: false }))).status).toBe(400);
    expect((await h.handler(submit({ email: "family@example.com", newsletter: false }))).status).toBe(400);
    expect(h.upsert).not.toHaveBeenCalled();
    expect(h.rpc).not.toHaveBeenCalled();
    expect(signupInput({ email: "family@example.com", name: "x".repeat(101), subscribeClicked: true })).toBeNull();
  });

  it("upserts freebie 'video-calls-grandma' and subscribe_clicked true with consent false/null by default", async () => {
    const h = harness();
    const res = await h.handler(submit({ email: " Family@Example.com ", name: " Pat ", newsletter: false, subscribeClicked: true }));
    expect(res.status).toBe(200);
    await Promise.all(h.work);
    expect(h.client.from).toHaveBeenCalledWith("subscribers");
    expect(h.upsert).toHaveBeenCalledWith(
      {
        email: "family@example.com",
        name: "Pat",
        source_page: "/free-downloads/video-calls-grandma",
        freebie: "video-calls-grandma",
        subscribe_clicked: true,
        consent: false,
        consent_text: null,
      },
      { onConflict: "email" },
    );
  });

  it("sets consent true and shared SUBSCRIBE_CONSENT_LINE only when newsletter is true", async () => {
    const h = harness();
    const res = await h.handler(submit({ email: "reader@example.com", newsletter: true, subscribeClicked: true }));
    expect(res.status).toBe(200);
    await Promise.all(h.work);
    expect(HANDOUT_CONSENT).toBe(SUBSCRIBE_CONSENT_LINE);
    expect(h.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        email: "reader@example.com",
        freebie: "video-calls-grandma",
        subscribe_clicked: true,
        consent: true,
        consent_text: SUBSCRIBE_CONSENT_LINE,
      }),
      { onConflict: "email" },
    );
  });

  it("never downgrades an existing subscriber whose consent is already true", async () => {
    const existingText = "Get the free handout plus weekly finds from The Edit. Unsubscribe anytime.";
    const h = harness({
      existing: { "existing@example.com": { consent: true, consent_text: existingText } },
    });
    const res = await h.handler(submit({ email: "existing@example.com", newsletter: false, subscribeClicked: true }));
    expect(res.status).toBe(200);
    await Promise.all(h.work);
    expect(h.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        email: "existing@example.com",
        freebie: "video-calls-grandma",
        subscribe_clicked: true,
        consent: true,
        consent_text: existingText,
      }),
      { onConflict: "email" },
    );
  });

  it("rejects expired, tampered, wrong-key, or wrong-domain tokens", async () => {
    const now = Date.now();
    const { token, expiresAt } = await issueToken(secret, now);
    expect(Date.parse(expiresAt)).toBe((Math.floor(now / 1000) + 3600) * 1000);
    expect(await validToken(token, secret, now)).toBe(true);
    expect(await validToken(token, secret, now + 3600 * 1000)).toBe(false);
    expect(await validToken(token.slice(0, -1) + (token.endsWith("0") ? "1" : "0"), secret, now)).toBe(false);
    expect(await validToken(token, "wrong-key", now)).toBe(false);
    const kids = await issueKidsToken(secret, now);
    expect(await validToken(kids.token, secret, now)).toBe(false);
  });

  it("serves original PDF bytes only with a valid token and expected filename", async () => {
    const h = harness();
    expect((await h.handler(new Request("https://example.com/functions/v1/get-video-calls-grandma"))).status).toBe(403);
    expect(h.readPdf).not.toHaveBeenCalled();
    const { downloadUrl } = await (await h.handler(submit({ email: "family@example.com", subscribeClicked: true, newsletter: false }))).json();
    const response = await h.handler(new Request(downloadUrl));
    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe("application/pdf");
    expect(response.headers.get("Content-Disposition")).toContain(HANDOUT_FILENAME);
    expect(new Uint8Array(await response.arrayBuffer())).toEqual(new Uint8Array(readFileSync(pdfPath)));
    await Promise.all(h.work);
  });

  it("reads PDF from the private digital-products bucket", async () => {
    const originalBytes = new Uint8Array(readFileSync(pdfPath));
    const download = vi.fn(async () => ({ data: new Blob([originalBytes], { type: "application/pdf" }), error: null }));
    const from = vi.fn(() => ({ download }));
    const bytes = await readHandoutFromStorage({ storage: { from } });
    expect(from).toHaveBeenCalledWith(HANDOUT_BUCKET);
    expect(download).toHaveBeenCalledWith(HANDOUT_STORAGE_PATH);
    expect(HANDOUT_BUCKET).toBe("digital-products");
    expect(HANDOUT_STORAGE_PATH).toBe("handouts/video-calls-grandma-3b7d5e91c2a84f60.pdf");
    expect(bytes).toEqual(originalBytes);
  });

  it("queues transactional delivery email with no em dashes and no Amazon links", async () => {
    const h = harness({ queueError: true });
    const res = await h.handler(submit({ email: "family@example.com", subscribeClicked: true, newsletter: false }));
    expect(res.status).toBe(200);
    const { downloadUrl } = await res.json();
    await Promise.all(h.work);
    expect(h.rpc).toHaveBeenCalledTimes(1);
    const [name, args] = h.rpc.mock.calls[0] as unknown as [string, { queue_name: string; payload: Record<string, string> }];
    expect(name).toBe("enqueue_email");
    expect(args.queue_name).toBe("transactional_emails");
    expect(args.payload.purpose).toBe("transactional");
    expect(args.payload.idempotency_key).toBe(args.payload.message_id);
    expect(args.payload.subject).toBe("Your Easy Video Calls for Grandma sheet");
    expect(args.payload.label).toBe("video-calls-grandma");
    expect(args.payload.text).toContain(downloadUrl);
    expect(handoutEmail(downloadUrl).text).not.toMatch(/\u2014|amazon\./i);
    expect(handoutEmail(downloadUrl).html).not.toMatch(/\u2014|amazon\./i);
  });

  it("respects suppressed_emails without blocking on-page download", async () => {
    const h = harness({ suppressed: true });
    expect((await h.handler(submit({ email: "family@example.com", subscribeClicked: true, newsletter: false }))).status).toBe(200);
    await Promise.all(h.work);
    expect(h.rpc).not.toHaveBeenCalled();
  });
});

describe("VideoCallsGrandma page and FreeDownloads listing", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const renderPage = (element: React.ReactElement) =>
    renderToStaticMarkup(
      React.createElement(
        HelmetProvider,
        null,
        React.createElement(MemoryRouter, null, element),
      ),
    );

  it("locks steps 2 and 3 until Subscribe is clicked, keeps newsletter unchecked by default, and unlocks after Subscribe", () => {
    const store = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => { store.set(k, v); },
      removeItem: (k: string) => { store.delete(k); },
      clear: () => { store.clear(); },
    });

    const lockedHtml = renderPage(React.createElement(VideoCallsGrandma));
    const lockCount = (lockedHtml.match(/Tap Subscribe first to unlock/g) ?? []).length;
    expect(lockCount).toBeGreaterThanOrEqual(2);
    expect(lockedHtml).toContain('href="https://www.youtube.com/@ModernTech944?sub_confirmation=1"');
    expect(lockedHtml).toMatch(/id="vcg-email"[^>]*disabled=""/);
    expect(lockedHtml).toMatch(/id="vcg-name"[^>]*disabled=""/);
    expect(lockedHtml).toMatch(/id="vcg-consent"[^>]*type="checkbox"[^>]*disabled=""/);
    expect(lockedHtml).not.toMatch(/id="vcg-consent"[^>]*checked/);
    expect(lockedHtml).toMatch(/type="submit"[^>]*disabled=""/);
    const mainHtml = lockedHtml.match(/<main[\s\S]*<\/main>/)?.[0] ?? "";
    expect(mainHtml).not.toContain("\u2014");
    expect(mainHtml).not.toMatch(/amazon\.com|amzn\.to/i);

    store.set("mt_video_calls_grandma_subscribe_clicked", "1");
    const unlockedHtml = renderPage(React.createElement(VideoCallsGrandma));
    expect(unlockedHtml).toContain("Thanks for subscribing!");
    expect(unlockedHtml).toContain("Enter your email in Step 2 to unlock");
    expect(unlockedHtml).not.toMatch(/id="vcg-email"[^>]*disabled/);
    expect(unlockedHtml).not.toMatch(/id="vcg-consent"[^>]*disabled/);
    expect(unlockedHtml).not.toMatch(/id="vcg-consent"[^>]*checked/);
  });

  it("lists the Easy Video Calls for Grandma card on FreeDownloads", () => {
    const html = renderPage(React.createElement(FreeDownloads));
    expect(html).toContain("Easy Video Calls for Grandma: Free Large-Print Sheet");
    expect(html).toContain('href="/free-downloads/video-calls-grandma"');
  });
});