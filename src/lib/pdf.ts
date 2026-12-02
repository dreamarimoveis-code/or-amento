import { toast } from "sonner";
import type { Company, Quote } from "@/types";
import { CATEGORIAS } from "@/data/catalog";
import { calc, validUntil } from "@/lib/calc";
import { brDate, fmtQty, money, num } from "@/lib/format";

type RGB = [number, number, number];
const YEL: RGB = [255, 196, 0];
const BLK: RGB = [17, 17, 17];
const G7: RGB = [58, 58, 58];
const G5: RGB = [107, 107, 107];
const G1: RGB = [244, 244, 244];

/** Gera e baixa o PDF do orçamento (A4). As bibliotecas só carregam quando o usuário pede o PDF. */
export async function exportPdf(q: Quote, company: Company): Promise<boolean> {
  if (!q.items.length) {
    toast.error("Escolha pelo menos 1 serviço primeiro");
    return false;
  }
  try {
    const [{ default: JsPDF }, { default: autoTable }] = await Promise.all([import("jspdf"), import("jspdf-autotable")]);
    const doc = new JsPDF({ unit: "mm", format: "a4" });
    const W = 210, H = 297, M = 14, CW = W - M * 2;
    const c = calc(q);

    // ---- Cabeçalho ----
    doc.setFillColor(...BLK);
    doc.rect(0, 0, W, 36, "F");
    doc.setFillColor(...YEL);
    doc.rect(0, 36, W, 3, "F");
    doc.setFillColor(...BLK);
    for (let x = -4; x < W; x += 9) {
      doc.triangle(x, 39, x + 4.5, 39, x, 36, "F");
      doc.triangle(x + 4.5, 36, x + 9, 36, x + 4.5, 39, "F");
    }

    let tx = M;
    if (company.logo) {
      try {
        const pr = doc.getImageProperties(company.logo);
        let h = 24;
        let w = (pr.width / pr.height) * h;
        if (w > 36) {
          w = 36;
          h = (pr.height / pr.width) * w;
        }
        doc.setFillColor(255, 255, 255);
        doc.roundedRect(M, 6, w + 4, h + 4, 2, 2, "F");
        doc.addImage(company.logo, "PNG", M + 2, 8, w, h);
        tx = M + w + 10;
      } catch {
        /* logo inválida: ignora */
      }
    }
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(15);
    const nameLines: string[] = doc.splitTextToSize(company.name || "Seu nome / empresa", 88);
    doc.text(nameLines.slice(0, 2), tx, 14);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(200, 200, 200);
    const info = [company.doc && "CPF/CNPJ: " + company.doc, [company.phone, company.email].filter(Boolean).join("  |  "), company.addr].filter(Boolean) as string[];
    let iy = 14 + (Math.min(nameLines.length, 2) - 1) * 6 + 6;
    info.forEach((l) => {
      doc.text(doc.splitTextToSize(l, 92)[0], tx, iy);
      iy += 4.2;
    });

    doc.setFont("helvetica", "bold");
    doc.setTextColor(...YEL);
    doc.setFontSize(24);
    doc.text("ORÇAMENTO", W - M, 17, { align: "right" });
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(11);
    doc.text("Nº " + (q.num || "—"), W - M, 24, { align: "right" });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(200, 200, 200);
    doc.text("Data: " + brDate(q.date), W - M, 29.5, { align: "right" });
    if (validUntil(q)) doc.text("Válido até: " + validUntil(q), W - M, 34, { align: "right" });

    // ---- Caixas cliente / obra ----
    let y = 47;
    const boxW = (CW - 6) / 2;
    const box = (x: number, title: string, lines: [string, string | undefined][]) => {
      doc.setFillColor(...BLK);
      doc.rect(x, y, boxW, 6.5, "F");
      doc.setTextColor(...YEL);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.text(title, x + 3, y + 4.5);
      doc.setFillColor(...G1);
      doc.rect(x, y + 6.5, boxW, 25, "F");
      let ly = y + 12;
      lines.forEach(([lab, val]) => {
        if (!val) return;
        doc.setFont("helvetica", "bold");
        doc.setFontSize(8);
        doc.setTextColor(...G5);
        doc.text(lab.toUpperCase(), x + 3, ly);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9.5);
        doc.setTextColor(...BLK);
        doc.text(doc.splitTextToSize(String(val), boxW - 6)[0], x + 3, ly + 4);
        ly += 9;
      });
    };
    box(M, "CLIENTE", [
      ["Nome", q.client.name || "—"],
      ["Telefone", q.client.phone],
      ["CPF/CNPJ · E-mail", [q.client.doc, q.client.email].filter(Boolean).join("  ·  ")],
    ]);
    box(M + boxW + 6, "LOCAL DA OBRA", [
      ["Endereço", q.obra.addr || "—"],
      ["Prazo de execução", q.prazo],
      ["Garantia", q.garantia],
    ]);
    y += 37.5;

    if (q.obra.desc) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.setTextColor(...G7);
      doc.text("DESCRIÇÃO DO SERVIÇO", M, y);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.5);
      doc.setTextColor(...BLK);
      const dl: string[] = doc.splitTextToSize(q.obra.desc, CW);
      doc.text(dl, M, y + 5);
      y += 5 + dl.length * 4.4 + 4;
    }

    // ---- Tabela de itens ----
    const body: any[] = [];
    let n = 0;
    (Object.keys(CATEGORIAS) as (keyof typeof CATEGORIAS)[]).forEach((cat) => {
      const list = q.items.filter((i) => i.cat === cat);
      if (!list.length) return;
      body.push([{ content: CATEGORIAS[cat].toUpperCase() + "   —   subtotal " + money(c.sums[cat]), colSpan: 6, styles: { fillColor: YEL, textColor: BLK, fontStyle: "bold", fontSize: 8.5 } }]);
      list.forEach((it) => {
        n++;
        body.push([n, it.nome || "—", it.un, fmtQty(it.qty), money(num(it.price)), money(num(it.qty) * num(it.price))]);
      });
    });
    autoTable(doc, {
      startY: y,
      margin: { left: M, right: M, top: 20, bottom: 20 },
      head: [["#", "Descrição", "Un.", "Qtd.", "Valor unit.", "Total"]],
      body,
      theme: "grid",
      styles: { font: "helvetica", fontSize: 9, cellPadding: 2.4, lineColor: [210, 210, 210], lineWidth: 0.2, textColor: BLK, valign: "middle" },
      headStyles: { fillColor: BLK, textColor: YEL, fontStyle: "bold" },
      alternateRowStyles: { fillColor: [250, 250, 250] },
      columnStyles: {
        0: { cellWidth: 9, halign: "center" },
        2: { cellWidth: 14, halign: "center" },
        3: { cellWidth: 20, halign: "right" },
        4: { cellWidth: 28, halign: "right" },
        5: { cellWidth: 30, halign: "right", fontStyle: "bold" },
      },
      didParseCell: (d) => {
        if (d.section === "head") d.cell.styles.halign = [3, 4, 5].includes(d.column.index) ? "right" : [0, 2].includes(d.column.index) ? "center" : "left";
      },
      rowPageBreak: "avoid",
    });
    y = (doc as any).lastAutoTable.finalY + 8;

    // ---- Resumo + pagamento ----
    const lines: [string, number][] = (
      [["Mão de obra", c.sums.mo], ["Materiais", c.sums.mat], ["Equipamentos e outros", c.sums.out]] as [string, number][]
    ).filter((l) => l[1] > 0);
    lines.push(["Subtotal", c.sub]);
    if (c.bdi) lines.push([`Lucro e despesas (${fmtQty(q.bdi)}%)`, c.bdi]);
    if (c.disc) lines.push([`Desconto${q.discType === "pct" ? " (" + fmtQty(q.disc) + "%)" : ""}`, -c.disc]);
    const payLines: string[] = [];
    if (c.entrada > 0) payLines.push(`Entrada (${fmtQty(q.entrada)}%): ${money(c.entrada)}`);
    if (c.resto > 0)
      payLines.push(c.parc > 1 ? `Restante: ${c.parc}x de ${money(c.valorParcela)}` : `${c.entrada > 0 ? "Restante" : "Pagamento"}: ${money(c.resto)} ${c.entrada > 0 ? "na conclusão da obra" : "à vista"}`);
    if (q.pagto) payLines.push("Formas aceitas: " + q.pagto);

    if (y + lines.length * 6 + 18 > H - 22) {
      doc.addPage();
      y = 24;
    }
    const sx = W - M - 82;
    let sy = y;
    doc.setFontSize(9.5);
    lines.forEach(([lab, val]) => {
      const bold = lab === "Subtotal";
      doc.setFont("helvetica", bold ? "bold" : "normal");
      doc.setTextColor(...(bold ? BLK : G7));
      doc.text(lab, sx, sy + 4);
      doc.text((val < 0 ? "- " : "") + money(Math.abs(val)), W - M, sy + 4, { align: "right" });
      doc.setDrawColor(210, 210, 210);
      doc.line(sx, sy + 6, W - M, sy + 6);
      sy += 6;
    });
    sy += 3;
    doc.setFillColor(...BLK);
    doc.rect(sx, sy, 82, 11, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(255, 255, 255);
    doc.text("TOTAL", sx + 3, sy + 7.2);
    doc.setFontSize(13);
    doc.setTextColor(...YEL);
    doc.text(money(c.total), W - M - 3, sy + 7.5, { align: "right" });

    let ly = y;
    if (payLines.length) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.setTextColor(...G7);
      doc.text("CONDIÇÕES DE PAGAMENTO", M, ly + 3);
      doc.setFillColor(...YEL);
      doc.rect(M, ly + 5, 20, 1, "F");
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.5);
      doc.setTextColor(...BLK);
      let py = ly + 11;
      payLines.forEach((t) => {
        const wl: string[] = doc.splitTextToSize(t, sx - M - 8);
        doc.text(wl, M, py);
        py += wl.length * 4.6;
      });
      ly = py;
    }
    y = Math.max(sy + 11, ly) + 9;

    // ---- Observações ----
    const notes: string[] = [];
    if (q.obs) notes.push(...String(q.obs).split(/\r?\n/).filter(Boolean));
    notes.push("Valores sujeitos a alteração caso haja mudança no escopo dos serviços.");
    if (num(q.validity)) notes.push(`Este orçamento é válido por ${num(q.validity)} dias a partir da data de emissão.`);
    const nl: string[] = notes.flatMap((t) => doc.splitTextToSize("• " + t, CW - 8) as string[]);
    const nh = nl.length * 4.4 + 12;
    if (y + nh + 38 > H - 18) {
      doc.addPage();
      y = 24;
    }
    doc.setFillColor(...G1);
    doc.rect(M, y, CW, nh, "F");
    doc.setFillColor(...YEL);
    doc.rect(M, y, 1.8, nh, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(...G7);
    doc.text("OBSERVAÇÕES", M + 5, y + 5.5);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(...BLK);
    doc.text(nl, M + 5, y + 10.5);
    y += nh + 22;

    // ---- Assinaturas ----
    if (y + 22 > H - 18) {
      doc.addPage();
      y = 40;
    }
    doc.setDrawColor(...BLK);
    doc.setLineWidth(0.3);
    const sw = (CW - 20) / 2;
    doc.line(M, y, M + sw, y);
    doc.line(M + sw + 20, y, W - M, y);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(...BLK);
    doc.text(company.name || "Prestador do serviço", M + sw / 2, y + 5, { align: "center", maxWidth: sw });
    doc.text(q.client.name || "Cliente", M + sw + 20 + sw / 2, y + 5, { align: "center", maxWidth: sw });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...G5);
    doc.text("Prestador do serviço", M + sw / 2, y + 9.5, { align: "center" });
    doc.text("De acordo — Cliente", M + sw + 20 + sw / 2, y + 9.5, { align: "center" });

    // ---- Cabeçalho reduzido (págs. 2+) e rodapé ----
    const pages = doc.getNumberOfPages();
    for (let p = 1; p <= pages; p++) {
      doc.setPage(p);
      if (p > 1) {
        doc.setFillColor(...BLK);
        doc.rect(0, 0, W, 12, "F");
        doc.setFillColor(...YEL);
        doc.rect(0, 12, W, 1.6, "F");
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10);
        doc.setTextColor(...YEL);
        doc.text("ORÇAMENTO Nº " + (q.num || "—"), M, 8);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8.5);
        doc.setTextColor(210, 210, 210);
        doc.text((q.client.name ? q.client.name + "  ·  " : "") + brDate(q.date), W - M, 8, { align: "right" });
      }
      doc.setDrawColor(...YEL);
      doc.setLineWidth(0.8);
      doc.line(M, H - 14, W - M, H - 14);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(...G5);
      doc.text(company.foot || [company.name, company.phone].filter(Boolean).join("  ·  ") || "Orçamento feito com Orça mais", M, H - 9);
      doc.text(`Página ${p} de ${pages}`, W - M, H - 9, { align: "right" });
    }

    const slug = (q.client.name || "cliente").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "").toLowerCase();
    doc.save(`orcamento-${q.num || "0000"}-${slug}.pdf`);
    toast.success("PDF pronto! Veja na pasta de downloads.");
    return true;
  } catch (e) {
    console.error(e);
    toast.error("Não consegui gerar o PDF. Verifique a internet e tente de novo.");
    return false;
  }
}
