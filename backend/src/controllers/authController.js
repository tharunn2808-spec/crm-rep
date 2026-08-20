const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../utils/prisma');

const JWT_SECRET = process.env.JWT_SECRET || 'omnilead_super_secret_jwt_key_2026';

exports.register = async (req, res) => {
  try {
    const { name, email, password, orgName, orgType } = req.body;

    if (!name || !email || !password || !orgName) {
      return res.status(400).json({ error: 'Name, email, password, and organization name are required.' });
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered.' });
    }

    const org = await prisma.organization.create({
      data: {
        name: orgName,
        type: orgType || 'business',
      },
    });

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        orgId: org.id,
        role: 'Admin',
      },
      include: { organization: true },
    });

    // Default pipeline stages for new organization
    const defaultLeadStages = org.type === 'education'
      ? ['Inquiry', 'Application', 'Counseling', 'Enrolled']
      : ['Lead Received', 'Lead Qualification', 'Lead Evaluation', 'Lead Closed'];

    for (let i = 0; i < defaultLeadStages.length; i++) {
      await prisma.pipelineStage.create({
        data: {
          orgId: org.id,
          pipelineType: 'lead',
          name: defaultLeadStages[i],
          orderIndex: i,
          orgType: org.type,
        },
      });
    }

    const defaultOrderStages = org.type === 'education'
      ? ['Application Submitted', 'Document Verified', 'Fee Paid', 'Enrolled']
      : ['Order Received', 'Order In Progress', 'Order Completed', 'Delivered'];

    for (let i = 0; i < defaultOrderStages.length; i++) {
      await prisma.pipelineStage.create({
        data: {
          orgId: org.id,
          pipelineType: 'order',
          name: defaultOrderStages[i],
          orderIndex: i,
          orgType: org.type,
        },
      });
    }

    const token = jwt.sign({ userId: user.id, orgId: user.orgId }, JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatarUrl: user.avatarUrl,
        orgId: user.orgId,
        orgName: user.organization.name,
        orgType: user.organization.type,
      },
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Server error during registration.' });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: { organization: true },
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = jwt.sign({ userId: user.id, orgId: user.orgId }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatarUrl: user.avatarUrl,
        orgId: user.orgId,
        orgName: user.organization.name,
        orgType: user.organization.type,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Server error during login.' });
  }
};

exports.getMe = async (req, res) => {
  try {
    const user = req.user;
    res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatarUrl: user.avatarUrl,
        orgId: user.orgId,
        orgName: user.organization.name,
        orgType: user.organization.type,
      },
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch user profile.' });
  }
};
