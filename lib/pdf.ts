import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";

export async function generatePdf(element: HTMLElement, filename: string): Promise<void> {
  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    logging: false,
  });

  const imgWidth = 210; // A4 width in mm
  const imgHeight = (canvas.height * imgWidth) / canvas.width;

  const pdf = new jsPDF("p", "mm", "a4");
  const imgData = canvas.toDataURL("image/png");
  pdf.addImage(imgData, "PNG", 0, 0, imgWidth, imgHeight);

  // Add extra pages if content overflows
  const pageHeight = 297; // A4 height in mm
  if (imgHeight > pageHeight) {
    let y = pageHeight;
    while (y < imgHeight) {
      pdf.addPage();
      pdf.addImage(imgData, "PNG", 0, -y, imgWidth, imgHeight);
      y += pageHeight;
    }
  }

  pdf.save(filename);
}

export function sanitizeFilename(text: string): string {
  return text.replace(/[^a-zA-Z0-9-_]/g, "_").replace(/_+/g, "_").slice(0, 100);
}
