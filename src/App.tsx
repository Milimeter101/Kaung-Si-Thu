import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Search,
  MapPin,
  Calendar,
  Clock,
  User,
  BookOpen,
  Tag,
  ShoppingBag,
  Check,
  Plus,
  Minus,
  Trash2,
  Star,
  Percent,
  GraduationCap,
  Truck,
  Phone,
  ArrowRight,
  X,
  Sparkles,
  ShieldCheck,
  Award,
  Store,
  Menu,
  ChevronRight,
  ChevronDown,
  MessageSquare,
  Send,
  Edit,
  LayoutDashboard
} from 'lucide-react';
import {
  MARKETPLACE_DATA,
  MarketplaceItem,
  CartItem,
  VendorRegistration
} from './data';
import { UI_TRANSLATIONS, ITEM_TRANSLATIONS, Language } from './locales';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  // --- STATE ---
  const [lang, setLang] = useState<Language>(() => {
    return (localStorage.getItem('mega_lang') as Language) || 'en';
  });

  const handleLanguageChange = (newLang: Language) => {
    setLang(newLang);
    localStorage.setItem('mega_lang', newLang);
    triggerToast(newLang === 'my' ? 'ဘာသာစကားကို မြန်မာဘာသာသို့ ပြောင်းလဲလိုက်ပါပြီ' : 'Language switched to English', 'info');
  };

  // Translation helper
  const t = (key: string, replacements?: Record<string, string | number>) => {
    let text = UI_TRANSLATIONS[lang]?.[key] || UI_TRANSLATIONS['en']?.[key] || key;
    if (replacements) {
      Object.entries(replacements).forEach(([k, v]) => {
        text = text.replace(`{${k}}`, String(v));
      });
    }
    return text;
  };

  // Item localization helper
  const getLocalizedItem = (item: MarketplaceItem): MarketplaceItem => {
    const trans = ITEM_TRANSLATIONS[lang]?.[item.id];
    if (!trans) return item;
    return {
      ...item,
      title: trans.title || item.title,
      description: trans.description || item.description,
      location: trans.location !== undefined ? trans.location : item.location,
      instructor: trans.instructor !== undefined ? trans.instructor : item.instructor,
      duration: trans.duration !== undefined ? trans.duration : item.duration,
      shopName: trans.shopName !== undefined ? trans.shopName : item.shopName,
      merchantName: trans.merchantName !== undefined ? trans.merchantName : item.merchantName,
      stockStatus: trans.stockStatus !== undefined ? trans.stockStatus : item.stockStatus,
      discountValue: trans.discountValue !== undefined ? trans.discountValue : item.discountValue,
      minSpend: trans.minSpend !== undefined ? trans.minSpend : item.minSpend,
      expiryDate: trans.expiryDate !== undefined ? trans.expiryDate : item.expiryDate,
    };
  };

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'all' | 'events' | 'courses' | 'deals' | 'shops'>('all');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [revealedCoupons, setRevealedCoupons] = useState<{ [id: string]: boolean }>({});
  const [appliedCoupon, setAppliedCoupon] = useState<MarketplaceItem | null>(null);
  
  // Checkout & Booking Modals
  const [checkoutItem, setCheckoutItem] = useState<MarketplaceItem | null>(null);
  const [isCartCheckout, setIsCartCheckout] = useState(false);
  const [checkoutName, setCheckoutName] = useState('');
  const [checkoutPhone, setCheckoutPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'kpay' | 'wave'>('kpay');
  const [orderSuccess, setOrderSuccess] = useState<{ orderId: string; total: number; items: string[] } | null>(null);

  // Vendor Registration Modal
  const [isVendorOpen, setIsVendorOpen] = useState(false);
  const [vendorSuccess, setVendorSuccess] = useState(false);
  const [isSimulatedPickerOpen, setIsSimulatedPickerOpen] = useState(false);
  const [pickerUrlInput, setPickerUrlInput] = useState('');
  const [vendorForm, setVendorForm] = useState<VendorRegistration>({
    businessName: '',
    vendorName: '',
    phone: '',
    email: '',
    category: 'shops',
    city: 'Yangon',
    description: ''
  });

  // Notifications (Toast)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'deal' } | null>(null);
  
  // Search state within category
  const [cityFilter, setCityFilter] = useState<string>('All');
  const [maxPriceFilter, setMaxPriceFilter] = useState<number>(200000);
  const [sortByRating, setSortByRating] = useState<string>('default');

  // Vendor inventory list filter & sorting states
  const [vendorSearchQuery, setVendorSearchQuery] = useState<string>('');
  const [vendorCategoryFilter, setVendorCategoryFilter] = useState<string>('All');
  const [vendorSortOrder, setVendorSortOrder] = useState<string>('default');

  const [items, setItems] = useState<MarketplaceItem[]>(MARKETPLACE_DATA);
  const [viewMode, setViewMode] = useState<'customer' | 'vendor'>('customer');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // --- CHAT SYSTEM STATE ---
  const [chatRooms, setChatRooms] = useState<any[]>([
    {
      itemId: 'shp-1',
      itemTitle: 'Premium Shan Hills Organic Coffee (500g)',
      itemCategory: 'shops',
      vendorName: 'Ywangan Gold Coffee Co.',
      messages: [
        { id: '1', sender: 'vendor', text: 'Mingalaba! Welcome to Ywangan Gold Coffee. How can we help you today?', timestamp: new Date(Date.now() - 3600000) },
        { id: '2', sender: 'customer', text: 'Hi, is this coffee dark roast or medium roast?', timestamp: new Date(Date.now() - 1800000) },
        { id: '3', sender: 'vendor', text: 'It is a medium-dark roast, perfectly balanced to bring out rich chocolatey notes with a hint of orange blossom acidity.', timestamp: new Date(Date.now() - 1700000) }
      ]
    },
    {
      itemId: 'crs-1',
      itemTitle: 'Digital Marketing Mastery (Burmese)',
      itemCategory: 'courses',
      vendorName: 'Daw Hla Hla Win',
      messages: [
        { id: '1', sender: 'vendor', text: 'Mingalaba! I am Daw Hla Hla Win. Are you interested in accelerating your local business with Facebook and TikTok marketing?', timestamp: new Date(Date.now() - 7200000) },
        { id: '2', sender: 'customer', text: 'Yes, are the classes recorded or fully live?', timestamp: new Date(Date.now() - 3000000) },
        { id: '3', sender: 'vendor', text: 'They are fully live via Zoom, and you will also get lifetime access to the class recordings and our private discord group!', timestamp: new Date(Date.now() - 2900000) }
      ]
    }
  ]);
  const [activeChatRoomId, setActiveChatRoomId] = useState<string | null>(null);
  const [isChatBoxOpen, setIsChatBoxOpen] = useState(false);
  const [chatInputText, setChatInputText] = useState('');

  // --- VENDOR PRODUCT UPDATE STATE ---
  const [editingItem, setEditingItem] = useState<MarketplaceItem | null>(null);
  const [vendorProductForm, setVendorProductForm] = useState<{
    id: string;
    title: string;
    category: 'events' | 'courses' | 'shops';
    price: number;
    image: string;
    description: string;
    date: string;
    time: string;
    location: string;
    instructor: string;
    duration: string;
    shopName: string;
    stockStatus: string;
  }>({
    id: '',
    title: '',
    category: 'shops',
    price: 15000,
    image: '',
    description: '',
    date: '',
    time: '',
    location: '',
    instructor: '',
    duration: '',
    shopName: '',
    stockStatus: 'In Stock'
  });

  // Trigger Toast helper
  const triggerToast = (message: string, type: 'success' | 'info' | 'deal' = 'success') => {
    setToast({ message, type });
  };

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // --- FILTERING LOGIC ---
  const localizedItems = useMemo(() => {
    return items.map(getLocalizedItem);
  }, [items, lang]);

  const filteredItems = useMemo(() => {
    let result = localizedItems.filter((item) => {
      // 1. Category Filter
      if (activeCategory !== 'all' && item.category !== activeCategory) {
        return false;
      }
      
      // 2. City Filter (Optional meta filter for local experience)
      if (cityFilter !== 'All') {
        const itemLocation = item.location?.toLowerCase() || '';
        if (!itemLocation.includes(cityFilter.toLowerCase())) {
          return false;
        }
      }

      // 3. Price Filter (if price is set on the item)
      if (item.price !== undefined && item.price > maxPriceFilter) {
        return false;
      }

      // 4. Search Query Filter
      if (!searchQuery.trim()) return true;
      const query = searchQuery.toLowerCase();
      return (
        item.title.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.instructor?.toLowerCase().includes(query) ||
        item.shopName?.toLowerCase().includes(query) ||
        item.merchantName?.toLowerCase().includes(query)
      );
    });

    // 5. Sort by Rating
    if (sortByRating === 'highest') {
      result = [...result].sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (sortByRating === 'lowest') {
      result = [...result].sort((a, b) => (a.rating || 0) - (b.rating || 0));
    }

    return result;
  }, [localizedItems, activeCategory, cityFilter, searchQuery, maxPriceFilter, sortByRating]);

  const filteredVendorItems = useMemo(() => {
    let result = items.map(getLocalizedItem).filter((item) => {
      // 1. Category Filter
      if (vendorCategoryFilter !== 'All' && item.category !== vendorCategoryFilter.toLowerCase()) {
        return false;
      }
      
      // 2. Search Query Filter
      if (!vendorSearchQuery.trim()) return true;
      const query = vendorSearchQuery.toLowerCase();
      return (
        item.title.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.instructor?.toLowerCase().includes(query) ||
        item.shopName?.toLowerCase().includes(query) ||
        item.merchantName?.toLowerCase().includes(query)
      );
    });

    // 3. Sort Order
    if (vendorSortOrder === 'price-high') {
      result = [...result].sort((a, b) => (b.price || 0) - (a.price || 0));
    } else if (vendorSortOrder === 'price-low') {
      result = [...result].sort((a, b) => (a.price || 0) - (b.price || 0));
    } else if (vendorSortOrder === 'rating-high') {
      result = [...result].sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (vendorSortOrder === 'rating-low') {
      result = [...result].sort((a, b) => (a.rating || 0) - (b.rating || 0));
    }

    return result;
  }, [items, vendorSearchQuery, vendorCategoryFilter, vendorSortOrder, lang]);

  // --- CHAT SYSTEM HANDLERS ---
  const startChatWithVendor = (item: MarketplaceItem) => {
    const localizedItem = getLocalizedItem(item);
    const vendorName = localizedItem.instructor || localizedItem.shopName || localizedItem.merchantName || 'Verified Vendor';
    const existingRoom = chatRooms.find((room) => room.itemId === item.id);
    
    if (!existingRoom) {
      const initText = lang === 'my'
        ? `မင်္ဂလာပါခင်ဗျာ! ကျွန်ုပ်တို့၏ ဆိုင်ရှင်ချန်နယ်မှ ကြိုဆိုပါတယ်။ "${localizedItem.title}" နှင့်ပတ်သက်ပြီး မေးမြန်းပေးသည့်အတွက် အထူးကျေးဇူးတင်ရှိပါတယ်ခင်ဗျာ။ ဘာများ ကူညီပေးရမလဲခင်ဗျာ။`
        : `Mingalaba! Welcome to our vendor channel. Thank you for inquiring about "${localizedItem.title}". How can we assist you today?`;

      const newRoom = {
        itemId: item.id,
        itemTitle: localizedItem.title,
        itemCategory: item.category,
        vendorName: vendorName,
        messages: [
          {
            id: 'init-1',
            sender: 'vendor',
            text: initText,
            timestamp: new Date()
          }
        ],
        isTyping: false
      };
      setChatRooms((prev) => [newRoom, ...prev]);
    }
    
    setActiveChatRoomId(item.id);
    setIsChatBoxOpen(true);
    triggerToast(lang === 'my' ? `${vendorName} နှင့် စကားပြောပါ` : `Chatting with ${vendorName}`, 'info');
  };

  const handleSendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInputText.trim() || !activeChatRoomId) return;

    const userText = chatInputText.trim();
    setChatInputText('');

    const currentRoom = chatRooms.find((r) => r.itemId === activeChatRoomId);
    if (!currentRoom) return;

    const previousHistory = currentRoom.messages || [];

    setChatRooms((prev) =>
      prev.map((room) => {
        if (room.itemId === activeChatRoomId) {
          return {
            ...room,
            messages: [
              ...room.messages,
              {
                id: `msg-${Date.now()}`,
                sender: 'customer',
                text: userText,
                timestamp: new Date()
              }
            ],
            isTyping: true
          };
        }
        return room;
      })
    );

    const item = items.find((i) => i.id === activeChatRoomId);
    const localizedItem = item ? getLocalizedItem(item) : undefined;

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: userText,
          history: previousHistory,
          itemContext: localizedItem || item,
          language: lang
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get chat reply from Gemini');
      }

      const data = await response.json();
      const botResponse = data.text;

      setChatRooms((prev) =>
        prev.map((room) => {
          if (room.itemId === activeChatRoomId) {
            return {
              ...room,
              messages: [
                ...room.messages,
                {
                  id: `msg-reply-${Date.now()}`,
                  sender: 'vendor',
                  text: botResponse,
                  timestamp: new Date()
                }
              ],
              isTyping: false
            };
          }
          return room;
        })
      );
    } catch (err) {
      console.error(err);
      const errorMsg = "မင်္ဂလာပါခင်ဗျာ! အခုအချိန်မှာ ကွန်ရက်အခက်အခဲကြောင့် သို့မဟုတ် Gemini API key မရှိသေးတာကြောင့် ချိတ်ဆက်လို့မရနိုင်ဖြစ်နေပါတယ်ခင်ဗျာ။ Secrets မှာ API key ရှိမရှိ ပြန်လည်စစ်ဆေးပေးပါဦး။";
      setChatRooms((prev) =>
        prev.map((room) => {
          if (room.itemId === activeChatRoomId) {
            return {
              ...room,
              messages: [
                ...room.messages,
                {
                  id: `msg-reply-error-${Date.now()}`,
                  sender: 'vendor',
                  text: errorMsg,
                  timestamp: new Date()
                }
              ],
              isTyping: false
            };
          }
          return room;
        })
      );
    }
  };

  // --- VENDOR PRODUCT UPDATE HANDLERS ---
  const handleSaveVendorProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vendorProductForm.title.trim() || !vendorProductForm.description.trim()) {
      triggerToast('Title and Description are required', 'info');
      return;
    }

    const finalImage = vendorProductForm.image.trim() || 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=600&auto=format&fit=crop&q=80';

    if (editingItem) {
      const updatedItem: MarketplaceItem = {
        ...editingItem,
        title: vendorProductForm.title,
        category: vendorProductForm.category,
        price: Number(vendorProductForm.price),
        image: finalImage,
        description: vendorProductForm.description,
        date: vendorProductForm.category === 'events' ? (vendorProductForm.date || 'Oct 24, 2026') : undefined,
        time: vendorProductForm.category === 'events' ? (vendorProductForm.time || '6:00 PM - 9:00 PM') : undefined,
        location: vendorProductForm.category === 'events' ? (vendorProductForm.location || 'Yangon, Myanmar') : undefined,
        instructor: vendorProductForm.category === 'courses' ? (vendorProductForm.instructor || 'Academy Instructor') : undefined,
        duration: vendorProductForm.category === 'courses' ? (vendorProductForm.duration || '4 Weeks Self-paced') : undefined,
        shopName: vendorProductForm.category === 'shops' ? (vendorProductForm.shopName || 'Boutique Seller') : undefined,
        stockStatus: vendorProductForm.category === 'shops' ? (vendorProductForm.stockStatus || 'In Stock') : undefined,
      };

      setItems((prev) =>
        prev.map((item) => (item.id === editingItem.id ? updatedItem : item))
      );
      triggerToast(`Updated "${vendorProductForm.title}" successfully`, 'success');
      setEditingItem(null);
    } else {
      const newItem: MarketplaceItem = {
        id: `custom-${Date.now()}`,
        title: vendorProductForm.title,
        category: vendorProductForm.category,
        price: Number(vendorProductForm.price),
        image: finalImage,
        description: vendorProductForm.description,
        rating: 5.0,
        reviewsCount: 1,
        date: vendorProductForm.category === 'events' ? (vendorProductForm.date || 'Oct 24, 2026') : undefined,
        time: vendorProductForm.category === 'events' ? (vendorProductForm.time || '6:00 PM - 9:00 PM') : undefined,
        location: vendorProductForm.category === 'events' ? (vendorProductForm.location || 'Yangon, Myanmar') : undefined,
        instructor: vendorProductForm.category === 'courses' ? (vendorProductForm.instructor || 'Academy Instructor') : undefined,
        duration: vendorProductForm.category === 'courses' ? (vendorProductForm.duration || '4 Weeks Self-paced') : undefined,
        shopName: vendorProductForm.category === 'shops' ? (vendorProductForm.shopName || 'Boutique Seller') : undefined,
        stockStatus: vendorProductForm.category === 'shops' ? (vendorProductForm.stockStatus || 'In Stock') : 'In Stock',
      };

      setItems((prev) => [newItem, ...prev]);
      triggerToast(`Added "${vendorProductForm.title}" to active storefront directory!`, 'success');
    }

    setVendorProductForm({
      id: '',
      title: '',
      category: 'shops',
      price: 15000,
      image: '',
      description: '',
      date: '',
      time: '',
      location: '',
      instructor: '',
      duration: '',
      shopName: '',
      stockStatus: 'In Stock'
    });
  };

  const handleEditItem = (item: MarketplaceItem) => {
    setEditingItem(item);
    setVendorProductForm({
      id: item.id,
      title: item.title,
      category: item.category,
      price: item.price || 0,
      image: item.image,
      description: item.description,
      date: item.date || '',
      time: item.time || '',
      location: item.location || '',
      instructor: item.instructor || '',
      duration: item.duration || '',
      shopName: item.shopName || '',
      stockStatus: item.stockStatus || 'In Stock'
    });
    
    const formEl = document.getElementById('vendor-form-section');
    if (formEl) {
      formEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleDeleteItem = (id: string, name: string) => {
    if (confirm(`Are you sure you want to remove "${name}" from the active marketplace directory?`)) {
      setItems((prev) => prev.filter((item) => item.id !== id));
      triggerToast(`Removed "${name}" from listings`, 'info');
      if (editingItem?.id === id) {
        setEditingItem(null);
      }
    }
  };

  // --- CART MANAGEMENT ---
  const addToCart = (item: MarketplaceItem) => {
    setCart((prev) => {
      const existing = prev.find((cartItem) => cartItem.item.id === item.id);
      if (existing) {
        triggerToast(`Updated quantity of "${item.title}" in cart`, 'info');
        return prev.map((cartItem) =>
          cartItem.item.id === item.id ? { ...cartItem, quantity: cartItem.quantity + 1 } : cartItem
        );
      }
      triggerToast(`Added "${item.title}" to cart`, 'success');
      return [...prev, { item, quantity: 1 }];
    });
  };

  const updateCartQuantity = (id: string, amount: number) => {
    setCart((prev) => {
      return prev
        .map((cartItem) => {
          if (cartItem.item.id === id) {
            const newQty = cartItem.quantity + amount;
            return { ...cartItem, quantity: newQty };
          }
          return cartItem;
        })
        .filter((cartItem) => cartItem.quantity > 0);
    });
  };

  const removeFromCart = (id: string, name: string) => {
    setCart((prev) => prev.filter((cartItem) => cartItem.item.id !== id));
    triggerToast(`Removed "${name}" from cart`, 'info');
  };

  const totalCartPrice = useMemo(() => {
    return cart.reduce((total, cartItem) => total + (cartItem.item.price || 0) * cartItem.quantity, 0);
  }, [cart]);

  const discountAmount = useMemo(() => {
    if (!appliedCoupon) return 0;
    
    // Calculate simulated discount
    if (appliedCoupon.couponCode === 'MEGADEAL20') {
      // 10% cashback/discount
      return checkoutItem ? Math.floor(checkoutItem.price! * 0.1) : Math.floor(totalCartPrice * 0.1);
    } else if (appliedCoupon.couponCode === 'LEARN10') {
      // 25,000 Ks off if minSpend is met
      const spend = checkoutItem ? checkoutItem.price! : totalCartPrice;
      if (spend >= 80000) {
        return 25000;
      }
    } else if (appliedCoupon.couponCode === 'YGNFREE') {
      // Free Delivery (Simulate 3000 Ks discount)
      return 3000;
    }
    return 0;
  }, [appliedCoupon, checkoutItem, totalCartPrice]);

  // --- COUPON ACTIONS ---
  const handleRevealCoupon = (id: string, code: string) => {
    if (!revealedCoupons[id]) {
      setRevealedCoupons((prev) => ({ ...prev, [id]: true }));
      triggerToast(`Revealed Promo Code: ${code}! Click to copy/apply.`, 'deal');
    }
  };

  const applyPromoCode = (coupon: MarketplaceItem) => {
    setAppliedCoupon(coupon);
    triggerToast(`Applied coupon "${coupon.couponCode}" successfully!`, 'success');
  };

  // --- CHECKOUT SUBMISSION ---
  const handleBookingStart = (item: MarketplaceItem) => {
    setCheckoutItem(item);
    setIsCartCheckout(false);
  };

  const handleCartCheckoutStart = () => {
    if (cart.length === 0) {
      triggerToast('Your shopping cart is empty!', 'info');
      return;
    }
    setCheckoutItem(null);
    setIsCartCheckout(true);
  };

  const handleConfirmCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkoutName.trim() || !checkoutPhone.trim()) {
      triggerToast('Please fill out all fields', 'info');
      return;
    }

    const msisdnRegex = /^(09|\+?959)?(2|4|5|6|7|8|9)\d{7,8}$/;
    if (!msisdnRegex.test(checkoutPhone.replace(/\s+/g, ''))) {
      triggerToast('Please enter a valid Myanmar mobile number', 'info');
      return;
    }

    const orderId = `MGP-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
    const itemsList = checkoutItem 
      ? [checkoutItem.title] 
      : cart.map(item => `${item.item.title} (x${item.quantity})`);
    
    const finalTotal = checkoutItem 
      ? (checkoutItem.price || 0) - discountAmount 
      : totalCartPrice - discountAmount;

    setOrderSuccess({
      orderId,
      total: Math.max(0, finalTotal),
      items: itemsList
    });

    // Clear cart if it was a cart checkout
    if (isCartCheckout) {
      setCart([]);
    }
    
    // Clear forms
    setCheckoutName('');
    setCheckoutPhone('');
    setAppliedCoupon(null);
  };

  // --- VENDOR REGISTRATION ---
  const handleVendorRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vendorForm.businessName.trim() || !vendorForm.vendorName.trim() || !vendorForm.phone.trim()) {
      triggerToast('Please fill required fields', 'info');
      return;
    }

    const category = vendorForm.category as 'events' | 'courses' | 'shops';
    let placeholderImg = '';
    if (category === 'events') {
      placeholderImg = 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=600&auto=format&fit=crop&q=80';
    } else if (category === 'courses') {
      placeholderImg = 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&auto=format&fit=crop&q=80';
    } else {
      placeholderImg = 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600&auto=format&fit=crop&q=80';
    }

    const newVendorItem: MarketplaceItem = {
      id: `custom-shp-${Date.now()}`,
      title: vendorForm.businessName,
      category: category,
      price: category === 'shops' ? 15000 : category === 'courses' ? 50000 : 10000,
      shopName: vendorForm.businessName,
      instructor: category === 'courses' ? vendorForm.vendorName : undefined,
      location: category === 'events' ? `${vendorForm.city}, Myanmar` : undefined,
      stockStatus: 'In Stock',
      image: placeholderImg,
      description: vendorForm.description || 'Custom registered partner offering high quality products and services in our directory.',
      rating: 5.0,
      reviewsCount: 1
    };

    setItems((prev) => [newVendorItem, ...prev]);

    // Show the requested Myanmar successful confirmation toast
    triggerToast("လျှောက်လွှာအား အောင်မြင်စွာ လက်ခံရရှိပါပြီ။ မကြာမီ စစ်ဆေးပြီး အကြောင်းပြန်ကြားပေးပါမည်။", 'success');
    
    // Close the modal automatically and reset form
    setIsVendorOpen(false);
    setVendorSuccess(false);
    setVendorForm({
      businessName: '',
      vendorName: '',
      phone: '',
      email: '',
      category: 'shops',
      city: 'Yangon',
      description: ''
    });
  };

  const handleCloseSuccess = () => {
    setOrderSuccess(null);
    setCheckoutItem(null);
    setIsCartCheckout(false);
  };

  const handleCloseVendor = () => {
    setIsVendorOpen(false);
    setVendorSuccess(false);
    setVendorForm({
      businessName: '',
      vendorName: '',
      phone: '',
      email: '',
      category: 'shops',
      city: 'Yangon',
      description: ''
    });
  };

  return (
    <div id="mega-app-root" lang={lang} className={`min-h-screen bg-[#f8fafc] text-slate-800 flex flex-col antialiased ${lang === 'my' ? 'font-myanmar' : 'font-sans'}`}>
      
      {/* --- FLOATING TOAST --- */}
      {toast && (
        <div 
          id="toast-notification"
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-4 rounded-xl shadow-2xl transition-all transform duration-300 translate-y-0 scale-100 ${
            toast.type === 'success' 
              ? 'bg-emerald-600 text-white' 
              : toast.type === 'deal'
              ? 'bg-amber-500 text-slate-900 font-medium'
              : 'bg-slate-900 text-white'
          }`}
        >
          <Sparkles className="w-5 h-5 shrink-0 animate-bounce" />
          <span className="text-sm md:text-base">{toast.message}</span>
        </div>
      )}

      {/* --- HEADER NAVBAR --- */}
      <header id="app-navbar" className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-100 shadow-sm transition-all">
        <div className="max-w-7xl xl:max-w-7xl 2xl:max-w-[1500px] 3xl:max-w-[1800px] 4xl:max-w-[2400px] w-full mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <div id="brand-logo-container" className="flex items-center gap-3 cursor-pointer shrink-0 animate-pulse-soft" onClick={() => { setActiveCategory('all'); setSearchQuery(''); }}>
              <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-brand-primary via-brand-teal to-brand-secondary flex items-center justify-center text-white font-black shadow-lg shadow-brand-primary/20 transform hover:scale-105 transition-transform">
                <Store className="w-6 h-6" />
              </div>
              <div className="flex flex-col">
                <span className="text-lg sm:text-xl font-black tracking-tight bg-gradient-to-r from-slate-900 via-brand-primary to-brand-secondary bg-clip-text text-transparent font-display leading-tight">
                  MEGA DIGITAL
                </span>
                <span className="text-[9px] sm:text-[10px] font-bold tracking-widest text-slate-400 font-mono uppercase">
                  Marketplace & Directory
                </span>
              </div>
            </div>

            {/* Navigation Tabs & Side-by-Side Search - Desktop only (lg+) */}
            <div className="hidden lg:flex items-center gap-4 xl:gap-6 flex-1 justify-center px-4 max-w-4xl">
              <nav id="navbar-navigation" className="flex items-center gap-1">
                {viewMode === 'customer' ? (
                  <>
                    <button 
                      id="nav-tab-home"
                      onClick={() => { setActiveCategory('all'); setCityFilter('All'); }}
                      className={`px-3 py-2 rounded-lg text-xs xl:text-sm font-semibold transition-all cursor-pointer ${
                        activeCategory === 'all' 
                          ? 'bg-slate-100 text-slate-950 font-bold' 
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      {t('home')}
                    </button>
                    <button 
                      id="nav-tab-events"
                      onClick={() => { setActiveCategory('events'); }}
                      className={`px-3 py-2 rounded-lg text-xs xl:text-sm font-semibold transition-all cursor-pointer ${
                        activeCategory === 'events' 
                          ? 'bg-emerald-50 text-brand-primary font-bold' 
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      {t('events')}
                    </button>
                    <button 
                      id="nav-tab-courses"
                      onClick={() => { setActiveCategory('courses'); }}
                      className={`px-3 py-2 rounded-lg text-xs xl:text-sm font-semibold transition-all cursor-pointer ${
                        activeCategory === 'courses' 
                          ? 'bg-teal-50 text-brand-teal font-bold' 
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      {t('courses')}
                    </button>
                    <button 
                      id="nav-tab-deals"
                      onClick={() => { setActiveCategory('deals'); }}
                      className={`px-3 py-2 rounded-lg text-xs xl:text-sm font-semibold transition-all cursor-pointer ${
                        activeCategory === 'deals' 
                          ? 'bg-amber-50 text-brand-secondary font-bold' 
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      {t('hotDeals')}
                    </button>
                    <button 
                      id="nav-tab-shops"
                      onClick={() => { setActiveCategory('shops'); }}
                      className={`px-3 py-2 rounded-lg text-xs xl:text-sm font-semibold transition-all cursor-pointer ${
                        activeCategory === 'shops' 
                          ? 'bg-emerald-50 text-brand-primary font-bold' 
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      {t('shops')}
                    </button>
                  </>
                ) : (
                  <div className="flex items-center gap-2 px-4 py-1.5 bg-emerald-50 text-brand-primary border border-emerald-100 rounded-full font-extrabold text-xs tracking-wider uppercase font-mono shadow-sm">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
                    {t('vendorAdminActive')}
                  </div>
                )}
              </nav>

              {/* Header Compact Search Input (lg+) */}
              {viewMode === 'customer' && (
                <div className="relative flex items-center bg-slate-50 border border-slate-200/60 rounded-xl px-2.5 py-1.5 w-44 xl:w-60 focus-within:bg-white focus-within:border-brand-primary transition-all">
                  <Search className="text-slate-400 w-3.5 h-3.5 mr-1.5 shrink-0" />
                  <input 
                    type="text"
                    placeholder={t('searchPlaceholder').split('...')[0] + '...'}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-transparent text-xs text-slate-800 placeholder-slate-400 focus:outline-none font-medium"
                  />
                  {searchQuery && (
                    <button onClick={() => setSearchQuery('')} className="text-slate-400 hover:text-slate-600 transition-colors">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Actions Panel */}
            <div id="navbar-actions" className="flex items-center gap-2 sm:gap-3 shrink-0">
              {/* Modern Language Switcher (hidden on mobile, fully handled inside Drawer for mobile screen space) */}
              <div className="hidden sm:flex items-center bg-slate-100 border border-slate-200/50 p-1 rounded-xl h-11 shrink-0 shadow-inner">
                <button
                  onClick={() => handleLanguageChange('en')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-black transition-all cursor-pointer ${
                    lang === 'en'
                      ? 'bg-white text-slate-950 shadow-sm border border-slate-200/30'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                  title="English"
                >
                  EN
                </button>
                <button
                  onClick={() => handleLanguageChange('my')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-black transition-all cursor-pointer ${
                    lang === 'my'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-500 hover:text-emerald-600'
                  }`}
                  title="မြန်မာဘာသာ"
                >
                  🇲🇲
                </button>
              </div>

              {viewMode === 'customer' ? (
                <>
                  {/* Cart Toggle (Always visible) */}
                  <button 
                    id="cart-toggle-btn"
                    onClick={() => setIsCartOpen(true)}
                    className="relative w-11 h-11 flex items-center justify-center rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 transition-colors border border-slate-200/60 cursor-pointer"
                    aria-label="Toggle Shopping Cart"
                  >
                    <ShoppingBag className="w-5 h-5" />
                    {cart.length > 0 && (
                      <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-brand-primary text-white font-bold text-[10px] flex items-center justify-center animate-bounce">
                        {cart.reduce((total, cItem) => total + cItem.quantity, 0)}
                      </span>
                    )}
                  </button>

                  {/* Vendor Panel toggle (Desktop only, mobile handles inside Hamburger menu) */}
                  <button 
                    id="switch-to-vendor-btn"
                    onClick={() => { setViewMode('vendor'); triggerToast('Switched to Vendor Dashboard', 'info'); }}
                    className="hidden lg:flex px-4 py-2.5 rounded-xl text-xs xl:text-sm font-bold bg-emerald-600 text-white hover:bg-emerald-700 active:scale-95 transition-all items-center gap-1.5 shadow-md shadow-emerald-500/10 cursor-pointer"
                  >
                    <LayoutDashboard className="w-4 h-4 shrink-0" />
                    <span>{t('vendorDashboard')}</span>
                  </button>

                  {/* Vendor register Button (Desktop only, mobile handles inside Hamburger menu) */}
                  <button 
                    id="vendor-register-navbar-btn"
                    onClick={() => setIsVendorOpen(true)}
                    className="hidden xl:flex px-4 py-2.5 rounded-xl text-xs xl:text-sm font-bold bg-slate-900 text-white hover:bg-brand-primary hover:shadow-lg hover:shadow-brand-primary/10 active:scale-95 transition-all items-center gap-2 border border-transparent cursor-pointer"
                  >
                    <Store className="w-4 h-4 shrink-0" />
                    <span>{t('joinNetwork')}</span>
                  </button>
                </>
              ) : (
                <button 
                  id="switch-to-customer-btn"
                  onClick={() => { setViewMode('customer'); triggerToast('Switched to Buyer Storefront', 'info'); }}
                  className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-slate-900 text-white hover:bg-slate-800 active:scale-95 transition-all flex items-center gap-2 cursor-pointer shadow-md"
                >
                  <ShoppingBag className="w-4 h-4 shrink-0" />
                  <span>{t('backToStorefront')}</span>
                </button>
              )}

              {/* Hamburger Menu Button (Mobile & Tablet - visible on lg:hidden) */}
              <button
                id="mobile-hamburger-btn"
                onClick={() => setIsMobileMenuOpen(true)}
                className="flex lg:hidden w-11 h-11 items-center justify-center rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200/60 transition-colors cursor-pointer"
                title="Menu"
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* --- HERO SECTION --- */}
      {viewMode === 'customer' ? (
        <>
          <section id="hero-banner-section" className="relative bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 text-white py-16 md:pt-16 md:pb-20 px-4 overflow-hidden border-b border-slate-800">
        {/* Abstract background graphics */}
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute top-10 left-10 w-96 h-96 rounded-full bg-brand-primary blur-3xl"></div>
          <div className="absolute bottom-10 right-10 w-96 h-96 rounded-full bg-brand-secondary blur-3xl"></div>
        </div>

        <div className="max-w-4xl mx-auto text-center relative z-10 flex flex-col items-center">
          {/* Welcome Tagline */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 mb-6 animate-pulse-soft">
            <span className="w-2.5 h-2.5 rounded-full bg-brand-primary"></span>
            <span className="text-xs font-bold font-mono tracking-wide text-brand-secondary">
              {t('welcomeTagline')}
            </span>
          </div>

          <h1 className={`text-4xl sm:text-5xl md:text-6xl font-black text-center mb-6 font-display max-w-3xl ${lang === 'my' ? 'leading-relaxed tracking-normal py-1' : 'leading-none tracking-tight'}`}>
            {t('heroTitlePrefix')}
            <span className="bg-gradient-to-r from-emerald-400 via-brand-secondary to-teal-300 bg-clip-text text-transparent">
              {t('heroTitleHighlight')}
            </span>
          </h1>

          <p className="text-slate-300 text-base sm:text-lg md:text-xl max-w-2xl mb-8 leading-relaxed font-sans">
            {t('heroDescription')}
          </p>

          {/* Interactive Search Bar Panel */}
          <div className="w-full max-w-2xl bg-white rounded-2xl p-2 shadow-2xl flex flex-col md:flex-row gap-2 border border-slate-100">
            <div className="flex-1 flex items-center px-3 gap-2">
              <Search className="text-slate-400 w-5 h-5 shrink-0" />
              <input 
                type="text" 
                placeholder={t('searchPlaceholder')} 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full py-3 bg-transparent text-slate-800 placeholder-slate-400 focus:outline-none text-base font-medium"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="p-1 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* City Filter Selection */}
            <div className="flex items-center border-t md:border-t-0 md:border-l border-slate-100 px-3 py-2 md:py-0 shrink-0 gap-2">
              <MapPin className="text-brand-primary w-4 h-4 shrink-0" />
              <select 
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
                className="bg-transparent text-slate-700 text-sm font-semibold focus:outline-none pr-6 cursor-pointer appearance-none relative"
                style={{ backgroundImage: 'url("data:image/svg+xml;utf8,<svg fill=\'%2364748b\' height=\'24\' viewBox=\'0 0 24 24\' width=\'24\' xmlns=\'http://www.w3.org/2000/svg\'><path d=\'M7 10l5 5 5-5z\'/><path d=\'M0 0h24v24H0z\' fill=\'none\'/></svg>")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right center' }}
              >
                <option value="All">{t('allCities')}</option>
                <option value="Yangon">Yangon</option>
                <option value="Inle">Inle Lake</option>
                <option value="Ywangan">Ywangan</option>
                <option value="Pyin Oo Lwin">Pyin Oo Lwin</option>
              </select>
            </div>
            
            <button 
              onClick={() => triggerToast(lang === 'my' ? `ရှာဖွေမှုရလဒ်များကို စစ်ထုတ်နေပါသည်` : `Filtering results for "${searchQuery || 'all items'}"`, 'info')}
              className="px-6 py-3 rounded-xl bg-brand-primary hover:bg-emerald-700 text-white font-bold transition-all shadow-md shadow-brand-primary/20 active:scale-98 text-sm shrink-0 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {t('searchHubBtn')}
            </button>
          </div>

          {/* Quick Stats / Badges */}
          <div className="flex flex-wrap items-center justify-center gap-3 mt-8">
            <span className="text-xs font-semibold text-slate-400 font-mono tracking-wider">{t('popularSearches')}</span>
            <button onClick={() => { setSearchQuery('Music'); setActiveCategory('events'); }} className="px-3 py-1 rounded-full bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors text-xs font-semibold">
              #MusicFestival
            </button>
            <button onClick={() => { setSearchQuery('Digital Marketing'); setActiveCategory('courses'); }} className="px-3 py-1 rounded-full bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors text-xs font-semibold">
              #MarketingClass
            </button>
            <button onClick={() => { setSearchQuery('Coffee'); setActiveCategory('shops'); }} className="px-3 py-1 rounded-full bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors text-xs font-semibold">
              #OrganicCoffee
            </button>
            <button onClick={() => { setSearchQuery('Cashback'); setActiveCategory('deals'); }} className="px-3 py-1 rounded-full bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors text-xs font-semibold">
              #KBZPayDeals
            </button>
          </div>
        </div>
      </section>

      {/* --- CORE CONTENT LAYOUT & CATEGORY FILTER BAR --- */}
      <main id="main-content-layout" className="flex-1 max-w-7xl xl:max-w-7xl 2xl:max-w-[1500px] 3xl:max-w-[1800px] 4xl:max-w-[2400px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 pb-24 lg:pb-10">
        
        {/* Section Category Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-slate-200 mb-10">
          <div>
            <h2 className="text-3xl font-black tracking-tight text-slate-900 font-display">
              {activeCategory === 'all' && t('directoryShowcase')}
              {activeCategory === 'events' && t('eventsSubHeader')}
              {activeCategory === 'courses' && t('coursesSubHeader')}
              {activeCategory === 'deals' && t('dealsSubHeader')}
              {activeCategory === 'shops' && t('shopsSubHeader')}
            </h2>
            <p className="text-slate-500 mt-1.5 font-medium">
              {activeCategory === 'all' && t('directoryShowcaseSub')}
              {activeCategory === 'events' && t('eventsSubDesc')}
              {activeCategory === 'courses' && t('coursesSubDesc')}
              {activeCategory === 'deals' && t('dealsSubDesc')}
              {activeCategory === 'shops' && t('shopsSubDesc')}
            </p>
          </div>

          {/* Quick Segment Filter Bar */}
          <div className="flex flex-wrap items-center gap-2 bg-slate-100 p-1.5 rounded-xl border border-slate-200/60 shrink-0 self-start md:self-auto">
            <button
              onClick={() => { setActiveCategory('all'); }}
              className={`px-4 py-2 rounded-lg text-xs md:text-sm font-bold tracking-tight transition-all cursor-pointer ${
                activeCategory === 'all' 
                  ? 'bg-white text-slate-900 shadow-md shadow-slate-900/5' 
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t('allDirectories')}
            </button>
            <button
              onClick={() => { setActiveCategory('events'); }}
              className={`px-4 py-2 rounded-lg text-xs md:text-sm font-bold tracking-tight transition-all cursor-pointer ${
                activeCategory === 'events' 
                  ? 'bg-brand-primary text-white shadow-md shadow-brand-primary/10' 
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t('eventCat')}
            </button>
            <button
              onClick={() => { setActiveCategory('courses'); }}
              className={`px-4 py-2 rounded-lg text-xs md:text-sm font-bold tracking-tight transition-all cursor-pointer ${
                activeCategory === 'courses' 
                  ? 'bg-brand-teal text-white shadow-md shadow-brand-teal/10' 
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t('courseCat')}
            </button>
            <button
              onClick={() => { setActiveCategory('deals'); }}
              className={`px-4 py-2 rounded-lg text-xs md:text-sm font-bold tracking-tight transition-all cursor-pointer ${
                activeCategory === 'deals' 
                  ? 'bg-brand-secondary text-slate-900 shadow-md shadow-brand-secondary/10' 
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t('coupons')}
            </button>
            <button
              onClick={() => { setActiveCategory('shops'); }}
              className={`px-4 py-2 rounded-lg text-xs md:text-sm font-bold tracking-tight transition-all cursor-pointer ${
                activeCategory === 'shops' 
                  ? 'bg-brand-primary text-white shadow-md shadow-brand-primary/10' 
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t('shops')}
            </button>
          </div>
        </div>

        {/* --- FILTERS & SORTING CONTROL PANEL --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white p-5 rounded-2xl border border-slate-200/80 mb-8 shadow-sm">
          {/* Filter by Price Range */}
          <div className="flex flex-col justify-center">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <span>💰</span> {lang === 'my' ? 'ဈေးနှုန်းအကန့်အသတ် စစ်ထုတ်ရန်' : 'Filter by Price Range'}
              </span>
              <span className="text-xs font-black text-brand-primary bg-emerald-50 px-2.5 py-1 rounded-lg">
                {maxPriceFilter === 200000 
                  ? (lang === 'my' ? 'အားလုံး' : 'Any Price') 
                  : `${maxPriceFilter.toLocaleString()} Ks`
                }
              </span>
            </div>
            <input 
              type="range" 
              min="10000" 
              max="200000" 
              step="5000"
              value={maxPriceFilter}
              onChange={(e) => setMaxPriceFilter(Number(e.target.value))}
              className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-brand-primary"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-1 font-semibold">
              <span>10,000 Ks</span>
              <span>100,000 Ks</span>
              <span>200,000 Ks+</span>
            </div>
          </div>

          {/* Sort by Rating */}
          <div className="flex flex-col md:items-end justify-center">
            <div className="w-full md:max-w-xs">
              <div className="flex items-center justify-between md:justify-start gap-2 mb-2">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <span>⭐</span> {lang === 'my' ? 'အဆင့်သတ်မှတ်ချက်ဖြင့် စီရန်' : 'Sort by Rating'}
                </span>
              </div>
              <div className="relative">
                <select
                  value={sortByRating}
                  onChange={(e) => setSortByRating(e.target.value)}
                  className="w-full appearance-none pl-4 pr-10 py-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none focus:border-brand-primary cursor-pointer transition-colors"
                  style={{ backgroundImage: 'url("data:image/svg+xml;utf8,<svg fill=\'%2364748b\' height=\'20\' viewBox=\'0 0 24 24\' width=\'20\' xmlns=\'http://www.w3.org/2000/svg\'><path d=\'M7 10l5 5 5-5z\'/><path d=\'M0 0h24v24H0z\' fill=\'none\'/></svg>")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center' }}
                >
                  <option value="default">{lang === 'my' ? 'ပုံမှန် (Featured)' : 'Default / Featured'}</option>
                  <option value="highest">{lang === 'my' ? 'အဆင့်အမြင့်ဆုံး အရင်' : 'Highest Rating First (5.0 → 1.0)'}</option>
                  <option value="lowest">{lang === 'my' ? 'အဆင့်အနိမ့်ဆုံး အရင်' : 'Lowest Rating First (1.0 → 5.0)'}</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Search / Filter Indicator */}
        {(searchQuery || cityFilter !== 'All' || maxPriceFilter < 200000 || sortByRating !== 'default') && (
          <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200/60 rounded-xl mb-8">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold text-slate-400 font-mono tracking-wider">{t('activeFilters')}</span>
              {searchQuery && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-200 text-slate-700 text-xs font-bold">
                  {t('keywordLabel')} "{searchQuery}"
                  <button onClick={() => setSearchQuery('')} className="hover:text-slate-900 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
                </span>
              )}
              {cityFilter !== 'All' && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-brand-primary text-xs font-bold">
                  {t('cityLabel')} {cityFilter}
                  <button onClick={() => setCityFilter('All')} className="hover:text-emerald-900 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
                </span>
              )}
              {maxPriceFilter < 200000 && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-100 text-teal-800 text-xs font-bold">
                  {lang === 'my' ? 'အများဆုံး' : 'Max Price'} {maxPriceFilter.toLocaleString()} Ks
                  <button onClick={() => setMaxPriceFilter(200000)} className="hover:text-teal-950 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
                </span>
              )}
              {sortByRating !== 'default' && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100 text-purple-800 text-xs font-bold">
                  {sortByRating === 'highest' 
                    ? (lang === 'my' ? 'အဆင့်အမြင့်ဆုံး' : 'Highest Rating') 
                    : (lang === 'my' ? 'အဆင့်အနိမ့်ဆုံး' : 'Lowest Rating')
                  }
                  <button onClick={() => setSortByRating('default')} className="hover:text-purple-950 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
                </span>
              )}
            </div>
            <span className="text-xs font-semibold text-slate-500">
              {t('foundResults', { count: filteredItems.length })}
            </span>
          </div>
        )}

        {/* --- NO RESULTS VIEW --- */}
        {filteredItems.length === 0 && (
          <div className="text-center py-20 bg-white border border-slate-100 rounded-3xl p-8 shadow-sm flex flex-col items-center">
            <div className="w-16 h-16 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-400 mb-4">
              <Search className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-800">{t('noResultsTitle')}</h3>
            <p className="text-slate-500 max-w-md mt-2">
              {t('noResultsDesc')}
            </p>
            <button 
              onClick={() => { setSearchQuery(''); setCityFilter('All'); setActiveCategory('all'); setMaxPriceFilter(200000); setSortByRating('default'); }}
              className="mt-6 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm transition-colors cursor-pointer"
            >
              {t('resetSearchBtn')}
            </button>
          </div>
        )}

        {/* --- DYNAMIC RENDERING SECTIONS --- */}
        
        {/* 1. EVENTS SECTION */}
        {(activeCategory === 'all' || activeCategory === 'events') && (
          <div className="mb-14">
            {activeCategory === 'all' && (
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-brand-primary/10 text-brand-primary flex items-center justify-center font-bold text-lg">🎟️</div>
                  <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight font-display">{t('eventsSubHeader')}</h3>
                </div>
                <button 
                  onClick={() => setActiveCategory('events')}
                  className="text-brand-primary hover:text-emerald-700 text-sm font-bold flex items-center gap-1 hover:underline cursor-pointer"
                >
                  {t('viewAllEvents')} <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
            
            {/* Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6 md:gap-8">
              <AnimatePresence mode="popLayout">
                {filteredItems
                  .filter(item => item.category === 'events')
                  .slice(0, activeCategory === 'all' ? 3 : undefined)
                  .map(event => (
                    <motion.article 
                      layout
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.35, ease: 'easeInOut' }}
                      key={event.id}
                      className="group bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-xl hover:border-brand-primary/30 transition-shadow duration-300 overflow-hidden flex flex-col"
                    >
                      {/* Visual Cover */}
                      <div className="relative aspect-video overflow-hidden">
                        <img 
                          src={event.image} 
                          alt={event.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/10 to-transparent"></div>
                        
                        {/* Floating Date Badge */}
                        <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-md text-slate-900 px-3.5 py-2 rounded-xl border border-white/20 text-center shadow-lg">
                          <span className="block text-[10px] font-black tracking-widest text-brand-primary uppercase font-mono">
                            {event.date?.split(',')[0].split(' ')[0]}
                          </span>
                          <span className="block text-lg font-black tracking-tight leading-tight">
                            {event.date?.split(',')[0].split(' ')[1]}
                          </span>
                        </div>

                        {/* City Label */}
                        <span className="absolute bottom-4 left-4 inline-flex items-center gap-1 text-xs font-bold text-white bg-slate-950/50 backdrop-blur-sm px-2.5 py-1 rounded-full border border-white/10">
                          <MapPin className="w-3 h-3 text-brand-teal" />
                          {event.location?.split(',')[event.location.split(',').length - 1].trim()}
                        </span>
                      </div>

                      {/* Meta Body */}
                      <div className="p-6 flex-1 flex flex-col">
                        <div className="flex items-center gap-2 mb-3">
                          <span className="text-[10px] font-extrabold tracking-widest text-slate-400 font-mono uppercase bg-slate-50 border border-slate-200/60 px-2 py-0.5 rounded">
                            TICKETS AVAILABLE
                          </span>
                          <div className="flex items-center gap-0.5 text-amber-500 text-xs font-bold ml-auto bg-amber-50 px-2 py-0.5 rounded-full">
                            <Star className="w-3.5 h-3.5 fill-amber-500 text-transparent" />
                            {event.rating}
                          </div>
                        </div>

                        <h4 className="text-xl font-bold text-slate-900 leading-tight tracking-tight mb-2 group-hover:text-brand-primary transition-colors">
                          {event.title}
                        </h4>
                        <p className="text-slate-500 text-sm line-clamp-2 mb-4">
                          {event.description}
                        </p>

                        {/* Event Specific Specs */}
                        <div className="space-y-2 border-t border-slate-50 pt-4 mt-auto">
                          <div className="flex items-center gap-2.5 text-xs text-slate-500">
                            <Calendar className="w-4 h-4 text-brand-primary shrink-0" />
                            <span className="font-semibold">{event.date}</span>
                          </div>
                          <div className="flex items-center gap-2.5 text-xs text-slate-500">
                            <Clock className="w-4 h-4 text-brand-primary shrink-0" />
                            <span className="font-semibold">{event.time}</span>
                          </div>
                          <div className="flex items-center gap-2.5 text-xs text-slate-500">
                            <MapPin className="w-4 h-4 text-brand-primary shrink-0" />
                            <span className="font-semibold truncate">{event.location}</span>
                          </div>
                        </div>

                        {/* Purchase trigger footer */}
                        <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-5 mt-5">
                          <div className="flex flex-col">
                            <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase font-mono">{t('ticketPrice')}</span>
                            <span className="text-lg font-black text-slate-900 font-display">
                              {event.price?.toLocaleString()} <span className="text-xs font-bold text-slate-500">Ks</span>
                            </span>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <button 
                              onClick={() => startChatWithVendor(event)}
                              className="w-10 h-10 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/60 text-slate-700 flex items-center justify-center transition-all hover:text-brand-primary cursor-pointer"
                              title={t('chatWithVendor')}
                            >
                              <MessageSquare className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => handleBookingStart(event)}
                              className="px-5 py-2.5 rounded-xl text-sm font-bold bg-brand-primary text-white hover:bg-emerald-700 active:scale-95 transition-all shadow-md shadow-brand-primary/10 flex items-center gap-2 border border-transparent cursor-pointer"
                            >
                              {t('bookTicket')}
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.article>
                  ))}
              </AnimatePresence>
            </div>
          </div>
        )}

        {/* 2. COURSES SECTION */}
        {(activeCategory === 'all' || activeCategory === 'courses') && (
          <div className="mb-14">
            {activeCategory === 'all' && (
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-brand-teal/10 text-brand-teal flex items-center justify-center font-bold text-lg">📚</div>
                  <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight font-display">{t('courses')}</h3>
                </div>
                <button 
                  onClick={() => setActiveCategory('courses')}
                  className="text-brand-teal hover:text-teal-700 text-sm font-bold flex items-center gap-1 hover:underline cursor-pointer"
                >
                  {t('viewAllCourses')} <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6 md:gap-8">
              <AnimatePresence mode="popLayout">
                {filteredItems
                  .filter(item => item.category === 'courses')
                  .slice(0, activeCategory === 'all' ? 3 : undefined)
                  .map(course => (
                    <motion.article 
                      layout
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.35, ease: 'easeInOut' }}
                      key={course.id}
                      className="group bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-xl hover:border-brand-teal/30 transition-shadow duration-300 overflow-hidden flex flex-col"
                    >
                      {/* Visual Cover */}
                      <div className="relative aspect-video overflow-hidden">
                        <img 
                          src={course.image} 
                          alt={course.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/10 to-transparent"></div>
                        
                        {/* Rating Badge */}
                        <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-sm text-slate-900 px-2.5 py-1 rounded-lg border border-white/20 text-xs font-bold flex items-center gap-1 shadow-md">
                          <Star className="w-3.5 h-3.5 fill-amber-500 text-transparent" />
                          {course.rating}
                        </div>

                        {/* Instructor Tag */}
                        <span className="absolute bottom-4 left-4 inline-flex items-center gap-1 text-xs font-bold text-white bg-slate-950/60 backdrop-blur-sm px-2.5 py-1 rounded-full border border-white/10">
                          <User className="w-3 h-3 text-brand-teal" />
                          {course.instructor}
                        </span>
                      </div>

                      {/* Meta Body */}
                      <div className="p-6 flex-1 flex flex-col">
                        <div className="flex items-center gap-2 mb-3">
                          <span className="inline-flex items-center gap-1 text-[10px] font-extrabold tracking-widest text-brand-teal font-mono uppercase bg-teal-50 border border-teal-100 px-2 py-0.5 rounded">
                            <Award className="w-3.5 h-3.5" /> {t('certifiedClass')}
                          </span>
                          <span className="text-xs text-slate-400 font-semibold ml-auto">
                            {course.reviewsCount} {t('reviews')}
                          </span>
                        </div>

                        <h4 className="text-xl font-bold text-slate-900 leading-tight tracking-tight mb-2 group-hover:text-brand-teal transition-colors">
                          {course.title}
                        </h4>
                        <p className="text-slate-500 text-sm line-clamp-2 mb-4">
                          {course.description}
                        </p>

                        {/* Course Specific Details */}
                        <div className="space-y-2 border-t border-slate-50 pt-4 mt-auto">
                          <div className="flex items-center gap-2.5 text-xs text-slate-500">
                            <BookOpen className="w-4 h-4 text-brand-teal shrink-0" />
                            <span className="font-semibold">{t('instructor')} {course.instructor}</span>
                          </div>
                          <div className="flex items-center gap-2.5 text-xs text-slate-500">
                            <Clock className="w-4 h-4 text-brand-teal shrink-0" />
                            <span className="font-semibold">{course.duration}</span>
                          </div>
                        </div>

                        {/* Join trigger footer */}
                        <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-5 mt-5">
                          <div className="flex flex-col">
                            <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase font-mono">{t('tuitionFee')}</span>
                            <span className="text-lg font-black text-slate-900 font-display">
                              {course.price?.toLocaleString()} <span className="text-xs font-bold text-slate-500">Ks</span>
                            </span>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <button 
                              onClick={() => startChatWithVendor(course)}
                              className="w-10 h-10 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/60 text-slate-700 flex items-center justify-center transition-all hover:text-brand-teal cursor-pointer"
                              title={t('chatWithVendor')}
                            >
                              <MessageSquare className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => handleBookingStart(course)}
                              className="px-5 py-2.5 rounded-xl text-sm font-bold bg-brand-teal text-white hover:bg-teal-700 active:scale-95 transition-all shadow-md shadow-brand-teal/10 flex items-center gap-2 border border-transparent cursor-pointer"
                            >
                              {t('joinClass')}
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.article>
                  ))}
              </AnimatePresence>
            </div>
          </div>
        )}

        {/* 3. HOT DEALS & COUPONS SECTION */}
        {(activeCategory === 'all' || activeCategory === 'deals') && (
          <div className="mb-14 bg-gradient-to-tr from-slate-50 via-amber-50/20 to-slate-50 rounded-3xl p-8 border border-slate-200/60 shadow-inner">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold text-lg">🏷️</div>
                <div>
                  <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight font-display">{t('dealsSubHeader')}</h3>
                  <p className="text-slate-500 text-sm mt-0.5 font-medium">{t('dealsSubDesc')}</p>
                </div>
              </div>
              {activeCategory === 'all' && (
                <button 
                  onClick={() => setActiveCategory('deals')}
                  className="text-amber-600 hover:text-amber-700 text-sm font-bold flex items-center gap-1 hover:underline cursor-pointer self-start sm:self-auto"
                >
                  {t('viewAllCoupons')} <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Coupons Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
              <AnimatePresence mode="popLayout">
                {filteredItems
                  .filter(item => item.category === 'deals')
                  .slice(0, activeCategory === 'all' ? 3 : undefined)
                  .map(deal => {
                    const isRevealed = revealedCoupons[deal.id];
                    
                    return (
                      <motion.div 
                        layout
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.35, ease: 'easeInOut' }}
                        key={deal.id}
                        className="group relative bg-white rounded-2xl border-2 border-dashed border-slate-200 hover:border-amber-400 transition-colors duration-300 p-5 flex flex-col shadow-sm"
                      >
                        {/* Simulated ticket punches */}
                        <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-slate-50 border-r border-slate-200"></div>
                        <div className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-slate-50 border-l border-slate-200"></div>

                        <div className="flex items-start gap-4 mb-4">
                          {/* Icon Box */}
                          <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-500 shrink-0">
                            {deal.iconType === 'percent' && <Percent className="w-6 h-6" />}
                            {deal.iconType === 'education' && <GraduationCap className="w-6 h-6" />}
                            {deal.iconType === 'delivery' && <Truck className="w-6 h-6" />}
                          </div>

                          <div>
                            <span className="text-[10px] font-bold text-amber-600 uppercase font-mono tracking-widest bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
                              {deal.merchantName}
                            </span>
                            <h4 className="text-lg font-bold text-slate-900 tracking-tight mt-1 group-hover:text-amber-600 transition-colors">
                              {deal.title}
                            </h4>
                          </div>
                        </div>

                        <p className="text-slate-500 text-xs mb-4 flex-1">
                          {deal.description}
                        </p>

                        <div className="space-y-1.5 border-t border-slate-50 pt-3 mb-4 text-[11px] text-slate-400 font-medium">
                          <div className="flex justify-between">
                            <span>{t('minSpend')}</span>
                            <span className="text-slate-700 font-bold font-mono">{deal.minSpend}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>{t('expiry')}</span>
                            <span className="text-slate-700 font-bold">{deal.expiryDate}</span>
                          </div>
                        </div>

                        {/* Reveal Action Area */}
                        <div className="mt-auto">
                          {isRevealed ? (
                            <div className="flex items-center gap-2">
                              <div className="flex-1 bg-amber-50 border border-amber-300 text-slate-900 font-black font-mono tracking-widest text-center py-2.5 rounded-xl text-sm relative overflow-hidden flex items-center justify-center gap-1.5">
                                <span className="bg-amber-100 text-amber-700 font-bold text-[10px] px-1.5 py-0.5 rounded border border-amber-200/50 uppercase">CODE</span>
                                {deal.couponCode}
                              </div>
                              <button
                                onClick={() => applyPromoCode(deal)}
                                className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                                  appliedCoupon?.id === deal.id
                                    ? 'bg-emerald-600 text-white'
                                    : 'bg-slate-900 text-white hover:bg-slate-800'
                                }`}
                              >
                                {appliedCoupon?.id === deal.id ? <Check className="w-4 h-4" /> : t('applyBtn')}
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => handleRevealCoupon(deal.id, deal.couponCode!)}
                              className="w-full bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-slate-950 font-extrabold text-sm tracking-wide py-2.5 rounded-xl transition-all shadow-md shadow-amber-500/10 hover:shadow-lg hover:shadow-amber-500/20 active:scale-98 flex items-center justify-center gap-2 cursor-pointer border border-transparent"
                            >
                              <Sparkles className="w-4 h-4 text-amber-950 animate-spin" />
                              {t('revealPromoCode')}
                            </button>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
              </AnimatePresence>
            </div>
          </div>
        )}

        {/* 4. CURATED BOUTIQUES / GENERAL MARKETPLACE */}
        {(activeCategory === 'all' || activeCategory === 'shops') && (
          <div className="mb-14">
            {activeCategory === 'all' && (
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-brand-primary/10 text-brand-primary flex items-center justify-center font-bold text-lg">🛍️</div>
                  <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight font-display">{t('shopsSubHeader')}</h3>
                </div>
                <button 
                  onClick={() => setActiveCategory('shops')}
                  className="text-brand-primary hover:text-emerald-700 text-sm font-bold flex items-center gap-1 hover:underline cursor-pointer"
                >
                  {t('viewAllProducts')} <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6 md:gap-8">
              <AnimatePresence mode="popLayout">
                {filteredItems
                  .filter(item => item.category === 'shops')
                  .slice(0, activeCategory === 'all' ? 3 : undefined)
                  .map(product => (
                    <motion.article 
                      layout
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.35, ease: 'easeInOut' }}
                      key={product.id}
                      className="group bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-xl hover:border-brand-primary/30 transition-shadow duration-300 overflow-hidden flex flex-col"
                    >
                      {/* Visual Cover */}
                      <div className="relative aspect-square overflow-hidden bg-slate-50">
                        <img 
                          src={product.image} 
                          alt={product.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-transparent"></div>
                        
                        {/* Shop Origin tag */}
                        <span className="absolute top-4 left-4 inline-flex items-center gap-1 text-xs font-bold text-slate-900 bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-full border border-slate-100 shadow-md">
                          <Store className="w-3.5 h-3.5 text-brand-primary" />
                          {product.shopName}
                        </span>

                        {/* Stock Badge */}
                        <span className={`absolute bottom-4 right-4 text-[10px] font-black tracking-wider uppercase px-2.5 py-1 rounded-full text-white ${
                          product.stockStatus?.includes('Only') 
                            ? 'bg-brand-accent' 
                            : 'bg-brand-primary'
                        }`}>
                          {product.stockStatus}
                        </span>
                      </div>

                      {/* Meta Body */}
                      <div className="p-6 flex-1 flex flex-col">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="flex items-center gap-0.5 text-amber-500 text-xs font-bold bg-amber-50 px-2 py-0.5 rounded-full">
                            <Star className="w-3.5 h-3.5 fill-amber-500 text-transparent" />
                            {product.rating}
                          </div>
                          <span className="text-xs text-slate-400 font-semibold font-mono">
                            {product.reviewsCount} {t('buyers')}
                          </span>
                        </div>

                        <h4 className="text-xl font-bold text-slate-900 leading-tight tracking-tight mb-2 group-hover:text-brand-primary transition-colors">
                          {product.title}
                        </h4>
                        <p className="text-slate-500 text-sm line-clamp-2 mb-4">
                          {product.description}
                        </p>

                        {/* Purchase trigger footer */}
                        <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-5 mt-auto">
                          <div className="flex flex-col">
                            <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase font-mono">{t('retailPrice')}</span>
                            <span className="text-lg font-black text-slate-900 font-display">
                              {product.price?.toLocaleString()} <span className="text-xs font-bold text-slate-500">Ks</span>
                            </span>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <button 
                              onClick={() => startChatWithVendor(product)}
                              className="w-10 h-10 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/60 text-slate-700 flex items-center justify-center transition-all hover:text-brand-primary cursor-pointer"
                              title={t('chatWithVendor')}
                            >
                              <MessageSquare className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => addToCart(product)}
                              className="px-5 py-2.5 rounded-xl text-sm font-bold bg-brand-primary text-white hover:bg-emerald-700 active:scale-95 transition-all shadow-md shadow-brand-primary/10 flex items-center gap-2 border border-transparent cursor-pointer"
                            >
                              {t('addToCart')}
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.article>
                  ))}
              </AnimatePresence>
            </div>
          </div>
        )}

      </main>
        </>
      ) : (
        /* --- VENDOR MANAGEMENT DASHBOARD --- */
        <main id="vendor-dashboard-layout" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
          
          {/* Dashboard Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-200 mb-8">
            <div>
              <span className="text-[10px] font-bold text-emerald-600 tracking-widest uppercase font-mono bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded">
                {t('simulationConsole')}
              </span>
              <h2 className="text-3xl font-black tracking-tight text-slate-900 font-display mt-2">
                {t('vendorPortalTitle')}
              </h2>
              <p className="text-slate-500 mt-1 font-medium text-sm">
                {t('vendorPortalDesc')}
              </p>
            </div>
            
            <button 
              onClick={() => {
                setViewMode('customer');
                triggerToast('Storefront updated in real-time!', 'success');
              }}
              className="px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-sm tracking-wide shadow-md flex items-center gap-2 cursor-pointer transition-colors"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{t('previewLiveStorefront')}</span>
            </button>
          </div>

          {/* Core Dashboard Bento Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left side form panel (5 cols) */}
            <div id="vendor-form-section" className="lg:col-span-5 flex flex-col gap-6">
              <div className="bg-white rounded-3xl border border-slate-200/60 p-6 shadow-sm flex flex-col">
                <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100 mb-5">
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 text-brand-primary flex items-center justify-center font-bold text-base">
                    {editingItem ? '✏️' : '🚀'}
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-lg leading-tight">
                      {editingItem ? t('editListing') : t('addListing')}
                    </h3>
                    <p className="text-slate-400 text-[11px] font-semibold uppercase tracking-wider font-mono">
                      {editingItem ? t('modificationMode') : t('createProtocol')}
                    </p>
                  </div>
                </div>

                <form onSubmit={handleSaveVendorProduct} className="space-y-4">
                  {/* Category Selection */}
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700">{t('listingCategory')}</label>
                    <div className="grid grid-cols-3 gap-2">
                      {(['events', 'courses', 'shops'] as const).map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setVendorProductForm({ ...vendorProductForm, category: cat })}
                          className={`px-3 py-2 text-xs font-extrabold uppercase rounded-lg border tracking-wider transition-all cursor-pointer ${
                            vendorProductForm.category === cat 
                              ? 'bg-emerald-600 border-emerald-600 text-white shadow-sm shadow-emerald-600/10' 
                              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          {cat === 'events' && t('eventCat')}
                          {cat === 'courses' && t('courseCat')}
                          {cat === 'shops' && t('retailCat')}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Title / Name */}
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700">{t('itemTitleLabel')}</label>
                    <input 
                      type="text"
                      required
                      placeholder={
                        vendorProductForm.category === 'events' ? 'e.g. Traditional Puppet Show Yangon' :
                        vendorProductForm.category === 'courses' ? 'e.g. Intermediate Burmese Language Class' :
                        'e.g. Handmade Lacquerware Bowl'
                      }
                      value={vendorProductForm.title}
                      onChange={(e) => setVendorProductForm({ ...vendorProductForm, title: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-600 text-sm font-semibold"
                    />
                  </div>

                  {/* Pricing (Ks) */}
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700">{t('priceKyatsLabel')}</label>
                    <div className="relative">
                      <input 
                        type="number"
                        required
                        min="0"
                        placeholder="e.g. 25000"
                        value={vendorProductForm.price || ''}
                        onChange={(e) => setVendorProductForm({ ...vendorProductForm, price: Number(e.target.value) })}
                        className="w-full pl-3 pr-10 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-600 text-sm font-semibold font-mono"
                      />
                      <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">Ks</span>
                    </div>
                  </div>

                  {/* Dynamic Category fields */}
                  {vendorProductForm.category === 'events' && (
                    <div className="p-4 bg-slate-50 border border-slate-200/50 rounded-2xl space-y-3">
                      <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase font-mono block">{t('eventSpecifics')}</span>
                      <div className="space-y-2">
                        <div className="grid grid-cols-2 gap-2">
                          <div className="space-y-1">
                            <label className="block text-[10px] font-extrabold text-slate-500 uppercase">{t('dateLabel')}</label>
                            <input 
                              type="text"
                              required
                              placeholder="e.g. Nov 28, 2026"
                              value={vendorProductForm.date}
                              onChange={(e) => setVendorProductForm({ ...vendorProductForm, date: e.target.value })}
                              className="w-full px-2.5 py-2 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-emerald-600 text-xs font-semibold"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="block text-[10px] font-extrabold text-slate-500 uppercase">{t('timeLabel')}</label>
                            <input 
                              type="text"
                              required
                              placeholder="e.g. 10:00 AM - 5:00 PM"
                              value={vendorProductForm.time}
                              onChange={(e) => setVendorProductForm({ ...vendorProductForm, time: e.target.value })}
                              className="w-full px-2.5 py-2 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-emerald-600 text-xs font-semibold"
                            />
                          </div>
                        </div>
                        <div className="space-y-1">
                          <label className="block text-[10px] font-extrabold text-slate-500 uppercase">{t('locationLabel')}</label>
                          <input 
                            type="text"
                            required
                            placeholder="e.g. National Theatre, Yangon"
                            value={vendorProductForm.location}
                            onChange={(e) => setVendorProductForm({ ...vendorProductForm, location: e.target.value })}
                            className="w-full px-2.5 py-2 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-emerald-600 text-xs font-semibold"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {vendorProductForm.category === 'courses' && (
                    <div className="p-4 bg-slate-50 border border-slate-200/50 rounded-2xl space-y-3">
                      <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase font-mono block">{t('courseSpecifics')}</span>
                      <div className="space-y-2">
                        <div className="space-y-1">
                          <label className="block text-[10px] font-extrabold text-slate-500 uppercase">{t('leadInstructorLabel')}</label>
                          <input 
                            type="text"
                            required
                            placeholder="e.g. Ronald Davies / Daw Aye Aye"
                            value={vendorProductForm.instructor}
                            onChange={(e) => setVendorProductForm({ ...vendorProductForm, instructor: e.target.value })}
                            className="w-full px-2.5 py-2 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-emerald-600 text-xs font-semibold"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="block text-[10px] font-extrabold text-slate-500 uppercase">{t('durationLabel')}</label>
                          <input 
                            type="text"
                            required
                            placeholder="e.g. 4 Weeks (Saturdays)"
                            value={vendorProductForm.duration}
                            onChange={(e) => setVendorProductForm({ ...vendorProductForm, duration: e.target.value })}
                            className="w-full px-2.5 py-2 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-emerald-600 text-xs font-semibold"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {vendorProductForm.category === 'shops' && (
                    <div className="p-4 bg-slate-50 border border-slate-200/50 rounded-2xl space-y-3">
                      <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase font-mono block">{t('productSpecifics')}</span>
                      <div className="space-y-2">
                        <div className="space-y-1">
                          <label className="block text-[10px] font-extrabold text-slate-500 uppercase">{t('merchantShopNameLabel')}</label>
                          <input 
                            type="text"
                            required
                            placeholder="e.g. Mandalay Jade Silk Boutique"
                            value={vendorProductForm.shopName}
                            onChange={(e) => setVendorProductForm({ ...vendorProductForm, shopName: e.target.value })}
                            className="w-full px-2.5 py-2 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-emerald-600 text-xs font-semibold"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="block text-[10px] font-extrabold text-slate-500 uppercase">{t('stockStatusLabel')}</label>
                          <select 
                            value={vendorProductForm.stockStatus}
                            onChange={(e) => setVendorProductForm({ ...vendorProductForm, stockStatus: e.target.value })}
                            className="w-full px-2.5 py-2 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-emerald-600 text-xs font-semibold cursor-pointer"
                          >
                            <option value="In Stock">In Stock</option>
                            <option value="Only 3 Left!">Only 3 Left!</option>
                            <option value="Only 5 Left!">Only 5 Left!</option>
                            <option value="Pre-order Available">Pre-order Available</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Image Upload Section */}
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-700">{t('imageURLLabel')}</label>
                    
                    {/* Interactive Dropzone Box */}
                    <div 
                      onClick={() => {
                        setPickerUrlInput(vendorProductForm.image || '');
                        setIsSimulatedPickerOpen(true);
                      }}
                      className="border-2 border-dashed border-slate-300 hover:border-emerald-500 bg-slate-50 hover:bg-emerald-50/20 rounded-2xl p-6 text-center transition-all cursor-pointer relative group flex flex-col items-center justify-center gap-2"
                    >
                      {vendorProductForm.image ? (
                        <div className="relative w-full max-h-36 rounded-xl overflow-hidden border border-slate-100 bg-white flex justify-center items-center">
                          <img 
                            src={vendorProductForm.image} 
                            alt="Upload preview" 
                            className="max-h-36 object-contain"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all">
                            <span className="text-white text-xs font-bold">
                              {lang === 'my' ? 'ဓာတ်ပုံ အသစ်ပြောင်းရန်' : 'Change Image'}
                            </span>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center py-2">
                          <span className="text-3xl mb-1">📸</span>
                          <span className="text-xs font-bold text-slate-700">
                            {lang === 'my' ? 'ဓာတ်ပုံ တင်ရန် (ပုံရွေးချယ်ပါ)' : 'Select Image / Upload Photo'}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono mt-1">
                            {lang === 'my' ? 'ဖုန်း သို့မဟုတ် ကွန်ပျူတာမှ ရွေးချယ်ရန်' : 'Click to open simulated picker'}
                          </span>
                        </div>
                      )}
                    </div>
                    
                    {/* Presets Grid */}
                    <div className="space-y-1.5">
                      <span className="block text-[9px] font-extrabold text-slate-400 tracking-wider uppercase font-mono">
                        {lang === 'my' ? 'အမြန်ရွေးချယ်ရန် နမူနာပုံများ' : 'OR SELECT A PRESET IMAGE'}
                      </span>
                      <div className="grid grid-cols-3 gap-1.5">
                        {[
                          { name: '☕ Shan Coffee', url: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=600&auto=format&fit=crop&q=80' },
                          { name: '🧣 Silk Scarf', url: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&auto=format&fit=crop&q=80' },
                          { name: '🎟️ Live Concert', url: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&auto=format&fit=crop&q=80' },
                          { name: '📚 Tech Class', url: 'https://images.unsplash.com/photo-1677442136019-21780efad99a?w=600&auto=format&fit=crop&q=80' },
                          { name: '🎒 Handicrafts', url: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=600&auto=format&fit=crop&q=80' },
                          { name: '🍣 Food Fusion', url: 'https://images.unsplash.com/photo-1526367790999-015078648c7e?w=600&auto=format&fit=crop&q=80' }
                        ].map((preset, pIdx) => (
                          <button
                            key={pIdx}
                            type="button"
                            onClick={() => {
                              setVendorProductForm({ ...vendorProductForm, image: preset.url });
                              triggerToast(`Selected preset: ${preset.name}`, 'info');
                            }}
                            className={`p-1.5 rounded-lg border text-left text-[9px] font-bold truncate flex items-center gap-1 transition-all cursor-pointer ${
                              vendorProductForm.image === preset.url
                                ? 'bg-emerald-50 border-emerald-400 text-emerald-800 ring-2 ring-emerald-400/20'
                                : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
                            }`}
                          >
                            <span className="truncate">{preset.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Description */}
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700">{t('itemDescLabel')}</label>
                    <textarea 
                      rows={3}
                      required
                      placeholder="Write a highly persuasive directory bio explaining features, benefits, and schedule..."
                      value={vendorProductForm.description}
                      onChange={(e) => setVendorProductForm({ ...vendorProductForm, description: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-600 text-sm font-semibold"
                    />
                  </div>

                  {/* Action triggers */}
                  <div className="pt-2 flex gap-3">
                    {editingItem && (
                      <button 
                        type="button"
                        onClick={() => {
                          setEditingItem(null);
                          setVendorProductForm({
                            id: '',
                            title: '',
                            category: 'shops',
                            price: 15000,
                            image: '',
                            description: '',
                            date: '',
                            time: '',
                            location: '',
                            instructor: '',
                            duration: '',
                            shopName: '',
                            stockStatus: 'In Stock'
                          });
                          triggerToast('Cancelled edit', 'info');
                        }}
                        className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 text-xs tracking-wider uppercase font-mono cursor-pointer"
                      >
                        {t('cancelEditBtn')}
                      </button>
                    )}
                    <button 
                      type="submit"
                      className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs tracking-wider uppercase font-mono shadow-md shadow-emerald-600/10 transition-all cursor-pointer text-center"
                    >
                      {editingItem ? t('saveListingBtn') : t('addListing')}
                    </button>
                  </div>
                </form>
              </div>
            </div>

            {/* Right side status and list panel (7 cols) */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              
              {/* Dashboard Mini Stats Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white border border-slate-200/50 p-4 rounded-2xl shadow-sm flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-50 text-slate-800 flex items-center justify-center font-bold text-lg">📁</div>
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">My Listings</span>
                    <span className="font-extrabold text-lg text-slate-900 leading-none">{items.length} Items</span>
                  </div>
                </div>
                <div className="bg-white border border-slate-200/50 p-4 rounded-2xl shadow-sm flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-brand-primary flex items-center justify-center font-bold text-lg">💬</div>
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Inquiries</span>
                    <span className="font-extrabold text-lg text-slate-900 leading-none">{chatRooms.length} Chats</span>
                  </div>
                </div>
                <div className="bg-white border border-slate-200/50 p-4 rounded-2xl shadow-sm flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold text-lg">📈</div>
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Store Views</span>
                    <span className="font-extrabold text-lg text-slate-900 leading-none">14,230 Hits</span>
                  </div>
                </div>
              </div>

              {/* Active Inventory List */}
              <div className="bg-white rounded-3xl border border-slate-200/60 p-6 shadow-sm flex flex-col flex-1">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-lg leading-tight">{t('activeListings')}</h3>
                    <p className="text-slate-400 text-xs mt-0.5">Below are all items currently listed in the directory database.</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 font-bold text-[10px] uppercase font-mono">
                    REALTIME SYNC
                  </span>
                </div>

                {/* Slim Filtering & Sorting Toolbar */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4 bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
                  {/* Search box */}
                  <div className="relative">
                    <input 
                      type="text" 
                      placeholder={lang === 'my' ? "အမည်ဖြင့် ရှာဖွေရန်..." : "Search my inventory..."}
                      value={vendorSearchQuery}
                      onChange={(e) => setVendorSearchQuery(e.target.value)}
                      className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-emerald-600 text-xs font-semibold"
                    />
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                  </div>

                  {/* Category Filter */}
                  <div>
                    <select
                      value={vendorCategoryFilter}
                      onChange={(e) => setVendorCategoryFilter(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-emerald-600 text-xs font-semibold cursor-pointer"
                    >
                      <option value="All">{lang === 'my' ? 'အမျိုးအစား အားလုံး' : 'All Categories'}</option>
                      <option value="Events">{lang === 'my' ? 'ပွဲလမ်းသဘင်များ' : 'Events'}</option>
                      <option value="Courses">{lang === 'my' ? 'သင်တန်းများ' : 'Courses'}</option>
                      <option value="Shops">{lang === 'my' ? 'ကုန်ပစ္စည်းများ' : 'Shops/Products'}</option>
                      <option value="Deals">{lang === 'my' ? 'ပရိုမိုးရှင်း ကူပွန်များ' : 'Promotions/Deals'}</option>
                    </select>
                  </div>

                  {/* Sort Order */}
                  <div>
                    <select
                      value={vendorSortOrder}
                      onChange={(e) => setVendorSortOrder(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-emerald-600 text-xs font-semibold cursor-pointer"
                    >
                      <option value="default">{lang === 'my' ? 'စီစဥ်မှု: ပုံမှန်' : 'Sort: Default'}</option>
                      <option value="price-high">{lang === 'my' ? 'စျေးနှုန်း: အများမှ အနည်း' : 'Price: High to Low'}</option>
                      <option value="price-low">{lang === 'my' ? 'စျေးနှုန်း: အနည်းမှ အများ' : 'Price: Low to High'}</option>
                      <option value="rating-high">{lang === 'my' ? 'ကြယ်ပွင့်: အများဆုံး' : 'Rating: High to Low'}</option>
                      <option value="rating-low">{lang === 'my' ? 'ကြယ်ပွင့်: အနည်းဆုံး' : 'Rating: Low to High'}</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-4 max-h-[520px] overflow-y-auto pr-1">
                  <AnimatePresence mode="popLayout">
                    {filteredVendorItems.length === 0 ? (
                      <div className="text-center py-10 bg-slate-50 border border-slate-100 rounded-2xl">
                        <span className="text-2xl mb-2 block">🔍</span>
                        <p className="text-xs font-bold text-slate-500">No items match your search criteria.</p>
                      </div>
                    ) : (
                      filteredVendorItems.map((item) => (
                        <motion.div 
                          layout
                          initial={{ opacity: 0, y: 15 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -15 }}
                          transition={{ duration: 0.3 }}
                          key={item.id}
                          className="p-4 rounded-2xl border border-slate-100 bg-slate-50 hover:bg-white hover:border-slate-200 transition-colors duration-300 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm"
                        >
                          <div className="flex items-center gap-4">
                            {/* Thumbnail image */}
                            <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-slate-200/60 bg-white">
                              <img 
                                src={item.image} 
                                alt={item.title} 
                                className="w-full h-full object-cover"
                                referrerPolicy="no-referrer"
                              />
                            </div>
                            
                            <div>
                              {/* Title & Category Badge */}
                              <div className="flex flex-wrap items-center gap-2">
                                <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase tracking-widest ${
                                  item.category === 'events' ? 'bg-emerald-50 text-brand-primary border border-emerald-150' :
                                  item.category === 'courses' ? 'bg-teal-50 text-brand-teal border border-teal-150' :
                                  item.category === 'deals' ? 'bg-amber-50 text-amber-600 border border-amber-150' :
                                  'bg-slate-100 text-slate-700'
                                }`}>
                                  {item.category}
                                </span>
                                <span className="font-mono text-emerald-600 text-xs font-bold">
                                  {item.price?.toLocaleString()} Ks
                                </span>
                              </div>
                              
                              <h4 className="font-extrabold text-slate-900 text-sm mt-1 leading-tight">
                                {item.title}
                              </h4>
                              
                              {/* Sub-context description */}
                              <p className="text-xs text-slate-400 mt-1 line-clamp-1 max-w-md font-medium">
                                {item.category === 'events' && `📍 Conducted at ${item.location}`}
                                {item.category === 'courses' && `🎓 Instructed by ${item.instructor}`}
                                {item.category === 'shops' && `🛍️ Sold by ${item.shopName} • ${item.stockStatus}`}
                                {item.category === 'deals' && `🏷️ Coupon Code: ${item.couponCode}`}
                              </p>
                            </div>
                          </div>

                          {/* Management Controls */}
                          <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                            {item.category !== 'deals' && (
                              <button
                                onClick={() => handleEditItem(item)}
                                className="w-9 h-9 rounded-xl bg-white hover:bg-emerald-50 text-slate-500 hover:text-emerald-700 border border-slate-200/60 flex items-center justify-center transition-colors cursor-pointer"
                                title="Edit Listing Details"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                            )}
                            <button
                              onClick={() => handleDeleteItem(item.id, item.title)}
                              className="w-9 h-9 rounded-xl bg-white hover:bg-rose-50 text-slate-500 hover:text-rose-600 border border-slate-200/60 flex items-center justify-center transition-colors cursor-pointer"
                              title="Delete Listing"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </motion.div>
                      ))
                    )}
                  </AnimatePresence>
                </div>
              </div>

            </div>

          </div>

        </main>
      )}

      {/* --- REASSURANCE BANNER --- */}
      <footer id="app-footer-reassurance" className="bg-slate-900 text-white border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-10 border-b border-slate-800">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center text-brand-primary shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h5 className="font-bold text-lg text-slate-100">100% Secured Escrow</h5>
                <p className="text-slate-400 text-sm mt-1">Payments are held safely and only released when event entry or parcel delivery is confirmed.</p>
              </div>
            </div>
            
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center text-brand-teal shrink-0">
                <Store className="w-6 h-6" />
              </div>
              <div>
                <h5 className="font-bold text-lg text-slate-100">Verified Local Merchants</h5>
                <p className="text-slate-400 text-sm mt-1">All academies, tour operators, and boutique shops are certified with physical business registry records.</p>
              </div>
            </div>
            
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center text-brand-secondary shrink-0">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h5 className="font-bold text-lg text-slate-100">Myanmar Mobile Integrated</h5>
                <p className="text-slate-400 text-sm mt-1">Seamless connection with KBZPay & WaveMoney apps. No complex international cards required.</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-center justify-between gap-6 pt-10 text-xs text-slate-400">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-white font-black text-sm">🇲🇲</div>
              <div>
                <p className="font-bold text-slate-200">Mega Digital Marketplace & Directory Ltd.</p>
                <p className="text-[10px]">Yangon, Mandalay, Pyin Oo Lwin - Myanmar</p>
              </div>
            </div>
            <p className="font-mono">© {new Date().getFullYear()} Mega Digital. All interactive simulations active.</p>
          </div>
        </div>
      </footer>

      {/* --- CART SLIDE-OVER DRAWER --- */}
      {isCartOpen && (
        <div id="cart-drawer-overlay" className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex justify-end">
          <div 
            id="cart-drawer-container"
            className="w-full max-w-md bg-white h-full flex flex-col shadow-2xl relative animate-slide-in"
          >
            {/* Header */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-brand-primary" />
                <h3 className="text-lg font-black text-slate-900 tracking-tight font-display">{t('shoppingCart')}</h3>
              </div>
              <button 
                onClick={() => setIsCartOpen(false)}
                className="w-10 h-10 rounded-full hover:bg-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-600 transition-colors"
                aria-label="Close Cart"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-64 text-center">
                  <div className="w-16 h-16 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-300 mb-4">
                    <ShoppingBag className="w-8 h-8" />
                  </div>
                  <h4 className="text-base font-bold text-slate-800">{t('basketEmpty')}</h4>
                  <p className="text-xs text-slate-400 max-w-xs mt-1">{t('basketEmptyDesc')}</p>
                </div>
              ) : (
                cart.map((item) => (
                  <div 
                    key={item.item.id}
                    className="flex gap-4 p-3 rounded-xl border border-slate-100 bg-white hover:border-brand-primary/10 transition-all"
                  >
                    <img 
                      src={item.item.image} 
                      alt={item.item.title}
                      className="w-16 h-16 rounded-lg object-cover bg-slate-50 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <span className="text-[10px] font-bold text-brand-primary uppercase font-mono">{item.item.shopName}</span>
                      <h5 className="font-bold text-slate-900 text-sm truncate">{item.item.title}</h5>
                      <span className="text-xs font-bold text-slate-500 font-mono block mt-0.5">
                        {item.item.price?.toLocaleString()} Ks
                      </span>

                      {/* Quantity Toggles */}
                      <div className="flex items-center gap-2 mt-2">
                        <button 
                          onClick={() => updateCartQuantity(item.item.id, -1)}
                          className="w-7 h-7 rounded bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-xs font-bold text-slate-800 w-6 text-center">{item.quantity}</span>
                        <button 
                          onClick={() => updateCartQuantity(item.item.id, 1)}
                          className="w-7 h-7 rounded bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <button 
                      onClick={() => removeFromCart(item.item.id, item.item.title)}
                      className="text-slate-300 hover:text-red-500 shrink-0 self-start p-1"
                      title="Remove Item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Sticky checkout footer */}
            {cart.length > 0 && (
              <div className="p-6 border-t border-slate-100 bg-slate-50 space-y-4">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-500 font-medium">{t('subtotalAmount')}:</span>
                  <span className="text-lg font-black text-slate-900 font-mono">
                    {totalCartPrice.toLocaleString()} Ks
                  </span>
                </div>

                <div className="space-y-2">
                  <button 
                    onClick={() => { setIsCartOpen(false); handleCartCheckoutStart(); }}
                    className="w-full py-3 rounded-xl bg-slate-950 hover:bg-brand-primary text-white font-extrabold text-sm tracking-wide transition-all shadow-lg shadow-slate-950/10 hover:shadow-brand-primary/20 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {t('secureCheckout')} <ArrowRight className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => setCart([])}
                    className="w-full text-center py-2 text-xs font-semibold text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    {t('clearCart')}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* --- INTEGRATED BOOKING & CHECKOUT MODAL --- */}
      {(checkoutItem || isCartCheckout) && !orderSuccess && (
        <div id="checkout-modal-overlay" className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div id="checkout-modal-card" className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden animate-pulse-soft-once max-h-[90vh] flex flex-col">
            
            {/* Header */}
            <div className="p-6 bg-slate-900 text-white flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-brand-teal tracking-widest uppercase font-mono">{t('secureMyanmarGateway')}</span>
                <h3 className="text-lg font-extrabold font-display">
                  {checkoutItem ? t('bookingTitle', { title: checkoutItem.title }) : t('cartCheckoutTitle')}
                </h3>
              </div>
              <button 
                onClick={() => { setCheckoutItem(null); setIsCartCheckout(false); }}
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Content */}
            <form onSubmit={handleConfirmCheckout} className="flex-1 overflow-y-auto p-6 space-y-6">
              
              {/* Product Info Banner */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex gap-4">
                <img 
                  src={checkoutItem ? checkoutItem.image : (cart[0]?.item.image || '')} 
                  alt={checkoutItem ? checkoutItem.title : 'Cart Items'} 
                  className="w-16 h-16 rounded-xl object-cover bg-white shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-slate-900 text-sm truncate">
                    {checkoutItem ? checkoutItem.title : t('cartCheckoutTitle')}
                  </h4>
                  <p className="text-slate-400 text-xs truncate">
                    {checkoutItem?.instructor && `${t('instructor')} ${checkoutItem.instructor}`}
                    {checkoutItem?.location && `${t('locationLabel').replace(' *', '')}: ${checkoutItem.location}`}
                    {!checkoutItem && cart.map(c => c.item.title).join(', ')}
                  </p>
                  <span className="block mt-1 font-bold text-xs text-slate-500 font-mono">
                    {t('originalPrice')} {(checkoutItem ? checkoutItem.price : totalCartPrice)?.toLocaleString()} Ks
                  </span>
                </div>
              </div>

              {/* Promo Code Application Widget */}
              <div className="p-4 rounded-2xl border border-dashed border-slate-200 space-y-3 bg-amber-50/15">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                    <Tag className="w-4 h-4 text-amber-500" />
                    {t('simulatePromoCodes')}
                  </div>
                  {appliedCoupon && (
                    <button 
                      type="button"
                      onClick={() => setAppliedCoupon(null)}
                      className="text-xs text-red-500 hover:underline font-bold"
                    >
                      {t('removeCode')}
                    </button>
                  )}
                </div>
                
                {/* Promo buttons list */}
                <div className="flex flex-wrap gap-2">
                  {MARKETPLACE_DATA.filter(item => item.category === 'deals').map(deal => {
                    const isRevealed = revealedCoupons[deal.id];
                    if (!isRevealed) {
                      return (
                        <button
                          key={deal.id}
                          type="button"
                          onClick={() => handleRevealCoupon(deal.id, deal.couponCode!)}
                          className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-[10px] font-bold text-slate-500"
                        >
                          {t('unlockText', { value: deal.discountValue })}
                        </button>
                      );
                    }
                    return (
                      <button
                        key={deal.id}
                        type="button"
                        onClick={() => applyPromoCode(deal)}
                        className={`px-2.5 py-1 rounded text-[10px] font-bold transition-all ${
                          appliedCoupon?.id === deal.id
                            ? 'bg-amber-500 text-slate-900 border border-amber-500 shadow-sm'
                            : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        Code: {deal.couponCode} ({deal.discountValue})
                      </button>
                    );
                  })}
                </div>
                {appliedCoupon && (
                  <p className="text-[11px] font-bold text-emerald-600">
                    {t('codeAppliedSave', { amount: discountAmount.toLocaleString() })}
                  </p>
                )}
              </div>

              {/* Payment Details */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-slate-400 tracking-wider uppercase font-mono">{t('clientDetailsHeader')}</h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-600">{t('fullNameLabel')}</label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. Mg Min Naing" 
                      value={checkoutName}
                      onChange={(e) => setCheckoutName(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-slate-950 text-sm font-semibold"
                    />
                  </div>
                  
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-600">{t('myanmarPhoneLabel')}</label>
                    <input 
                      type="tel" 
                      required
                      placeholder="e.g. 09981040523" 
                      value={checkoutPhone}
                      onChange={(e) => setCheckoutPhone(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-slate-950 text-sm font-semibold font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Payment Method Selector */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-400 tracking-wider uppercase font-mono">{t('choosePaymentSystem')}</h4>
                
                <div className="grid grid-cols-2 gap-4">
                  {/* KBZPay */}
                  <label className={`relative rounded-2xl border-2 p-4 flex flex-col cursor-pointer transition-all ${
                    paymentMethod === 'kpay' 
                      ? 'border-blue-600 bg-blue-50/20' 
                      : 'border-slate-200 hover:border-slate-300'
                  }`}>
                    <input 
                      type="radio" 
                      name="payment_system" 
                      value="kpay" 
                      checked={paymentMethod === 'kpay'}
                      onChange={() => setPaymentMethod('kpay')}
                      className="sr-only"
                    />
                    <div className="flex items-center justify-between">
                      <span className="w-8 h-8 rounded-lg bg-blue-600 text-white font-extrabold flex items-center justify-center text-xs font-mono">KP</span>
                      <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${paymentMethod === 'kpay' ? 'border-blue-600' : 'border-slate-300'}`}>
                        {paymentMethod === 'kpay' && <div className="w-2 h-2 rounded-full bg-blue-600"></div>}
                      </div>
                    </div>
                    <span className="font-black text-slate-900 mt-3 text-sm">KBZPay</span>
                    <span className="text-[10px] text-slate-400 font-medium">{t('kpayDesc')}</span>
                  </label>

                  {/* Wave Money */}
                  <label className={`relative rounded-2xl border-2 p-4 flex flex-col cursor-pointer transition-all ${
                    paymentMethod === 'wave' 
                      ? 'border-amber-500 bg-amber-50/20' 
                      : 'border-slate-200 hover:border-slate-300'
                  }`}>
                    <input 
                      type="radio" 
                      name="payment_system" 
                      value="wave" 
                      checked={paymentMethod === 'wave'}
                      onChange={() => setPaymentMethod('wave')}
                      className="sr-only"
                    />
                    <div className="flex items-center justify-between">
                      <span className="w-8 h-8 rounded-lg bg-amber-500 text-amber-950 font-black flex items-center justify-center text-xs font-mono">W</span>
                      <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${paymentMethod === 'wave' ? 'border-amber-500' : 'border-slate-300'}`}>
                        {paymentMethod === 'wave' && <div className="w-2 h-2 rounded-full bg-amber-500"></div>}
                      </div>
                    </div>
                    <span className="font-black text-slate-900 mt-3 text-sm">WaveMoney</span>
                    <span className="text-[10px] text-slate-400 font-medium">{t('waveDesc')}</span>
                  </label>
                </div>
              </div>

              {/* Total Calculation */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2 text-sm font-semibold">
                <div className="flex justify-between text-slate-500">
                  <span>{t('subtotalAmount')}</span>
                  <span className="font-mono">{(checkoutItem ? checkoutItem.price : totalCartPrice)?.toLocaleString()} Ks</span>
                </div>
                {appliedCoupon && (
                  <div className="flex justify-between text-emerald-600">
                    <span>{t('promoDiscount', { code: appliedCoupon.couponCode })}</span>
                    <span className="font-mono">-{discountAmount.toLocaleString()} Ks</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-500">
                  <span>{t('networkFee')}</span>
                  <span className="font-mono">0 Ks</span>
                </div>
                <div className="flex justify-between text-slate-900 font-black text-base border-t border-slate-200/60 pt-2 mt-1">
                  <span>{t('totalDue')}</span>
                  <span className="font-mono text-brand-primary">
                    {Math.max(0, (checkoutItem ? checkoutItem.price! : totalCartPrice) - discountAmount).toLocaleString()} Ks
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 flex gap-3">
                <button 
                  type="button"
                  onClick={() => { setCheckoutItem(null); setIsCartCheckout(false); }}
                  className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-50 text-sm cursor-pointer"
                >
                  {t('cancelReturnBtn')}
                </button>
                <button 
                  type="submit"
                  className={`flex-2 py-3 rounded-xl font-black text-white text-sm shadow-lg cursor-pointer ${
                    paymentMethod === 'kpay' 
                      ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-500/10' 
                      : 'bg-amber-500 text-slate-950 hover:bg-amber-600 shadow-amber-500/10'
                  }`}
                >
                  {t('confirmPaymentBtn')}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* --- ORDER SUCCESS CONFIRMATION MODAL --- */}
      {orderSuccess && (
        <div id="order-success-modal" className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl p-6 text-center space-y-6 animate-pulse-soft-once">
            
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/10">
              <Check className="w-8 h-8 stroke-[3]" />
            </div>

            <div>
              <span className="text-[10px] font-black text-emerald-600 tracking-widest uppercase font-mono">{t('simulationCompleted')}</span>
              <h3 className="text-2xl font-black text-slate-950 tracking-tight font-display mt-1">{t('transactionSuccessful')}</h3>
              <p className="text-slate-500 text-xs mt-2 max-w-sm mx-auto">
                {t('successReceiptDesc')}
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 text-left text-xs font-semibold space-y-2.5">
              <div className="flex justify-between">
                <span className="text-slate-400">{t('receiptId')}</span>
                <span className="font-mono text-slate-800 font-bold">{orderSuccess.orderId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">{t('methodOfPayment')}</span>
                <span className="text-slate-800 font-bold uppercase">{paymentMethod} App Transfer</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">{t('paymentSettled')}</span>
                <span className="font-mono text-pink-600 font-black text-sm">{orderSuccess.total.toLocaleString()} Ks</span>
              </div>
              <div className="border-t border-slate-200/60 pt-2 mt-1">
                <span className="text-slate-400 block mb-1">{t('itemsPurchased')}</span>
                <ul className="list-disc list-inside space-y-1 text-slate-700 font-bold text-[11px]">
                  {orderSuccess.items.map((it, idx) => <li key={idx}>{it}</li>)}
                </ul>
              </div>
            </div>

            <button 
              onClick={handleCloseSuccess}
              className="w-full py-3 rounded-xl bg-slate-950 hover:bg-slate-900 text-white font-extrabold text-sm tracking-wide transition-all shadow-md cursor-pointer"
            >
              {t('closeReturnBtn')}
            </button>
          </div>
        </div>
      )}

      {/* --- VENDOR REGISTRATION MODAL --- */}
      {isVendorOpen && (
        <div id="vendor-modal-overlay" className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto flex flex-col relative">
            
            {/* Header */}
            <div className="p-6 bg-slate-950 text-white flex items-center justify-between sticky top-0 z-10 shadow-sm">
              <div>
                <span className="text-[10px] font-bold text-cyan-400 tracking-widest uppercase font-mono">{t('registerMegaPartner')}</span>
                <h3 className="text-lg font-extrabold font-display">{t('joinLeadingDirectory')}</h3>
              </div>
              <button 
                onClick={handleCloseVendor}
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Content */}
            {!vendorSuccess ? (
              <form onSubmit={handleVendorRegisterSubmit} className="p-6 space-y-5">
                <p className="text-xs text-slate-500 leading-relaxed font-medium">
                  {t('registerPartnerDesc')}
                </p>

                <div className="space-y-4">
                  {/* Business Name */}
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700">{t('businessShopNameLabel')}</label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. Mandalay Jade Silk Boutique" 
                      value={vendorForm.businessName}
                      onChange={(e) => setVendorForm({ ...vendorForm, businessName: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-slate-950 text-sm font-semibold"
                    />
                  </div>

                  {/* Contact Representative */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="block text-xs font-bold text-slate-700">{t('contactPersonLabel')}</label>
                      <input 
                        type="text" 
                        required
                        placeholder="e.g. Daw Su Su Nway" 
                        value={vendorForm.vendorName}
                        onChange={(e) => setVendorForm({ ...vendorForm, vendorName: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-slate-950 text-sm font-semibold"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-xs font-bold text-slate-700">{t('myanmarPhoneLabel')}</label>
                      <input 
                        type="tel" 
                        required
                        placeholder="e.g. 09798765432" 
                        value={vendorForm.phone}
                        onChange={(e) => setVendorForm({ ...vendorForm, phone: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-slate-950 text-sm font-semibold font-mono"
                      />
                    </div>
                  </div>

                  {/* Email & City */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="block text-xs font-bold text-slate-700">Email Address</label>
                      <input 
                        type="email" 
                        placeholder="e.g. contact@domain.com" 
                        value={vendorForm.email}
                        onChange={(e) => setVendorForm({ ...vendorForm, email: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-slate-950 text-sm font-semibold"
                      />
                    </div>
                    
                    <div className="space-y-1">
                      <label className="block text-xs font-bold text-slate-700">{t('baseCityLabel')}</label>
                      <select 
                        value={vendorForm.city}
                        onChange={(e) => setVendorForm({ ...vendorForm, city: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-slate-950 text-sm font-semibold"
                      >
                        <option value="Yangon">Yangon</option>
                        <option value="Mandalay">Mandalay</option>
                        <option value="Naypyidaw">Naypyidaw</option>
                        <option value="Pyin Oo Lwin">Pyin Oo Lwin</option>
                        <option value="Taunggyi">Taunggyi</option>
                        <option value="Mawlamyine">Mawlamyine</option>
                      </select>
                    </div>
                  </div>

                  {/* Directory category */}
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700">{t('primaryCategoryLabel')}</label>
                    <div className="grid grid-cols-3 gap-2">
                      {['events', 'courses', 'shops'].map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setVendorForm({ ...vendorForm, category: cat })}
                          className={`px-3 py-2 text-xs font-extrabold uppercase rounded-lg border tracking-wider transition-all ${
                            vendorForm.category === cat 
                              ? 'bg-slate-900 border-slate-900 text-white' 
                              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          {cat === 'events' && t('eventCat')}
                          {cat === 'courses' && t('courseCat')}
                          {cat === 'shops' && t('retailCat')}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Description / Pitch */}
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700">{t('businessBioLabel')}</label>
                    <textarea 
                      rows={3}
                      placeholder="Explain your services, courses, or retail catalog to our directory auditing team..." 
                      value={vendorForm.description}
                      onChange={(e) => setVendorForm({ ...vendorForm, description: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-slate-950 text-sm font-semibold"
                    />
                  </div>
                </div>

                <div className="pt-4 flex gap-3">
                  <button 
                    type="button"
                    onClick={handleCloseVendor}
                    className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-50 text-sm cursor-pointer"
                  >
                    {t('cancelEditBtn')}
                  </button>
                  <button 
                    type="submit"
                    className="flex-2 py-3 rounded-xl bg-slate-900 hover:bg-cyan-600 text-white font-black text-sm transition-colors shadow-md cursor-pointer"
                  >
                    {t('submitMerchantBtn')}
                  </button>
                </div>
              </form>
            ) : (
              <div className="p-8 text-center space-y-6">
                <div className="w-16 h-16 rounded-full bg-cyan-100 text-cyan-600 flex items-center justify-center mx-auto shadow-lg shadow-cyan-500/10">
                  <Check className="w-8 h-8 stroke-[3]" />
                </div>
                <div>
                  <h4 className="text-2xl font-black text-slate-950 tracking-tight font-display">{t('appSubmittedTitle')}</h4>
                  <p className="text-slate-500 text-xs mt-2 max-w-sm mx-auto leading-relaxed">
                    {t('appSubmittedDesc')} <span className="font-mono font-bold">MDN-{Math.floor(1000 + Math.random() * 9000)}</span>
                  </p>
                </div>
                <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 text-xs font-semibold text-slate-400">
                  A representative will call you shortly at <span className="text-slate-800 font-mono">{vendorForm.phone}</span>.
                </div>
                <button 
                  onClick={handleCloseVendor}
                  className="w-full py-3 rounded-xl bg-slate-950 hover:bg-slate-900 text-white font-extrabold text-sm tracking-wide shadow-md cursor-pointer"
                >
                  {t('closeReturnBtn')}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* --- FLOATING CHAT BOX (SIMULATED REAL-TIME CHAT) --- */}
      {isChatBoxOpen && (
        <div 
          id="floating-chat-room" 
          className="fixed bottom-0 left-0 right-0 md:bottom-6 md:right-6 md:left-auto z-50 w-full md:w-[380px] bg-white rounded-t-3xl md:rounded-3xl border border-slate-200/80 md:border border-b-0 md:border-b shadow-2xl overflow-hidden flex flex-col max-h-[85vh] md:max-h-[480px]"
        >
          {/* Header */}
          {(() => {
            const activeRoom = chatRooms.find(r => r.itemId === activeChatRoomId);
            if (!activeRoom) {
              return (
                <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
                  <span className="text-sm font-bold">{t('liveChatHub')}</span>
                  <button onClick={() => setIsChatBoxOpen(false)} className="text-white hover:text-slate-300">
                    <X className="w-5 h-5" />
                  </button>
                </div>
              );
            }
            return (
              <>
                <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-sm">
                      💬
                    </div>
                    <div>
                      <h4 className="font-extrabold text-sm leading-tight text-white truncate max-w-[180px]">
                        {activeRoom.vendorName}
                      </h4>
                      <p className="text-[10px] text-emerald-400 font-semibold uppercase tracking-wider font-mono">
                        {activeRoom.itemCategory === 'courses' ? t('courseCat') : activeRoom.itemCategory === 'events' ? t('eventCat') : t('retailCat')}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button 
                      onClick={() => setIsChatBoxOpen(false)}
                      className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center text-white transition-colors"
                      title="Minimize Chat"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Sub-context product context bar */}
                <div className="px-4 py-2 bg-slate-50 border-b border-slate-100 flex items-center justify-between gap-2 text-xs">
                  <span className="text-slate-400 truncate max-w-[200px] font-medium">
                    {t('inquireAbout')} <span className="text-slate-700 font-bold">{activeRoom.itemTitle}</span>
                  </span>
                  <span className="text-[10px] font-bold text-emerald-600 font-mono bg-emerald-50 border border-emerald-100 px-1.5 py-0.5 rounded">
                    Instant Live
                  </span>
                </div>

                {/* Messages Panel */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/50 min-h-[200px] max-h-[260px]">
                  {activeRoom.messages.map((msg) => (
                    <div 
                      key={msg.id} 
                      className={`flex ${msg.sender === 'customer' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-[85%] rounded-2xl px-4 py-2 text-xs shadow-sm ${
                        msg.sender === 'customer'
                          ? 'bg-brand-primary text-white rounded-br-none'
                          : 'bg-white border border-slate-100 text-slate-800 rounded-bl-none'
                      }`}>
                        <p className="leading-relaxed break-words font-medium">{msg.text}</p>
                        <span className={`block text-[8px] mt-1 text-right ${msg.sender === 'customer' ? 'text-white/60' : 'text-slate-400'} font-mono`}>
                          {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  ))}

                  {/* Typing simulated indicator */}
                  {activeRoom.isTyping && (
                    <div className="flex justify-start">
                      <div className="bg-white border border-slate-100 rounded-2xl rounded-bl-none px-4 py-2.5 text-xs text-slate-400 flex items-center gap-1.5 shadow-sm">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: '0ms' }}></span>
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: '150ms' }}></span>
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: '300ms' }}></span>
                        <span className="text-[10px] text-slate-500 font-bold ml-1 tracking-wide font-mono uppercase">{t('isTyping', { name: activeRoom.vendorName || "Vendor" })}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Footer Input Area */}
                <form onSubmit={handleSendChatMessage} className="p-3 bg-white border-t border-slate-150 flex gap-2">
                  <input 
                    type="text"
                    placeholder={activeRoom.isTyping ? t('isTyping', { name: activeRoom.vendorName || "Vendor" }) : t('chatInputPlaceholder')}
                    value={chatInputText}
                    onChange={(e) => setChatInputText(e.target.value)}
                    disabled={activeRoom.isTyping}
                    className="flex-1 px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-primary text-xs font-semibold disabled:opacity-50 disabled:bg-slate-50 disabled:cursor-not-allowed"
                  />
                  <button 
                    type="submit"
                    disabled={activeRoom.isTyping}
                    className="w-9 h-9 rounded-xl bg-brand-primary text-white flex items-center justify-center hover:bg-emerald-700 active:scale-95 transition-all cursor-pointer shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </>
            );
          })()}
        </div>
      )}

      {/* --- RESPONSIVE MOBILE MENU DRAWER (SLIDE-OVER) --- */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden" id="mobile-menu-drawer-portal">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />

            {/* Slide-over Panel */}
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="absolute right-0 top-0 bottom-0 w-80 max-w-full bg-white shadow-2xl flex flex-col p-6 border-l border-slate-100"
            >
              {/* Drawer Header */}
              <div className="flex items-center justify-between pb-6 border-b border-slate-100 mb-6">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-primary to-brand-secondary flex items-center justify-center text-white font-black">
                    <Store className="w-4 h-4" />
                  </div>
                  <span className="font-extrabold text-sm tracking-tight text-slate-900 font-display">MEGA MENU</span>
                </div>
                <button 
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Drawer Content */}
              <div className="flex-1 overflow-y-auto space-y-6">
                {/* Language Switcher */}
                <div className="space-y-2">
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Select Language / ဘာသာစကား</span>
                  <div className="grid grid-cols-2 gap-2 bg-slate-50 border border-slate-100 p-1 rounded-xl">
                    <button
                      onClick={() => { handleLanguageChange('en'); setIsMobileMenuOpen(false); }}
                      className={`py-2 rounded-lg text-xs font-black transition-all cursor-pointer ${
                        lang === 'en'
                          ? 'bg-white text-slate-950 shadow-sm border border-slate-200/50'
                          : 'text-slate-500'
                      }`}
                    >
                      English (EN)
                    </button>
                    <button
                      onClick={() => { handleLanguageChange('my'); setIsMobileMenuOpen(false); }}
                      className={`py-2 rounded-lg text-xs font-black transition-all cursor-pointer ${
                        lang === 'my'
                          ? 'bg-emerald-600 text-white shadow-sm'
                          : 'text-slate-500'
                      }`}
                    >
                      မြန်မာဘာသာ (MM)
                    </button>
                  </div>
                </div>

                {/* Directory Categories */}
                {viewMode === 'customer' && (
                  <div className="space-y-2">
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">{t('allDirectories')}</span>
                    <div className="flex flex-col gap-1.5">
                      {[
                        { id: 'all', label: t('home'), icon: '🏠' },
                        { id: 'events', label: t('events'), icon: '🎟️' },
                        { id: 'courses', label: t('courses'), icon: '📚' },
                        { id: 'deals', label: t('hotDeals'), icon: '🏷️' },
                        { id: 'shops', label: t('shops'), icon: '🛍️' },
                      ].map((cat) => (
                        <button
                          key={cat.id}
                          onClick={() => {
                            setActiveCategory(cat.id as any);
                            setCityFilter('All');
                            setIsMobileMenuOpen(false);
                          }}
                          className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-left transition-colors cursor-pointer ${
                            activeCategory === cat.id
                              ? 'bg-emerald-50 text-brand-primary border-l-4 border-brand-primary'
                              : 'text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          <span className="text-base">{cat.icon}</span>
                          {cat.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Account & Console Switchers */}
                <div className="space-y-2 pt-4 border-t border-slate-100">
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Consoles & Partnerships</span>
                  <div className="flex flex-col gap-2">
                    {viewMode === 'customer' ? (
                      <>
                        <button
                          onClick={() => {
                            setViewMode('vendor');
                            setIsMobileMenuOpen(false);
                            triggerToast('Switched to Vendor Dashboard', 'info');
                          }}
                          className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-xs font-black uppercase tracking-wider font-mono bg-emerald-50 text-brand-primary border border-emerald-200 hover:bg-emerald-100 transition-colors cursor-pointer"
                        >
                          <LayoutDashboard className="w-4 h-4" />
                          {t('vendorDashboard')}
                        </button>

                        <button
                          onClick={() => {
                            setIsVendorOpen(true);
                            setIsMobileMenuOpen(false);
                          }}
                          className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-xs font-black uppercase tracking-wider font-mono bg-slate-900 text-white hover:bg-slate-800 transition-colors cursor-pointer"
                        >
                          <Store className="w-4 h-4" />
                          {t('joinNetwork')}
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => {
                          setViewMode('customer');
                          setIsMobileMenuOpen(false);
                          triggerToast('Switched to Buyer Storefront', 'info');
                        }}
                        className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-xs font-black uppercase tracking-wider font-mono bg-slate-900 text-white hover:bg-slate-800 transition-colors cursor-pointer"
                      >
                        <ShoppingBag className="w-4 h-4" />
                        {t('backToStorefront')}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="pt-6 border-t border-slate-100 text-center text-[10px] text-slate-400 font-mono">
                MEGA DIGITAL v2.0 • PORT 3000
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- MOBILE FINGER-FRIENDLY BOTTOM NAVIGATION --- */}
      {viewMode === 'customer' && (
        <div 
          id="mobile-bottom-nav" 
          className="fixed bottom-0 left-0 right-0 h-16 bg-white/95 backdrop-blur-md border-t border-slate-200/80 shadow-[0_-4px_12px_rgba(0,0,0,0.05)] z-40 flex lg:hidden items-center justify-around px-2"
        >
          {[
            { id: 'all', label: t('home'), icon: '🏠' },
            { id: 'events', label: t('events'), icon: '🎟️' },
            { id: 'courses', label: t('courses'), icon: '📚' },
            { id: 'deals', label: t('hotDeals'), icon: '🏷️' },
            { id: 'shops', label: t('shops'), icon: '🛍️' },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => {
                setActiveCategory(cat.id as any);
                setCityFilter('All');
              }}
              className={`flex flex-col items-center justify-center w-14 h-full transition-all cursor-pointer ${
                activeCategory === cat.id
                  ? 'text-brand-primary scale-105 font-bold animate-pulse-soft'
                  : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <span className="text-xl leading-none">{cat.icon}</span>
              <span className="text-[9px] tracking-tight font-medium mt-1 truncate max-w-full">
                {cat.label}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* --- FLOATING CHAT LAUNCHER FOR MOBILE & DESKTOP --- */}
      {!isChatBoxOpen && chatRooms.some(r => r.messages.length > 0) && (
        <button
          id="floating-chat-launcher"
          onClick={() => setIsChatBoxOpen(true)}
          className="fixed bottom-20 right-4 lg:bottom-6 lg:right-6 z-40 w-14 h-14 bg-brand-primary hover:bg-emerald-700 text-white rounded-full flex items-center justify-center shadow-2xl hover:scale-105 active:scale-95 transition-all cursor-pointer group"
          title={t('liveChatHub')}
        >
          <MessageSquare className="w-6 h-6 group-hover:rotate-12 transition-transform" />
          <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-brand-secondary text-slate-900 font-extrabold text-[10px] flex items-center justify-center border-2 border-white">
            {chatRooms.length}
          </span>
        </button>
      )}

      {/* --- SIMULATED IMAGE PICKER FALLBACK MODAL --- */}
      {isSimulatedPickerOpen && (
        <div id="simulated-image-picker-overlay" className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl flex flex-col overflow-hidden max-h-[90vh]">
            
            {/* Header */}
            <div className="p-5 bg-slate-950 text-white flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-emerald-400 tracking-widest uppercase font-mono">
                  {lang === 'my' ? 'မီဒီယာ တင်သွင်းရန်' : 'MEDIA MANAGER'}
                </span>
                <h3 className="text-base font-extrabold font-display">
                  {lang === 'my' ? 'ဓာတ်ပုံ တင်သွင်းမှု စနစ်' : 'Simulated File & Image Upload'}
                </h3>
              </div>
              <button 
                onClick={() => setIsSimulatedPickerOpen(false)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="p-6 overflow-y-auto space-y-6">
              
              {/* Alert note about iframe environment */}
              <div className="p-3.5 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-start gap-3">
                <span className="text-xl">💡</span>
                <p className="text-[11px] text-slate-600 leading-relaxed font-semibold">
                  {lang === 'my' 
                    ? 'အိုင်ဖရိမ်လုံခြုံရေးကြောင့် ဖုန်းမှဓာတ်ပုံရွေးမရပါက အောက်ပါ "နမူနာဓာတ်ပုံများ" သို့မဟုတ် "ပုံလင့်ခ် (URL)" ကို အလွယ်တကူရွေးချယ် အသုံးပြုနိုင်ပါသည်။'
                    : 'If native file dialogs are restricted by your browser/iframe sandbox, use these optimized presets or a custom web image link!'}
                </p>
              </div>

              {/* Live Preview Thumbnail */}
              <div className="space-y-2">
                <span className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider font-mono">
                  {lang === 'my' ? 'ရွေးချယ်ထားသော ပုံနမူနာ' : 'Live Image Selection Preview'}
                </span>
                <div className="w-full h-44 rounded-2xl border border-slate-200 bg-slate-100/60 overflow-hidden flex items-center justify-center relative">
                  {pickerUrlInput ? (
                    <img 
                      src={pickerUrlInput} 
                      alt="Current Selection" 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="text-slate-400 text-xs font-semibold flex flex-col items-center gap-1">
                      <span className="text-2xl">🖼️</span>
                      <span>{lang === 'my' ? 'ပုံမရွေးရသေးပါ' : 'No image selected yet'}</span>
                    </div>
                  )}
                  {pickerUrlInput && (
                    <div className="absolute top-2 right-2 bg-slate-950/80 text-white font-mono text-[9px] px-2.5 py-1 rounded-full">
                      Selected
                    </div>
                  )}
                </div>
              </div>

              {/* Option 1: Native File Upload Button Trigger */}
              <div className="space-y-2">
                <span className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider font-mono">
                  {lang === 'my' ? 'ရွေးချယ်မှု ၁ - ဖုန်းပြခန်း သို့မဟုတ် ကွန်ပျူတာဖိုင်' : 'Option 1: Upload Native Device File'}
                </span>
                <div className="relative">
                  <input 
                    type="file" 
                    id="simulated-picker-native-file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        const file = e.target.files[0];
                        const reader = new FileReader();
                        reader.onloadend = () => {
                          setPickerUrlInput(reader.result as string);
                          triggerToast(lang === 'my' ? 'ဓာတ်ပုံ ရွေးချယ်မှု အောင်မြင်ပါသည်' : 'Device image loaded successfully!', 'success');
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const inputEl = document.getElementById('simulated-picker-native-file');
                      if (inputEl) {
                        try {
                          inputEl.click();
                        } catch (err) {
                          console.log('Native file trigger error:', err);
                          triggerToast('Native picker restricted. Please use presets or URL fallback below!', 'info');
                        }
                      }
                    }}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 border border-slate-200 hover:border-emerald-500 bg-white hover:bg-slate-50 text-slate-700 text-xs font-black uppercase tracking-wider font-mono rounded-xl cursor-pointer transition-colors"
                  >
                    <span>📁</span>
                    {lang === 'my' ? 'ဖုန်းပြခန်းမှ ပုံတင်ရန်' : 'Choose File From Gallery / Device'}
                  </button>
                </div>
              </div>

              {/* Option 2: Beautiful Quick Presets */}
              <div className="space-y-2">
                <span className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider font-mono">
                  {lang === 'my' ? 'ရွေးချယ်မှု ၂ - ဆွဲဆောင်မှုရှိသော နမူနာပုံများ' : 'Option 2: Optimized Quick Presets'}
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { name: '☕ Shan Coffee (ဆိုင်/အစားအစာ)', url: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=600&auto=format&fit=crop&q=80' },
                    { name: '🧣 Silk Scarf (မြန်မာ့ရိုးရာဖက်ရှင်)', url: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&auto=format&fit=crop&q=80' },
                    { name: '🎟️ Concert Ticket (ပွဲလမ်းသဘင်)', url: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&auto=format&fit=crop&q=80' },
                    { name: '📚 Tech Course (အွန်လိုင်းသင်တန်း)', url: 'https://images.unsplash.com/photo-1677442136019-21780efad99a?w=600&auto=format&fit=crop&q=80' },
                    { name: '🎒 Handmade Craft (လက်မှုပစ္စည်း)', url: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=600&auto=format&fit=crop&q=80' },
                    { name: '🍣 Food Fusion (စားသောက်ဆိုင်)', url: 'https://images.unsplash.com/photo-1526367790999-015078648c7e?w=600&auto=format&fit=crop&q=80' },
                    { name: '👟 Sport Sneaker (ဖိနပ်/အထည်)', url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop&q=80' },
                    { name: '💻 Workspace Hub (ဝန်ဆောင်မှု)', url: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&auto=format&fit=crop&q=80' }
                  ].map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setPickerUrlInput(preset.url);
                        triggerToast(`Preset Selected: ${preset.name.split(' ')[1]}`, 'info');
                      }}
                      className={`p-2 rounded-xl border text-left flex items-center gap-2.5 cursor-pointer transition-all ${
                        pickerUrlInput === preset.url
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-800 ring-2 ring-emerald-500/20'
                          : 'bg-slate-50 border-slate-100 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <img 
                        src={preset.url} 
                        alt="Thumbnail" 
                        className="w-10 h-10 rounded-lg object-cover flex-shrink-0"
                        referrerPolicy="no-referrer"
                      />
                      <span className="text-[10px] font-bold leading-tight truncate">{preset.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Option 3: Image URL input */}
              <div className="space-y-2">
                <span className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider font-mono">
                  {lang === 'my' ? 'ရွေးချယ်မှု ၃ - အင်တာနက်မှ ပုံလင့်ခ် ထည့်သွင်းရန်' : 'Option 3: Custom Image Web Link (URL)'}
                </span>
                <div className="flex gap-2">
                  <input 
                    type="url"
                    placeholder="https://example.com/photo.jpg"
                    value={pickerUrlInput}
                    onChange={(e) => setPickerUrlInput(e.target.value)}
                    className="flex-1 px-3 py-2.5 text-xs font-semibold rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-600 font-mono bg-slate-50"
                  />
                  {pickerUrlInput && (
                    <button
                      type="button"
                      onClick={() => {
                        setPickerUrlInput('');
                        triggerToast('Reset link', 'info');
                      }}
                      className="px-3 rounded-xl border border-slate-200 text-xs font-bold hover:bg-slate-50 cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

            </div>

            {/* Action Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsSimulatedPickerOpen(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                {lang === 'my' ? 'ပယ်ဖျက်ရန်' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setVendorProductForm((prev) => ({ ...prev, image: pickerUrlInput }));
                  setIsSimulatedPickerOpen(false);
                  triggerToast(lang === 'my' ? 'ဓာတ်ပုံ အောင်မြင်စွာ သတ်မှတ်ပြီးပါပြီ' : 'Image saved successfully!', 'success');
                }}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-lg shadow-emerald-600/10 active:scale-95 transition-all cursor-pointer"
              >
                {lang === 'my' ? 'ဓာတ်ပုံ အတည်ပြုရန်' : 'Confirm Image'}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
