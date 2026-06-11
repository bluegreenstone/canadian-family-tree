import { jsPDF } from 'jspdf';
import { toCanvas } from 'html-to-image';

const PAGE_W = 612; // US Letter portrait, pt
const PAGE_H = 792;
const MARGIN = 36;
const CONTENT_W = PAGE_W - MARGIN * 2; // 540
const TITLE_BLOCK_H = 52;
const FOOTER_H = 18;
/** On-screen body text is ~12px; below this printed size we paginate instead of shrinking. */
const MIN_LEGIBLE_PT = 7;
const BASE_FONT_PX = 12;

function sliceToPng(master: HTMLCanvasElement, topPx: number, bottomPx: number): string {
  const sy = Math.max(0, Math.round(topPx));
  const sh = Math.min(master.height, Math.round(bottomPx)) - sy;
  const slice = document.createElement('canvas');
  slice.width = master.width;
  slice.height = sh;
  slice.getContext('2d')!.drawImage(master, 0, sy, master.width, sh, 0, 0, master.width, sh);
  return slice.toDataURL('image/png');
}

function drawTitleBlock(pdf: jsPDF) {
  pdf.setFont('times', 'bold');
  pdf.setFontSize(16);
  pdf.setTextColor(31, 36, 48);
  pdf.text('Direct Lineage Family Tree', PAGE_W / 2, MARGIN + 14, { align: 'center' });
  pdf.setFont('times', 'normal');
  pdf.setFontSize(10.5);
  pdf.setTextColor(105, 112, 125);
  const date = new Date().toISOString().slice(0, 10);
  pdf.text(`Canadian Citizenship by Descent — prepared ${date}`, PAGE_W / 2, MARGIN + 30, {
    align: 'center',
  });
}

function drawFooter(pdf: jsPDF, page: number, total: number) {
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(9);
  pdf.setTextColor(140, 146, 158);
  pdf.text(`Page ${page} of ${total}`, PAGE_W / 2, PAGE_H - MARGIN + 14, { align: 'center' });
}

/**
 * Renders the tree element to a US Letter PDF, entirely client-side.
 * Fits the whole tree on one page when still legible; otherwise paginates,
 * cutting only in the gaps between generation rows.
 */
export async function exportTreePdf(treeEl: HTMLElement): Promise<void> {
  treeEl.classList.add('exporting');
  try {
    await document.fonts.ready;

    const cssW = treeEl.offsetWidth;
    const cssH = treeEl.offsetHeight;
    const pixelRatio = Math.min(3, Math.max(2, 1600 / cssW));
    // style.margin override: html-to-image keeps the node's computed
    // `margin: 0 auto` on the cloned root, which shifts the content right
    // inside the canvas and clips it. Zero it out for the capture.
    const options = { pixelRatio, backgroundColor: '#ffffff', style: { margin: '0' } };

    // Capture twice and keep the second: Safari's first foreignObject
    // rasterization can come back blank (html-to-image #199).
    await toCanvas(treeEl, options);
    const master = await toCanvas(treeEl, options);
    // html-to-image may round canvas dimensions — use the actual ratio.
    const ratio = master.width / cssW;

    // Row offsets in CSS px relative to the tree element (measured while the
    // 'exporting' class is applied, so geometry matches the capture).
    const treeRect = treeEl.getBoundingClientRect();
    const rows = Array.from(treeEl.querySelectorAll<HTMLElement>('[data-generation-row]')).map(
      (r) => {
        const rect = r.getBoundingClientRect();
        return { top: rect.top - treeRect.top, bottom: rect.bottom - treeRect.top };
      },
    );

    const pdf = new jsPDF({ unit: 'pt', format: 'letter', orientation: 'portrait' });
    drawTitleBlock(pdf);

    const page1H = PAGE_H - MARGIN * 2 - TITLE_BLOCK_H - FOOTER_H;
    const pageNH = PAGE_H - MARGIN * 2 - FOOTER_H;

    const fitScale = Math.min(CONTENT_W / cssW, page1H / cssH);
    if (rows.length === 0 || BASE_FONT_PX * fitScale >= MIN_LEGIBLE_PT) {
      // Single page, horizontally centered below the title block.
      const w = cssW * fitScale;
      const h = cssH * fitScale;
      pdf.addImage(
        master.toDataURL('image/png'),
        'PNG',
        (PAGE_W - w) / 2,
        MARGIN + TITLE_BLOCK_H,
        w,
        h,
      );
      pdf.save('family-tree-citizenship.pdf');
      return;
    }

    // Paginate: full content width, cut between generation rows.
    const scale = CONTENT_W / cssW;
    const groups: { top: number; bottom: number }[] = [];
    let groupTop = 0;
    let availCss = page1H / scale;
    for (let i = 1; i < rows.length; i++) {
      if ((rows[i].bottom - groupTop) * scale > availCss * scale) {
        const cut = (rows[i - 1].bottom + rows[i].top) / 2;
        groups.push({ top: groupTop, bottom: cut });
        groupTop = cut;
        availCss = pageNH / scale;
      }
    }
    groups.push({ top: groupTop, bottom: cssH });

    groups.forEach((g, idx) => {
      if (idx > 0) pdf.addPage();
      const png = sliceToPng(master, g.top * ratio, g.bottom * ratio);
      const sliceCssH = g.bottom - g.top;
      const maxH = idx === 0 ? page1H : pageNH;
      // A single group taller than a page (one huge row) shrinks to fit.
      const drawScale = Math.min(scale, maxH / sliceCssH);
      const w = cssW * drawScale;
      const h = sliceCssH * drawScale;
      const y = MARGIN + (idx === 0 ? TITLE_BLOCK_H : 0);
      pdf.addImage(png, 'PNG', (PAGE_W - w) / 2, y, w, h);
    });

    const total = groups.length;
    for (let p = 1; p <= total; p++) {
      pdf.setPage(p);
      drawFooter(pdf, p, total);
    }

    pdf.save('family-tree-citizenship.pdf');
  } finally {
    treeEl.classList.remove('exporting');
  }
}
