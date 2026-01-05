import { jsPDF } from "jspdf";
import { GeneratedImage } from "../types";

export const generatePDF = (childName: string, theme: string, images: GeneratedImage[]) => {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const width = doc.internal.pageSize.getWidth();
  const height = doc.internal.pageSize.getHeight();

  // --- Cover Page ---
  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, width, height, "F");

  // Border
  doc.setLineWidth(2);
  doc.setDrawColor(0, 0, 0);
  doc.rect(10, 10, width - 20, height - 20);

  // Title
  doc.setFont("helvetica", "bold");
  doc.setFontSize(32);
  doc.text("Libro de Colorear", width / 2, 60, { align: "center" });

  doc.setFontSize(24);
  doc.text("Especialmente para:", width / 2, 80, { align: "center" });
  
  doc.setTextColor(255, 107, 107); // Primary color
  doc.setFontSize(40);
  doc.text(childName.toUpperCase(), width / 2, 100, { align: "center" });
  
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(18);
  doc.text(`Tema: ${theme}`, width / 2, 120, { align: "center" });

  doc.setFontSize(12);
  doc.text("¡Diviértete coloreando!", width / 2, height - 40, { align: "center" });
  doc.text("Generado con ColoreaMágico IA", width / 2, height - 30, { align: "center" });

  // --- Image Pages ---
  images.forEach((img, index) => {
    doc.addPage();
    
    // Page Number
    doc.setFontSize(10);
    doc.text(`Página ${index + 1}`, width - 20, height - 10, { align: "right" });

    // Image
    // Aspect ratio of A4 is roughly 210x297. We used 3:4 for images.
    // Let's fit it within margins.
    const margin = 15;
    const imgWidth = width - (margin * 2);
    const imgHeight = (imgWidth * 4) / 3; 

    // Center image vertically if possible, or just place it
    const yPos = (height - imgHeight) / 2;

    try {
        doc.addImage(img.url, "PNG", margin, yPos, imgWidth, imgHeight);
    } catch (e) {
        console.error("Error adding image to PDF", e);
        doc.text("Error al cargar la imagen.", margin, yPos);
    }

    // Border around image for cut lines optional, but let's keep it clean
    doc.setLineWidth(0.5);
    doc.rect(margin, yPos, imgWidth, imgHeight);
  });

  doc.save(`Libro_Colorear_${childName.replace(/\s+/g, '_')}.pdf`);
};
