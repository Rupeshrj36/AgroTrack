const PDFDocument = require('pdfkit');

/**
 * generateFarmerReportPDF
 * Streams a PDF summary report (yearly investment/revenue/profit table +
 * overall totals) directly to the HTTP response.
 *
 * @param {Object} res - Express response object (PDF is piped into it)
 * @param {Object} farmer - farmer user document
 * @param {Array} crops - crop records to include in the report
 */
function generateFarmerReportPDF(res, farmer, crops) {
  const doc = new PDFDocument({ margin: 50 });

  res.setHeader('Content-Type', 'application/pdf');
  // Filename format: <farmer_name>_report.pdf (e.g. ramesh_patil_report.pdf)
  const nameSlug = farmer.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
  res.setHeader('Content-Disposition', `attachment; filename=${nameSlug}_report.pdf`);

  doc.pipe(res);

  // Header
  doc.fontSize(20).text('AgroTrack - Farm Financial Report', { align: 'center' });
  doc.moveDown();
  doc.fontSize(11).text(`Farmer: ${farmer.name}`);
  doc.text(`Location: ${farmer.location?.village || '-'}, ${farmer.location?.district || '-'}`);
  doc.text(`Land Size: ${farmer.landSize || '-'} acres`);
  doc.text(`Generated on: ${new Date().toLocaleDateString()}`);
  doc.moveDown();

  // Table header
  doc.fontSize(13).text('Year-wise Crop Records', { underline: true });
  doc.moveDown(0.5);

  let totalInvestment = 0;
  let totalRevenue = 0;

  crops.forEach((c) => {
    totalInvestment += c.totalInvestment;
    totalRevenue += c.totalRevenue;

    doc
      .fontSize(10)
      .text(
        `${c.year} | ${c.cropName} (${c.season}) — Investment: ₹${c.totalInvestment.toFixed(
          2
        )} | Revenue: ₹${c.totalRevenue.toFixed(2)} | Net: ₹${c.netProfit.toFixed(2)} (${c.status})`
      );
  });

  doc.moveDown();
  doc.fontSize(13).text('Overall Summary', { underline: true });
  doc.fontSize(11).text(`Total Investment: ₹${totalInvestment.toFixed(2)}`);
  doc.text(`Total Revenue: ₹${totalRevenue.toFixed(2)}`);
  doc.text(`Net Profit/Loss: ₹${(totalRevenue - totalInvestment).toFixed(2)}`);

  doc.moveDown(2);
  doc.fontSize(8).fillColor('gray').text('Generated automatically by AgroTrack. For informational purposes only.', {
    align: 'center',
  });

  doc.end();
}

module.exports = generateFarmerReportPDF;
