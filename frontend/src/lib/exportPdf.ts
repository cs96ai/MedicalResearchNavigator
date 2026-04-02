import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type {
  Investigation,
  GraphData,
  ExportBrief,
} from "@/types";

// ── Color palette (matches the app's dark theme accent tones) ────────
const ACCENT = [99, 102, 241] as const;       // indigo #6366f1
const SUCCESS = [34, 197, 94] as const;        // green  #22c55e
const DANGER = [239, 68, 68] as const;         // red    #ef4444
const WARNING = [245, 158, 11] as const;       // amber  #f59e0b
const TEXT_PRIMARY = [30, 30, 40] as const;
const TEXT_SECONDARY = [100, 100, 120] as const;
const TEXT_MUTED = [140, 140, 160] as const;
const BG_LIGHT = [245, 245, 250] as const;
const BORDER = [220, 220, 230] as const;

type RGB = readonly [number, number, number];

function setColor(doc: jsPDF, color: RGB) {
  doc.setTextColor(color[0], color[1], color[2]);
}

function drawHorizontalRule(doc: jsPDF, y: number): number {
  doc.setDrawColor(BORDER[0], BORDER[1], BORDER[2]);
  doc.setLineWidth(0.3);
  doc.line(20, y, 190, y);
  return y + 4;
}

function checkPageBreak(doc: jsPDF, y: number, needed: number): number {
  if (y + needed > 275) {
    doc.addPage();
    return 20;
  }
  return y;
}

function sectionHeading(doc: jsPDF, y: number, title: string, color: RGB = ACCENT): number {
  y = checkPageBreak(doc, y, 15);
  doc.setFillColor(color[0], color[1], color[2]);
  doc.roundedRect(20, y - 1, 3, 8, 1, 1, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  setColor(doc, TEXT_PRIMARY);
  doc.text(title, 26, y + 5);
  return y + 12;
}

function confidenceLabel(confidence: number): string {
  return `${Math.round(confidence * 100)}%`;
}

function evidenceTypeLabel(type: string): string {
  return type
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function effortLabel(effort: string): string {
  return effort.charAt(0).toUpperCase() + effort.slice(1);
}

// ── Main export function ─────────────────────────────────────────────
export async function generateInvestigationPdf(
  investigation: Investigation,
  graphData: GraphData,
  brief: ExportBrief
) {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  let y = 20;

  // ── Title block ────────────────────────────────────────────────────
  doc.setFillColor(ACCENT[0], ACCENT[1], ACCENT[2]);
  doc.roundedRect(15, 12, 180, 28, 3, 3, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(255, 255, 255);
  doc.text("Hypothesis Navigator", 20, 24);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(220, 220, 255);
  doc.text("Investigation Brief", 20, 30);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(255, 255, 255);
  const titleLines = doc.splitTextToSize(investigation.question, 160);
  doc.text(titleLines, 20, 36);

  y = 48;

  // ── Investigation metadata ─────────────────────────────────────────
  doc.setFillColor(BG_LIGHT[0], BG_LIGHT[1], BG_LIGHT[2]);
  doc.roundedRect(15, y, 180, 18, 2, 2, "F");
  doc.setDrawColor(BORDER[0], BORDER[1], BORDER[2]);
  doc.roundedRect(15, y, 180, 18, 2, 2, "S");

  const metaY = y + 6;
  doc.setFontSize(7);
  doc.setFont("helvetica", "bold");
  setColor(doc, TEXT_MUTED);
  doc.text("DISEASE", 20, metaY);
  doc.text("CONTEXT", 60, metaY);
  doc.text("THERAPY", 105, metaY);
  doc.text("TEMPLATE", 150, metaY);

  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  setColor(doc, TEXT_PRIMARY);
  doc.text(investigation.disease || "—", 20, metaY + 6);
  doc.text(investigation.context || "—", 60, metaY + 6);
  doc.text(investigation.therapy || "—", 105, metaY + 6);
  doc.text(investigation.template.replace("_", " "), 150, metaY + 6);

  y += 24;

  // ── Summary ────────────────────────────────────────────────────────
  y = sectionHeading(doc, y, "Summary");
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  setColor(doc, TEXT_SECONDARY);
  const summaryLines = doc.splitTextToSize(brief.summary, 165);
  doc.text(summaryLines, 22, y);
  y += summaryLines.length * 4.5 + 4;

  // ── Key findings row ───────────────────────────────────────────────
  y = checkPageBreak(doc, y, 22);
  doc.setFillColor(BG_LIGHT[0], BG_LIGHT[1], BG_LIGHT[2]);
  doc.roundedRect(15, y, 56, 18, 2, 2, "F");
  doc.roundedRect(73, y, 56, 18, 2, 2, "F");
  doc.roundedRect(131, y, 64, 18, 2, 2, "F");

  // Mechanisms count
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  setColor(doc, ACCENT);
  doc.text(String(investigation.mechanism_count), 22, y + 10);
  doc.setFontSize(7);
  setColor(doc, TEXT_MUTED);
  doc.text("MECHANISM FAMILIES", 22, y + 15);

  // Strongest support
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  setColor(doc, SUCCESS);
  const strongestText = investigation.strongest_support.join(", ");
  const strongestLines = doc.splitTextToSize(strongestText, 48);
  doc.text(strongestLines, 78, y + 8);
  doc.setFontSize(7);
  setColor(doc, TEXT_MUTED);
  doc.text("STRONGEST SUPPORT", 78, y + 15);

  // Highest conflict
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  setColor(doc, DANGER);
  const conflictLines = doc.splitTextToSize(investigation.highest_conflict || "None", 56);
  doc.text(conflictLines, 136, y + 8);
  doc.setFontSize(7);
  setColor(doc, TEXT_MUTED);
  doc.text("KEY CONFLICT", 136, y + 15);

  y += 24;
  y = drawHorizontalRule(doc, y);

  // ── Top Mechanisms ─────────────────────────────────────────────────
  y = sectionHeading(doc, y, `Top Mechanisms (${brief.top_mechanisms.length})`);

  const mechCols = 3;
  const mechColWidth = 55;
  brief.top_mechanisms.forEach((m, i) => {
    const col = i % mechCols;
    const row = Math.floor(i / mechCols);
    const mx = 22 + col * mechColWidth;
    const my = y + row * 7;

    doc.setFillColor(ACCENT[0], ACCENT[1], ACCENT[2]);
    doc.circle(mx, my + 1.5, 1.2, "F");
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    setColor(doc, TEXT_PRIMARY);
    doc.text(m, mx + 3, my + 2.5);
  });

  y += Math.ceil(brief.top_mechanisms.length / mechCols) * 7 + 4;
  y = drawHorizontalRule(doc, y);

  // ── Knowledge Graph Summary ────────────────────────────────────────
  y = sectionHeading(doc, y, "Knowledge Graph Overview");

  // Nodes table
  y = checkPageBreak(doc, y, 40);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  setColor(doc, TEXT_MUTED);
  doc.text("NODES", 22, y);
  y += 3;

  autoTable(doc, {
    startY: y,
    margin: { left: 20, right: 20 },
    head: [["Node", "Cluster", "Papers", "Conflicts", "Best Evidence"]],
    body: graphData.nodes.map((n) => [
      n.label,
      n.cluster,
      String(n.paper_count),
      n.contradiction_count > 0 ? String(n.contradiction_count) : "-",
      evidenceTypeLabel(n.best_evidence_type),
    ]),
    styles: { fontSize: 7, cellPadding: 2, textColor: [...TEXT_PRIMARY] as [number, number, number] },
    headStyles: {
      fillColor: [...ACCENT] as [number, number, number],
      textColor: [255, 255, 255] as [number, number, number],
      fontStyle: "bold",
      fontSize: 7,
    },
    alternateRowStyles: { fillColor: [248, 248, 252] as [number, number, number] },
    columnStyles: {
      0: { fontStyle: "bold", cellWidth: 40 },
      1: { cellWidth: 35 },
      2: { cellWidth: 18, halign: "center" },
      3: { cellWidth: 20, halign: "center" },
      4: { cellWidth: 30 },
    },
  });

  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6;

  // Edges table
  y = checkPageBreak(doc, y, 40);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  setColor(doc, TEXT_MUTED);
  doc.text("EDGES (RELATIONSHIPS)", 22, y);
  y += 3;

  autoTable(doc, {
    startY: y,
    margin: { left: 20, right: 20 },
    head: [["Source", "Target", "Relationship", "Conf.", "Papers"]],
    body: graphData.edges.map((e) => {
      const srcNode = graphData.nodes.find((n) => n.id === e.source);
      const tgtNode = graphData.nodes.find((n) => n.id === e.target);
      return [
        srcNode?.label || e.source,
        tgtNode?.label || e.target,
        e.label,
        confidenceLabel(e.confidence),
        String(e.evidence_count),
      ];
    }),
    styles: { fontSize: 7, cellPadding: 2, textColor: [...TEXT_PRIMARY] as [number, number, number] },
    headStyles: {
      fillColor: [...ACCENT] as [number, number, number],
      textColor: [255, 255, 255] as [number, number, number],
      fontStyle: "bold",
      fontSize: 7,
    },
    alternateRowStyles: { fillColor: [248, 248, 252] as [number, number, number] },
    columnStyles: {
      0: { fontStyle: "bold", cellWidth: 35 },
      1: { fontStyle: "bold", cellWidth: 35 },
      2: { cellWidth: 45 },
      3: { cellWidth: 18, halign: "center" },
      4: { cellWidth: 18, halign: "center" },
    },
  });

  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6;
  y = drawHorizontalRule(doc, y);

  // ── Strongest Evidence ─────────────────────────────────────────────
  y = sectionHeading(doc, y, "Strongest Evidence", SUCCESS);

  for (const ev of brief.strongest_evidence) {
    y = checkPageBreak(doc, y, 30);

    // Card background
    doc.setFillColor(BG_LIGHT[0], BG_LIGHT[1], BG_LIGHT[2]);
    doc.setDrawColor(BORDER[0], BORDER[1], BORDER[2]);

    // Calculate card height based on content
    doc.setFontSize(8);
    const claimLines = doc.splitTextToSize(ev.claim, 140);
    const citationCount = ev.citations.length;
    const cardHeight = 12 + claimLines.length * 3.5 + (citationCount > 0 ? citationCount * 3.5 + 5 : 0);

    y = checkPageBreak(doc, y, cardHeight + 4);
    doc.roundedRect(20, y, 170, cardHeight, 2, 2, "FD");

    let cy = y + 5;

    // Confidence badge + evidence type
    const confText = confidenceLabel(ev.confidence);
    const confColor = ev.confidence >= 0.9 ? SUCCESS : ev.confidence >= 0.7 ? WARNING : DANGER;
    doc.setFillColor(confColor[0], confColor[1], confColor[2]);
    doc.roundedRect(22, cy - 3, 12, 5, 1, 1, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7);
    doc.setTextColor(255, 255, 255);
    doc.text(confText, 24, cy);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    setColor(doc, TEXT_MUTED);
    doc.text(evidenceTypeLabel(ev.evidence_type), 36, cy);

    if (ev.tags.length > 0) {
      doc.text(ev.tags.join(" · "), 80, cy);
    }

    cy += 5;

    // Claim text
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    setColor(doc, TEXT_PRIMARY);
    doc.text(claimLines, 24, cy);
    cy += claimLines.length * 3.5 + 2;

    // Citations
    if (ev.citations.length > 0) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(6);
      setColor(doc, TEXT_MUTED);
      doc.text("CITATIONS:", 24, cy);
      cy += 3;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(6);
      setColor(doc, TEXT_SECONDARY);
      for (const cit of ev.citations) {
        const citText = `${cit.id} — ${cit.title}`;
        const citLines = doc.splitTextToSize(citText, 155);
        doc.text(citLines, 26, cy);
        cy += citLines.length * 2.8;
      }
    }

    y += cardHeight + 3;
  }

  y = drawHorizontalRule(doc, y + 2);

  // ── Contradictions ─────────────────────────────────────────────────
  y = sectionHeading(doc, y, `Key Contradictions (${brief.contradictions.length})`, DANGER);

  for (const c of brief.contradictions) {
    y = checkPageBreak(doc, y, 35);

    doc.setFillColor(255, 245, 245);
    doc.setDrawColor(DANGER[0], DANGER[1], DANGER[2]);
    doc.setLineWidth(0.2);

    const claimALines = doc.splitTextToSize(c.claim_a, 145);
    const claimBLines = doc.splitTextToSize(c.claim_b, 145);
    const reasonLines = doc.splitTextToSize(c.reason, 145);
    const cardH = 8 + claimALines.length * 3.5 + claimBLines.length * 3.5 + reasonLines.length * 3.5 + 8;

    y = checkPageBreak(doc, y, cardH + 4);
    doc.roundedRect(20, y, 170, cardH, 2, 2, "FD");

    let cy = y + 5;

    // Claim A
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7);
    setColor(doc, SUCCESS);
    doc.text("CLAIM A:", 24, cy);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    setColor(doc, TEXT_PRIMARY);
    cy += 4;
    doc.text(claimALines, 24, cy);
    cy += claimALines.length * 3.5 + 2;

    // Claim B
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7);
    setColor(doc, DANGER);
    doc.text("CLAIM B:", 24, cy);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    setColor(doc, TEXT_PRIMARY);
    cy += 4;
    doc.text(claimBLines, 24, cy);
    cy += claimBLines.length * 3.5 + 2;

    // Reason
    doc.setFont("helvetica", "italic");
    doc.setFontSize(7);
    setColor(doc, TEXT_SECONDARY);
    doc.text(reasonLines, 24, cy);

    y += cardH + 3;
  }

  y = drawHorizontalRule(doc, y + 2);

  // ── Recommended Experiments ────────────────────────────────────────
  y = sectionHeading(doc, y, "Recommended Experiments");

  for (let i = 0; i < brief.next_experiments.length; i++) {
    const exp = brief.next_experiments[i];
    y = checkPageBreak(doc, y, 28);

    const titleLines = doc.splitTextToSize(exp.title, 130);
    const resolvesLines = doc.splitTextToSize(exp.resolves, 145);
    const rationaleLines = doc.splitTextToSize(exp.rationale, 145);
    const cardH = 10 + titleLines.length * 4 + resolvesLines.length * 3.5 + rationaleLines.length * 3 + 6;

    y = checkPageBreak(doc, y, cardH + 4);
    doc.setFillColor(BG_LIGHT[0], BG_LIGHT[1], BG_LIGHT[2]);
    doc.setDrawColor(BORDER[0], BORDER[1], BORDER[2]);
    doc.setLineWidth(0.2);
    doc.roundedRect(20, y, 170, cardH, 2, 2, "FD");

    let cy = y + 5;

    // Number badge
    doc.setFillColor(ACCENT[0], ACCENT[1], ACCENT[2]);
    doc.circle(25, cy, 3, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(255, 255, 255);
    doc.text(String(i + 1), 24, cy + 1.5);

    // Title
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    setColor(doc, TEXT_PRIMARY);
    doc.text(titleLines, 31, cy + 1);
    cy += titleLines.length * 4 + 2;

    // Effort badge
    const effortColor = exp.effort === "low" ? SUCCESS : exp.effort === "medium" ? WARNING : DANGER;
    doc.setFillColor(effortColor[0], effortColor[1], effortColor[2]);
    doc.roundedRect(31, cy - 3, 18, 5, 1, 1, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.5);
    doc.setTextColor(255, 255, 255);
    doc.text(`${effortLabel(exp.effort)} Effort`, 33, cy);
    cy += 4;

    // Resolves
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    setColor(doc, TEXT_SECONDARY);
    doc.text(resolvesLines, 24, cy);
    cy += resolvesLines.length * 3.5 + 2;

    // Rationale
    doc.setFont("helvetica", "italic");
    doc.setFontSize(7);
    setColor(doc, TEXT_MUTED);
    doc.text(rationaleLines, 24, cy);

    y += cardH + 3;
  }

  // ── Footer ─────────────────────────────────────────────────────────
  const pageCount = doc.getNumberOfPages();
  for (let p = 1; p <= pageCount; p++) {
    doc.setPage(p);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.5);
    setColor(doc, TEXT_MUTED);
    doc.text(
      `Generated by Hypothesis Navigator — ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC`,
      20,
      288
    );
    doc.text(`Page ${p} of ${pageCount}`, 175, 288);
  }

  // ── Save ───────────────────────────────────────────────────────────
  doc.save(`investigation-brief-${investigation.id}.pdf`);
}
