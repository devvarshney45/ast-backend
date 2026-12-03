require('dotenv').config();
const { connectDB } = require('../config/db');
const Blog = require('../models/Blog');
const Service = require('../models/Service');
const VastuContent = require('../models/VastuContent');

const defaultServices = [
  {
    title: 'WhatsApp Consultation (2 Questions)',
    desc: 'Get quick remedies and direct predictions for 2 specific questions on WhatsApp from Dr. Madhu Priya.',
    price: '₹1,100',
    originalPrice: '₹2,100',
    category: 'Astrology',
    iconName: 'MessageCircle',
    sortOrder: 1,
  },
  {
    title: 'Telephonic Consultation',
    desc: '1-on-1 audio/phone call session with Dr. Madhu Priya for complete life and planetary analysis.',
    price: '₹2,100',
    originalPrice: '₹5,000',
    category: 'Astrology',
    iconName: 'Phone',
    sortOrder: 2,
  },
  {
    title: 'Deep Horoscope Consultation',
    desc: 'Detailed birth chart mapping with running dasha cycles and planetary transit analysis.',
    price: '₹3,500',
    originalPrice: '₹11,000',
    category: 'Astrology',
    iconName: 'FileText',
    sortOrder: 3,
  },
  {
    title: 'Vastu Layout Consultation (up to 2,500 sq. ft.)',
    desc: 'Room-by-room floor plan review & zero-demolition Vastu remedies via 1-on-1 consultation.',
    price: '₹11,000',
    originalPrice: '₹15,000',
    category: 'Vastu',
    iconName: 'Compass',
    sortOrder: 4,
  },
  {
    title: 'On-Site Vastu Visit',
    desc: 'In-person Vastu inspection for homes, offices, showrooms, and factories by Dr. Madhupriya.',
    price: 'Starts from ₹50,000',
    originalPrice: '',
    category: 'Vastu',
    iconName: 'Home',
    sortOrder: 5,
  },
];

const defaultBlogs = [
  {
    title: 'Lagna Patrika: Lagna Chart, Lagna Rashi & Kundli Guide',
    slug: 'lagna-patrika-guide',
    category: 'Vedic Astrology',
    date: 'August 24, 2026',
    excerpt: 'Understand Lagna Patrika, Lagna Chart, and Lagna Rashi in Vedic astrology.',
    content:
      'Lagna Patrika is the foundational birth chart calculated at the exact time and place of birth. It maps the 12 houses and planetary placements that shape career, relationships, and health.',
    image: '/images/blog1.jpeg',
    published: true,
  },
  {
    title: 'Nirjala Ekadashi 2026: Nirjala Ekadashi Kab Hai?',
    slug: 'nirjala-ekadashi-2026',
    category: 'Festival & Muhurat',
    date: 'June 12, 2026',
    excerpt: 'Know Nirjala Ekadashi 2026 date, fast timings and puja rituals.',
    content:
      'Nirjala Ekadashi is one of the most sacred Ekadashi fasts observed in Jyeshtha Shukla Paksha. Observing it with devotion brings clarity and spiritual peace.',
    image: '/images/blog2.jpeg',
    published: true,
  },
  {
    title: 'When is Diwali in 2026? Check Exact Date & Puja Time',
    slug: 'diwali-date-2026',
    category: 'Festival & Muhurat',
    date: 'October 18, 2026',
    excerpt: 'Check Diwali 2026 date, Lakshmi Puja Muhurat, rituals, and timings.',
    content:
      'Diwali Lakshmi Puja is performed during Pradosh Kaal and Vrishabha Lagna for prosperity and harmony in the home and workplace.',
    image: '/images/blog3.jpeg',
    published: true,
  },
];

const defaultVastu = {
  key: 'main',
  hero: {
    kicker: 'Delhi · Noida · Gurgaon · Faridabad · Worldwide',
    trustLine: '15+ years · 500+ Vastu Audits · Noida Office · Mon–Sun 9 AM – 6:30 PM',
    title: 'Vastu Consultant in Delhi NCR – Dr. Madhupriya',
    subhead:
      'Get your home or office checked by Dr. Madhupriya — before you break a single wall.',
    promise: 'Todphod se pehle, Vastu check karvaiye.',
    layoutPriceText: '₹11,000 (up to 2,500 sq. ft.)',
    visitPriceText: 'Starts from ₹50,000',
  },
  packages: [
    {
      title: 'Vastu Layout Consultation',
      price: '₹11,000',
      priceNote: 'Up to 2,500 sq. ft.',
      desc: 'Detailed floor-plan & room-by-room review — ideal for flats, homes, and offices before or after moving in.',
      items: [
        'Complete floor-plan audit (up to 2,500 sq. ft.)',
        'Main entrance, kitchen, toilets & bedrooms review',
        'Pooja room & study / work area placement',
        'Non-structural remedies (colour, placement & direction)',
        '1-on-1 video consultation with Dr. Madhupriya',
      ],
      featured: false,
      cta: 'Book Layout Consultation',
      waText:
        'Namaste Dr. Madhupriya, I would like to book the Vastu Layout Consultation (₹11,000, up to 2,500 sq. ft.).',
    },
    {
      title: 'On-Site Vastu Visit',
      price: 'Starts from ₹50,000',
      priceNote: 'In-person property audit',
      badge: 'Most Comprehensive',
      desc: 'Personal visit by Dr. Madhupriya for homes, villas, offices, showrooms, and factories across Delhi NCR & India.',
      items: [
        'On-site compass, 16-zone & 5-element energy mapping',
        'Room-by-room & exterior boundary evaluation',
        'Complete interior layout & 2D/3D remedies plan',
        'Zero-demolition practical correction roadmap',
        'Follow-up support during implementation',
      ],
      featured: true,
      cta: 'Book On-Site Visit',
      waText:
        'Namaste Dr. Madhupriya, I would like to enquire about an On-Site Vastu Visit (Starts from ₹50,000).',
    },
    {
      title: 'Puja & Devta Vastu Remedies',
      price: 'Custom Quote',
      priceNote: 'Space energy & Anushthan',
      desc: 'Guidance on Vastu Puja, Anushthan, and Devta remedies tailored to your property and family needs.',
      items: [
        'Puja & Anushthan to harmonize space energy',
        'Targeted Devta & directional remedies',
        'Griha Pravesh & Muhurat timing alignment',
        'Combined Astrology + Vastu chart check',
      ],
      featured: false,
      cta: 'Discuss Your Property',
      waText:
        'Namaste Dr. Madhupriya, I would like to discuss Puja & Devta Vastu remedies for my property.',
    },
  ],
};

async function seedIfEmpty() {
  const [blogCount, serviceCount, vastuDoc] = await Promise.all([
    Blog.countDocuments(),
    Service.countDocuments(),
    VastuContent.findOne({ key: 'main' }).lean(),
  ]);

  if (blogCount === 0) {
    await Blog.insertMany(defaultBlogs);
    console.log('🌱 Seeded default blogs');
  }
  if (serviceCount === 0) {
    await Service.insertMany(defaultServices);
    console.log('🌱 Seeded default services');
  }
  if (!vastuDoc) {
    await VastuContent.create(defaultVastu);
    console.log('🌱 Seeded default Vastu page content');
  }
}

if (require.main === module) {
  connectDB()
    .then(seedIfEmpty)
    .then(() => {
      console.log('✅ Seed complete');
      process.exit(0);
    })
    .catch((err) => {
      console.error('❌ Seed failed:', err.message);
      process.exit(1);
    });
}

module.exports = { seedIfEmpty, defaultServices, defaultBlogs, defaultVastu };

