const prisma = require('../utils/prisma');

exports.getStages = async (req, res) => {
  try {
    const orgId = req.orgId;
    const { pipelineType, orgType } = req.query;

    const where = { orgId };
    if (pipelineType) where.pipelineType = pipelineType;
    if (orgType) where.orgType = orgType;

    const stages = await prisma.pipelineStage.findMany({
      where,
      orderBy: { orderIndex: 'asc' },
    });

    res.json(stages);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch pipeline stages.' });
  }
};

exports.updateOrgMode = async (req, res) => {
  try {
    const orgId = req.orgId;
    const { type } = req.body; // "business" | "education"

    if (!['business', 'education'].includes(type)) {
      return res.status(400).json({ error: 'Invalid mode type. Must be business or education.' });
    }

    const org = await prisma.organization.update({
      where: { id: orgId },
      data: { type },
    });

    res.json(org);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update organization mode.' });
  }
};

exports.saveStages = async (req, res) => {
  try {
    const orgId = req.orgId;
    const { pipelineType, stages, orgType } = req.body;

    if (!pipelineType || !Array.isArray(stages)) {
      return res.status(400).json({ error: 'Invalid payload. pipelineType and stages array are required.' });
    }

    // Delete existing stages for this type & org
    await prisma.pipelineStage.deleteMany({
      where: { orgId, pipelineType, orgType: orgType || 'business' },
    });

    // Re-create in order
    const createdStages = [];
    for (let i = 0; i < stages.length; i++) {
      const s = await prisma.pipelineStage.create({
        data: {
          orgId,
          pipelineType,
          name: typeof stages[i] === 'string' ? stages[i] : stages[i].name,
          orderIndex: i,
          orgType: orgType || 'business',
        },
      });
      createdStages.push(s);
    }

    res.json(createdStages);
  } catch (error) {
    console.error('Error saving pipeline stages:', error);
    res.status(500).json({ error: 'Failed to save pipeline stages.' });
  }
};
