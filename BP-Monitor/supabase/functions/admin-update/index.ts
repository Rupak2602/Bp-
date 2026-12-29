import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const cors = {
  "Access-Control-Allow-Origin": Deno.env.get("ALLOWED_ORIGIN") ?? "*",
  "Access-Control-Allow-Headers": "content-type, apikey",
};
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: cors });
Deno.serve(async req => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply({ error: "Method not allowed" }, 405);
  const reading = (await req.json().catch(() => null))?.reading;
  if (!Number.isInteger(reading) || reading < 60 || reading > 140) return reply({ error: "Reading must be a whole number from 60 to 140" }, 400);

  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data, error } = await db.from("bp_readings").update({ reading, updated_at: new Date().toISOString() })
    .eq("id", 1).select("reading,updated_at").single();
  return error ? reply({ error: "Update failed" }, 500) : reply(data);
});
