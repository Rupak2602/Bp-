let busy = false, saved = null, reload;

async function call(fn, body) {
  const res = await fetch(`${CONFIG.url}/functions/v1/${fn}`, {
    method: "POST", signal: AbortSignal.timeout(12000),
    headers: { "Content-Type": "application/json", apikey: CONFIG.key },
    body: JSON.stringify(body)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || "Request failed"), { status: res.status });
  return data;
}

function show(n) {
  document.body.dataset.z = zone(n); $("num").textContent = n; $("status").textContent = LABEL[zone(n)];
  document.querySelectorAll("#grid button").forEach(b => { b.classList.toggle("sel", +b.textContent === n); b.setAttribute("aria-pressed", +b.textContent === n); });
}

for (let n = 60; n <= 140; n++) {
  const b = document.createElement("button");
  b.textContent = n; b.className = zone(n);
  b.onclick = async () => {
    if (busy) return;
    busy = true; show(n); b.classList.add("busy");
    document.querySelectorAll("#grid button").forEach(x => x.disabled = true);
    try {
      const row = await call("admin-update", { reading: n });
      saved = row.reading; $("updated").textContent = "Last updated " + when(row.updated_at);
      toast(`✓ ${n} saved`); reload?.();
    } catch (e) {
      if (saved != null) show(saved); else { $("num").textContent = "–"; }
      toast("Not confirmed. Check the current reading and try again."); 
      reload?.();
    }
    busy = false; b.classList.remove("busy");
    document.querySelectorAll("#grid button").forEach(x => x.disabled = false);
  };
  $("grid").append(b);
}

reload = connect(row => { saved = row.reading; if (!busy) show(row.reading); });
