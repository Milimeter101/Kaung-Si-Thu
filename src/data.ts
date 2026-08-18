export interface MarketplaceItem {
  id: string;
  title: string;
  category: 'events' | 'courses' | 'deals' | 'shops';
  price?: number; // Price in Ks (Kyats)
  instructor?: string; // For courses
  duration?: string; // For courses
  date?: string; // For events
  time?: string; // For events
  location?: string; // For events
  shopName?: string; // For shops
  rating?: number; // Star rating
  reviewsCount?: number;
  stockStatus?: string; // For shops
  image: string;
  description: string;
  discountValue?: string; // For coupons
  couponCode?: string; // For coupons
  minSpend?: string; // For coupons
  expiryDate?: string; // For coupons
  merchantName?: string; // For coupons
  iconType?: 'percent' | 'education' | 'delivery'; // For coupons
  syncStatus?: 'sent' | 'local_fallback'; // For Google Sheet Webhook Sync Tracking
  vendor?: string; // For mapped vendor/seller name
  name?: string; // For mapped product title/business name
}

export const MARKETPLACE_DATA: MarketplaceItem[] = [
  // --- EVENTS ---
  {
    id: 'evt-1',
    title: 'Yangon Music Festival 2026',
    category: 'events',
    price: 45000,
    date: 'Dec 18, 2026',
    time: '5:00 PM - 11:00 PM',
    location: "People's Park, Yangon",
    image: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=600&auto=format&fit=crop&q=80',
    description: "Myanmar's biggest annual music gathering featuring top local artists, rock bands, and EDM DJs live under the stars.",
    rating: 4.9,
    reviewsCount: 312
  },
  {
    id: 'evt-2',
    title: 'Neon Glow Club Night',
    category: 'events',
    price: 25000,
    date: 'Nov 21, 2026',
    time: '10:00 PM - 3:00 AM',
    location: 'The Vibe Club, Kabar Aye Pagoda Rd, Yangon',
    image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&auto=format&fit=crop&q=80',
    description: 'Dance the night away in a neon wonderland. Free-flow glow sticks and signature mocktails for VIP ticket holders.',
    rating: 4.6,
    reviewsCount: 145
  },
  {
    id: 'evt-3',
    title: 'Myanmar Film Premiere & Meetup',
    category: 'events',
    price: 15000,
    date: 'Oct 05, 2026',
    time: '2:00 PM - 5:00 PM',
    location: 'Junction City JCGV, Yangon',
    image: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=600&auto=format&fit=crop&q=80',
    description: 'Exclusive screening of the latest award-winning Burmese indie drama, followed by an interactive Q&A session with the cast and director.',
    rating: 4.8,
    reviewsCount: 78
  },

  // --- COURSES ---
  {
    id: 'crs-1',
    title: 'Digital Marketing Mastery (Burmese)',
    category: 'courses',
    price: 120000,
    instructor: 'Daw Hla Hla Win (Ex-Telenor Lead)',
    duration: '8 Weeks (Saturdays, 2PM-5PM)',
    image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&auto=format&fit=crop&q=80',
    description: 'Master Facebook Ads, local SEO, copywriting, and TikTok algorithm strategy tailored directly for the Myanmar consumer demographic.',
    rating: 4.9,
    reviewsCount: 120
  },
  {
    id: 'crs-2',
    title: 'Practical Conversational English',
    category: 'courses',
    price: 85000,
    instructor: 'Teacher Ronald Davies (MA, TESOL)',
    duration: '6 Weeks (Mon & Wed, 7PM-9PM)',
    image: 'https://images.unsplash.com/photo-1543269865-cbf427effbad?w=600&auto=format&fit=crop&q=80',
    description: 'Gain ultimate confidence speaking English for job interviews, formal business pitches, and general international workplaces.',
    rating: 4.8,
    reviewsCount: 85
  },
  {
    id: 'crs-3',
    title: 'AI for Business & Office Productivity',
    category: 'courses',
    price: 150000,
    instructor: 'Ko Nay Myo (AI Research Engineer)',
    duration: '4 Weeks (Sundays, 10AM-1PM)',
    image: 'https://images.unsplash.com/photo-1677442136019-21780efad99a?w=600&auto=format&fit=crop&q=80',
    description: 'Learn to integrate ChatGPT, Midjourney, automation tools, and smart templates into your workflows to triple your speed.',
    rating: 5.0,
    reviewsCount: 42
  },

  // --- DEALS ---
  {
    id: 'deal-1',
    title: 'KPay Instant 10% Cashback',
    category: 'deals',
    merchantName: 'KBZPay Partners',
    discountValue: '10% Cashback',
    couponCode: 'MEGADEAL20',
    minSpend: '20,000 Ks',
    expiryDate: 'Nov 30, 2026',
    iconType: 'percent',
    image: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=600&auto=format&fit=crop&q=80',
    description: 'Enjoy instant cashback in your KBZPay wallet when booking any event or course through the Mega Directory.'
  },
  {
    id: 'deal-2',
    title: 'Mega Academy Study Grant',
    category: 'deals',
    merchantName: 'Mega Education',
    discountValue: '25,000 Ks OFF',
    couponCode: 'LEARN10',
    minSpend: '80,000 Ks',
    expiryDate: 'Dec 15, 2026',
    iconType: 'education',
    image: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=600&auto=format&fit=crop&q=80',
    description: 'A special student discount voucher to make professional vocational skills more accessible for young people in Myanmar.'
  },
  {
    id: 'deal-3',
    title: 'Yangon Eats Monsoon Delivery',
    category: 'deals',
    merchantName: 'Yangon Eats Delivery',
    discountValue: 'Free Delivery',
    couponCode: 'YGNFREE',
    minSpend: '15,000 Ks',
    expiryDate: 'Oct 31, 2026',
    iconType: 'delivery',
    image: 'https://images.unsplash.com/photo-1526367790999-015078648c7e?w=600&auto=format&fit=crop&q=80',
    description: 'Order food from any partner restaurant in Yangon with absolute zero delivery charges using this coupon.'
  },

  // --- SHOPS / MARKETPLACE PRODUCTS ---
  {
    id: 'shp-1',
    title: 'Premium Shan Hills Organic Coffee (500g)',
    category: 'shops',
    price: 28000,
    shopName: 'Ywangan Gold Coffee Co.',
    stockStatus: 'In Stock',
    image: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=600&auto=format&fit=crop&q=80',
    description: 'Single-origin Arabica coffee beans grown ethically in Ywangan, Southern Shan State. Handpicked and expert medium-dark roasted.',
    rating: 4.9,
    reviewsCount: 184
  },
  {
    id: 'shp-2',
    title: 'Traditional Handcrafted Lotus Silk Scarf',
    category: 'shops',
    price: 65000,
    shopName: 'Inle Traditional Lotus Weaving',
    stockStatus: 'Only 5 Left!',
    image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&auto=format&fit=crop&q=80',
    description: 'An elegant, highly breathable scarf woven from pure lotus flower stems harvested in Inle Lake. Authentic luxury heirloom craft.',
    rating: 4.7,
    reviewsCount: 52
  },
  {
    id: 'shp-3',
    title: 'Eco-Friendly Bamboo Desktop Organizer',
    category: 'shops',
    price: 34000,
    shopName: 'Pyin Oo Lwin Bamboo EcoCrafts',
    stockStatus: 'In Stock',
    image: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=600&auto=format&fit=crop&q=80',
    description: 'Keep your working space tidy and fresh with this minimalist desk organizer crafted from local, mature, cured bamboo poles.',
    rating: 4.8,
    reviewsCount: 91
  }
];

export interface CartItem {
  item: MarketplaceItem;
  quantity: number;
}

export interface VendorRegistration {
  businessName: string;
  vendorName: string;
  phone: string;
  email: string;
  category: string;
  city: string;
  description: string;
}
