import { jsPDF } from 'jspdf';
import { Button } from '@/components/ui/button';
import { FileDown } from 'lucide-react';
import { TheftReport } from '@/types';
import { getModel, getStatus, getVehicle } from '@/components/citizen/reports';

const priorities = { high: 'Haute', medium: 'Moyenne', low: 'Basse' };

interface PDFExportProps {
  report: TheftReport;
}

export const downloadReportPDF = (report: TheftReport) => {
  const doc = new jsPDF();

  // Add header
  doc.setFontSize(20);
  doc.text('Rapport de vol d\'engin roulant', 20, 20);
  doc.setFontSize(12);
  doc.text(`Référence: ${report.reportId}`, 20, 30);
  doc.text(`Date: ${new Date(report.createdAt).toLocaleDateString('fr-FR')}`, 20, 40);

  // Vehicle details
  doc.setFontSize(16);
  doc.text('Informations de l\'engin roulant', 20, 60);
  doc.setFontSize(12);
  doc.text(`Type: ${getVehicle(report.vehicleType).label}`, 20, 70);
  doc.text(`Marque: ${report.brand || 'Non spécifié'}`, 20, 80);
  doc.text(`Modèle: ${getModel(report) || 'Non spécifié'}`, 20, 90);
  doc.text(`Couleur: ${report.color || 'Non spécifié'}`, 20, 100);
  doc.text(`Immatriculation: ${report.licensePlate || 'Non spécifié'}`, 20, 110);

  // Location
  doc.setFontSize(16);
  doc.text('Localisation', 20, 130);
  doc.setFontSize(12);
  doc.text(`Adresse: ${report.location.address || ''}`, 20, 140);
  doc.text(`Coordonnées: ${report.location.latitude}, ${report.location.longitude}`, 20, 150);

  // Status and description
  doc.setFontSize(16);
  doc.text('Statut et description', 20, 170);
  doc.setFontSize(12);
  doc.text(`Statut: ${getStatus(report.status).label}`, 20, 180);
  doc.text(`Priorité: ${priorities[report.priority] ?? report.priority}`, 20, 190);
  
  // Handle long description with text wrapping
  const splitDescription = doc.splitTextToSize(report.description, 170);
  doc.text(splitDescription, 20, 200);

  // Notes section if available
  if (report.notes && report.notes.length > 0) {
    doc.addPage();
    doc.setFontSize(16);
    doc.text('Notes', 20, 20);
    doc.setFontSize(12);
    let yPosition = 40;
    report.notes.forEach((note) => {
      const date = new Date(note.createdAt).toLocaleString('fr-FR');
      doc.text(`${date}:`, 20, yPosition);
      const splitNote = doc.splitTextToSize(note.content, 170);
      doc.text(splitNote, 20, yPosition + 10);
      yPosition += 30;
    });
  }

  // Footer
  doc.setFontSize(10);
  doc.text('Document généré par TrackAlert', 20, 280);
  doc.text(new Date().toLocaleString('fr-FR'), 20, 285);

  // Save the PDF
  doc.save(`signalement-${report.reportId}.pdf`);
};

const PDFExport = ({ report }: PDFExportProps) => {

  return (
    <Button
      onClick={() => downloadReportPDF(report)}
      className="flex items-center gap-2 bg-black text-white hover:bg-neutral-700"
    >
      <FileDown className="h-4 w-4" />
      Exporter en PDF
    </Button>
  );
};

export default PDFExport;