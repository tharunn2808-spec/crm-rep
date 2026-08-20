const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding OmniLead database...');

  // Clean existing tables
  await prisma.conversion.deleteMany();
  await prisma.interaction.deleteMany();
  await prisma.order.deleteMany();
  await prisma.lead.deleteMany();
  await prisma.campaign.deleteMany();
  await prisma.pipelineStage.deleteMany();
  await prisma.user.deleteMany();
  await prisma.organization.deleteMany();

  // 1. Create Organization
  const org = await prisma.organization.create({
    data: {
      name: 'Acme Enterprise Solutions',
      type: 'business',
    },
  });

  // 2. Create Users
  const passwordHash = await bcrypt.hash('password123', 10);
  
  const admin = await prisma.user.create({
    data: {
      orgId: org.id,
      name: 'Alex Rivers',
      email: 'admin@omnilead.com',
      passwordHash,
      role: 'Admin',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
    },
  });

  const rep = await prisma.user.create({
    data: {
      orgId: org.id,
      name: 'Sarah Jenkins',
      email: 'sarah@omnilead.com',
      passwordHash,
      role: 'Sales Rep',
      avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80',
    },
  });

  // 3. Create Strategic Objectives (Campaigns)
  const campaignsData = [
    {
      name: 'Business as Usual',
      channel: 'linkedin',
      plannedBudget: 750000,
      allocatedBudget: 700000,
      startDate: '2026-01-01',
      endDate: '2026-12-31',
      status: 'Active',
      assignees: 'Alex Rivers, Sarah Jenkins',
    },
    {
      name: 'Legacy Rebrand Initiative',
      channel: 'meta',
      plannedBudget: 450000,
      allocatedBudget: 420000,
      startDate: '2026-02-15',
      endDate: '2026-08-30',
      status: 'Active',
      assignees: 'Marketing Team',
    },
    {
      name: 'New Market Entry - APAC',
      channel: 'google_ads',
      plannedBudget: 1200000,
      allocatedBudget: 950000,
      startDate: '2026-03-01',
      endDate: '2026-11-30',
      status: 'Active',
      assignees: 'APAC Sales Reps',
    },
    {
      name: 'Customer Retention Program',
      channel: 'email',
      plannedBudget: 200000,
      allocatedBudget: 180000,
      startDate: '2026-01-10',
      endDate: '2026-12-31',
      status: 'Active',
      assignees: 'Customer Success',
    },
    {
      name: 'Brand Awareness Push',
      channel: 'youtube',
      plannedBudget: 350000,
      allocatedBudget: 350000,
      startDate: '2025-09-01',
      endDate: '2026-01-15',
      status: 'Terminate',
      assignees: 'Media Team',
    },
    {
      name: 'Enterprise Expansion FY26',
      channel: 'linkedin',
      plannedBudget: 1500000,
      allocatedBudget: 0,
      startDate: '2026-09-01',
      endDate: '2027-03-31',
      status: 'Yet To Start',
      assignees: 'Exec Team',
    },
  ];

  const campaigns = [];
  for (const c of campaignsData) {
    const created = await prisma.campaign.create({
      data: { ...c, orgId: org.id },
    });
    campaigns.push(created);
  }

  // 4. Create Pipeline Stages (Business & Education)
  const businessLeadStages = ['Lead Received', 'Lead Qualification', 'Lead Evaluation', 'Lead Closed'];
  const businessOrderStages = ['Order Received', 'Order In Progress', 'Order Completed', 'Delivered'];

  for (let i = 0; i < businessLeadStages.length; i++) {
    await prisma.pipelineStage.create({
      data: {
        orgId: org.id,
        pipelineType: 'lead',
        name: businessLeadStages[i],
        orderIndex: i,
        orgType: 'business',
      },
    });
  }

  for (let i = 0; i < businessOrderStages.length; i++) {
    await prisma.pipelineStage.create({
      data: {
        orgId: org.id,
        pipelineType: 'order',
        name: businessOrderStages[i],
        orderIndex: i,
        orgType: 'business',
      },
    });
  }

  // Education stages
  const eduLeadStages = ['Inquiry', 'Application', 'Counseling', 'Enrolled'];
  const eduOrderStages = ['Application Submitted', 'Document Verified', 'Fee Paid', 'Enrolled'];

  for (let i = 0; i < eduLeadStages.length; i++) {
    await prisma.pipelineStage.create({
      data: {
        orgId: org.id,
        pipelineType: 'lead',
        name: eduLeadStages[i],
        orderIndex: i,
        orgType: 'education',
      },
    });
  }

  // 5. Create Sample Leads (52 Leads)
  const reps = ['Alex Rivers', 'Sarah Jenkins', 'Michael Vance', 'Elena Rostova'];
  const channels = ['LinkedIn', 'Meta', 'Google Ads', 'Website', 'Email'];
  const priorities = ['hot', 'warm', 'cold'];

  const leadTemplates = [
    { name: 'Apex Global Technologies', contact: 'Marcus Brody', value: 45000 },
    { name: 'Nexus Cloud Systems', contact: 'Diana Prince', value: 28000 },
    { name: 'Starlight Media Group', contact: 'Bruce Wayne', value: 65000 },
    { name: 'Quantum Analytics Inc', contact: 'Barry Allen', value: 12000 },
    { name: 'Vanguard Health Solutions', contact: 'Arthur Curry', value: 54000 },
    { name: 'Hyperion Energy Corp', contact: 'Hal Jordan', value: 92000 },
    { name: 'Zenith Logistics', contact: 'Victor Stone', value: 31000 },
    { name: 'Cyberdyne Systems', contact: 'Miles Dyson', value: 85000 },
    { name: 'Initech Corp', contact: 'Peter Gibbons', value: 19000 },
    { name: 'Umbrella Software', contact: 'Ada Wong', value: 73000 },
    { name: 'Massive Dynamic', contact: 'Nina Sharp', value: 110000 },
    { name: 'Soylent Tech', contact: 'Richard Thorn', value: 24000 },
    { name: 'Aperture Labs', contact: 'Cave Johnson', value: 68000 },
    { name: 'Black Mesa Tech', contact: 'Eli Vance', value: 95000 },
    { name: 'Wayne Enterprises', contact: 'Lucius Fox', value: 150000 },
  ];

  const leads = [];
  let leadCount = 1001;

  // Distribution across 4 stages: Lead Received (20), Lead Qualification (15), Lead Evaluation (10), Lead Closed (7)
  const stageDistribution = [
    { stage: 'Lead Received', count: 20 },
    { stage: 'Lead Qualification', count: 15 },
    { stage: 'Lead Evaluation', count: 10 },
    { stage: 'Lead Closed', count: 7 },
  ];

  for (const dist of stageDistribution) {
    for (let i = 0; i < dist.count; i++) {
      const template = leadTemplates[i % leadTemplates.length];
      const channel = channels[i % channels.length];
      const priority = priorities[(i + dist.count) % priorities.length];
      const repName = reps[i % reps.length];
      const campaign = campaigns[i % campaigns.length];
      const leadCode = `LD-${leadCount++}`;
      const ageDays = (i % 7) + 1;

      const lead = await prisma.lead.create({
        data: {
          orgId: org.id,
          campaignId: campaign.id,
          leadCode,
          name: `${template.name} ${i > 0 ? '#' + (i + 1) : ''}`.trim(),
          contactPerson: template.contact,
          email: `${template.contact.toLowerCase().replace(' ', '.')}@${template.name.toLowerCase().replace(/[^a-z]/g, '')}.com`,
          phone: `+1 (555) ${100 + i}-${2000 + i}`,
          value: template.value + (i * 1500),
          sourceChannel: channel,
          currentStage: dist.stage,
          priority,
          ageDays,
          assignedRep: repName,
          rawPayload: JSON.stringify({ source: channel, timestamp: new Date().toISOString(), campaign: campaign.name }),
        },
      });
      leads.push(lead);
    }
  }

  // 6. Create Sample Orders (32 Orders)
  const orderDistribution = [
    { stage: 'Order Received', count: 10 },
    { stage: 'Order In Progress', count: 12 },
    { stage: 'Order Completed', count: 6 },
    { stage: 'Delivered', count: 4 },
  ];

  let orderCount = 101;
  const orders = [];

  for (const dist of orderDistribution) {
    for (let i = 0; i < dist.count; i++) {
      const lead = leads[i % leads.length];
      const channel = channels[i % channels.length];
      const totalVal = 15000 + (i * 4500);
      const isPaidFull = dist.stage === 'Delivered' || dist.stage === 'Order Completed';
      const paidAmt = isPaidFull ? totalVal : Math.floor(totalVal * 0.4);
      const orderCode = `ORD-${channel.toUpperCase().replace(/\s+/g, '')}-2026-${orderCount++}`;

      const order = await prisma.order.create({
        data: {
          orgId: org.id,
          leadId: lead.id,
          campaignId: lead.campaignId,
          orderCode,
          title: `Enterprise Cloud Suite - ${lead.name}`,
          customerName: lead.name,
          value: totalVal,
          paidAmount: paidAmt,
          currentStage: dist.stage,
          sourceChannel: channel,
          assignedRep: lead.assignedRep,
          ageDays: (i % 14) + 1,
          isConverted: isPaidFull,
          deliveredAt: dist.stage === 'Delivered' ? new Date() : null,
        },
      });
      orders.push(order);
    }
  }

  // 7. Create Interactions & Conversions
  for (let i = 0; i < 15; i++) {
    const lead = leads[i];
    await prisma.interaction.create({
      data: {
        leadId: lead.id,
        userId: admin.id,
        type: 'call',
        content: `Initial discovery call completed with ${lead.contactPerson}. Interested in full enterprise rollout.`,
      },
    });

    if (lead.currentStage === 'Lead Closed') {
      await prisma.conversion.create({
        data: {
          leadId: lead.id,
          value: lead.value,
        },
      });
    }
  }

  console.log('✅ Seed completed successfully!');
  console.log(`Created Org: ${org.name}`);
  console.log(`Created Users: ${admin.email}, ${rep.email}`);
  console.log(`Created Campaigns: ${campaigns.length}`);
  console.log(`Created Leads: ${leads.length}`);
  console.log(`Created Orders: ${orders.length}`);
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
