const $ = id => document.getElementById(id);
const zone = n => n <= 89 ? "normal" : n <= 99 ? "warning" : "high";
const LABEL = { normal: "Normal", warning: "Warning", high: "High" };
const when = t => new Date(t).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "medium" });
let db, toastTimer;

function toast(text) {
  $("toast").textContent = text; $("toast").classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => $("toast").classList.remove("show"), 3500);
}

// Calls onRow for each new reading and keeps the connection badge honest.
function connect(onRow) {
  let subscribed = false, fresh = false, last = 0;
  const badge = () => {
    const ok = navigator.onLine && subscribed && fresh;
    const off = !navigator.onLine || !ok && last;
    $("live").textContent = ok ? "Live" : off ? "Offline" : "Connecting";
    $("live").className = "live " + (ok ? "on" : off ? "off" : "");
    document.body.classList.toggle("stale", !ok);
    if (last) $("updated").textContent = (ok ? "Last updated " : "Not live. Last received reading from ") + when(last);
  };
  const accept = row => {
    if (!row || row.reading == null) return;
    const t = Date.parse(row.updated_at);
    if (t <= last) return; // duplicate or older event
    last = t; onRow(row); badge();
  };
  const load = async () => {
    try {
      const { data, error } = await db.from("bp_readings").select("reading,updated_at").eq("id", 1)
        .abortSignal(AbortSignal.timeout(8000)).single();
      if (error) throw error;
      fresh = true; accept(data);
    } catch { fresh = false; }
    badge();
  };
  try { db = supabase.createClient(CONFIG.url, CONFIG.key); }
  catch { $("live").textContent = "Setup needed"; return; }
  db.channel("reading")
    .on("postgres_changes", { event: "UPDATE", schema: "public", table: "bp_readings" }, p => accept(p.new))
    .subscribe(status => { subscribed = status === "SUBSCRIBED"; if (subscribed) load(); badge(); });
  addEventListener("online", load); addEventListener("offline", () => { fresh = false; badge(); });
  document.addEventListener("visibilitychange", () => document.hidden || load());
  setInterval(load, 20000); // safety net for a missed event
  load(); return load;
}
