const mongoose = require('mongoose');

/**
 * VastuContent Schema — stores all editable content for the /vastu-consultation page
 * in a single keyed document (`key: "main"`), so Admin can update hero text, pricing,
 * packages, services, FAQs, reviews, videos, and contact info from one place.
 */
const packageItemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    price: { type: String, required: true },
    priceNote: { type: String, default: '' },
    badge: { type: String, default: '' },
    desc: { type: String, default: '' },
    items: [{ type: String }],
    featured: { type: Boolean, default: false },
    cta: { type: String, default: 'Discuss Your Property' },
    waText: { type: String, default: '' },
  },
  { _id: false }
);

const vastuServiceItemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    desc: { type: String, required: true },
    topic: { type: String, default: '' },
  },
  { _id: false }
);

const faqItemSchema = new mongoose.Schema(
  {
    q: { type: String, required: true },
    a: { type: String, required: true },
  },
  { _id: false }
);

const reviewItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    city: { type: String, default: '' },
    rating: { type: Number, default: 5, min: 1, max: 5 },
    text: { type: String, required: true },
  },
  { _id: false }
);

const videoItemSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    duration: { type: String, default: '05:00' },
    thumb: { type: String, default: '/images/astro-banner1.jpeg' },
    youtubeUrl: { type: String, default: '' },
  },
  { _id: false }
);

const vastuContentSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      unique: true,
      default: 'main',
      index: true,
    },
    hero: {
      kicker: { type: String, default: 'Delhi · Noida · Gurgaon · Faridabad · Worldwide' },
      trustLine: {
        type: String,
        default: '15+ years · 500+ Vastu Audits · Noida Office · Mon–Sun 9 AM – 6:30 PM',
      },
      title: { type: String, default: 'Vastu Consultant in Delhi NCR – Dr. Madhupriya' },
      subhead: {
        type: String,
        default: 'Get your home or office checked by Dr. Madhupriya — before you break a single wall.',
      },
      promise: { type: String, default: 'Todphod se pehle, Vastu check karvaiye.' },
      layoutPriceText: { type: String, default: '₹11,000 (up to 2,500 sq. ft.)' },
      visitPriceText: { type: String, default: 'Starts from ₹50,000' },
    },
    packages: [packageItemSchema],
    services: [vastuServiceItemSchema],
    faqs: [faqItemSchema],
    reviews: [reviewItemSchema],
    videos: [videoItemSchema],
    contact: {
      phone: { type: String, default: '+91 73039 75031' },
      supportPhone: { type: String, default: '+91 73070 31998' },
      whatsappNumber: { type: String, default: '917303975031' },
      address: { type: String, default: 'AstroMadhupriya Centre, Noida, Uttar Pradesh' },
      hours: { type: String, default: 'Monday – Sunday · 9:00 AM – 6:30 PM IST' },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('VastuContent', vastuContentSchema);

