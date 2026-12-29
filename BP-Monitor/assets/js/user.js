let current = null, swap;
const COLORS = { normal: "#137a4b", warning: "#a85400", high: "#b92d32" };

// Dial: one tick per reading, 60 to 140
for (let n = 60; n <= 140; n++) {
  const l = document.createElementNS("http://www.w3.org/2000/svg", "line");
  Object.entries({ x1: 150, x2: 150, y1: 8, y2: 24, stroke: COLORS[zone(n)], transform: `rotate(${-135 + (n - 60) * 270 / 80} 150 150)` })
    .forEach(([k, v]) => l.setAttribute(k, v));
  l.id = "t" + n; $("ticks").append(l);
}

connect(row => {
  const changed = current?.reading !== row.reading;
  current = row;
  if (!changed) return;
  clearTimeout(swap);
  $("num").classList.remove("enter"); $("num").classList.add("leave");
  swap = setTimeout(() => {
    const n = row.reading, z = zone(n);
    document.body.dataset.z = z;
    $("num").textContent = n; $("status").textContent = LABEL[z];
    $("msg").textContent = `Your reading is in your selected ${z === "high" ? "high" : z} range.`;
    for (const el of [$("num"), $("status")]) { el.classList.remove("leave", "enter"); void el.offsetWidth; el.classList.add("enter"); }
    document.querySelector("line.cur")?.classList.remove("cur");
    $("t" + n).classList.add("cur");
    navigator.vibrate?.(30);
  }, 250);
});

const menu = open => { $("menu").hidden = !open; $("dots").setAttribute("aria-expanded", open); };
$("dots").onclick = e => { e.stopPropagation(); menu($("menu").hidden); };
document.addEventListener("click", e => $("menu").contains(e.target) || menu(false));
document.addEventListener("keydown", e => e.key === "Escape" && menu(false));
$("menu").onclick = e => {
  const action = e.target.dataset.a; if (!action) return;
  menu(false);
  if (action === "about") return $("about").showModal();
  if (!current) return toast("No reading yet. Try again once one arrives.");
  runReport(action, current, !document.body.classList.contains("stale"));
};
