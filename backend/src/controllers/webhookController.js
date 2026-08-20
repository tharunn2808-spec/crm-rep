const prisma = require('../utils/prisma');

// Normalizer helper
const normalizeLeadPayload = (channel, payload, orgId) => {
  let name = payload.name || payload.company_name || payload.full_name || 'Incoming Webhook Lead';
  let contactPerson = payload.contact_person || payload.full_name || payload.first_name ? `${payload.first_name || ''} ${payload.last_name || ''}`.trim() : 'Unknown Lead';
  let email = payload.email || payload.contact_email || 'webhook@lead.com';
  let phone = payload.phone || payload.phone_number || '+1 (555) 999-8888';
  let value = parseFloat(payload.value || payload.estimated_budget || 35000);
  let priority = payload.priority || (value > 50000 ? 'hot' : 'warm');

  return {
    orgId,
    name,
    contactPerson,
    email,
    phone,
    value,
    sourceChannel: channel,
    priority,
    currentStage: 'Lead Received',
    rawPayload: JSON.stringify(payload),
    assignedRep: 'Alex Rivers',
    ageDays: 1,
  };
};

exports.handleMetaWebhook = async (req, res) => {
  try {
    const payload = req.body;
    // Find default demo org
    const org = await prisma.organization.findFirst();
    if (!org) return res.status(400).json({ error: 'No active organization found.' });

    const normalized = normalizeLeadPayload('Meta', payload, org.id);
    const count = await prisma.lead.count({ where: { orgId: org.id } });
    normalized.leadCode = `LD-${1000 + count + 1}`;

    const lead = await prisma.lead.create({ data: normalized });
    res.status(201).json({ success: true, channel: 'Meta', lead });
  } catch (error) {
    console.error('Meta webhook error:', error);
    res.status(500).json({ error: 'Webhook processing failed.' });
  }
};

exports.handleLinkedInWebhook = async (req, res) => {
  try {
    const payload = req.body;
    const org = await prisma.organization.findFirst();
    if (!org) return res.status(400).json({ error: 'No active organization found.' });

    const normalized = normalizeLeadPayload('LinkedIn', payload, org.id);
    const count = await prisma.lead.count({ where: { orgId: org.id } });
    normalized.leadCode = `LD-${1000 + count + 1}`;

    const lead = await prisma.lead.create({ data: normalized });
    res.status(201).json({ success: true, channel: 'LinkedIn', lead });
  } catch (error) {
    console.error('LinkedIn webhook error:', error);
    res.status(500).json({ error: 'Webhook processing failed.' });
  }
};

exports.handleGoogleAdsWebhook = async (req, res) => {
  try {
    const payload = req.body;
    const org = await prisma.organization.findFirst();
    if (!org) return res.status(400).json({ error: 'No active organization found.' });

    const normalized = normalizeLeadPayload('Google Ads', payload, org.id);
    const count = await prisma.lead.count({ where: { orgId: org.id } });
    normalized.leadCode = `LD-${1000 + count + 1}`;

    const lead = await prisma.lead.create({ data: normalized });
    res.status(201).json({ success: true, channel: 'Google Ads', lead });
  } catch (error) {
    console.error('Google Ads webhook error:', error);
    res.status(500).json({ error: 'Webhook processing failed.' });
  }
};

exports.simulateIncomingLead = async (req, res) => {
  try {
    const orgId = req.orgId || (await prisma.organization.findFirst()).id;
    const { channel, companyName, contactName, email, phone, estimatedValue, priority } = req.body;

    const sourceChannel = channel || 'LinkedIn';
    const count = await prisma.lead.count({ where: { orgId } });
    const leadCode = `LD-${1000 + count + 1}`;

    const lead = await prisma.lead.create({
      data: {
        orgId,
        leadCode,
        name: companyName || 'Global Zenith Tech',
        contactPerson: contactName || 'David Warner',
        email: email || 'dwarner@zenithtech.com',
        phone: phone || '+1 (555) 789-0123',
        value: parseFloat(estimatedValue) || 48000,
        sourceChannel,
        currentStage: 'Lead Received',
        priority: priority || 'hot',
        assignedRep: req.user ? req.user.name : 'Sarah Jenkins',
        ageDays: 1,
        rawPayload: JSON.stringify({ simulated: true, timestamp: new Date().toISOString() }),
      },
    });

    res.status(201).json({ success: true, message: `Simulated lead created for ${sourceChannel}!`, lead });
  } catch (error) {
    console.error('Simulate lead error:', error);
    res.status(500).json({ error: 'Failed to simulate lead.' });
  }
};
