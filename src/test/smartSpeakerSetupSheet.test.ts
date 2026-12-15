import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  issueToken, validToken, signupInput, HANDOUT_BUCKET, HANDOUT_STORAGE_PATH, HANDOUT_FILENAME, HMAC_DOMAIN, LINK_TTL_SECONDS,
} from "../../supabase/functions/get-smart-speaker-setup-sheet/handout";
import { issueToken as issueGrandmaToken } from "../../supabase/functions/get-video-calls-grandma/handout";

const secret = "isolated-unit-test-signing-key-not-a-project-credential";

describe("smart speaker setup sheet handout", () => {
  it("uses its own private storage path, filename and token domain", () => {
    expect(HANDOUT_BUCKET).toBe("digital-products");
    expect(HANDOUT_STORAGE_PATH).toMatch(/^handouts\/smart-speaker-setup-sheet-[0-9a-f]{16}\.pdf$/);
    expect(HANDOUT_FILENAME).toBe("Smart_Speaker_Setup_Sheet.pdf");
    expect(HMAC_DOMAIN).toBe("smart-speaker-setup-sheet:");
    expect(LINK_TTL_SECONDS).toBe(3600);
  });
  it("tokens expire after one hour and grandma tokens do not unlock it", async () => {
    const now = Date.now();
    const { token } = await issueToken(secret, now);
    expect(await validToken(token, secret, now)).toBe(true);
    expect(await validToken(token, secret, now + 3601_000)).toBe(false);
    const other = await issueGrandmaToken(secret, now);
    expect(await validToken(other.token, secret, now)).toBe(false);
  });
  it("requires subscribe click and keeps newsletter off by default", () => {
    expect(signupInput({ email: "a@example.com", subscribeClicked: false })).toBeNull();
    const row = signupInput({ email: " A@Example.com ", subscribeClicked: true });
    expect(row).toMatchObject({ email: "a@example.com", newsletter: false, freebie: "smart-speaker-setup-sheet", source_page: "/free-downloads/smart-speaker-setup-sheet" });
  });
  it("page starts with the newsletter box unchecked and uses its own storage key", () => {
    const src = readFileSync("src/pages/SmartSpeakerSetupSheet.tsx", "utf8");
    expect(src).toContain("mt_smart_speaker_setup_sheet_subscribe_clicked");
    expect(src).toContain("useState(false)");
    expect(src).not.toMatch(/amazon|\u2014/i);
  });
});
