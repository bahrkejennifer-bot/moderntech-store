import { describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import {
  createHandoutHandler,
  HANDOUT_CONSENT,
  HANDOUT_FILENAME,
  issueToken,
  validToken,
  signupInput,
} from "../../supabase/functions/get-new-phone-7-settings/handout";
import { PDF_BASE64 } from "../../supabase/functions/get-new-phone-7-settings/pdf-data";

const secret = "isolated-unit-test-signing-key-not-a-project-credential";
const functionUrl = "https://example.com/functions/v1/get-new-phone-7-settings";
const PDF_BYTE_LENGTH = 394049;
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

describe("new phone settings sheet signup", () => {
  it("upserts the required consent fields and creates an unsubscribe token", async () => {
    const h = harness();
    const res = await h.handler(submit({ email: " Family@Example.com ", name: " Pat " }));
    expect(res.status).toBe(200);
    expect(h.client.from.mock.calls[0][0]).toBe("suppressed_emails");
    expect(h.upsert).toHaveBeenCalledWith(
      {
        email: "family@example.com",
        name: "Pat",
        source_page: "/free-downloads/new-phone-7-settings",
        freebie: "new-phone-7-settings",
        subscribe_clicked: false,
        consent: true,
        consent_text: "Enter your email to get the free sheet. You'll also get The Weekly Edit, our weekly tech picks from Modern Tech. Unsubscribe anytime.",
      },
      { onConflict: "email" },
    );
    expect(HANDOUT_CONSENT).toBe("Enter your email to get the free sheet. You'll also get The Weekly Edit, our weekly tech picks from Modern Tech. Unsubscribe anytime.");
    expect(h.tokenUpsert).toHaveBeenCalledWith(
      { email: "family@example.com", token: expect.any(String) },
      { onConflict: "email", ignoreDuplicates: true },
    );
  });

  it("records this page’s exact consent text for a repeat consenting subscriber", async () => {
    const existingText = "Existing owner-approved consent text.";
    const h = harness({ existing: { consent: true, consent_text: existingText } });
    expect((await h.handler(submit())).status).toBe(200);
    expect(h.rows.get("family@example.com")).toMatchObject({ consent: true, consent_text: HANDOUT_CONSENT });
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
    const source = readFileSync("supabase/functions/get-new-phone-7-settings/handout.ts", "utf8");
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
    expect(createHash("sha256").update(pdf).digest("hex")).toBe("312fe6e3546e4da633b94eceef6107e0cd22b7761581a68a8131c429b792bdc6");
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


describe("new phone settings download security", () => {
  it("rejects invalid email and oversized names without writing subscriber data", async () => {
    const h = harness();
    for (const input of [{ email: "invalid" }, { email: "family@example.com", name: "x".repeat(101) }]) {
      expect(signupInput(input)).toBeNull();
      expect((await h.handler(submit(input))).status).toBe(400);
    }
    expect(h.upsert).not.toHaveBeenCalled();
  });

  it("rejects expired, tampered, and other handout tokens", async () => {
    const now = Date.now();
    const { token } = await issueToken(secret, now);
    expect(await validToken(token, secret, now)).toBe(true);
    expect(await validToken(token, secret, now + 3600_000)).toBe(false);
    expect(await validToken(token.slice(0, -1) + (token.endsWith("0") ? "1" : "0"), secret, now)).toBe(false);
    const { issueToken: holidayToken } = await import("../../supabase/functions/get-holiday-scam-iphone-parents/handout");
    expect(await validToken((await holidayToken(secret, now)).token, secret, now)).toBe(false);
  });

  it("refuses to unlock if saving the subscriber fails", async () => {
    const h = harness();
    h.upsert.mockImplementationOnce(async () => ({ error: { message: "isolated failure" } } as never));
    const response = await h.handler(submit());
    expect(response.status).toBe(503);
    expect(await response.json()).not.toHaveProperty("downloadUrl");
  });
});
