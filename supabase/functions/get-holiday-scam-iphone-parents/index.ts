import { createClient } from "npm:@supabase/supabase-js@2";
import { createHandoutHandler } from "./handout.ts";
import { PDF_BASE64 } from "./pdf-data.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const url = Deno.env.get("SUPABASE_URL");
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

if (!url || !serviceKey) throw new Error("Missing server configuration");
const client = createClient(url, serviceKey);

const readPdf = async () => Uint8Array.from(atob(PDF_BASE64), (character) => character.charCodeAt(0));

// Public signup uses validated email rather than a login JWT; GET requires a signed token.
// The embedded PDF needs neither a deployment file path nor a storage upload.
Deno.serve(createHandoutHandler({
  client,
  secret: serviceKey,
  functionUrl: `${url}/functions/v1/get-holiday-scam-iphone-parents`,
  readPdf,
  cors: corsHeaders,
}));
