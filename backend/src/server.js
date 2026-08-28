const express = require('express');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config();

if (!process.env.DATABASE_URL || !process.env.JWT_SECRET) {
  console.error('DATABASE_URL and JWT_SECRET must be configured.');
  process.exit(1);
}

const prisma = require('./utils/prisma');
const authMiddleware = require('./middleware/auth');
const authController = require('./controllers/authController');
const leadController = require('./controllers/leadController');
const orderController = require('./controllers/orderController');
const campaignController = require('./controllers/campaignController');
const stageController = require('./controllers/stageController');
const analyticsController = require('./controllers/analyticsController');
const exportController = require('./controllers/exportController');
const webhookController = require('./controllers/webhookController');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: (origin, callback) => {
    const configuredOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
      .split(',')
      .map((value) => value.trim())
      .filter(Boolean);
    const allowedOrigins = process.env.NODE_ENV === 'production'
      ? configuredOrigins
      : [...new Set([
        ...configuredOrigins,
        'http://localhost:5173',
        'http://127.0.0.1:5173',
      ])];

    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error('Origin is not allowed by CORS'));
  },
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', app: 'OmniLead API Server', timestamp: new Date() });
});

// Auth Routes
app.post('/api/auth/register', authController.register);
app.post('/api/auth/login', authController.login);
app.get('/api/auth/me', authMiddleware, authController.getMe);

// Organization Mode Route
app.put('/api/orgs/mode', authMiddleware, stageController.updateOrgMode);

// Pipeline Stages Routes
app.get('/api/stages', authMiddleware, stageController.getStages);
app.post('/api/stages', authMiddleware, stageController.saveStages);

// Leads Routes
app.get('/api/leads', authMiddleware, leadController.getLeads);
app.post('/api/leads', authMiddleware, leadController.createLead);
app.put('/api/leads/:id/stage', authMiddleware, leadController.updateLeadStage);
app.put('/api/leads/:id', authMiddleware, leadController.updateLead);
app.delete('/api/leads/:id', authMiddleware, leadController.deleteLead);

// Orders Routes
app.get('/api/orders', authMiddleware, orderController.getOrders);
app.post('/api/orders', authMiddleware, orderController.createOrder);
app.put('/api/orders/:id/stage', authMiddleware, orderController.updateOrderStage);
app.put('/api/orders/:id', authMiddleware, orderController.updateOrder);
app.delete('/api/orders/:id', authMiddleware, orderController.deleteOrder);

// Strategic Objectives (Campaigns) Routes
app.get('/api/campaigns', authMiddleware, campaignController.getCampaigns);
app.post('/api/campaigns', authMiddleware, campaignController.createCampaign);
app.put('/api/campaigns/:id', authMiddleware, campaignController.updateCampaign);
app.delete('/api/campaigns/:id', authMiddleware, campaignController.deleteCampaign);

// Analytics Routes
app.get('/api/analytics/dashboard', authMiddleware, analyticsController.getExecutiveDashboard);
app.get('/api/analytics/reports', authMiddleware, analyticsController.getReportsAnalytics);

// Export Routes
app.get('/api/export/leads/csv', authMiddleware, exportController.exportLeadsCSV);
app.get('/api/export/leads/pdf', authMiddleware, exportController.exportLeadsPDF);
app.get('/api/export/orders/csv', authMiddleware, exportController.exportOrdersCSV);
app.get('/api/export/orders/pdf', authMiddleware, exportController.exportOrdersPDF);

// Webhook Routes (Public & Simulator)
app.post('/api/webhooks/meta', webhookController.handleMetaWebhook);
app.post('/api/webhooks/linkedin', webhookController.handleLinkedInWebhook);
app.post('/api/webhooks/google-ads', webhookController.handleGoogleAdsWebhook);
app.post('/api/webhooks/simulate', authMiddleware, webhookController.simulateIncomingLead);

// Serve static frontend ONLY in production
if (process.env.NODE_ENV === 'production') {
  const frontendBuildPath = path.join(__dirname, '../../frontend/dist');
  app.use(express.static(frontendBuildPath));
  app.get('*', (req, res) => {
    if (!req.path.startsWith('/api')) {
      res.sendFile(path.join(frontendBuildPath, 'index.html'), (err) => {
        if (err) {
          res.status(404).send('Frontend build not found. Please run frontend dev server.');
        }
      });
    }
  });
} else {
  // Development: API only — frontend is served separately by Vite
  app.get('/', (req, res) => {
    res.json({ status: 'ok', message: 'OmniLead API Server (dev mode) — Frontend runs at http://localhost:5173' });
  });
}

// Verify the database before accepting requests so startup failures are explicit.
const startServer = async () => {
  try {
    await prisma.$connect();
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`OmniLead Backend Server running on 0.0.0.0:${PORT}`);
    });
  } catch (error) {
    console.error('Unable to connect to PostgreSQL:', error.message);
    process.exit(1);
  }
};

startServer();
