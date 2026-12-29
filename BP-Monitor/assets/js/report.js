function buildPDF(row, live) {
  const doc = new jspdf.jsPDF(), z = zone(row.reading);
  const rgb = { normal: [19,122,75], warning: [168,84,0], high: [185,45,50] }[z];
  const text = (s, y, size = 12, x = 20, style = "normal") => { doc.setFont("helvetica", style); doc.setFontSize(size); doc.text(s, x, y); };
  doc.setFillColor(16,41,43); doc.rect(0, 0, 210, 38, "F"); doc.setTextColor(255);
  text("Pulseline", 19, 24, 20, "bold"); text("Health monitoring report", 29);
  doc.setTextColor(16,41,43); text("Name: Rupak", 54, 14);
  doc.setFillColor(...rgb); doc.roundedRect(20, 64, 170, 62, 5, 5, "F"); doc.setTextColor(255);
  text(String(row.reading), 100, 72, 32, "bold"); text(LABEL[z].toUpperCase(), 116, 16, 32, "bold");
  doc.setTextColor(16,41,43);
  const d = new Date(row.updated_at), now = new Date();
  text(`Last updated date: ${d.toLocaleDateString("en-IN", { dateStyle: "long" })}`, 142);
  text(`Last updated time: ${d.toLocaleTimeString("en-IN")}`, 151);
  text(`Report generated: ${now.toLocaleString("en-IN")}`, 160);
  if (!live) text("Created while offline: a newer reading may exist.", 169);
  text("App categories: 60-89 Normal, 90-99 Warning, 100-140 High", 186, 11);
  text("Medical disclaimer", 204, 12, 20, "bold");
  text(doc.splitTextToSize("This value was selected manually by the admin and was not measured by a device. The categories are custom, not a medical diagnosis. A single number cannot establish blood pressure status, which requires systolic and diastolic readings. Consult a qualified doctor.", 170), 212, 11);
  return doc;
}

async function runReport(action, row, live) {
  const name = "Rupak_Health_Report.pdf";
  try {
    const doc = buildPDF(row, live);
    if (action === "share") {
      const file = new File([doc.output("blob")], name, { type: "application/pdf" });
      if (navigator.canShare?.({ files: [file] })) return await navigator.share({ files: [file], title: "Health report" });
      doc.save(name); return toast("Sharing isn't supported here, so the PDF was downloaded.");
    }
    doc.save(name); toast("✓ Report download started");
  } catch (e) {
    if (e.name !== "AbortError") toast("Couldn't create the report. Check your connection and reload.");
  }
}
