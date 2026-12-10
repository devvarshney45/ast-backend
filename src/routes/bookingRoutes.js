const express = require('express');
const crypto = require('crypto');
const Booking = require('../models/Booking');
const { requireAdmin } = require('../middleware/adminAuth');

const router = express.Router();

// GET /api/bookings — Admin: list all bookings newest-first
router.get('/', requireAdmin, async (_req, res, next) => {
  try {
    const bookings = await Booking.find({}).sort({ createdAt: -1 }).lean();
    res.json({ success: true, count: bookings.length, data: bookings });
  } catch (err) {
    next(err);
  }
});

// POST /api/bookings/create-order — Creates a Razorpay order (or demo order if keys not set)
router.post('/create-order', async (req, res, next) => {
  try {
    const amountInRupees = Number(req.body.amount) || 11000;
    const amountPaise = Math.round(amountInRupees * 100);
    const keyId = process.env.RAZORPAY_KEY_ID || '';
    const keySecret = process.env.RAZORPAY_KEY_SECRET || '';

    if (keyId && keySecret) {
      const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
      const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${auth}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: amountPaise,
          currency: 'INR',
          receipt: `astro_${Date.now()}`,
        }),
      });
      const order = await rzpRes.json();
      if (!rzpRes.ok) {
        return res.status(400).json({
          success: false,
          message: order?.error?.description || 'Razorpay order creation failed',
        });
      }
      return res.json({
        success: true,
        mode: 'live',
        keyId,
        order,
      });
    }

    // Demo/Test mode when RAZORPAY_KEY_ID is not yet configured in .env
    return res.json({
      success: true,
      mode: 'demo',
      keyId: 'rzp_test_demo',
      order: {
        id: `order_demo_${Date.now()}`,
        amount: amountPaise,
        currency: 'INR',
      },
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/bookings — Save a booking to MongoDB
router.post('/', async (req, res, next) => {
  try {
    const {
      name,
      phone,
      email,
      serviceTitle,
      amount,
      city,
      propertyType,
      paymentMethod,
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      notes,
    } = req.body;

    if (!name || !phone || !serviceTitle) {
      return res.status(400).json({
        success: false,
        message: 'Name, phone, and serviceTitle are required.',
      });
    }

    let status = paymentMethod === 'whatsapp' ? 'pending' : 'paid';
    const keySecret = process.env.RAZORPAY_KEY_SECRET || '';
    if (keySecret && razorpayOrderId && razorpayPaymentId && razorpaySignature) {
      const expectedSig = crypto
        .createHmac('sha256', keySecret)
        .update(`${razorpayOrderId}|${razorpayPaymentId}`)
        .digest('hex');
      if (expectedSig !== razorpaySignature) {
        return res.status(400).json({ success: false, message: 'Invalid payment signature' });
      }
      status = 'paid';
    }

    const booking = await Booking.create({
      name: String(name).trim(),
      phone: String(phone).trim(),
      email: String(email || '').trim(),
      serviceTitle: String(serviceTitle).trim(),
      amount: Number(amount) || 0,
      city: String(city || '').trim(),
      propertyType: String(propertyType || '').trim(),
      paymentMethod: paymentMethod || 'razorpay',
      razorpayOrderId: razorpayOrderId || '',
      razorpayPaymentId: razorpayPaymentId || '',
      status,
      notes: notes || '',
    });

    res.status(201).json({ success: true, data: booking });
  } catch (err) {
    next(err);
  }
});

// PUT /api/bookings/:id — Admin: update booking status
router.put('/:id', requireAdmin, async (req, res, next) => {
  try {
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true }
    );
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }
    res.json({ success: true, data: booking });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
