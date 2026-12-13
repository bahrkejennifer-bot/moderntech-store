export const HANDOUT_CONSENT = "Enter your email to get the free guide. You'll also get The Edit, our weekly tech picks. Unsubscribe anytime.";
export const HANDOUT_SOURCE = "/free-downloads/holiday-scam-iphone-parents";
export const HANDOUT_FREEBIE = "holiday-scam-iphone-parents";
export const HANDOUT_FILENAME = "Dont_Unwrap_a_Scam_iPhone_Checklist.pdf";
export const HMAC_DOMAIN = "holiday-scam-iphone-parents:";
export const LINK_TTL_SECONDS = 3600;

export function signupInput(value: unknown) {
  if (!value || typeof value !== "object") return null;
  const input = value as Record<string, unknown>;
  if (typeof input.email !== "string" || (input.name !== undefined && typeof input.name !== "string")) return null;
  const email = input.email.trim().toLowerCase();
  if (email.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  if (typeof input.name === "string" && input.name.trim().length > 100) return null;
  return {
    email,
    name: typeof input.name === "string" ? input.name.trim() || null : null,
    source_page: HANDOUT_SOURCE,
    freebie: HANDOUT_FREEBIE,
  };
}

const encoder = new TextEncoder();
const hex = (bytes: ArrayBuffer) => Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");

async function signingKey(secret: string) {
  return crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

export async function issueToken(secret: string, now = Date.now()) {
  const expires = Math.floor(now / 1000) + LINK_TTL_SECONDS;
  const body = `${expires}.${crypto.randomUUID()}`;
  const signature = await crypto.subtle.sign("HMAC", await signingKey(secret), encoder.encode(`${HMAC_DOMAIN}${body}`));
  return { token: `${body}.${hex(signature)}`, expiresAt: new Date(expires * 1000).toISOString() };
}

export async function validToken(token: string, secret: string, now = Date.now()) {
  const match = /^(\d{10})\.([0-9a-f-]{36})\.([0-9a-f]{64})$/.exec(token);
  if (!match) return false;
  const expires = Number(match[1]);
  const current = Math.floor(now / 1000);
  if (expires <= current || expires > current + LINK_TTL_SECONDS) return false;
  const bytes = new Uint8Array(match[3].match(/../g)?.map((v) => parseInt(v, 16)) ?? []);
  return crypto.subtle.verify("HMAC", await signingKey(secret), bytes, encoder.encode(`${HMAC_DOMAIN}${match[1]}.${match[2]}`));
}

// Structural client type keeps tests isolated from real subscriber data.
// deno-lint-ignore no-explicit-any
export function createHandoutHandler(deps: { client: any; secret: string; functionUrl: string;
  readPdf: () => Promise<Uint8Array>; cors: Record<string, string> }) {
  const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), {
    status,
    headers: { ...deps.cors, "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

  return async (req: Request): Promise<Response> => {
    if (req.method === "OPTIONS") return new Response("ok", { headers: deps.cors });
    try {
      if (req.method === "GET") {
        const token = new URL(req.url).searchParams.get("token") ?? "";
        if (!await validToken(token, deps.secret)) {
          return json({ error: "This download link is invalid or expired. Please enter your email on the handout page for a new link." }, 403);
        }
        const pdf = await deps.readPdf();
        return new Response(pdf as BodyInit, {
          headers: {
            ...deps.cors,
            "Content-Type": "application/pdf",
            "Content-Disposition": `inline; filename="${HANDOUT_FILENAME}"`,
            "Cache-Control": "private, no-store",
            "X-Content-Type-Options": "nosniff",
          },
        });
      }

      if (req.method !== "POST") return json({ error: "Method not allowed." }, 405);
      let body: unknown;
      try {
        body = await req.json();
      } catch {
        return json({ error: "Please enter a valid email address." }, 400);
      }
      const parsed = signupInput(body);
      if (!parsed) return json({ error: "Please enter a valid email address and a first name under 100 characters." }, 400);

      const { data: suppressed, error: suppressionError } = await deps.client
        .from("suppressed_emails")
        .select("email")
        .eq("email", parsed.email)
        .limit(1)
        .maybeSingle();
      if (suppressionError) return json({ error: "Could not save your email. Please try again." }, 503);

      const { data: existing, error: lookupError } = await deps.client
        .from("subscribers")
        .select("consent, consent_text")
        .eq("email", parsed.email)
        .limit(1)
        .maybeSingle();
      if (lookupError) return json({ error: "Could not save your email. Please try again." }, 503);

      const alreadyConsented = existing?.consent === true;
      const consent = suppressed ? alreadyConsented : true;
      const consent_text = suppressed
        ? (existing?.consent_text ?? null)
        : (alreadyConsented ? existing.consent_text : HANDOUT_CONSENT);

      const row = {
        email: parsed.email,
        name: parsed.name,
        source_page: parsed.source_page,
        freebie: parsed.freebie,
        subscribe_clicked: false,
        consent,
        consent_text,
      };
      const { error } = await deps.client.from("subscribers").upsert(row, { onConflict: "email" });
      if (error) return json({ error: "Could not save your email. Please try again." }, 503);

      const { error: tokenInsertError } = await deps.client.from("email_unsubscribe_tokens").upsert(
        { email: row.email, token: crypto.randomUUID() },
        { onConflict: "email", ignoreDuplicates: true },
      );
      if (tokenInsertError) console.error("Unsubscribe token could not be saved.");

      const { token, expiresAt } = await issueToken(deps.secret);
      const url = new URL(deps.functionUrl);
      url.searchParams.set("token", token);
      return json({ downloadUrl: url.toString(), expiresAt });
    } catch {
      return json({ error: "Your checklist is temporarily unavailable. Please try again." }, 503);
    }
  };
}
