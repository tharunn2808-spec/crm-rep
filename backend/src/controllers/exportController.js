const prisma = require('../utils/prisma');
const PDFDocument = require('pdfkit');
const { Parser } = require('json2csv');

// Helper to format date
const formatDate = (date) => new Date(date).toISOString().split('T')[0];

exports.exportLeadsCSV = async (req, res) => {
  try {
    const orgId = req.orgId;
    const leads = await prisma.lead.findMany({
      where: { orgId },
      orderBy: { createdAt: 'desc' },
    });

    const fields = [
      { label: 'Lead ID', value: 'leadCode' },
      { label: 'Company / Lead Name', value: 'name' },
      { label: 'Contact Person', value: 'contactPerson' },
      { label: 'Email', value: 'email' },
      { label: 'Phone', value: 'phone' },
      { label: 'Value ($)', value: 'value' },
      { label: 'Channel', value: 'sourceChannel' },
      { label: 'Current Stage', value: 'currentStage' },
      { label: 'Priority', value: 'priority' },
      { label: 'Assigned Rep', value: 'assignedRep' },
      { label: 'Created At', value: (row) => formatDate(row.createdAt) },
    ];

    const parser = new Parser({ fields });
    const csv = parser.parse(leads);

    res.header('Content-Type', 'text/csv');
    res.attachment(`omnilead_leads_${formatDate(new Date())}.csv`);
    return res.send(csv);
  } catch (error) {
    console.error('Export Leads CSV error:', error);
    res.status(500).json({ error: 'Failed to export leads CSV.' });
  }
};

exports.exportOrdersCSV = async (req, res) => {
  try {
    const orgId = req.orgId;
    const orders = await prisma.order.findMany({
      where: { orgId },
      orderBy: { createdAt: 'desc' },
    });

    const fields = [
      { label: 'Order ID', value: 'orderCode' },
      { label: 'Order Title', value: 'title' },
      { label: 'Customer Name', value: 'customerName' },
      { label: 'Total Value ($)', value: 'value' },
      { label: 'Paid Amount ($)', value: 'paidAmount' },
      { label: 'Balance Due ($)', value: (row) => row.value - row.paidAmount },
      { label: 'Current Stage', value: 'currentStage' },
      { label: 'Channel', value: 'sourceChannel' },
      { label: 'Assigned Rep', value: 'assignedRep' },
      { label: 'Converted', value: (row) => (row.isConverted ? 'Yes' : 'No') },
      { label: 'Created At', value: (row) => formatDate(row.createdAt) },
    ];

    const parser = new Parser({ fields });
    const csv = parser.parse(orders);

    res.header('Content-Type', 'text/csv');
    res.attachment(`omnilead_orders_${formatDate(new Date())}.csv`);
    return res.send(csv);
  } catch (error) {
    console.error('Export Orders CSV error:', error);
    res.status(500).json({ error: 'Failed to export orders CSV.' });
  }
};

exports.exportLeadsPDF = async (req, res) => {
  try {
    const orgId = req.orgId;
    const leads = await prisma.lead.findMany({
      where: { orgId },
      take: 25,
      orderBy: { createdAt: 'desc' },
    });

    const doc = new PDFDocument({ margin: 30, size: 'A4' });

    res.header('Content-Type', 'application/pdf');
    res.attachment(`omnilead_leads_report_${formatDate(new Date())}.pdf`);
    doc.pipe(res);

    // Title Header
    doc.fillColor('#0f172a').fontSize(20).text('OmniLead — Lead Pipeline Report', { align: 'left' });
    doc.fontSize(10).fillColor('#64748b').text(`Generated on: ${new Date().toLocaleString()} | Total Leads: ${leads.length}`);
    doc.moveDown(1.5);

    // Table Header
    doc.fontSize(9).fillColor('#1e293b').text('ID', 30, doc.y, { width: 50, continued: true })
       .text('Company / Name', 90, doc.y, { width: 140, continued: true })
       .text('Contact Person', 240, doc.y, { width: 100, continued: true })
       .text('Stage', 350, doc.y, { width: 100, continued: true })
       .text('Value', 460, doc.y, { width: 60, continued: true })
       .text('Priority', 520, doc.y, { width: 50 });

    doc.moveTo(30, doc.y + 5).lineTo(570, doc.y + 5).strokeColor('#cbd5e1').stroke();
    doc.moveDown(0.5);

    // Rows
    leads.forEach((l) => {
      const y = doc.y;
      if (y > 750) {
        doc.addPage();
      }
      doc.fontSize(8).fillColor('#334155')
         .text(l.leadCode, 30, y, { width: 50, continued: true })
         .text(l.name.substring(0, 22), 90, y, { width: 140, continued: true })
         .text(l.contactPerson.substring(0, 16), 240, y, { width: 100, continued: true })
         .text(l.currentStage, 350, y, { width: 100, continued: true })
         .text(`$${l.value.toLocaleString()}`, 460, y, { width: 60, continued: true })
         .text(l.priority.toUpperCase(), 520, y, { width: 50 });
      doc.moveDown(0.4);
    });

    doc.end();
  } catch (error) {
    console.error('Export Leads PDF error:', error);
    res.status(500).json({ error: 'Failed to export leads PDF.' });
  }
};

exports.exportOrdersPDF = async (req, res) => {
  try {
    const orgId = req.orgId;
    const orders = await prisma.order.findMany({
      where: { orgId },
      take: 25,
      orderBy: { createdAt: 'desc' },
    });

    const doc = new PDFDocument({ margin: 30, size: 'A4' });

    res.header('Content-Type', 'application/pdf');
    res.attachment(`omnilead_orders_report_${formatDate(new Date())}.pdf`);
    doc.pipe(res);

    // Title Header
    doc.fillColor('#0f172a').fontSize(20).text('OmniLead — Order Pipeline Report', { align: 'left' });
    doc.fontSize(10).fillColor('#64748b').text(`Generated on: ${new Date().toLocaleString()} | Total Active Orders: ${orders.length}`);
    doc.moveDown(1.5);

    // Table Header
    doc.fontSize(9).fillColor('#1e293b').text('Order ID', 30, doc.y, { width: 110, continued: true })
       .text('Customer Name', 150, doc.y, { width: 130, continued: true })
       .text('Stage', 290, doc.y, { width: 100, continued: true })
       .text('Total Value', 400, doc.y, { width: 70, continued: true })
       .text('Paid Amount', 480, doc.y, { width: 70 });

    doc.moveTo(30, doc.y + 5).lineTo(570, doc.y + 5).strokeColor('#cbd5e1').stroke();
    doc.moveDown(0.5);

    orders.forEach((o) => {
      const y = doc.y;
      if (y > 750) {
        doc.addPage();
      }
      doc.fontSize(8).fillColor('#334155')
         .text(o.orderCode, 30, y, { width: 110, continued: true })
         .text(o.customerName.substring(0, 20), 150, y, { width: 130, continued: true })
         .text(o.currentStage, 290, y, { width: 100, continued: true })
         .text(`$${o.value.toLocaleString()}`, 400, y, { width: 70, continued: true })
         .text(`$${o.paidAmount.toLocaleString()}`, 480, y, { width: 70 });
      doc.moveDown(0.4);
    });

    doc.end();
  } catch (error) {
    console.error('Export Orders PDF error:', error);
    res.status(500).json({ error: 'Failed to export orders PDF.' });
  }
};
