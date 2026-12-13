import fs from "node:fs";
import { createClient } from "npm:@supabase/supabase-js@2";
import { createHandoutHandler } from "./handout.ts";

void fs;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const url = Deno.env.get("SUPABASE_URL");
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

if (!url || !serviceKey) throw new Error("Missing server configuration");
const client = createClient(url, serviceKey);

// Public signup uses validated email rather than a login JWT; GET requires a signed token.
// The PDF is bundled through static_files, so production needs no storage upload.
Deno.serve(createHandoutHandler({
  client,
  secret: serviceKey,
  functionUrl: `${url}/functions/v1/get-holiday-scam-iphone-parents`,
  readPdf: () => Deno.readFile("./Dont_Unwrap_a_Scam_iPhone_Checklist.pdf"),
  cors: corsHeaders,
}));
