const prisma = require('../utils/prisma');

exports.getLeads = async (req, res) => {
  try {
    const { stage, priority, channel, search } = req.query;
    const orgId = req.orgId;

    const where = { orgId };

    if (stage) where.currentStage = stage;
    if (priority) where.priority = priority;
    if (channel) where.sourceChannel = channel;
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { contactPerson: { contains: search } },
        { leadCode: { contains: search } },
        { email: { contains: search } },
      ];
    }

    const leads = await prisma.lead.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: { campaign: true },
    });

    res.json(leads);
  } catch (error) {
    console.error('Error fetching leads:', error);
    res.status(500).json({ error: 'Failed to fetch leads.' });
  }
};

exports.createLead = async (req, res) => {
  try {
    const orgId = req.orgId;
    const { name, contactPerson, email, phone, value, sourceChannel, priority, campaignId, currentStage } = req.body;

    const count = await prisma.lead.count({ where: { orgId } });
    const leadCode = `LD-${1000 + count + 1}`;

    const lead = await prisma.lead.create({
      data: {
        orgId,
        leadCode,
        name: name || 'New Prospect Inc',
        contactPerson: contactPerson || 'John Doe',
        email: email || 'contact@prospect.com',
        phone: phone || '+1 (555) 000-0000',
        value: parseFloat(value) || 25000,
        sourceChannel: sourceChannel || 'Website',
        priority: priority || 'warm',
        campaignId: campaignId || null,
        currentStage: currentStage || 'Lead Received',
        ageDays: 1,
        assignedRep: req.user.name || 'Alex Rivers',
      },
    });

    res.status(201).json(lead);
  } catch (error) {
    console.error('Error creating lead:', error);
    res.status(500).json({ error: 'Failed to create lead.' });
  }
};

exports.updateLeadStage = async (req, res) => {
  try {
    const { id } = req.params;
    const { currentStage } = req.body;

    const lead = await prisma.lead.update({
      where: { id },
      data: { currentStage },
    });

    res.json(lead);
  } catch (error) {
    console.error('Error updating lead stage:', error);
    res.status(500).json({ error: 'Failed to update lead stage.' });
  }
};

exports.updateLead = async (req, res) => {
  try {
    const { id } = req.params;
    const data = req.body;

    const lead = await prisma.lead.update({
      where: { id },
      data,
    });

    res.json(lead);
  } catch (error) {
    console.error('Error updating lead:', error);
    res.status(500).json({ error: 'Failed to update lead.' });
  }
};

exports.deleteLead = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.lead.delete({ where: { id } });
    res.json({ message: 'Lead deleted successfully.' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete lead.' });
  }
};
