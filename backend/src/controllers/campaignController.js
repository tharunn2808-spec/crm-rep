const prisma = require('../utils/prisma');

exports.getCampaigns = async (req, res) => {
  try {
    const orgId = req.orgId;
    const campaigns = await prisma.campaign.findMany({
      where: { orgId },
      orderBy: { createdAt: 'desc' },
      include: {
        leads: true,
        orders: true,
      },
    });
    res.json(campaigns);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch campaigns.' });
  }
};

exports.createCampaign = async (req, res) => {
  try {
    const orgId = req.orgId;
    const { name, channel, plannedBudget, allocatedBudget, startDate, endDate, status, assignees } = req.body;

    const campaign = await prisma.campaign.create({
      data: {
        orgId,
        name: name || 'New Strategic Initiative',
        channel: channel || 'linkedin',
        plannedBudget: parseFloat(plannedBudget) || 500000,
        allocatedBudget: parseFloat(allocatedBudget) || 450000,
        startDate: startDate || '2026-01-01',
        endDate: endDate || '2026-12-31',
        status: status || 'Active',
        assignees: assignees || 'Growth Team',
      },
    });

    res.status(201).json(campaign);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create strategic objective.' });
  }
};

exports.updateCampaign = async (req, res) => {
  try {
    const { id } = req.params;
    const data = req.body;

    if (data.plannedBudget) data.plannedBudget = parseFloat(data.plannedBudget);
    if (data.allocatedBudget) data.allocatedBudget = parseFloat(data.allocatedBudget);

    const campaign = await prisma.campaign.update({
      where: { id },
      data,
    });

    res.json(campaign);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update strategic objective.' });
  }
};

exports.deleteCampaign = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.campaign.delete({ where: { id } });
    res.json({ message: 'Strategic objective deleted successfully.' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete strategic objective.' });
  }
};
