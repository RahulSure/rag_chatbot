/**
 * Turns the rendered pages of the Kundli report into a PDF on the reader's own
 * device. The browser lays the pages out (so Hindi conjuncts shape correctly),
 * html2canvas photographs each one at twice screen resolution, and jsPDF binds
 * them as A4 pages. Both libraries load only when a report is made.
 */

/** Inline SVG is redrawn without the page's stylesheet, so copy its computed paint onto it first. */
function inlineSvgPaint(doc: Document) {
  const props = ["fill", "stroke", "stroke-width", "stroke-dasharray", "opacity", "fill-opacity", "stroke-opacity",
    "font-family", "font-size", "font-weight", "text-anchor", "dominant-baseline"];
  doc.querySelectorAll("svg, svg *").forEach((el) => {
    const cs = doc.defaultView!.getComputedStyle(el);
    const style = props.map((p) => `${p}:${cs.getPropertyValue(p)}`).join(";");
    el.setAttribute("style", `${el.getAttribute("style") ?? ""};${style}`);
  });
}

export async function savePagesAsPdf(pages: HTMLElement[], filename: string): Promise<void> {
  const [{ jsPDF }, { default: html2canvas }] = await Promise.all([import("jspdf"), import("html2canvas")]);
  await document.fonts.ready;

  const pdf = new jsPDF({ unit: "pt", format: "a4", compress: true });
  const W = pdf.internal.pageSize.getWidth();
  const H = pdf.internal.pageSize.getHeight();

  for (let i = 0; i < pages.length; i++) {
    const canvas = await html2canvas(pages[i], {
      scale: 2,
      backgroundColor: "#fbf6ec",
      useCORS: true,
      logging: false,
      onclone: (doc) => inlineSvgPaint(doc),
    });
    if (i > 0) pdf.addPage();
    // a page that ran long is scaled down to fit, never cut
    const fit = Math.min(W / canvas.width, H / canvas.height);
    const w = canvas.width * fit;
    const h = canvas.height * fit;
    pdf.addImage(canvas.toDataURL("image/jpeg", 0.9), "JPEG", (W - w) / 2, 0, w, h, undefined, "FAST");
  }
  pdf.save(filename);
}

/** A safe filename from the person's name. */
export const reportFilename = (name: string) =>
  `Sadhak-Kundli-${(name || "Report").normalize("NFKD").replace(/[^\w-]+/g, "-").replace(/^-+|-+$/g, "") || "Report"}.pdf`;
