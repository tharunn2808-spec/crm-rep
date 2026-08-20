const prisma = require('../utils/prisma');

exports.getOrders = async (req, res) => {
  try {
    const { stage, channel, search, minValue, minBalance } = req.query;
    const orgId = req.orgId;

    const where = { orgId };

    if (stage) where.currentStage = stage;
    if (channel) where.sourceChannel = channel;
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { customerName: { contains: search } },
        { orderCode: { contains: search } },
      ];
    }
    if (minValue) {
      where.value = { gte: parseFloat(minValue) };
    }

    let orders = await prisma.order.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: { campaign: true, lead: true },
    });

    if (minBalance) {
      const minBal = parseFloat(minBalance);
      orders = orders.filter(o => (o.value - o.paidAmount) >= minBal);
    }

    res.json(orders);
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ error: 'Failed to fetch orders.' });
  }
};

exports.createOrder = async (req, res) => {
  try {
    const orgId = req.orgId;
    const { title, customerName, value, paidAmount, currentStage, sourceChannel, leadId, campaignId } = req.body;

    const count = await prisma.order.count({ where: { orgId } });
    const channelCode = (sourceChannel || 'DIRECT').toUpperCase().replace(/\s+/g, '');
    const orderCode = `ORD-${channelCode}-2026-${100 + count + 1}`;

    const orderVal = parseFloat(value) || 30000;
    const paidVal = parseFloat(paidAmount) || Math.floor(orderVal * 0.5);
    const isConverted = (currentStage === 'Delivered' || currentStage === 'Order Completed');

    const order = await prisma.order.create({
      data: {
        orgId,
        leadId: leadId || null,
        campaignId: campaignId || null,
        orderCode,
        title: title || 'New Enterprise Order',
        customerName: customerName || 'Acme Corp',
        value: orderVal,
        paidAmount: paidVal,
        currentStage: currentStage || 'Order Received',
        sourceChannel: sourceChannel || 'LinkedIn',
        assignedRep: req.user.name || 'Sarah Jenkins',
        ageDays: 1,
        isConverted,
        deliveredAt: currentStage === 'Delivered' ? new Date() : null,
      },
    });

    res.status(201).json(order);
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ error: 'Failed to create order.' });
  }
};

exports.updateOrderStage = async (req, res) => {
  try {
    const { id } = req.params;
    const { currentStage } = req.body;

    const isConverted = (currentStage === 'Delivered' || currentStage === 'Order Completed');

    const order = await prisma.order.update({
      where: { id },
      data: {
        currentStage,
        isConverted,
        deliveredAt: currentStage === 'Delivered' ? new Date() : undefined,
      },
    });

    res.json(order);
  } catch (error) {
    console.error('Error updating order stage:', error);
    res.status(500).json({ error: 'Failed to update order stage.' });
  }
};

exports.updateOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const data = req.body;

    const order = await prisma.order.update({
      where: { id },
      data,
    });

    res.json(order);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update order.' });
  }
};

exports.deleteOrder = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.order.delete({ where: { id } });
    res.json({ message: 'Order deleted successfully.' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete order.' });
  }
};
