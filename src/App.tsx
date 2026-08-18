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
  CheckCheck,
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
  LayoutDashboard,
  Eye,
  EyeOff,
  LogOut
} from 'lucide-react';
import {
  MARKETPLACE_DATA,
  MarketplaceItem,
  CartItem,
  VendorRegistration
} from './data';
import { UI_TRANSLATIONS, ITEM_TRANSLATIONS, Language } from './locales';
import { motion, AnimatePresence } from 'motion/react';

// Firebase Integration imports
import { db, auth, isFirebaseActive, handleFirestoreError, OperationType } from './firebase';
import { 
  collection, 
  setDoc, 
  doc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot, 
  getDoc 
} from 'firebase/firestore';
import { 
  onAuthStateChanged, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut,
  User as FirebaseUser
} from 'firebase/auth';

// --- DUAL ENDPOINTS CONFIGURATION ---
export const PRODUCT_API_ENDPOINT = 'https://sheetdb.io/api/v1/gx5i7y9phm5or';
export const AUTH_API_ENDPOINT = 'https://sheetdb.io/api/v1/ynmo7rbqv1ltg';

export interface AppUser {
  user_id: string;
  username: string;
  email: string;
  password?: string;
  role: 'customer' | 'business_owner' | 'admin';
  status: 'approved' | 'pending' | 'rejected';
  created_at: string;
}

export interface LandingSiteContent {
  welcomeTagline: string;
  heroTitlePrefix: string;
  heroTitleHighlight: string;
  heroDescription: string;
  feature1Title: string;
  feature1Desc: string;
  feature2Title: string;
  feature2Desc: string;
  feature3Title: string;
  feature3Desc: string;
  footerCompanyName: string;
  footerAddress: string;
  footerCopyright: string;
}

export const DEFAULT_SITE_CONTENT: LandingSiteContent = {
  welcomeTagline: "🇲🇲 မြန်မာနိုင်ငံ၏ ထိပ်တန်းဒစ်ဂျစ်တယ်လမ်းညွှန်နှင့် စေတီဈေးဆိုင်",
  heroTitlePrefix: "ပွဲလမ်းသဘင်များ၊ သင်တန်းများနှင့် ",
  heroTitleHighlight: "ဒေသထွက်ကုန်များကို တစ်နေရာတည်းတွင် ရှာဖွေပါ",
  heroDescription: "ရန်ကုန်၊ မန္တလေးနှင့် ပုဂံအပါအဝင် မြန်မာတစ်ဝှမ်းလုံးမှ အသိအမှတ်ပြု အရည်အသွေးမြင့် လုပ်ငန်းများနှင့် တိုက်ရိုက်ချိတ်ဆက် ဝယ်ယူလိုက်ပါ။",
  feature1Title: "100% Secured Escrow",
  feature1Desc: "Payments are held safely and only released when event entry or parcel delivery is confirmed.",
  feature2Title: "Verified Local Merchants",
  feature2Desc: "All academies, tour operators, and boutique shops are certified with physical business registry records.",
  feature3Title: "Myanmar Mobile Integrated",
  feature3Desc: "Seamless connection with KBZPay & WaveMoney apps. No complex international cards required.",
  footerCompanyName: "Mega Digital Marketplace & Directory Ltd.",
  footerAddress: "Yangon, Mandalay, Pyin Oo Lwin - Myanmar",
  footerCopyright: "Mega Digital. All interactive simulations active."
};

// Helper to recursively strip undefined properties so Firestore setDoc/updateDoc never fails
function sanitizeForFirestore<T extends Record<string, any>>(obj: T): Record<string, any> {
  if (!obj || typeof obj !== 'object') return obj;
  const clean: Record<string, any> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      if (value !== null && typeof value === 'object' && !Array.isArray(value) && !(value instanceof Date)) {
        clean[key] = sanitizeForFirestore(value);
      } else if (Array.isArray(value)) {
        clean[key] = value.map(item => (typeof item === 'object' && item !== null && !(item instanceof Date)) ? sanitizeForFirestore(item) : item);
      } else {
        clean[key] = value;
      }
    }
  }
  return clean;
}

const compressImage = (dataUrl: string, maxWidth: number = 500, maxHeight: number = 500, quality: number = 0.5): Promise<string> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;

      if (width > height) {
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }
      }

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      } else {
        resolve(dataUrl);
      }
    };
    img.onerror = () => {
      resolve(dataUrl);
    };
    img.src = dataUrl;
  });
};

const getFallbackPresetUrl = (category?: string): string => {
  const cat = (category || 'shops').toLowerCase();
  if (cat.includes('course') || cat.includes('သင်တန်း')) {
    return 'https://images.unsplash.com/photo-1677442136019-21780efad99a?w=600&auto=format&fit=crop&q=80';
  } else if (cat.includes('event') || cat.includes('ပွဲ')) {
    return 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&auto=format&fit=crop&q=80';
  } else if (cat.includes('deal') || cat.includes('ကူပွန်')) {
    return 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop&q=80';
  } else {
    return 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=600&auto=format&fit=crop&q=80';
  }
};

const dataURLtoBlob = (dataUrl: string): Blob => {
  try {
    const arr = dataUrl.split(',');
    const mime = arr[0].match(/:(.*?);/)?.[1] || 'image/jpeg';
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new Blob([u8arr], { type: mime });
  } catch (err) {
    console.error("Failed to convert dataURL to Blob:", err);
    return new Blob();
  }
};

const uploadImageToHosting = async (dataUrl: string, category?: string): Promise<string> => {
  if (!dataUrl || !dataUrl.startsWith('data:image')) {
    return dataUrl;
  }

  // Attempt direct ImgBB upload
  try {
    const blob = dataURLtoBlob(dataUrl);
    if (blob.size > 0) {
      const formData = new FormData();
      formData.append('image', blob, 'image.jpg');

      console.log("Attempting direct client-side upload to ImgBB...");
      const response = await fetch('https://api.imgbb.com/1/upload?key=c30bf5e2ddc4b07c69da976bd80295eb', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const resData = await response.json();
        if (resData && resData.data && resData.data.url) {
          console.log("Direct ImgBB upload success:", resData.data.url);
          return resData.data.url;
        }
      } else {
        const errText = await response.text();
        console.warn(`Direct ImgBB upload failed with status ${response.status}: ${errText}. Falling back to server upload.`);
      }
    }
  } catch (err) {
    console.error("Direct ImgBB upload error:", err);
  }

  // Fallback: robust server-side upload
  try {
    const response = await fetch('/api/upload-image', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ imageBase64: dataUrl }),
    });

    if (response.ok) {
      const resData = await response.json();
      if (resData && resData.url) {
        return resData.url;
      }
    } else {
      const errText = await response.text();
      console.error(`Server image upload failed with status: ${response.status}. Response: ${errText}`);
    }
  } catch (err) {
    console.error("Error uploading image via server proxy:", err);
  }

  return getFallbackPresetUrl(category);
};

export default function App() {
  // --- STATE ---
  const [lang, setLang] = useState<Language>(() => {
    return (localStorage.getItem('mega_lang') as Language) || 'en';
  });

  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);

  useEffect(() => {
    if (!auth) return;
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
    });
    return () => unsubscribe();
  }, []);

  const handleGoogleLogin = async () => {
    if (!auth) {
      triggerToast('Firebase Auth is not configured or in offline fallback mode.', 'info');
      return;
    }
    setAuthLoading(true);
    setAuthError('');
    try {
      const provider = new GoogleAuthProvider();
      const res = await signInWithPopup(auth, provider);
      const user = res.user;

      if (user && user.email) {
        let sessionUser: AppUser | null = null;
        try {
          const apiRes = await fetch(AUTH_API_ENDPOINT);
          if (apiRes.ok) {
            const existingUsers: AppUser[] = await apiRes.json();
            const match = existingUsers.find(u => u.email?.toLowerCase() === user.email?.toLowerCase());

            if (match) {
              sessionUser = {
                user_id: match.user_id,
                username: match.username || user.displayName || user.email.split('@')[0],
                email: match.email,
                role: match.role as any,
                status: match.status as any,
                created_at: match.created_at
              };
            }
          }
        } catch (dbErr) {
          console.warn("SheetDB fetch during Google Sign In failed:", dbErr);
        }

        if (!sessionUser) {
          // Register new Google user in SheetDB
          const newUser: AppUser = {
            user_id: `usr_g_${user.uid.substring(0, 10)}`,
            username: user.displayName || user.email.split('@')[0],
            email: user.email.toLowerCase(),
            password: '[GOOGLE_OAUTH]',
            role: 'customer',
            status: 'approved',
            created_at: new Date().toISOString()
          };

          try {
            await fetch(AUTH_API_ENDPOINT, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ data: [newUser] })
            });
          } catch (postErr) {
            console.warn("SheetDB POST for Google user failed:", postErr);
          }

          sessionUser = {
            user_id: newUser.user_id,
            username: newUser.username,
            email: newUser.email,
            role: newUser.role,
            status: newUser.status,
            created_at: newUser.created_at
          };
        }

        setUserSession(sessionUser);
        localStorage.setItem('mega_user_session', JSON.stringify(sessionUser));

        if (sessionUser.role === 'admin') {
          setIsAdminAuthorized(true);
          sessionStorage.setItem('mega_admin_authorized', 'true');
        } else if (sessionUser.role === 'business_owner') {
          setViewMode('vendor');
        }

        setIsAuthModalOpen(false);
        triggerToast(lang === 'my' ? `ဂူဂဲလ်အကောင့်ဖြင့် ဝင်ရောက်ပြီးပါပြီ (${sessionUser.username})` : `Signed in with Google as ${sessionUser.username}!`, 'success');
      }
    } catch (error: any) {
      console.warn("Google sign in notice:", error);
      if (error?.code === 'auth/popup-closed-by-user' || error?.message?.includes('popup-closed-by-user')) {
        setAuthError(lang === 'my' ? 'ဂူဂဲလ် ဝင်ရောက်ခြင်း ပယ်ဖျက်လိုက်ပါသည်' : 'Google Sign-In popup was closed before completion.');
      } else {
        setAuthError(error?.message || 'Google Sign-In failed');
        triggerToast(lang === 'my' ? 'ဂူဂဲလ်အကောင့်ဖြင့် ဝင်ရောက်ခြင်း မအောင်မြင်ပါ' : 'Google Sign-In failed', 'info');
      }
    }
    setAuthLoading(false);
  };

  const handleLogout = async () => {
    await handleGlobalLogout();
  };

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
  const [isUploadingImage, setIsUploadingImage] = useState(false);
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

  // --- USER AUTH & CROSS-DEVICE SESSION STATE ---
  const [userSession, setUserSession] = useState<AppUser | null>(() => {
    try {
      const saved = localStorage.getItem('mega_user_session');
      if (saved) return JSON.parse(saved);
    } catch (err) {
      console.error("Error reading mega_user_session:", err);
    }
    return null;
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  // Login Form States
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Registration Form States
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [regRole, setRegRole] = useState<'customer' | 'business_owner'>('customer');
  const [regAdminPasscode, setRegAdminPasscode] = useState('');

  // Admin User List State
  const [adminUsersList, setAdminUsersList] = useState<AppUser[]>([]);
  const [isAdminUsersLoading, setIsAdminUsersLoading] = useState(false);

  // Sync session changes & route appropriately
  useEffect(() => {
    if (userSession) {
      localStorage.setItem('mega_user_session', JSON.stringify(userSession));
      if (userSession.role === 'admin') {
        setIsAdminAuthorized(true);
        sessionStorage.setItem('mega_admin_authorized', 'true');
      } else if (userSession.role === 'business_owner') {
        setViewMode('vendor');
      }
    } else {
      localStorage.removeItem('mega_user_session');
    }
  }, [userSession]);

  // Periodic Cross-Device Sync for User Session Status
  useEffect(() => {
    if (!userSession?.user_id) return;
    const syncSession = async () => {
      try {
        const res = await fetch(AUTH_API_ENDPOINT);
        if (res.ok) {
          const users: AppUser[] = await res.json();
          const fresh = users.find(u => u.user_id === userSession.user_id || u.email?.toLowerCase() === userSession.email?.toLowerCase());
          if (fresh && (fresh.status !== userSession.status || fresh.role !== userSession.role)) {
            const updated: AppUser = {
              ...userSession,
              role: fresh.role as any,
              status: fresh.status as any
            };
            setUserSession(updated);
            localStorage.setItem('mega_user_session', JSON.stringify(updated));
            if (fresh.role === 'admin') {
              setIsAdminAuthorized(true);
              sessionStorage.setItem('mega_admin_authorized', 'true');
            }
          }
        }
      } catch (err) {
        console.warn("Background user session sync skipped:", err);
      }
    };
    syncSession();
  }, [userSession?.user_id]);

  // --- AUTH HANDLERS ---
  const handleUserLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!loginIdentifier.trim() || !loginPassword.trim()) {
      setAuthError(lang === 'my' ? 'အီးမေးလ်/အကောင့်အမည် နှင့် လျှို့ဝှက်နံပါတ် ဖြည့်စွက်ပါ' : 'Please enter email/username and password');
      return;
    }

    setAuthLoading(true);
    try {
      let users: AppUser[] = [];
      try {
        const res = await fetch(AUTH_API_ENDPOINT);
        if (res.ok) {
          users = await res.json();
        }
      } catch (fetchErr) {
        console.warn("SheetDB fetch login warning:", fetchErr);
      }

      const input = loginIdentifier.trim().toLowerCase();
      const pwd = loginPassword.trim();

      const match = users.find(u => 
        (u.email?.toLowerCase() === input || u.username?.toLowerCase() === input) &&
        u.password === pwd
      );

      if (!match) {
        setAuthError(lang === 'my' ? 'အကောင့်အမည် သို့မဟုတ် လျှို့ဝှက်နံပါတ် မှားယွင်းနေပါသည်။' : 'Invalid email/username or password. Please check and try again.');
        setAuthLoading(false);
        return;
      }

      const session: AppUser = {
        user_id: match.user_id,
        username: match.username,
        email: match.email,
        role: match.role as any,
        status: match.status as any,
        created_at: match.created_at
      };

      setUserSession(session);
      localStorage.setItem('mega_user_session', JSON.stringify(session));

      if (match.role === 'admin') {
        setIsAdminAuthorized(true);
        sessionStorage.setItem('mega_admin_authorized', 'true');
        triggerToast(lang === 'my' ? `မင်္ဂလာပါ အက်ဒမင် ${match.username}!` : `Welcome back Super Admin ${match.username}!`, 'success');
      } else if (match.role === 'business_owner') {
        setViewMode('vendor');
        if (match.status === 'pending') {
          triggerToast(lang === 'my' ? `မင်္ဂလာပါ ${match.username}! (အကောင့်အတည်ပြုချက် စောင့်ဆိုင်းဆဲ)` : `Welcome ${match.username}! (Vendor Account Pending Approval)`, 'info');
        } else {
          triggerToast(lang === 'my' ? `မင်္ဂလာပါ ဆိုင်ရှင် ${match.username}!` : `Welcome back ${match.username}! (Vendor Dashboard)`, 'success');
        }
      } else {
        setViewMode('customer');
        triggerToast(lang === 'my' ? `မင်္ဂလာပါ ${match.username}!` : `Welcome back ${match.username}!`, 'success');
      }

      setIsAuthModalOpen(false);
      setLoginIdentifier('');
      setLoginPassword('');
    } catch (err) {
      console.error("Login Error:", err);
      setAuthError(lang === 'my' ? 'ကွန်ရက် ချိတ်ဆက်မှု မအောင်မြင်ပါခင်ဗျာ' : 'Network error connecting to Auth service. Please try again.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleUserRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    if (!regUsername.trim() || !regEmail.trim() || !regPassword.trim()) {
      setAuthError(lang === 'my' ? 'လိုအပ်သော အချက်အလက်များကို ပြည့်စုံစွာ ဖြည့်သွင်းပါ' : 'Please fill in all required fields.');
      return;
    }

    setAuthLoading(true);
    try {
      let finalRole: 'customer' | 'business_owner' | 'admin' = regRole;
      let finalStatus: 'approved' | 'pending' = regRole === 'business_owner' ? 'pending' : 'approved';

      // ADMIN AUTHORIZATION: Secret Key 118110
      if (regAdminPasscode.trim() === '118110') {
        finalRole = 'admin';
        finalStatus = 'approved';
      }

      // Verify no duplicate account
      try {
        const res = await fetch(AUTH_API_ENDPOINT);
        if (res.ok) {
          const existingUsers: AppUser[] = await res.json();
          const dup = existingUsers.find(u => 
            u.email?.toLowerCase() === regEmail.trim().toLowerCase() ||
            u.username?.toLowerCase() === regUsername.trim().toLowerCase()
          );
          if (dup) {
            setAuthError(lang === 'my' ? 'ဤအီးမေးလ် သို့မဟုတ် အကောင့်အမည် ဖြင့် အကောင့်ရှိပြီးသားဖြစ်ပါသည်။' : 'An account with this email or username already exists. Please log in.');
            setAuthLoading(false);
            return;
          }
        }
      } catch (checkErr) {
        console.warn("SheetDB duplicate check warning:", checkErr);
      }

      const newUser: AppUser = {
        user_id: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        username: regUsername.trim(),
        email: regEmail.trim().toLowerCase(),
        password: regPassword.trim(),
        role: finalRole,
        status: finalStatus,
        created_at: new Date().toISOString()
      };

      // Direct POST to User Auth & Roles Endpoint (https://sheetdb.io/api/v1/ynmo7rbqv1ltg)
      try {
        const postPayload = {
          data: [{
            user_id: newUser.user_id,
            username: newUser.username,
            email: newUser.email,
            password: newUser.password,
            role: newUser.role,
            status: newUser.status,
            created_at: newUser.created_at
          }]
        };

        const postRes = await fetch(AUTH_API_ENDPOINT, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(postPayload)
        });

        if (!postRes.ok) {
          console.warn("SheetDB POST response notice:", postRes.status, postRes.statusText);
        } else {
          console.log("Successfully POSTed user to SheetDB:", newUser.username);
        }
      } catch (postErr) {
        console.warn("SheetDB POST exception notice:", postErr);
      }

      const session: AppUser = {
        user_id: newUser.user_id,
        username: newUser.username,
        email: newUser.email,
        role: newUser.role,
        status: newUser.status,
        created_at: newUser.created_at
      };

      setUserSession(session);
      localStorage.setItem('mega_user_session', JSON.stringify(session));

      if (finalRole === 'admin') {
        setIsAdminAuthorized(true);
        sessionStorage.setItem('mega_admin_authorized', 'true');
        triggerToast(lang === 'my' ? `အက်ဒမင်အကောင့် အောင်မြင်စွာ ဖန်တီးပြီးပါပြီ` : `Super Admin account created and authorized!`, 'success');
      } else if (finalRole === 'business_owner') {
        setViewMode('vendor');
        triggerToast(lang === 'my' ? `စီးပွားရေးအကောင့် လျှောက်ထားပြီးပါပြီ (အက်ဒမင် အတည်ပြုချက် စောင့်ဆိုင်းဆဲ)` : `Vendor registered! Awaiting Admin Approval.`, 'info');
      } else {
        setViewMode('customer');
        triggerToast(lang === 'my' ? `အကောင့် အောင်မြင်စွာ ဖန်တီးပြီးပါပြီ` : `Account created! Welcome to Mega Digital, ${session.username}!`, 'success');
      }

      setIsAuthModalOpen(false);
      setRegUsername('');
      setRegEmail('');
      setRegPassword('');
      setRegAdminPasscode('');
      setRegRole('customer');
    } catch (err) {
      console.error("Register error:", err);
      setAuthError(lang === 'my' ? 'မှတ်ပုံတင်ခြင်း မအောင်မြင်ပါခင်ဗျာ။' : 'Registration failed. Please check network connection and try again.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleAppLogout = () => {
    handleGlobalLogout();
  };

  const fetchAdminUsers = async () => {
    setIsAdminUsersLoading(true);
    try {
      const res = await fetch(AUTH_API_ENDPOINT);
      if (res.ok) {
        const rawUsers = await res.json();
        if (Array.isArray(rawUsers)) {
          const parsedUsers: AppUser[] = rawUsers.map((u: any) => ({
            user_id: String(u.user_id || u.id || `usr_${Math.random()}`),
            username: String(u.username || u.name || 'User'),
            email: String(u.email || ''),
            password: String(u.password || ''),
            role: (u.role === 'admin' || u.role === 'business_owner') ? u.role : 'customer',
            status: (u.status === 'approved' || u.status === 'rejected' || u.status === 'pending') ? u.status : 'approved',
            created_at: String(u.created_at || new Date().toISOString())
          }));
          setAdminUsersList(parsedUsers);
        }
      }
    } catch (err) {
      console.error("Error fetching admin users:", err);
    } finally {
      setIsAdminUsersLoading(false);
    }
  };

  const handleApproveVendor = async (userId: string) => {
    try {
      const apiUrl = `${AUTH_API_ENDPOINT}/user_id/${encodeURIComponent(userId)}`;
      
      let res = await fetch(apiUrl, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'approved' })
      });

      if (!res.ok) {
        res = await fetch(apiUrl, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ data: { status: 'approved' } })
        });
      }

      if (!res.ok) {
        res = await fetch(apiUrl, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'approved' })
        });
      }

      if (res.ok) {
        triggerToast(lang === 'my' ? `ဆိုင်ရှင် အကောင့် အတည်ပြုလိုက်ပါပြီ` : `Vendor approved successfully!`, 'success');
        setAdminUsersList(prev => prev.map(u => u.user_id === userId ? { ...u, status: 'approved' } : u));
        if (userSession?.user_id === userId) {
          const updated = { ...userSession, status: 'approved' as const };
          setUserSession(updated);
          localStorage.setItem('mega_user_session', JSON.stringify(updated));
        }
      } else {
        triggerToast('Failed to update vendor status on SheetDB', 'info');
      }
    } catch (err) {
      console.error("Approve vendor error:", err);
      triggerToast('Error updating status', 'info');
    }
  };

  const handleRejectVendor = async (userId: string) => {
    try {
      const apiUrl = `${AUTH_API_ENDPOINT}/user_id/${encodeURIComponent(userId)}`;
      
      let res = await fetch(apiUrl, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'rejected' })
      });

      if (!res.ok) {
        res = await fetch(apiUrl, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ data: { status: 'rejected' } })
        });
      }

      if (res.ok) {
        triggerToast(lang === 'my' ? `ဆိုင်ရှင် အကောင့် ငြင်းပယ်လိုက်ပါပြီ` : `Vendor request rejected.`, 'info');
        setAdminUsersList(prev => prev.map(u => u.user_id === userId ? { ...u, status: 'rejected' } : u));
        if (userSession?.user_id === userId) {
          const updated = { ...userSession, status: 'rejected' as const };
          setUserSession(updated);
          localStorage.setItem('mega_user_session', JSON.stringify(updated));
        }
      } else {
        triggerToast('Failed to update status on SheetDB', 'info');
      }
    } catch (err) {
      console.error("Reject vendor error:", err);
      triggerToast('Error updating status', 'info');
    }
  };

  // --- ADMIN AUTHORIZATION STATES ---
  const [logoClicks, setLogoClicks] = useState(0);
  const [isAdminAuthorized, setIsAdminAuthorized] = useState(() => {
    return sessionStorage.getItem('mega_admin_authorized') === 'true';
  });
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [adminPinInput, setAdminPinInput] = useState('');
  const [adminPinError, setAdminPinError] = useState('');
  const [isSuperAdminPanelOpen, setIsSuperAdminPanelOpen] = useState(false);
  const [adminActiveTab, setAdminActiveTab] = useState<'vendors' | 'endpoints' | 'landingContent'>('vendors');
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  // --- DYNAMIC LANDING SITE CONTENT STATE ---
  const [siteContent, setSiteContent] = useState<LandingSiteContent>(() => {
    try {
      const saved = localStorage.getItem('mega_landing_site_content');
      if (saved) {
        return { ...DEFAULT_SITE_CONTENT, ...JSON.parse(saved) };
      }
    } catch (err) {
      console.warn("Failed to parse mega_landing_site_content from localStorage:", err);
    }
    return DEFAULT_SITE_CONTENT;
  });

  const [isEditContentModalOpen, setIsEditContentModalOpen] = useState(false);
  const [tempSiteContent, setTempSiteContent] = useState<LandingSiteContent>(siteContent);
  const [isSavingContent, setIsSavingContent] = useState(false);

  // FETCH SITE CONTENT FROM SHEETDB ON LOAD
  useEffect(() => {
    let isMounted = true;
    const fetchSiteContentFromSheetDB = async () => {
      try {
        const res = await fetch('https://sheetdb.io/api/v1/ynmo7rbqv1ltg');
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) {
            const heroRow = data.find((row: any) => row && row.key === 'hero_config');
            if (heroRow && isMounted) {
              const parsed: LandingSiteContent = { ...DEFAULT_SITE_CONTENT };
              
              if (heroRow.badge_text) parsed.welcomeTagline = heroRow.badge_text;
              
              if (heroRow.hero_title) {
                if (heroRow.hero_title.includes(' || ')) {
                  const parts = heroRow.hero_title.split(' || ');
                  parsed.heroTitlePrefix = parts[0] || '';
                  parsed.heroTitleHighlight = parts.slice(1).join(' || ') || '';
                } else if (heroRow.hero_title.includes(' | ')) {
                  const parts = heroRow.hero_title.split(' | ');
                  parsed.heroTitlePrefix = parts[0] || '';
                  parsed.heroTitleHighlight = parts.slice(1).join(' | ') || '';
                } else {
                  parsed.heroTitlePrefix = heroRow.hero_title;
                  parsed.heroTitleHighlight = '';
                }
              }

              if (heroRow.hero_subtitle) parsed.heroDescription = heroRow.hero_subtitle;

              if (heroRow.feature_escrow) {
                if (heroRow.feature_escrow.includes(' || ')) {
                  const [t, d] = heroRow.feature_escrow.split(' || ');
                  parsed.feature1Title = t || '';
                  parsed.feature1Desc = d || '';
                } else if (heroRow.feature_escrow.includes(' - ')) {
                  const [t, d] = heroRow.feature_escrow.split(' - ');
                  parsed.feature1Title = t || '';
                  parsed.feature1Desc = d || '';
                } else {
                  parsed.feature1Title = heroRow.feature_escrow;
                }
              }

              if (heroRow.feature_merchants) {
                if (heroRow.feature_merchants.includes(' || ')) {
                  const [t, d] = heroRow.feature_merchants.split(' || ');
                  parsed.feature2Title = t || '';
                  parsed.feature2Desc = d || '';
                } else if (heroRow.feature_merchants.includes(' - ')) {
                  const [t, d] = heroRow.feature_merchants.split(' - ');
                  parsed.feature2Title = t || '';
                  parsed.feature2Desc = d || '';
                } else {
                  parsed.feature2Title = heroRow.feature_merchants;
                }
              }

              if (heroRow.feature_mobile) {
                if (heroRow.feature_mobile.includes(' || ')) {
                  const [t, d] = heroRow.feature_mobile.split(' || ');
                  parsed.feature3Title = t || '';
                  parsed.feature3Desc = d || '';
                } else if (heroRow.feature_mobile.includes(' - ')) {
                  const [t, d] = heroRow.feature_mobile.split(' - ');
                  parsed.feature3Title = t || '';
                  parsed.feature3Desc = d || '';
                } else {
                  parsed.feature3Title = heroRow.feature_mobile;
                }
              }

              if (heroRow.footer_company) parsed.footerCompanyName = heroRow.footer_company;
              if (heroRow.footer_address) parsed.footerAddress = heroRow.footer_address;
              if (heroRow.footer_copyright) parsed.footerCopyright = heroRow.footer_copyright;

              setSiteContent(parsed);
              setTempSiteContent(parsed);
              try {
                localStorage.setItem('mega_landing_site_content', JSON.stringify(parsed));
              } catch (e) {
                console.warn("Failed caching site content:", e);
              }
            }
          }
        }
      } catch (err) {
        console.warn("Failed fetching site content from SheetDB, fallback to cached state:", err);
      }
    };

    fetchSiteContentFromSheetDB();
    return () => { isMounted = false; };
  }, []);

  const handleOpenEditContentModal = () => {
    setTempSiteContent({ ...siteContent });
    setIsEditContentModalOpen(true);
  };

  const handleSaveSiteContent = async () => {
    setIsSavingContent(true);
    // 1. Immediately update UI state
    setSiteContent(tempSiteContent);
    try {
      localStorage.setItem('mega_landing_site_content', JSON.stringify(tempSiteContent));
    } catch (err) {
      console.warn("Failed to save site content to localStorage:", err);
    }

    // 2. Prepare payload for SheetDB columns
    const rowData = {
      key: "hero_config",
      badge_text: tempSiteContent.welcomeTagline || "",
      hero_title: tempSiteContent.heroTitleHighlight 
        ? `${tempSiteContent.heroTitlePrefix || ""} || ${tempSiteContent.heroTitleHighlight}` 
        : (tempSiteContent.heroTitlePrefix || ""),
      hero_subtitle: tempSiteContent.heroDescription || "",
      feature_escrow: tempSiteContent.feature1Desc 
        ? `${tempSiteContent.feature1Title || ""} || ${tempSiteContent.feature1Desc}` 
        : (tempSiteContent.feature1Title || ""),
      feature_merchants: tempSiteContent.feature2Desc 
        ? `${tempSiteContent.feature2Title || ""} || ${tempSiteContent.feature2Desc}` 
        : (tempSiteContent.feature2Title || ""),
      feature_mobile: tempSiteContent.feature3Desc 
        ? `${tempSiteContent.feature3Title || ""} || ${tempSiteContent.feature3Desc}` 
        : (tempSiteContent.feature3Title || ""),
      footer_company: tempSiteContent.footerCompanyName || "",
      footer_address: tempSiteContent.footerAddress || "",
      footer_copyright: tempSiteContent.footerCopyright || ""
    };

    try {
      // Send PATCH to SheetDB endpoint
      const patchRes = await fetch('https://sheetdb.io/api/v1/ynmo7rbqv1ltg/key/hero_config', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: rowData })
      });

      let patchSuccess = false;
      if (patchRes.ok) {
        const resData = await patchRes.json();
        if (resData && resData.updated && resData.updated > 0) {
          patchSuccess = true;
        }
      }

      // Fallback to POST if hero_config key doesn't exist yet in SheetDB
      if (!patchSuccess) {
        await fetch('https://sheetdb.io/api/v1/ynmo7rbqv1ltg', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ data: [rowData] })
        });
      }

      triggerToast(
        lang === 'my' 
          ? 'ဝဘ်ဆိုက် စာသားများကို SheetDB တွင် အောင်မြင်စွာ သိမ်းဆည်းပြီးပါပြီ' 
          : 'Landing content updated & synced to SheetDB!', 
        'success'
      );
    } catch (err) {
      console.error("SheetDB save error:", err);
      triggerToast(
        lang === 'my' 
          ? 'SheetDB သို့ သိမ်းဆည်းရာတွင် အမှားအယွင်းရှိပါသည် (Local Cached)' 
          : 'Failed syncing to SheetDB, cached locally.', 
        'warning'
      );
    } finally {
      setIsSavingContent(false);
      setIsEditContentModalOpen(false);
    }
  };

  const handleResetSiteContent = async () => {
    setIsSavingContent(true);
    setSiteContent(DEFAULT_SITE_CONTENT);
    setTempSiteContent(DEFAULT_SITE_CONTENT);
    try {
      localStorage.setItem('mega_landing_site_content', JSON.stringify(DEFAULT_SITE_CONTENT));
    } catch (err) {
      console.warn("Failed to reset site content in localStorage:", err);
    }

    const rowData = {
      key: "hero_config",
      badge_text: DEFAULT_SITE_CONTENT.welcomeTagline,
      hero_title: `${DEFAULT_SITE_CONTENT.heroTitlePrefix} || ${DEFAULT_SITE_CONTENT.heroTitleHighlight}`,
      hero_subtitle: DEFAULT_SITE_CONTENT.heroDescription,
      feature_escrow: `${DEFAULT_SITE_CONTENT.feature1Title} || ${DEFAULT_SITE_CONTENT.feature1Desc}`,
      feature_merchants: `${DEFAULT_SITE_CONTENT.feature2Title} || ${DEFAULT_SITE_CONTENT.feature2Desc}`,
      feature_mobile: `${DEFAULT_SITE_CONTENT.feature3Title} || ${DEFAULT_SITE_CONTENT.feature3Desc}`,
      footer_company: DEFAULT_SITE_CONTENT.footerCompanyName,
      footer_address: DEFAULT_SITE_CONTENT.footerAddress,
      footer_copyright: DEFAULT_SITE_CONTENT.footerCopyright
    };

    try {
      await fetch('https://sheetdb.io/api/v1/ynmo7rbqv1ltg/key/hero_config', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: rowData })
      });
    } catch (err) {
      console.warn("Failed syncing reset to SheetDB:", err);
    } finally {
      setIsSavingContent(false);
    }

    triggerToast(lang === 'my' ? 'မူလ စာသားများသို့ ပြန်လည်ပြောင်းလဲလိုက်ပါပြီ' : 'Content reset to default values!', 'info');
  };

  const renderLandingContentForm = () => (
    <div className="space-y-6">
      <div className="p-4 bg-purple-50 border border-purple-200 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h4 className="font-extrabold text-sm text-purple-950 flex items-center gap-2 font-display">
            <span>✨ Landing Page & Hero Content Manager</span>
          </h4>
          <p className="text-xs text-purple-800 font-medium mt-0.5">
            Modify headlines, badges, feature cards, and company footer descriptions dynamically.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={isSavingContent}
            onClick={handleResetSiteContent}
            className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 font-bold text-xs rounded-xl border border-slate-200 shadow-sm transition-all cursor-pointer disabled:opacity-50"
            title="Reset to default text"
          >
            🔄 Reset
          </button>
          <button
            type="button"
            disabled={isSavingContent}
            onClick={handleSaveSiteContent}
            className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl shadow-md shadow-emerald-600/20 transition-all cursor-pointer active:scale-95 flex items-center gap-1 disabled:opacity-50"
          >
            <span>{isSavingContent ? '⏳ Saving...' : '💾 Save Changes'}</span>
          </button>
        </div>
      </div>

      {/* SECTION 1: HERO BANNER */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 space-y-4 shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <span className="text-lg">🚀</span>
          <h5 className="font-extrabold text-sm text-slate-900 font-display">
            1. Hero Banner Headlines & Tagline
          </h5>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Top Badge Tagline Text:
            </label>
            <input
              type="text"
              value={tempSiteContent.welcomeTagline}
              onChange={(e) => setTempSiteContent({ ...tempSiteContent, welcomeTagline: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-purple-500 focus:bg-white outline-none"
              placeholder="e.g., 🇲🇲 မြန်မာနိုင်ငံ၏ ထိပ်တန်းဒစ်ဂျစ်တယ်လမ်းညွှန်"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Main Heading Prefix:
              </label>
              <input
                type="text"
                value={tempSiteContent.heroTitlePrefix}
                onChange={(e) => setTempSiteContent({ ...tempSiteContent, heroTitlePrefix: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-purple-500 focus:bg-white outline-none"
                placeholder="e.g., ပွဲလမ်းသဘင်များ၊ သင်တန်းများနှင့် "
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Main Heading Gradient Highlight:
              </label>
              <input
                type="text"
                value={tempSiteContent.heroTitleHighlight}
                onChange={(e) => setTempSiteContent({ ...tempSiteContent, heroTitleHighlight: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-purple-500 focus:bg-white outline-none"
                placeholder="e.g., ဒေသထွက်ကုန်များကို တစ်နေရာတည်းတွင် ရှာဖွေပါ"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Subheading Description Text:
            </label>
            <textarea
              rows={3}
              value={tempSiteContent.heroDescription}
              onChange={(e) => setTempSiteContent({ ...tempSiteContent, heroDescription: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-purple-500 focus:bg-white outline-none leading-relaxed"
              placeholder="Hero paragraph description..."
            />
          </div>
        </div>
      </div>

      {/* SECTION 2: FEATURE CARDS */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 space-y-4 shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <span className="text-lg">🛡️</span>
          <h5 className="font-extrabold text-sm text-slate-900 font-display">
            2. Feature & Trust Reassurance Cards (3 Columns)
          </h5>
        </div>

        <div className="space-y-4">
          {/* Card 1 */}
          <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-2">
            <span className="text-[10px] font-black uppercase text-purple-700 font-mono block">Feature Card 1 (Escrow / Security)</span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                value={tempSiteContent.feature1Title}
                onChange={(e) => setTempSiteContent({ ...tempSiteContent, feature1Title: e.target.value })}
                className="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-purple-500 outline-none"
                placeholder="Title"
              />
              <input
                type="text"
                value={tempSiteContent.feature1Desc}
                onChange={(e) => setTempSiteContent({ ...tempSiteContent, feature1Desc: e.target.value })}
                className="sm:col-span-2 px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-purple-500 outline-none"
                placeholder="Description"
              />
            </div>
          </div>

          {/* Card 2 */}
          <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-2">
            <span className="text-[10px] font-black uppercase text-teal-700 font-mono block">Feature Card 2 (Verified Merchants)</span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                value={tempSiteContent.feature2Title}
                onChange={(e) => setTempSiteContent({ ...tempSiteContent, feature2Title: e.target.value })}
                className="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-purple-500 outline-none"
                placeholder="Title"
              />
              <input
                type="text"
                value={tempSiteContent.feature2Desc}
                onChange={(e) => setTempSiteContent({ ...tempSiteContent, feature2Desc: e.target.value })}
                className="sm:col-span-2 px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-purple-500 outline-none"
                placeholder="Description"
              />
            </div>
          </div>

          {/* Card 3 */}
          <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-2">
            <span className="text-[10px] font-black uppercase text-amber-700 font-mono block">Feature Card 3 (Mobile Payment)</span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                value={tempSiteContent.feature3Title}
                onChange={(e) => setTempSiteContent({ ...tempSiteContent, feature3Title: e.target.value })}
                className="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-purple-500 outline-none"
                placeholder="Title"
              />
              <input
                type="text"
                value={tempSiteContent.feature3Desc}
                onChange={(e) => setTempSiteContent({ ...tempSiteContent, feature3Desc: e.target.value })}
                className="sm:col-span-2 px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-purple-500 outline-none"
                placeholder="Description"
              />
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 3: FOOTER BRANDING */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 space-y-4 shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <span className="text-lg">🏢</span>
          <h5 className="font-extrabold text-sm text-slate-900 font-display">
            3. Footer Company & Address Details
          </h5>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Company / Brand Name:</label>
            <input
              type="text"
              value={tempSiteContent.footerCompanyName}
              onChange={(e) => setTempSiteContent({ ...tempSiteContent, footerCompanyName: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-purple-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Locations / Address:</label>
            <input
              type="text"
              value={tempSiteContent.footerAddress}
              onChange={(e) => setTempSiteContent({ ...tempSiteContent, footerAddress: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-purple-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Copyright Line:</label>
            <input
              type="text"
              value={tempSiteContent.footerCopyright}
              onChange={(e) => setTempSiteContent({ ...tempSiteContent, footerCopyright: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-purple-500 outline-none"
            />
          </div>
        </div>
      </div>

      {/* Footer Controls */}
      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          disabled={isSavingContent}
          onClick={handleResetSiteContent}
          className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs rounded-xl border border-rose-200 transition-all cursor-pointer disabled:opacity-50"
        >
          🔄 Reset Default Text
        </button>

        <button
          type="button"
          disabled={isSavingContent}
          onClick={handleSaveSiteContent}
          className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-emerald-600/30 transition-all cursor-pointer active:scale-95 flex items-center gap-1.5 disabled:opacity-50"
        >
          <span>{isSavingContent ? '⏳ Syncing to SheetDB...' : '💾 Save All Landing Content'}</span>
        </button>
      </div>
    </div>
  );

  const handleGlobalLogout = async () => {
    setUserSession(null);
    localStorage.removeItem('mega_user_session');
    setIsAdminAuthorized(false);
    sessionStorage.removeItem('mega_admin_authorized');
    if (auth) {
      try {
        await signOut(auth);
      } catch (err) {
        console.warn("Signout error:", err);
      }
    }
    setViewMode('customer');
    setActiveCategory('all');
    setIsProfileMenuOpen(false);
    triggerToast(lang === 'my' ? 'အကောင့်မှ ထွက်လိုက်ပါပြီ' : 'Logged out successfully', 'info');
  };

  // --- GOOGLE SHEETS WEBHOOK STATES & CACHE ---
  const [webhookUrl, setWebhookUrl] = useState<string>(() => {
    const saved = localStorage.getItem('mega_webhook_url');
    if (!saved || !saved.includes('gx5i7y9phm5or') || saved.trim() === '') {
      localStorage.setItem('mega_webhook_url', 'https://sheetdb.io/api/v1/gx5i7y9phm5or');
      return 'https://sheetdb.io/api/v1/gx5i7y9phm5or';
    }
    return saved;
  });

  useEffect(() => {
    const saved = localStorage.getItem('mega_webhook_url');
    if (!saved || !saved.includes('gx5i7y9phm5or')) {
      localStorage.setItem('mega_webhook_url', 'https://sheetdb.io/api/v1/gx5i7y9phm5or');
      setWebhookUrl('https://sheetdb.io/api/v1/gx5i7y9phm5or');
    }
  }, []);

  interface WebhookSubmission {
    id: string;
    timestamp: string;
    type: 'registration' | 'product';
    payload: any;
    status: 'sent' | 'fallback_local';
    error?: string;
  }

  const [webhookSubmissions, setWebhookSubmissions] = useState<WebhookSubmission[]>(() => {
    try {
      const saved = localStorage.getItem('mega_webhook_submissions');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('mega_webhook_submissions', JSON.stringify(webhookSubmissions));
  }, [webhookSubmissions]);

  const [showApiConfig, setShowApiConfig] = useState(false);
  const [isTestingConnection, setIsTestingConnection] = useState(false);

  const [items, setItemsState] = useState<MarketplaceItem[]>(() => {
    try {
      const stored = localStorage.getItem('mega_items');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          // Clear stale cache: do not prioritize cached items that have price: 0 or missing vendor info
          const filtered = parsed.filter(item => {
            const parsedPrice = Number(item.price) || 0;
            const hasVendor = !!(item.vendor || item.shopName || item.instructor || item.name);
            return parsedPrice > 0 && hasVendor;
          });
          // De-duplicate by unique id
          const uniqueMap = new Map<string, MarketplaceItem>();
          filtered.forEach(item => {
            if (item && item.id) {
              uniqueMap.set(item.id, item);
            }
          });
          return Array.from(uniqueMap.values());
        }
      }
    } catch (err) {
      console.error("Local storage items read failed:", err);
    }
    // De-duplicate MARKETPLACE_DATA just in case
    const uniqueMap = new Map<string, MarketplaceItem>();
    MARKETPLACE_DATA.forEach(item => {
      if (item && item.id) {
        uniqueMap.set(item.id, item);
      }
    });
    return Array.from(uniqueMap.values());
  });

  const setItems = (newItems: MarketplaceItem[] | ((prev: MarketplaceItem[]) => MarketplaceItem[])) => {
    setItemsState((prev) => {
      const resolved = typeof newItems === 'function' ? newItems(prev) : newItems;
      const uniqueMap = new Map<string, MarketplaceItem>();
      resolved.forEach(item => {
        if (item && item.id) {
          uniqueMap.set(item.id, item);
        }
      });
      return Array.from(uniqueMap.values());
    });
  };

  useEffect(() => {
    localStorage.setItem('mega_items', JSON.stringify(items));
  }, [items]);

  const fetchSheetDBProducts = async () => {
    try {
      setIsTestingConnection(true);
      const activeApiUrl = 'https://sheetdb.io/api/v1/gx5i7y9phm5or';

      const response = await fetch(activeApiUrl);
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data)) {
          const mappedItems: MarketplaceItem[] = data.map((sheetItem, index) => {
            const nameVal = sheetItem.name || sheetItem.title || sheetItem.Name || 'Untitled';
            const vendorVal = sheetItem.vendor || sheetItem.name || 'Academy Instructor';
            const phoneVal = sheetItem.phone || sheetItem.Phone || '';
            
            // Map Burmese categories back to English keys
            let catMapped: 'events' | 'courses' | 'deals' | 'shops' = 'shops';
            const catLower = (sheetItem.category || sheetItem.Category || '').toLowerCase().trim();
            if (catLower === 'courses' || catLower.includes('သင်တန်း')) {
              catMapped = 'courses';
            } else if (catLower === 'events' || catLower.includes('ပွဲ')) {
              catMapped = 'events';
            } else if (catLower === 'deals' || catLower.includes('ကူပွန်')) {
              catMapped = 'deals';
            } else if (catLower === 'shops' || catLower.includes('ဆိုင်') || catLower.includes('ထုတ်ကုန်')) {
              catMapped = 'shops';
            }
            
            // Safely convert the price field so string or numbers are parsed correctly
            const parsedPrice = Number(sheetItem.price) || Number(sheetItem.Price) || 0;
            
            const descriptionVal = sheetItem.description || sheetItem.Description || '';
            const imageVal = sheetItem.image || sheetItem.Image || 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=600&auto=format&fit=crop&q=80';
            const id = sheetItem.id || `sheet-${index}-${Date.now()}`;
            
            return {
              id: id,
              title: nameVal,
              category: catMapped,
              price: parsedPrice,
              image: imageVal,
              description: descriptionVal,
              rating: 4.8,
              reviewsCount: 12,
              syncStatus: 'sent',
              instructor: catMapped === 'courses' ? vendorVal : undefined,
              duration: sheetItem.duration || (catMapped === 'courses' ? '4 Weeks Self-paced' : undefined),
              shopName: catMapped === 'shops' ? vendorVal : undefined,
              stockStatus: sheetItem.stockStatus || (catMapped === 'shops' ? 'In Stock' : undefined),
              location: sheetItem.location || (catMapped === 'events' ? 'Yangon, Myanmar' : undefined),
              date: sheetItem.date || (catMapped === 'events' ? 'Oct 24, 2026' : undefined),
              time: sheetItem.time || (catMapped === 'events' ? '6:00 PM - 9:00 PM' : undefined),
              contactPhone: phoneVal,
              vendor: vendorVal,
              name: nameVal
            };
          });

          // Overwrite active marketplace state completely on load so all devices see the identical real-time list
          setItems(mappedItems);
        }
      }
    } catch (err) {
      console.error("Failed to fetch live marketplace items from SheetDB:", err);
    } finally {
      setIsTestingConnection(false);
    }
  };

  const syncCRUDToSheetDB = async (
    action: 'CREATE' | 'UPDATE' | 'DELETE',
    payload: {
      id: string;
      name: string;
      vendor: string;
      category: string;
      price: number;
      description: string;
      image: string;
      phone?: string;
    }
  ) => {
    const apiUrl = 'https://sheetdb.io/api/v1/gx5i7y9phm5or';
    try {
      let finalImage = payload.image;
      if (finalImage && finalImage.startsWith('data:image')) {
        try {
          // Double safeguard: convert/host image to a clean hosted URL before attaching it to the image field
          finalImage = await uploadImageToHosting(finalImage, payload.category);
        } catch (err) {
          console.error("SheetDB image upload safeguard failed:", err);
          finalImage = getFallbackPresetUrl(payload.category);
        }
      }

      if (action === 'CREATE') {
        let catToSave = payload.category;
        if (payload.category === 'courses') catToSave = 'သင်တန်းများ';
        else if (payload.category === 'events') catToSave = 'ပွဲလမ်းသဘင်';
        else if (payload.category === 'shops') catToSave = 'ဆိုင်ခန်းများ';

        const body = {
          id: payload.id,
          name: payload.name,
          vendor: payload.vendor,
          category: catToSave,
          price: payload.price,
          description: payload.description,
          image: finalImage,
          phone: payload.phone || ''
        };
        const response = await fetch(apiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ data: [body] })
        });
        if (response.ok) {
          triggerToast(`Created "${payload.name}" on SheetDB!`, 'success');
          await fetchSheetDBProducts();
          return true;
        } else {
          console.error("SheetDB POST failed:", response.statusText);
        }
      } else if (action === 'UPDATE') {
        let catToSave = payload.category;
        if (payload.category === 'courses') catToSave = 'သင်တန်းများ';
        else if (payload.category === 'events') catToSave = 'ပွဲလမ်းသဘင်';
        else if (payload.category === 'shops') catToSave = 'ဆိုင်ခန်းများ';

        const body = {
          name: payload.name,
          vendor: payload.vendor,
          category: catToSave,
          price: payload.price,
          description: payload.description,
          image: finalImage,
          phone: payload.phone || ''
        };
        const response = await fetch(`${apiUrl}/id/${payload.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ data: body })
        });
        if (response.ok) {
          triggerToast(`Updated "${payload.name}" on SheetDB!`, 'success');
          await fetchSheetDBProducts();
          return true;
        } else {
          console.warn("SheetDB PATCH notice, trying POST fallback:", response.statusText);
          const postRes = await fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ data: [{ ...body, id: payload.id }] })
          });
          if (postRes.ok) {
            triggerToast(`Saved "${payload.name}" on SheetDB!`, 'success');
            await fetchSheetDBProducts();
            return true;
          }
        }
      } else if (action === 'DELETE') {
        const response = await fetch(`${apiUrl}/id/${payload.id}`, {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' }
        });
        if (response.ok) {
          triggerToast(`Removed item from SheetDB permanently!`, 'success');
          await fetchSheetDBProducts();
          return true;
        } else {
          console.error("SheetDB DELETE failed:", response.statusText);
        }
      }
    } catch (error) {
      console.error(`SheetDB error during ${action}:`, error);
      triggerToast(`Could not sync ${action} with SheetDB.`, 'info');
    }
    return false;
  };

  useEffect(() => {
    fetchSheetDBProducts();
  }, []);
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

  const chatMessagesEndRef = useRef<HTMLDivElement | null>(null);

  const activeChatRoom = useMemo(() => {
    return chatRooms.find((r) => r.itemId === activeChatRoomId);
  }, [chatRooms, activeChatRoomId]);

  useEffect(() => {
    if (isChatBoxOpen && activeChatRoom) {
      chatMessagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isChatBoxOpen, activeChatRoomId, activeChatRoom?.messages?.length, activeChatRoom?.isTyping]);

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
    contactPhone: string;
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
    stockStatus: 'In Stock',
    contactPhone: ''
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

  // Real-time Firebase Products Synchronization
  useEffect(() => {
    if (!isFirebaseActive || !db) return;

    const unsubscribe = onSnapshot(collection(db, 'products'), (snapshot) => {
      if (snapshot.empty) {
        console.log("Seeding products...");
        MARKETPLACE_DATA.forEach(async (item) => {
          try {
            await setDoc(doc(db, 'products', item.id), sanitizeForFirestore(item));
          } catch (err) {
            console.error("Seeding error for item " + item.id, err);
          }
        });
        setItems(MARKETPLACE_DATA);
      } else {
        const loaded: MarketplaceItem[] = [];
        snapshot.forEach((docSnap) => {
          loaded.push(docSnap.data() as MarketplaceItem);
        });
        setItems(loaded);
      }
    }, (error) => {
      console.warn("Products sync warning (using offline state):", error);
    });

    return () => unsubscribe();
  }, []);

  // Real-time Firebase Chats Synchronization
  useEffect(() => {
    if (!isFirebaseActive || !db) return;

    const unsubscribe = onSnapshot(collection(db, 'chats'), (snapshot) => {
      if (snapshot.empty) {
        const defaultRooms = [
          {
            itemId: 'shp-1',
            itemTitle: 'Premium Shan Hills Organic Coffee (500g)',
            itemCategory: 'shops',
            vendorName: 'Ywangan Gold Coffee Co.',
            messages: [
              { id: '1', sender: 'vendor', text: 'Mingalaba! Welcome to Ywangan Gold Coffee. How can we help you today?', timestamp: new Date(Date.now() - 3600000).toISOString() },
              { id: '2', sender: 'customer', text: 'Hi, is this coffee dark roast or medium roast?', timestamp: new Date(Date.now() - 1800000).toISOString() },
              { id: '3', sender: 'vendor', text: 'It is a medium-dark roast, perfectly balanced to bring out rich chocolatey notes with a hint of orange blossom acidity.', timestamp: new Date(Date.now() - 1700000).toISOString() }
            ],
            updatedAt: new Date(Date.now() - 1700000).toISOString()
          },
          {
            itemId: 'crs-1',
            itemTitle: 'Digital Marketing Mastery (Burmese)',
            itemCategory: 'courses',
            vendorName: 'Daw Hla Hla Win',
            messages: [
              { id: '1', sender: 'vendor', text: 'Mingalaba! I am Daw Hla Hla Win. Are you interested in accelerating your local business with Facebook and TikTok marketing?', timestamp: new Date(Date.now() - 7200000).toISOString() },
              { id: '2', sender: 'customer', text: 'Yes, are the classes recorded or fully live?', timestamp: new Date(Date.now() - 3000000).toISOString() },
              { id: '3', sender: 'vendor', text: 'They are fully live via Zoom, and you will also get lifetime access to the class recordings and our private discord group!', timestamp: new Date(Date.now() - 2900000).toISOString() }
            ],
            updatedAt: new Date(Date.now() - 2900000).toISOString()
          }
        ];

        defaultRooms.forEach(async (room) => {
          try {
            await setDoc(doc(db, 'chats', room.itemId), sanitizeForFirestore(room));
          } catch (err) {
            console.error("Failed to seed chat: " + room.itemId, err);
          }
        });
      } else {
        const loaded: any[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          const messages = (data.messages || []).map((m: any) => ({
            ...m,
            timestamp: m.timestamp ? new Date(m.timestamp) : new Date()
          }));
          loaded.push({
            ...data,
            messages
          });
        });
        setChatRooms(loaded);
      }
    }, (error) => {
      console.warn("Chats sync warning (using offline state):", error);
    });

    return () => unsubscribe();
  }, []);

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
  const startChatWithVendor = async (item: MarketplaceItem) => {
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
            timestamp: new Date().toISOString()
          }
        ],
        updatedAt: new Date().toISOString()
      };

      if (isFirebaseActive && db) {
        try {
          await setDoc(doc(db, 'chats', item.id), sanitizeForFirestore(newRoom));
        } catch (error) {
          console.error("Firestore chat room save failed:", error);
          handleFirestoreError(error, OperationType.CREATE, `chats/${item.id}`);
        }
      } else {
        const clientRoom = {
          ...newRoom,
          messages: [{ ...newRoom.messages[0], timestamp: new Date() }],
          isTyping: false
        };
        setChatRooms((prev) => [clientRoom, ...prev]);
      }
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

    const userMsg = {
      id: `msg-${Date.now()}`,
      sender: 'customer',
      text: userText,
      timestamp: new Date().toISOString()
    };

    const updatedMessagesWithUser = [
      ...previousHistory,
      { ...userMsg, timestamp: new Date() }
    ];

    if (isFirebaseActive && db) {
      try {
        await updateDoc(doc(db, 'chats', activeChatRoomId), sanitizeForFirestore({
          messages: [
            ...previousHistory.map((m: any) => ({ ...m, timestamp: m.timestamp instanceof Date ? m.timestamp.toISOString() : String(m.timestamp) })),
            userMsg
          ],
          updatedAt: new Date().toISOString()
        }));
      } catch (error) {
        console.error("Firestore user chat update failed:", error);
        handleFirestoreError(error, OperationType.UPDATE, `chats/${activeChatRoomId}`);
      }
    } else {
      setChatRooms((prev) =>
        prev.map((room) => {
          if (room.itemId === activeChatRoomId) {
            return {
              ...room,
              messages: updatedMessagesWithUser,
              isTyping: true
            };
          }
          return room;
        })
      );
    }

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

      const botMsg = {
        id: `msg-reply-${Date.now()}`,
        sender: 'vendor',
        text: botResponse,
        timestamp: new Date().toISOString()
      };

      if (isFirebaseActive && db) {
        const freshRoomDoc = await getDoc(doc(db, 'chats', activeChatRoomId));
        const freshRoomData = freshRoomDoc.data();
        const freshHistory = freshRoomData?.messages || [];
        
        try {
          await updateDoc(doc(db, 'chats', activeChatRoomId), sanitizeForFirestore({
            messages: [
              ...freshHistory,
              botMsg
            ],
            updatedAt: new Date().toISOString()
          }));
        } catch (error) {
          console.error("Firestore vendor chat update failed:", error);
          handleFirestoreError(error, OperationType.UPDATE, `chats/${activeChatRoomId}`);
        }
      } else {
        setChatRooms((prev) =>
          prev.map((room) => {
            if (room.itemId === activeChatRoomId) {
              return {
                ...room,
                messages: [
                  ...room.messages,
                  { ...botMsg, timestamp: new Date() }
                ],
                isTyping: false
              };
            }
            return room;
          })
        );
      }
    } catch (err) {
      console.error(err);
      const errorMsg = "မင်္ဂလာပါခင်ဗျာ! ခဏတာ ကွန်ရက် တုံ့ပြန်မှု နှေးကွေးသွားပါသည်ခင်ဗျာ။ စာပြန်လည် ပေးပို့ပေးပါဦးခင်ဗျာ။";
      
      const errorMsgObj = {
        id: `msg-reply-error-${Date.now()}`,
        sender: 'vendor',
        text: errorMsg,
        timestamp: new Date().toISOString()
      };

      if (isFirebaseActive && db) {
        try {
          const freshRoomDoc = await getDoc(doc(db, 'chats', activeChatRoomId));
          const freshRoomData = freshRoomDoc.data();
          const freshHistory = freshRoomData?.messages || [];
          await updateDoc(doc(db, 'chats', activeChatRoomId), sanitizeForFirestore({
            messages: [
              ...freshHistory,
              errorMsgObj
            ],
            updatedAt: new Date().toISOString()
          }));
        } catch (error) {
          console.error("Firestore error chat update failed:", error);
          handleFirestoreError(error, OperationType.UPDATE, `chats/${activeChatRoomId}`);
        }
      } else {
        setChatRooms((prev) =>
          prev.map((room) => {
            if (room.itemId === activeChatRoomId) {
              return {
                ...room,
                messages: [
                  ...room.messages,
                  { ...errorMsgObj, timestamp: new Date() }
                ],
                isTyping: false
              };
            }
            return room;
          })
        );
      }
    }
  };

  // --- GOOGLE SHEETS WEBHOOK TRANSMITTER ---
  const sendToWebhook = async (
    type: 'registration' | 'product',
    payload: {
      Name: string;
      Phone: string;
      Category: string;
      Price: number | string;
      Image: string;
      Description: string;
      Vendor?: string;
    }
  ) => {
    const isPlaceholder = webhookUrl.includes('placeholder-webhook-url') || !webhookUrl.trim();
    let status: 'sent' | 'fallback_local' = 'fallback_local';
    let errorMsg = '';

    const data = {
      name: payload.Name || 'Untitled',
      vendor: payload.Vendor || payload.Name || 'Mega Vendor',
      phone: payload.Phone,
      category: payload.Category,
      price: typeof payload.Price === 'number' ? payload.Price : Number(payload.Price) || 0,
      description: payload.Description,
      image: payload.Image
    };

    let bodyData: any = data;
    if (webhookUrl.includes('sheetdb.io')) {
      bodyData = { data: [data] };
    }

    if (!isPlaceholder) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 6000); // 6 seconds timeout

        // Perform the direct POST fetch for SheetDB / Google Sheets API compatibility
        const response = await fetch(webhookUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(bodyData),
          signal: controller.signal
        });

        clearTimeout(timeoutId);

        if (response.ok) {
          status = 'sent';
          // Immediately trigger fetch to update app state with new database items
          setTimeout(() => {
            fetchSheetDBProducts();
          }, 500);
        } else {
          status = 'fallback_local';
          errorMsg = `Server returned status code ${response.status}`;
        }
      } catch (err: any) {
        console.warn("Webhook submit failed or offline. Falling back to local storage.", err);
        status = 'fallback_local';
        errorMsg = err instanceof Error ? err.name === 'AbortError' ? 'Request timed out' : err.message : String(err);
      }
    } else {
      status = 'fallback_local';
      errorMsg = 'Placeholder webhook configured. Submission safely stored in local fallback cache.';
    }

    const submission: WebhookSubmission = {
      id: `sub-${Date.now()}`,
      timestamp: new Date().toISOString(),
      type,
      payload: data,
      status,
      error: errorMsg || undefined
    };

    setWebhookSubmissions((prev) => [submission, ...prev]);
    return status === 'sent';
  };

  // --- VENDOR PRODUCT UPDATE HANDLERS ---
  const handleSaveVendorProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vendorProductForm.title.trim() || !vendorProductForm.description.trim()) {
      triggerToast('Title and Description are required', 'info');
      return;
    }

    const finalImage = vendorProductForm.image.trim() || 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=600&auto=format&fit=crop&q=80';
    const productPrice = Number(vendorProductForm.price);
    const productPhone = vendorProductForm.contactPhone.trim() || vendorForm.phone.trim() || (firebaseUser?.email ? 'Google Auth User' : 'N/A');

    const vendorNameForProduct = vendorProductForm.category === 'shops' ? (vendorProductForm.shopName || 'Boutique Seller')
      : vendorProductForm.category === 'courses' ? (vendorProductForm.instructor || 'Academy Instructor')
      : (vendorProductForm.location || 'Mega Vendor');

    if (editingItem) {
      const updatedItem: MarketplaceItem = {
        ...editingItem,
        title: vendorProductForm.title,
        category: vendorProductForm.category,
        price: productPrice,
        image: finalImage,
        description: vendorProductForm.description,
        syncStatus: 'sent',
        date: vendorProductForm.category === 'events' ? (vendorProductForm.date || 'Oct 24, 2026') : undefined,
        time: vendorProductForm.category === 'events' ? (vendorProductForm.time || '6:00 PM - 9:00 PM') : undefined,
        location: vendorProductForm.category === 'events' ? (vendorProductForm.location || 'Yangon, Myanmar') : undefined,
        instructor: vendorProductForm.category === 'courses' ? (vendorProductForm.instructor || 'Academy Instructor') : undefined,
        duration: vendorProductForm.category === 'courses' ? (vendorProductForm.duration || '4 Weeks Self-paced') : undefined,
        shopName: vendorProductForm.category === 'shops' ? (vendorProductForm.shopName || 'Boutique Seller') : undefined,
        stockStatus: vendorProductForm.category === 'shops' ? (vendorProductForm.stockStatus || 'In Stock') : undefined,
        vendor: vendorNameForProduct,
        name: vendorProductForm.title
      };

      // Direct SheetDB Update
      await syncCRUDToSheetDB('UPDATE', {
        id: editingItem.id,
        name: vendorProductForm.title,
        vendor: vendorNameForProduct,
        category: vendorProductForm.category,
        price: productPrice,
        description: vendorProductForm.description,
        image: finalImage,
        phone: productPhone
      });

      if (isFirebaseActive && db) {
        try {
          await setDoc(doc(db, 'products', editingItem.id), sanitizeForFirestore(updatedItem));
        } catch (error) {
          console.error("Firestore product update failed:", error);
          handleFirestoreError(error, OperationType.UPDATE, `products/${editingItem.id}`);
        }
      }

      setItems((prev) =>
        prev.map((item) => (item.id === editingItem.id ? updatedItem : item))
      );
      triggerToast(`Updated "${vendorProductForm.title}" successfully`, 'success');
      setEditingItem(null);
    } else {
      const generatedId = `sheet-${Date.now()}`;
      const newItem: MarketplaceItem = {
        id: generatedId,
        title: vendorProductForm.title,
        category: vendorProductForm.category,
        price: productPrice,
        image: finalImage,
        description: vendorProductForm.description,
        rating: 5.0,
        reviewsCount: 1,
        syncStatus: 'sent',
        date: vendorProductForm.category === 'events' ? (vendorProductForm.date || 'Oct 24, 2026') : undefined,
        time: vendorProductForm.category === 'events' ? (vendorProductForm.time || '6:00 PM - 9:00 PM') : undefined,
        location: vendorProductForm.category === 'events' ? (vendorProductForm.location || 'Yangon, Myanmar') : undefined,
        instructor: vendorProductForm.category === 'courses' ? (vendorProductForm.instructor || 'Academy Instructor') : undefined,
        duration: vendorProductForm.category === 'courses' ? (vendorProductForm.duration || '4 Weeks Self-paced') : undefined,
        shopName: vendorProductForm.category === 'shops' ? (vendorProductForm.shopName || 'Boutique Seller') : undefined,
        stockStatus: vendorProductForm.category === 'shops' ? (vendorProductForm.stockStatus || 'In Stock') : 'In Stock',
        vendor: vendorNameForProduct,
        name: vendorProductForm.title
      };

      // Direct SheetDB Create
      await syncCRUDToSheetDB('CREATE', {
        id: generatedId,
        name: vendorProductForm.title,
        vendor: vendorNameForProduct,
        category: vendorProductForm.category,
        price: productPrice,
        description: vendorProductForm.description,
        image: finalImage,
        phone: productPhone
      });

      if (isFirebaseActive && db) {
        try {
          await setDoc(doc(db, 'products', newItem.id), sanitizeForFirestore(newItem));
        } catch (error) {
          console.error("Firestore product creation failed:", error);
          handleFirestoreError(error, OperationType.CREATE, `products/${newItem.id}`);
        }
      }

      setItems((prev) => [newItem, ...prev]);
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
      stockStatus: 'In Stock',
      contactPhone: ''
    });
  };

  const handleEditItem = (item: MarketplaceItem) => {
    setEditingItem(item);
    setVendorProductForm({
      id: item.id,
      title: item.title,
      category: item.category as 'events' | 'courses' | 'shops',
      price: item.price || 0,
      image: item.image,
      description: item.description,
      date: item.date || '',
      time: item.time || '',
      location: item.location || '',
      instructor: item.instructor || '',
      duration: item.duration || '',
      shopName: item.shopName || '',
      stockStatus: item.stockStatus || 'In Stock',
      contactPhone: ''
    });
    
    const formEl = document.getElementById('vendor-form-section');
    if (formEl) {
      formEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleDeleteItem = async (id: string, name: string) => {
    if (confirm(`Are you sure you want to remove "${name}" from the active marketplace directory?`)) {
      // Direct SheetDB delete operation
      await syncCRUDToSheetDB('DELETE', {
        id,
        name: '',
        vendor: '',
        category: '',
        price: 0,
        description: '',
        image: ''
      });

      if (isFirebaseActive && db) {
        try {
          await deleteDoc(doc(db, 'products', id));
        } catch (error) {
          console.error("Firestore product deletion failed:", error);
          handleFirestoreError(error, OperationType.DELETE, `products/${id}`);
        }
      }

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
  const handleVendorRegisterSubmit = async (e: React.FormEvent) => {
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

    const applicationId = `app-${Date.now()}`;
    const vendorAppData = {
      id: applicationId,
      ...vendorForm,
      createdAt: new Date().toISOString()
    };

    if (isFirebaseActive && db) {
      try {
        await setDoc(doc(db, 'vendor_applications', applicationId), sanitizeForFirestore(vendorAppData));
      } catch (error) {
        console.error("Firestore vendor registration save failed:", error);
        handleFirestoreError(error, OperationType.CREATE, `vendor_applications/${applicationId}`);
      }
    } else {
      // Offline fallback: save submitted entry into localStorage
      try {
        const localApps = localStorage.getItem('mega_vendor_applications');
        const appsList = localApps ? JSON.parse(localApps) : [];
        appsList.push(vendorAppData);
        localStorage.setItem('mega_vendor_applications', JSON.stringify(appsList));
      } catch (err) {
        console.error("Local storage vendor application save failed:", err);
      }
    }

    const registrationPrice = category === 'shops' ? 15000 : category === 'courses' ? 50000 : 10000;
    const generatedRegId = `sheet-reg-${Date.now()}`;
    const desc = vendorForm.description || `Vendor registration for "${vendorForm.businessName}" (City: ${vendorForm.city})`;

    // Direct SheetDB Create operation
    await syncCRUDToSheetDB('CREATE', {
      id: generatedRegId,
      name: vendorForm.businessName,
      vendor: vendorForm.vendorName,
      category: category,
      price: registrationPrice,
      description: desc,
      image: placeholderImg,
      phone: vendorForm.phone
    });

    const newVendorItem: MarketplaceItem = {
      id: generatedRegId,
      title: vendorForm.businessName,
      category: category,
      price: registrationPrice,
      shopName: vendorForm.businessName,
      instructor: category === 'courses' ? vendorForm.vendorName : undefined,
      location: category === 'events' ? `${vendorForm.city}, Myanmar` : undefined,
      stockStatus: 'In Stock',
      image: placeholderImg,
      description: desc,
      rating: 5.0,
      reviewsCount: 1,
      syncStatus: 'sent',
      vendor: vendorForm.vendorName,
      name: vendorForm.businessName
    };

    if (isFirebaseActive && db) {
      try {
        await setDoc(doc(db, 'products', newVendorItem.id), sanitizeForFirestore(newVendorItem));
      } catch (error) {
        console.error("Firestore vendor product auto-creation failed:", error);
        handleFirestoreError(error, OperationType.CREATE, `products/${newVendorItem.id}`);
      }
    } else {
      setItems((prev) => [newVendorItem, ...prev]);
    }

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
            <div id="brand-logo-container" className="flex items-center gap-3 cursor-pointer shrink-0 animate-pulse-soft" onClick={() => { 
              setActiveCategory('all'); 
              setSearchQuery(''); 
              setLogoClicks((prev) => {
                const next = prev + 1;
                if (next >= 5) {
                  setIsAdminModalOpen(true);
                  triggerToast('Secret Admin console triggered!', 'info');
                  return 0;
                }
                return next;
              });
            }}>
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
              {/* User Auth Profile / Cross-Device Interactive Avatar & Dropdown */}
              {(userSession || firebaseUser) ? (
                <div className="relative z-50 pointer-events-auto">
                  <button
                    id="user-profile-avatar-btn"
                    onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                    className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white pl-2.5 pr-3 py-1.5 rounded-xl border border-slate-700 h-11 shrink-0 shadow-md cursor-pointer transition-all active:scale-95 group focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    title="Open User Account Profile Menu"
                  >
                    {/* Avatar Circle */}
                    {firebaseUser?.photoURL ? (
                      <img src={firebaseUser.photoURL} alt={firebaseUser.displayName || 'User'} className="w-7 h-7 rounded-lg border border-white/20 object-cover shrink-0" referrerPolicy="no-referrer" />
                    ) : (
                      <div className="w-7 h-7 rounded-lg bg-emerald-500 text-slate-950 font-black flex items-center justify-center text-xs uppercase shrink-0 shadow-sm">
                        {userSession ? userSession.username.charAt(0) : firebaseUser?.displayName?.charAt(0) || 'U'}
                      </div>
                    )}

                    {/* Username & Role Pill */}
                    <div className="hidden sm:flex flex-col text-left">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] font-extrabold text-white leading-tight max-w-[90px] truncate">
                          {userSession ? userSession.username : firebaseUser?.displayName || firebaseUser?.email?.split('@')[0] || 'User'}
                        </span>
                        <span className={`text-[8px] font-black uppercase px-1.5 py-0.5 rounded font-mono ${
                          userSession?.role === 'admin' ? 'bg-purple-500 text-white' :
                          userSession?.role === 'business_owner' ? (userSession.status === 'pending' ? 'bg-amber-400 text-slate-950' : 'bg-emerald-400 text-slate-950') :
                          'bg-slate-700 text-slate-200'
                        }`}>
                          {userSession ? (userSession.role === 'business_owner' && userSession.status === 'pending' ? 'PENDING' : userSession.role) : 'USER'}
                        </span>
                      </div>
                      <span className="text-[9px] text-slate-400 font-bold leading-none">
                        {lang === 'my' ? 'အကောင့် မီနူး' : 'Account Menu'}
                      </span>
                    </div>

                    <ChevronDown className={`w-3.5 h-3.5 text-slate-400 group-hover:text-white transition-transform ${isProfileMenuOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {/* INTERACTIVE PROFILE DROPDOWN MENU */}
                  {isProfileMenuOpen && (
                    <>
                      {/* Backdrop to close on tap outside */}
                      <div 
                        className="fixed inset-0 z-40 bg-slate-950/20 backdrop-blur-[1px]" 
                        onClick={() => setIsProfileMenuOpen(false)} 
                      />

                      {/* Dropdown Box */}
                      <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-white rounded-2xl shadow-2xl border border-slate-200/90 z-50 overflow-hidden animate-fade-in p-4 text-slate-900 space-y-4">
                        {/* Header Profile Summary */}
                        <div className="p-3 bg-slate-900 text-white rounded-xl flex items-center gap-3 relative overflow-hidden">
                          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-xl pointer-events-none"></div>
                          {firebaseUser?.photoURL ? (
                            <img src={firebaseUser.photoURL} alt="Profile" className="w-11 h-11 rounded-xl border-2 border-emerald-400 object-cover shrink-0" referrerPolicy="no-referrer" />
                          ) : (
                            <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-slate-950 font-black text-lg flex items-center justify-center shrink-0 uppercase shadow-md">
                              {userSession ? userSession.username.charAt(0) : firebaseUser?.displayName?.charAt(0) || 'U'}
                            </div>
                          )}

                          <div className="flex-1 min-w-0">
                            <h4 className="font-extrabold text-sm text-white truncate font-display">
                              {userSession ? userSession.username : firebaseUser?.displayName || 'User'}
                            </h4>
                            <p className="text-[11px] text-slate-400 truncate font-mono">
                              ✉️ {userSession?.email || firebaseUser?.email || 'no-email@domain.com'}
                            </p>
                            <div className="flex items-center gap-1.5 mt-1">
                              <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-md font-mono ${
                                userSession?.role === 'admin' ? 'bg-purple-500 text-white' :
                                userSession?.role === 'business_owner' ? (userSession.status === 'pending' ? 'bg-amber-400 text-slate-950' : 'bg-emerald-400 text-slate-950') :
                                'bg-emerald-600 text-white'
                              }`}>
                                {userSession ? (userSession.role === 'business_owner' && userSession.status === 'pending' ? 'Vendor (Pending)' : userSession.role) : 'Standard User'}
                              </span>
                              {userSession?.status && (
                                <span className="text-[9px] font-bold text-emerald-400 capitalize">
                                  ● {userSession.status}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Account Details */}
                        <div className="space-y-2 text-xs">
                          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 space-y-1.5">
                            <div className="flex items-center justify-between text-slate-500 font-medium">
                              <span>User ID:</span>
                              <span className="font-mono text-slate-800 font-bold text-[10px] truncate max-w-[150px]">
                                {userSession?.user_id || firebaseUser?.uid || 'N/A'}
                              </span>
                            </div>
                            <div className="flex items-center justify-between text-slate-500 font-medium">
                              <span>System Role:</span>
                              <span className="font-bold text-slate-800 capitalize">
                                {userSession?.role || 'Customer'}
                              </span>
                            </div>
                            {userSession?.created_at && (
                              <div className="flex items-center justify-between text-slate-500 font-medium">
                                <span>Joined Date:</span>
                                <span className="font-mono text-slate-700 text-[10px]">
                                  {new Date(userSession.created_at).toLocaleDateString()}
                                </span>
                              </div>
                            )}
                          </div>

                          {/* Quick Navigation Controls */}
                          {userSession?.role === 'business_owner' && (
                            <div className="pt-1">
                              {viewMode === 'customer' ? (
                                <button
                                  onClick={() => {
                                    setViewMode('vendor');
                                    setIsProfileMenuOpen(false);
                                  }}
                                  className="w-full py-2.5 px-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 font-extrabold text-xs rounded-xl border border-emerald-200 flex items-center justify-between transition-colors cursor-pointer"
                                >
                                  <span className="flex items-center gap-2">
                                    <Store className="w-4 h-4 text-emerald-600" />
                                    <span>Vendor Dashboard</span>
                                  </span>
                                  <ChevronRight className="w-4 h-4 text-emerald-600" />
                                </button>
                              ) : (
                                <button
                                  onClick={() => {
                                    setViewMode('customer');
                                    setIsProfileMenuOpen(false);
                                  }}
                                  className="w-full py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-extrabold text-xs rounded-xl border border-slate-200 flex items-center justify-between transition-colors cursor-pointer"
                                >
                                  <span className="flex items-center gap-2">
                                    <ShoppingBag className="w-4 h-4 text-slate-600" />
                                    <span>Return to Marketplace</span>
                                  </span>
                                  <ChevronRight className="w-4 h-4 text-slate-600" />
                                </button>
                              )}
                            </div>
                          )}

                          {(userSession?.role === 'admin' || isAdminAuthorized) && (
                            <button
                              onClick={() => {
                                setIsSuperAdminPanelOpen(true);
                                fetchAdminUsers();
                                setIsProfileMenuOpen(false);
                              }}
                              className="w-full py-2.5 px-3 bg-purple-50 hover:bg-purple-100 text-purple-900 font-extrabold text-xs rounded-xl border border-purple-200 flex items-center justify-between transition-colors cursor-pointer"
                            >
                              <span className="flex items-center gap-2">
                                <ShieldCheck className="w-4 h-4 text-purple-600" />
                                <span>Super Admin Control Center</span>
                              </span>
                              <ChevronRight className="w-4 h-4 text-purple-600" />
                            </button>
                          )}
                        </div>

                        {/* CLEAR LOGOUT BUTTON */}
                        <div className="pt-2 border-t border-slate-100">
                          <button
                            id="profile-dropdown-logout-btn"
                            onClick={handleGlobalLogout}
                            className="w-full py-2.5 px-4 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white font-black text-xs rounded-xl shadow-md shadow-rose-600/20 flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-95"
                          >
                            <LogOut className="w-4 h-4" />
                            <span>{lang === 'my' ? 'အကောင့်မှ ထွက်ရန် (Logout)' : 'Sign Out / Logout'}</span>
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <button 
                  onClick={() => {
                    setAuthTab('login');
                    setAuthError('');
                    setIsAuthModalOpen(true);
                  }}
                  className="px-3.5 py-1.5 h-11 rounded-xl text-xs font-extrabold bg-emerald-600 hover:bg-emerald-700 text-white transition-all flex items-center gap-2 shadow-md shadow-emerald-600/10 shrink-0 border border-transparent cursor-pointer active:scale-95 z-50 pointer-events-auto"
                >
                  <User className="w-4 h-4" />
                  <span>{lang === 'my' ? 'အကောင့်ဝင်ရန် / သစ်ဖန်တီးရန်' : 'Sign In / Register'}</span>
                </button>
              )}

              {/* Discrete Admin lock button */}
              <button
                onClick={() => {
                  if (isAdminAuthorized) {
                    setIsSuperAdminPanelOpen(true);
                    fetchAdminUsers();
                  } else {
                    setIsAdminModalOpen(true);
                  }
                }}
                className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all cursor-pointer border ${
                  isAdminAuthorized 
                    ? 'bg-purple-500 text-white border-purple-600 shadow-md shadow-purple-500/20 animate-pulse-soft' 
                    : 'bg-slate-50 text-slate-400 hover:text-slate-600 border-slate-200/60 hover:bg-slate-100'
                }`}
                title={isAdminAuthorized ? "Open Super Admin Control Panel" : "Admin Console Login"}
              >
                {isAdminAuthorized ? <ShieldCheck className="w-5 h-5" /> : <span className="text-sm">🔐</span>}
              </button>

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
              {siteContent.welcomeTagline || t('welcomeTagline')}
            </span>
          </div>

          <h1 className={`text-4xl sm:text-5xl md:text-6xl font-black text-center mb-6 font-display max-w-3xl ${lang === 'my' ? 'leading-relaxed tracking-normal py-1' : 'leading-none tracking-tight'}`}>
            {siteContent.heroTitlePrefix || t('heroTitlePrefix')}{' '}
            <span className="bg-gradient-to-r from-emerald-400 via-brand-secondary to-teal-300 bg-clip-text text-transparent">
              {siteContent.heroTitleHighlight || t('heroTitleHighlight')}
            </span>
          </h1>

          <p className="text-slate-300 text-base sm:text-lg md:text-xl max-w-2xl mb-8 leading-relaxed font-sans">
            {siteContent.heroDescription || t('heroDescription')}
          </p>

          {/* Admin Quick Content Editor Button */}
          {(isAdminAuthorized || userSession?.role === 'admin') && (
            <button
              onClick={handleOpenEditContentModal}
              className="mb-8 px-4 py-2 rounded-xl bg-purple-600/90 hover:bg-purple-600 text-white font-extrabold text-xs shadow-lg shadow-purple-600/30 border border-purple-400/40 cursor-pointer transition-all flex items-center gap-2 active:scale-95"
              title="Edit Landing Page Text & Features"
            >
              <Edit className="w-4 h-4" />
              <span>{lang === 'my' ? '✏️ စာသားများ ပြင်ဆင်ရန် (Admin)' : '✏️ Edit Landing Content'}</span>
            </button>
          )}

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
                              {Number(event.price || 0).toLocaleString()} <span className="text-xs font-bold text-slate-500">Ks</span>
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
                            <span className="font-semibold">{t('instructor')} {course.instructor || course.vendor || 'Academy Instructor'}</span>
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
                              {Number(course.price || 0).toLocaleString()} <span className="text-xs font-bold text-slate-500">Ks</span>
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
                          {product.vendor || product.shopName || product.title || 'Official Store'}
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
                              {Number(product.price || 0).toLocaleString()} <span className="text-xs font-bold text-slate-500">Ks</span>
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

          {/* Pending Admin Approval Banner */}
          {(userSession?.role === 'business_owner' && userSession?.status === 'pending') && (
            <div className="bg-amber-500/10 border-2 border-amber-500/30 rounded-3xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-amber-950 mb-8 shadow-sm">
              <div className="flex items-start md:items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-amber-500 text-white flex items-center justify-center font-bold text-xl shrink-0 shadow-md shadow-amber-500/20">
                  ⏳
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="font-extrabold text-base font-display text-amber-950">
                      {lang === 'my' ? 'အကောင့်အခြေအနေ - အက်ဒမင် အတည်ပြုချက် စောင့်ဆိုင်းဆဲ' : 'Account Status: Pending Admin Approval'}
                    </h4>
                    <span className="px-2.5 py-0.5 bg-amber-200 text-amber-900 font-mono font-black text-[10px] uppercase tracking-wider rounded-full shrink-0">
                      Pending Review
                    </span>
                  </div>
                  <p className="text-xs text-amber-800 font-semibold leading-relaxed mt-1">
                    {lang === 'my'
                      ? 'လူကြီးမင်း၏ စီးပွားရေးအကောင့်ကို မာစတာအက်ဒမင်မှ စစ်ဆေးနေဆဲဖြစ်ပါသည်။ အတည်ပြုပြီးပါက ထုတ်ကုန်များ စျေးကွက်ထဲသို့ တိုက်ရိုက် ရောက်ရှိပါမည်။'
                      : 'Your business owner account is currently awaiting administrator review. Once approved, your products will be active and visible across the public marketplace.'}
                  </p>
                </div>
              </div>
              <div className="text-left md:text-right shrink-0 font-mono text-xs font-bold text-amber-900 bg-amber-100/80 px-3 py-1.5 rounded-xl border border-amber-200">
                Logged in as: <span className="underline">{userSession.email}</span>
              </div>
            </div>
          )}

          {/* Core Dashboard Bento Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left side form panel (5 cols) */}
            <div id="vendor-form-section" className="lg:col-span-5 flex flex-col gap-6">
              
              {/* --- GOOGLE SHEETS WEBHOOK SYNC WORKFLOW (Running Silently in Background) --- */}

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

                  {/* Contact Phone Number */}
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700">
                      {lang === 'my' ? 'ဆက်သွယ်ရန် ဖုန်းနံပါတ်' : 'Contact Phone (For Webhook)'}
                    </label>
                    <input 
                      type="text"
                      placeholder="e.g. +95 9 450012345"
                      value={vendorProductForm.contactPhone}
                      onChange={(e) => setVendorProductForm({ ...vendorProductForm, contactPhone: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-600 text-sm font-semibold font-mono"
                    />
                  </div>

                  {/* Image Upload Section */}
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-700">
                      {lang === 'my' ? 'ဖုန်းထဲမှ ပုံရွေးရန်' : 'Select Photo from Phone'}
                    </label>
                    
                    <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 space-y-4">
                      {/* Native file input */}
                      <input 
                        type="file" 
                        id="main-product-file-picker"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          if (e.target.files && e.target.files[0]) {
                            const file = e.target.files[0];
                            setIsUploadingImage(true);
                            triggerToast(lang === 'my' ? 'ပုံတင်နေသည်...' : 'Uploading image...', 'info');
                            
                            const reader = new FileReader();
                            reader.onloadend = async () => {
                              const originalUrl = reader.result as string;
                              try {
                                // Compress: max width/height 600px, quality 0.6
                                const compressed = await compressImage(originalUrl, 600, 600, 0.6);
                                // Upload silently in background
                                const uploadedUrl = await uploadImageToHosting(compressed, vendorProductForm.category);
                                setVendorProductForm((prev) => ({ ...prev, image: uploadedUrl }));
                                triggerToast(lang === 'my' ? 'ဓာတ်ပုံ တင်ခြင်း အောင်မြင်ပါသည်' : 'Photo uploaded successfully!', 'success');
                              } catch (err) {
                                console.error("Upload failed:", err);
                                triggerToast(lang === 'my' ? 'ပုံတင်ခြင်း မအောင်မြင်ပါ' : 'Upload failed.', 'info');
                              } finally {
                                setIsUploadingImage(false);
                              }
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />

                      {/* Large clear button */}
                      <button
                        type="button"
                        disabled={isUploadingImage}
                        onClick={() => {
                          document.getElementById('main-product-file-picker')?.click();
                        }}
                        className={`w-full py-4 px-6 rounded-xl border-2 border-emerald-500 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 flex items-center justify-center gap-3 cursor-pointer transition-all active:scale-95 shadow-md shadow-emerald-600/5 ${
                          isUploadingImage ? 'opacity-75 cursor-not-allowed' : ''
                        }`}
                      >
                        {isUploadingImage ? (
                          <span className="flex items-center gap-2">
                            <span className="animate-spin text-lg">⏳</span>
                            <span className="font-bold text-sm">
                              {lang === 'my' ? 'ပုံတင်နေသည်...' : 'Uploading...'}
                            </span>
                          </span>
                        ) : (
                          <span className="flex items-center gap-2">
                            <span className="text-xl">📸</span>
                            <span className="font-black text-sm">
                              {lang === 'my' ? 'ဖုန်းထဲမှ ပုံရွေးရန်' : 'ဖုန်းထဲမှ ပုံရွေးရန်'}
                            </span>
                          </span>
                        )}
                      </button>

                      {/* Image Preview & State */}
                      {vendorProductForm.image ? (
                        <div className="relative rounded-xl border border-emerald-100 overflow-hidden bg-white max-h-48 flex justify-center items-center shadow-inner">
                          <img 
                            src={vendorProductForm.image} 
                            alt="Live Preview" 
                            className="max-h-48 object-contain w-full"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute top-2 right-2 bg-emerald-600 text-white font-mono text-[9px] px-2.5 py-1 rounded-full font-bold shadow-md">
                            PREVIEW
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setVendorProductForm((prev) => ({ ...prev, image: '' }));
                              triggerToast('Removed photo', 'info');
                            }}
                            className="absolute bottom-2 right-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg px-2.5 py-1 text-[10px] font-bold shadow-md cursor-pointer transition-all"
                          >
                            {lang === 'my' ? 'ဖျက်ရန်' : 'Remove'}
                          </button>
                        </div>
                      ) : (
                        <div className="text-center py-4 border border-dashed border-slate-200 bg-white rounded-xl flex flex-col items-center justify-center gap-1">
                          <span className="text-slate-300 text-2xl">🖼️</span>
                          <span className="text-[11px] font-bold text-slate-400">
                            {lang === 'my' ? 'ရွေးချယ်ထားသော ပုံမရှိသေးပါ' : 'No photo selected'}
                          </span>
                        </div>
                      )}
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
                                {item.syncStatus && (
                                  <span className={`px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider font-mono ${
                                    item.syncStatus === 'sent'
                                      ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20'
                                      : 'bg-amber-500/10 text-amber-600 border border-amber-500/20'
                                  }`}>
                                    {item.syncStatus === 'sent' ? '✓ Webhook Sent' : '⚠ Stored Locally'}
                                  </span>
                                )}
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
                <h5 className="font-bold text-lg text-slate-100">{siteContent.feature1Title || "100% Secured Escrow"}</h5>
                <p className="text-slate-400 text-sm mt-1">{siteContent.feature1Desc || "Payments are held safely and only released when event entry or parcel delivery is confirmed."}</p>
              </div>
            </div>
            
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center text-brand-teal shrink-0">
                <Store className="w-6 h-6" />
              </div>
              <div>
                <h5 className="font-bold text-lg text-slate-100">{siteContent.feature2Title || "Verified Local Merchants"}</h5>
                <p className="text-slate-400 text-sm mt-1">{siteContent.feature2Desc || "All academies, tour operators, and boutique shops are certified with physical business registry records."}</p>
              </div>
            </div>
            
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center text-brand-secondary shrink-0">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h5 className="font-bold text-lg text-slate-100">{siteContent.feature3Title || "Myanmar Mobile Integrated"}</h5>
                <p className="text-slate-400 text-sm mt-1">{siteContent.feature3Desc || "Seamless connection with KBZPay & WaveMoney apps. No complex international cards required."}</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-center justify-between gap-6 pt-10 text-xs text-slate-400">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-white font-black text-sm">🇲🇲</div>
              <div>
                <p className="font-bold text-slate-200">{siteContent.footerCompanyName || "Mega Digital Marketplace & Directory Ltd."}</p>
                <p className="text-[10px]">{siteContent.footerAddress || "Yangon, Mandalay, Pyin Oo Lwin - Myanmar"}</p>
              </div>
            </div>
            <p className="font-mono">© {new Date().getFullYear()} {siteContent.footerCopyright || "Mega Digital. All interactive simulations active."}</p>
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
                <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/50 min-h-[220px] max-h-[280px] scroll-smooth">
                  {(() => {
                    let lastDateHeader = '';
                    const formatMessageDateGroup = (ts: string | Date) => {
                      if (!ts) return '';
                      const d = new Date(ts);
                      if (isNaN(d.getTime())) return '';
                      const now = new Date();
                      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                      const msgDate = new Date(d.getFullYear(), d.getMonth(), d.getDate());
                      const diffDays = Math.floor((today.getTime() - msgDate.getTime()) / (1000 * 3600 * 24));
                      if (diffDays === 0) return lang === 'my' ? 'ယနေ့' : 'Today';
                      if (diffDays === 1) return lang === 'my' ? 'မနေ့က' : 'Yesterday';
                      return d.toLocaleDateString(lang === 'my' ? 'my-MM' : 'en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: d.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
                      });
                    };

                    return activeRoom.messages.map((msg: any, idx: number) => {
                      const currentDateHeader = formatMessageDateGroup(msg.timestamp);
                      const showDateHeader = currentDateHeader && currentDateHeader !== lastDateHeader;
                      if (showDateHeader) {
                        lastDateHeader = currentDateHeader;
                      }

                      const isCustomer = msg.sender === 'customer';
                      // Message is considered seen if there's a subsequent vendor message or if vendor is currently typing
                      const isSeen = isCustomer && (
                        activeRoom.isTyping ||
                        activeRoom.messages.slice(idx + 1).some((m: any) => m.sender === 'vendor')
                      );

                      const formattedTime = new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

                      return (
                        <React.Fragment key={msg.id || `msg-${idx}`}>
                          {showDateHeader && (
                            <div className="flex items-center justify-center my-2">
                              <span className="text-[9px] font-extrabold text-slate-500 bg-slate-200/80 border border-slate-300/50 px-2.5 py-0.5 rounded-full font-mono uppercase tracking-wider shadow-2xs">
                                {currentDateHeader}
                              </span>
                            </div>
                          )}
                          <motion.div 
                            initial={{ opacity: 0, y: 8, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={{ duration: 0.18 }}
                            className={`flex ${isCustomer ? 'justify-end' : 'justify-start'}`}
                          >
                            <div className={`max-w-[85%] rounded-2xl px-4 py-2 text-xs shadow-xs ${
                              isCustomer
                                ? 'bg-brand-primary text-white rounded-br-none'
                                : 'bg-white border border-slate-100 text-slate-800 rounded-bl-none'
                            }`}>
                              <p className="leading-relaxed break-words font-medium">{msg.text}</p>
                              <div className={`flex items-center justify-end gap-1 mt-1 text-[8px] font-mono ${isCustomer ? 'text-white/70' : 'text-slate-400'}`}>
                                <span>{formattedTime}</span>
                                {isCustomer && (
                                  <span className="flex items-center gap-0.5 ml-1">
                                    {isSeen ? (
                                      <>
                                        <CheckCheck className="w-3 h-3 text-emerald-300" />
                                        <span className="text-[7.5px] text-emerald-200 font-bold uppercase tracking-tight">Seen</span>
                                      </>
                                    ) : (
                                      <>
                                        <Check className="w-3 h-3 text-white/70" />
                                        <span className="text-[7.5px] text-white/60 font-semibold uppercase tracking-tight">Sent</span>
                                      </>
                                    )}
                                  </span>
                                )}
                              </div>
                            </div>
                          </motion.div>
                        </React.Fragment>
                      );
                    });
                  })()}

                  {/* Typing simulated indicator */}
                  {activeRoom.isTyping && (
                    <motion.div 
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex justify-start"
                    >
                      <div className="bg-white border border-slate-100 rounded-2xl rounded-bl-none px-4 py-2.5 text-xs text-slate-400 flex items-center gap-1.5 shadow-xs">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: '0ms' }}></span>
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: '150ms' }}></span>
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: '300ms' }}></span>
                        <span className="text-[10px] text-slate-500 font-bold ml-1 tracking-wide font-mono uppercase">{t('isTyping', { name: activeRoom.vendorName || "Vendor" })}</span>
                      </div>
                    </motion.div>
                  )}

                  <div ref={chatMessagesEndRef} />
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
              <div className="pt-6 border-t border-slate-100 text-center text-[10px] text-slate-400 font-mono flex flex-col items-center gap-2">
                <span>MEGA DIGITAL v2.0 • PORT 3000</span>
                {isAdminAuthorized ? (
                  <button 
                    onClick={() => {
                      setIsAdminAuthorized(false);
                      sessionStorage.removeItem('mega_admin_authorized');
                      setIsMobileMenuOpen(false);
                      triggerToast('Admin panel locked.', 'info');
                    }}
                    className="text-[10px] text-rose-500 hover:text-rose-700 font-black cursor-pointer bg-rose-50 px-2 py-0.5 rounded border border-rose-200"
                  >
                    🔒 Lock Admin Panel
                  </button>
                ) : (
                  <button 
                    onClick={() => {
                      setIsAdminModalOpen(true);
                      setIsMobileMenuOpen(false);
                    }}
                    className="text-[10px] text-slate-400 hover:text-emerald-600 font-bold underline cursor-pointer"
                  >
                    🔐 Site Owner Admin Login
                  </button>
                )}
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
                        reader.onloadend = async () => {
                          const originalUrl = reader.result as string;
                          // Ensure custom uploaded images preview instantly in the picker modal
                          setPickerUrlInput(originalUrl);
                          setIsUploadingImage(true);
                          triggerToast(lang === 'my' ? 'ပုံဖတ်နေပါသည်...' : 'Reading image...', 'info');
                          
                          // Compress and optimize custom image uploads
                          try {
                            const compressed = await compressImage(originalUrl, 500, 500, 0.5);
                            triggerToast(lang === 'my' ? 'ပုံကို cloud ပေါ်သို့ တင်နေပါသည်...' : 'Uploading to cloud hosting...', 'info');
                            const uploadedUrl = await uploadImageToHosting(compressed, vendorProductForm.category);
                            
                            setPickerUrlInput(uploadedUrl);
                            triggerToast(lang === 'my' ? 'ဓာတ်ပုံ တင်ခြင်း အောင်မြင်ပါသည်' : 'Device image uploaded successfully!', 'success');
                          } catch (err) {
                            console.error("Compression/Upload failed:", err);
                            triggerToast(lang === 'my' ? 'ပုံတင်ခြင်း အဆင်မပြေပါ' : 'Failed to process/upload image.', 'info');
                          } finally {
                            setIsUploadingImage(false);
                          }
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                  />
                  <button
                    type="button"
                    disabled={isUploadingImage}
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
                    className={`w-full flex items-center justify-center gap-2 px-4 py-3 border border-slate-200 hover:border-emerald-500 bg-white hover:bg-slate-50 text-slate-700 text-xs font-black uppercase tracking-wider font-mono rounded-xl cursor-pointer transition-colors ${
                      isUploadingImage ? 'opacity-75 cursor-not-allowed' : ''
                    }`}
                  >
                    {isUploadingImage ? (
                      <>
                        <span className="animate-spin">⏳</span>
                        {lang === 'my' ? 'ပုံတင်နေပါသည်...' : 'Uploading...'}
                      </>
                    ) : (
                      <>
                        <span>📁</span>
                        {lang === 'my' ? 'ဖုန်းပြခန်းမှ ပုံတင်ရန်' : 'Choose File From Gallery / Device'}
                      </>
                    )}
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

      {/* --- CROSS-DEVICE USER AUTH & ROLE REGISTRATION MODAL --- */}
      {isAuthModalOpen && (
        <div id="user-auth-overlay" className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col relative animate-fade-in border border-slate-100 my-auto">
            
            {/* Modal Header */}
            <div className="p-6 bg-slate-900 text-white flex items-center justify-between relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none"></div>
              <div className="flex items-center gap-3 relative z-10">
                <div className="w-10 h-10 rounded-2xl bg-emerald-500 text-slate-950 flex items-center justify-center font-black text-lg shadow-md shadow-emerald-500/20">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black font-display tracking-tight text-white">
                    {authTab === 'login' 
                      ? (lang === 'my' ? 'အကောင့်ဝင်ရန်' : 'Sign In') 
                      : (lang === 'my' ? 'အကောင့်သစ် လျှောက်ထားရန်' : 'Create Account')}
                  </h3>
                  <p className="text-[11px] font-medium text-slate-300">
                    Mega Digital Cross-Device Auth
                  </p>
                </div>
              </div>

              <button 
                onClick={() => setIsAuthModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer relative z-10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Tab Selector */}
            <div className="flex bg-slate-100 p-1.5 border-b border-slate-200/80">
              <button
                type="button"
                onClick={() => {
                  setAuthTab('login');
                  setAuthError('');
                }}
                className={`flex-1 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                  authTab === 'login'
                    ? 'bg-white text-slate-900 shadow-sm border border-slate-200/50'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {lang === 'my' ? 'အကောင့်ဝင်ရန် (Sign In)' : 'Sign In'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthTab('register');
                  setAuthError('');
                }}
                className={`flex-1 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                  authTab === 'register'
                    ? 'bg-white text-slate-900 shadow-sm border border-slate-200/50'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {lang === 'my' ? 'အကောင့်သစ်ဖွင့်ရန် (Register)' : 'Register Account'}
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4">
              {authError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl text-xs font-bold flex items-center gap-2 animate-fade-in">
                  <span>⚠️</span>
                  <span>{authError}</span>
                </div>
              )}

              {/* DUAL LOGIN METHOD: 1. CONTINUE WITH GOOGLE OAUTH */}
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={authLoading}
                  className="w-full py-3 px-4 bg-white hover:bg-slate-50 text-slate-800 font-extrabold text-xs rounded-2xl border-2 border-slate-200 shadow-sm flex items-center justify-center gap-3 transition-all active:scale-98 cursor-pointer disabled:opacity-50"
                >
                  <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                  </svg>
                  <span>{lang === 'my' ? 'Google အကောင့်ဖြင့် ဆက်လက်လုပ်ဆောင်မည်' : 'Continue with Google'}</span>
                </button>

                <div className="relative my-3 flex items-center justify-center">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-slate-200"></div>
                  </div>
                  <div className="relative bg-white px-3 text-[10px] uppercase font-black tracking-widest text-slate-400">
                    {lang === 'my' ? 'သို့မဟုတ်' : 'OR WITH USERNAME / EMAIL'}
                  </div>
                </div>
              </div>

              {/* LOGIN FORM */}
              {authTab === 'login' ? (
                <form onSubmit={handleUserLogin} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {lang === 'my' ? 'အီးမေးလ် သို့မဟုတ် အကောင့်အမည် / ID' : 'Email, Username or User ID'}
                    </label>
                    <input 
                      type="text"
                      required
                      value={loginIdentifier}
                      onChange={(e) => setLoginIdentifier(e.target.value)}
                      placeholder="e.g. mgmg@gmail.com or mgmg123"
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {lang === 'my' ? 'လျှို့ဝှက်နံပါတ် (Password)' : 'Password'}
                    </label>
                    <div className="relative">
                      <input 
                        type={showLoginPassword ? 'text' : 'password'}
                        required
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-4 pr-11 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPassword(!showLoginPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors p-1"
                        title={showLoginPassword ? "Hide password" : "Show password"}
                      >
                        {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full py-3 mt-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm rounded-xl shadow-lg shadow-emerald-600/20 active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {authLoading ? (
                      <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    ) : (
                      <>
                        <User className="w-4 h-4" />
                        <span>{lang === 'my' ? 'အကောင့်သို့ ဝင်မည်' : 'Sign In'}</span>
                      </>
                    )}
                  </button>
                </form>
              ) : (
                /* REGISTER FORM */
                <form onSubmit={handleUserRegister} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {lang === 'my' ? 'အကောင့်အမည် (Username)' : 'Username'}
                    </label>
                    <input 
                      type="text"
                      required
                      value={regUsername}
                      onChange={(e) => setRegUsername(e.target.value)}
                      placeholder="e.g. mgmg123"
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {lang === 'my' ? 'အီးမေးလ် လိပ်စာ (Email Address)' : 'Email Address'}
                    </label>
                    <input 
                      type="email"
                      required
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="e.g. mgmg@gmail.com"
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {lang === 'my' ? 'လျှို့ဝှက်နံပါတ် (Password)' : 'Password'}
                    </label>
                    <div className="relative">
                      <input 
                        type={showRegPassword ? 'text' : 'password'}
                        required
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-4 pr-11 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegPassword(!showRegPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors p-1"
                        title={showRegPassword ? "Hide password" : "Show password"}
                      >
                        {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Role Assignment: Customer vs Business Owner */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      {lang === 'my' ? 'အကောင့်အမျိုးအစား (Account Role)' : 'Select Account Role'}
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setRegRole('customer')}
                        className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                          regRole === 'customer'
                            ? 'border-emerald-500 bg-emerald-50/60 ring-2 ring-emerald-500/20'
                            : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                        }`}
                      >
                        <div className="font-extrabold text-xs text-slate-900 flex items-center gap-1.5">
                          🛒 {lang === 'my' ? 'ဝယ်ယူသူ' : 'Customer'}
                        </div>
                        <div className="text-[10px] text-slate-500 font-medium mt-0.5">
                          {lang === 'my' ? 'စျေးဝယ်ရန်နှင့် AI Chat သုံးရန်' : 'Browse Marketplace & Chat'}
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setRegRole('business_owner')}
                        className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                          regRole === 'business_owner'
                            ? 'border-amber-500 bg-amber-50/60 ring-2 ring-amber-500/20'
                            : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                        }`}
                      >
                        <div className="font-extrabold text-xs text-slate-900 flex items-center gap-1.5">
                          🏪 {lang === 'my' ? 'စီးပွားရေး အကောင့်' : 'Business Owner'}
                        </div>
                        <div className="text-[10px] text-amber-700 font-medium mt-0.5">
                          {lang === 'my' ? 'ဆိုင်ခန်းနှင့် ထုတ်ကုန် စီမံရန်' : 'Vendor Dashboard (Pending)'}
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* Secret Admin Key Authorization Field (118110) */}
                  <div className="pt-2 border-t border-slate-100 space-y-1.5">
                    <label className="block text-[11px] font-bold text-slate-500 flex items-center justify-between">
                      <span>🔑 Secret Admin Passcode (Optional)</span>
                      <span className="text-[10px] text-purple-600 font-mono font-bold">Passcode: 118110</span>
                    </label>
                    <input 
                      type="password"
                      value={regAdminPasscode}
                      onChange={(e) => setRegAdminPasscode(e.target.value)}
                      placeholder="Enter 118110 for Super Admin role"
                      className="w-full px-3.5 py-2 bg-purple-50/50 border border-purple-200 rounded-xl text-xs text-slate-800 font-mono focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />

                    {/* Live Match Indicator Badge */}
                    {regAdminPasscode.trim() === '118110' ? (
                      <div className="p-2 bg-purple-600 text-white rounded-xl text-[11px] font-extrabold flex items-center gap-2 animate-pulse shadow-md shadow-purple-600/20">
                        <ShieldCheck className="w-4 h-4 shrink-0" />
                        <span> Passcode 118110 Matched! Super Admin role will be assigned & auto-approved!</span>
                      </div>
                    ) : regRole === 'business_owner' ? (
                      <p className="text-[10px] text-amber-700 font-semibold">
                        ℹ️ Business Owner selected: Account will be set to <code className="font-bold">Pending Approval</code> for admin review.
                      </p>
                    ) : (
                      <p className="text-[10px] text-slate-400 font-medium">
                        Entering key <code className="text-purple-600 font-bold font-mono">118110</code> grants Super Admin rights.
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full py-3 mt-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm rounded-xl shadow-lg shadow-emerald-600/20 active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {authLoading ? (
                      <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    ) : (
                      <>
                        <User className="w-4 h-4" />
                        <span>{lang === 'my' ? 'အကောင့်သစ် စာရင်းသွင်းမည်' : 'Create Account'}</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>

            {/* Modal Footer note */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 text-center text-[11px] text-slate-500 font-medium">
              Data synced in real-time to <code className="text-xs text-slate-700 font-mono font-bold">SheetDB Auth API</code>
            </div>
          </div>
        </div>
      )}

      {/* --- SUPER ADMIN CONTROL CENTER MODAL --- */}
      {isSuperAdminPanelOpen && (
        <div id="super-admin-overlay" className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col relative animate-fade-in border border-slate-100 my-auto max-h-[90vh]">
            
            {/* Header */}
            <div className="p-6 bg-slate-950 text-white flex items-center justify-between relative overflow-hidden shrink-0">
              <div className="absolute top-0 right-0 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl pointer-events-none"></div>
              <div className="flex items-center gap-3 relative z-10">
                <div className="w-11 h-11 rounded-2xl bg-purple-600 text-white flex items-center justify-center font-black text-xl shadow-lg shadow-purple-600/30">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-black font-display tracking-tight text-white">
                      Super Admin Control Center
                    </h3>
                    <span className="px-2 py-0.5 bg-purple-500/30 border border-purple-400/40 text-purple-200 font-mono font-bold text-[10px] rounded-full uppercase">
                      Passcode: 118110
                    </span>
                  </div>
                  <p className="text-xs font-medium text-slate-400 mt-0.5">
                    User Auth, Role Management & SheetDB Endpoint Approvals
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 relative z-10">
                <button 
                  onClick={() => setIsSuperAdminPanelOpen(false)}
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex bg-slate-100 p-2 border-b border-slate-200/80 shrink-0">
              <button
                onClick={() => {
                  setAdminActiveTab('vendors');
                  fetchAdminUsers();
                }}
                className={`flex-1 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-2 ${
                  adminActiveTab === 'vendors'
                    ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <span>👥 Vendor Approvals & Accounts</span>
                {adminUsersList.filter(u => u.role === 'business_owner' && u.status === 'pending').length > 0 && (
                  <span className="px-2 py-0.5 bg-amber-500 text-white font-mono font-black text-[10px] rounded-full animate-bounce">
                    {adminUsersList.filter(u => u.role === 'business_owner' && u.status === 'pending').length} Pending
                  </span>
                )}
              </button>

              <button
                onClick={() => setAdminActiveTab('endpoints')}
                className={`flex-1 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-2 ${
                  adminActiveTab === 'endpoints'
                    ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <span>⚙️ Dual Endpoints</span>
              </button>

              <button
                onClick={() => setAdminActiveTab('landingContent')}
                className={`flex-1 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-2 ${
                  adminActiveTab === 'landingContent'
                    ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <span>✏️ Landing Content</span>
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              {adminActiveTab === 'vendors' ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-extrabold text-sm text-slate-900">
                        Registered Users & Vendor Applications
                      </h4>
                      <p className="text-xs text-slate-500 font-medium">
                        Real-time status from <code className="font-mono text-purple-700 font-bold">ynmo7rbqv1ltg</code>
                      </p>
                    </div>

                    <button
                      onClick={fetchAdminUsers}
                      disabled={isAdminUsersLoading}
                      className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-all shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      {isAdminUsersLoading ? 'Syncing...' : '🔄 Refresh List'}
                    </button>
                  </div>

                  {/* Users Cards / List */}
                  {adminUsersList.length === 0 ? (
                    <div className="p-8 text-center bg-slate-50 border border-slate-200/60 rounded-2xl">
                      <p className="text-xs text-slate-500 font-semibold">
                        {isAdminUsersLoading ? 'Fetching user database from SheetDB...' : 'No users found or click Refresh to view registered accounts.'}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {adminUsersList.map((u, i) => {
                        const isPendingVendor = u.role === 'business_owner' && u.status === 'pending';
                        return (
                          <div 
                            key={u.user_id || i}
                            className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                              isPendingVendor
                                ? 'bg-amber-50/80 border-amber-300 ring-2 ring-amber-400/20 shadow-sm'
                                : 'bg-slate-50 border-slate-200/80'
                            }`}
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="font-black text-sm text-slate-900 font-display">
                                  {u.username}
                                </span>
                                <span className={`px-2 py-0.5 font-mono text-[9px] font-black uppercase rounded-full ${
                                  u.role === 'admin' ? 'bg-purple-100 text-purple-800 border border-purple-200' :
                                  u.role === 'business_owner' ? 'bg-amber-100 text-amber-900 border border-amber-300' :
                                  'bg-slate-200 text-slate-700'
                                }`}>
                                  {u.role}
                                </span>

                                <span className={`px-2 py-0.5 font-mono text-[9px] font-black uppercase rounded-full ${
                                  u.status === 'approved' ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' :
                                  'bg-amber-200 text-amber-900 border border-amber-400 animate-pulse'
                                }`}>
                                  {u.status}
                                </span>
                              </div>

                              <p className="text-xs text-slate-600 font-mono">
                                ✉️ {u.email}
                              </p>

                              <p className="text-[10px] text-slate-400 font-mono">
                                ID: {u.user_id} • Created: {u.created_at ? new Date(u.created_at).toLocaleDateString() : 'N/A'}
                              </p>
                            </div>

                            {u.role === 'business_owner' && (
                              <div className="flex items-center gap-2 shrink-0">
                                {u.status !== 'approved' && (
                                  <button
                                    onClick={() => handleApproveVendor(u.user_id)}
                                    className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl shadow-md shadow-emerald-600/20 cursor-pointer active:scale-95 transition-all"
                                  >
                                    ✅ Approve
                                  </button>
                                )}
                                {u.status !== 'rejected' && (
                                  <button
                                    onClick={() => handleRejectVendor(u.user_id)}
                                    className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs rounded-xl shadow-md shadow-rose-600/20 cursor-pointer active:scale-95 transition-all"
                                  >
                                    ❌ Reject
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : adminActiveTab === 'landingContent' ? (
                /* LANDING CONTENT EDITOR TAB */
                <div>
                  {renderLandingContentForm()}
                </div>
              ) : (
                /* ENDPOINTS TAB */
                <div className="space-y-4">
                  <div className="p-4 bg-slate-900 text-white rounded-2xl border border-slate-800 space-y-3">
                    <h5 className="font-extrabold text-xs text-emerald-400 uppercase tracking-wider font-mono">
                      Active SheetDB Configured Endpoints
                    </h5>

                    <div className="space-y-2 text-xs font-mono">
                      <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
                        <span className="text-slate-400 text-[10px] block font-bold uppercase mb-1">
                          1. Product / Marketplace Data Endpoint
                        </span>
                        <span className="text-emerald-400 font-bold break-all">
                          https://sheetdb.io/api/v1/gx5i7y9phm5or
                        </span>
                      </div>

                      <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
                        <span className="text-slate-400 text-[10px] block font-bold uppercase mb-1">
                          2. User Auth & Roles Endpoint
                        </span>
                        <span className="text-purple-400 font-bold break-all">
                          https://sheetdb.io/api/v1/ynmo7rbqv1ltg
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between">
                    <div>
                      <h5 className="font-extrabold text-xs text-slate-900">
                        Lock Admin Session
                      </h5>
                      <p className="text-[11px] text-slate-500 font-medium">
                        Lock admin mode until passcode 118110 is re-entered.
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        setIsAdminAuthorized(false);
                        sessionStorage.removeItem('mega_admin_authorized');
                        setIsSuperAdminPanelOpen(false);
                        triggerToast('Admin session locked', 'info');
                      }}
                      className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer transition-all"
                    >
                      🔒 Lock Admin Panel
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 text-center text-xs text-slate-500 font-semibold shrink-0">
              Super Admin Authorization active • Session key: <code className="font-mono text-purple-700 font-bold">118110</code>
            </div>
          </div>
        </div>
      )}

      {/* --- STANDALONE EDIT LANDING CONTENT MODAL --- */}
      {isEditContentModalOpen && (
        <div id="edit-landing-content-overlay" className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl w-full max-w-3xl shadow-2xl overflow-hidden flex flex-col relative animate-fade-in border border-slate-100 my-auto max-h-[90vh]">
            
            {/* Header */}
            <div className="p-6 bg-slate-950 text-white flex items-center justify-between relative overflow-hidden shrink-0">
              <div className="absolute top-0 right-0 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl pointer-events-none"></div>
              <div className="flex items-center gap-3 relative z-10">
                <div className="w-11 h-11 rounded-2xl bg-purple-600 text-white flex items-center justify-center font-black text-xl shadow-lg shadow-purple-600/30">
                  <Edit className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-black font-display tracking-tight text-white">
                    Edit Landing Page Content
                  </h3>
                  <p className="text-xs font-medium text-slate-400 mt-0.5">
                    Super Admin / Owner Control • Passcode: 118110
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 relative z-10">
                <button 
                  onClick={() => setIsEditContentModalOpen(false)}
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              {renderLandingContentForm()}
            </div>
          </div>
        </div>
      )}

      {/* --- SITE OWNER ADMIN PASSCODE MODAL --- */}
      {isAdminModalOpen && (
        <div id="admin-passcode-overlay" className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl overflow-hidden flex flex-col relative">
            
            {/* Header */}
            <div className="p-5 bg-slate-950 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="text-xl">🔐</span>
                <div>
                  <span className="text-[9px] font-bold text-amber-400 tracking-widest uppercase font-mono">
                    Owner Administration
                  </span>
                  <h3 className="text-sm font-extrabold font-display">
                    Authorize Admin Access
                  </h3>
                </div>
              </div>
              <button 
                onClick={() => {
                  setIsAdminModalOpen(false);
                  setAdminPinInput('');
                  setAdminPinError('');
                }}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6 text-center">
              <div className="space-y-2">
                <p className="text-xs text-slate-500 font-semibold leading-relaxed">
                  Please enter the passcode PIN to view the Google Sheets Sync API panel, logs, and settings.
                </p>
              </div>

              {/* Pin Display Circle Inputs */}
              <div className="flex justify-center gap-2">
                {[0, 1, 2, 3, 4, 5].map((idx) => {
                  const hasVal = adminPinInput.length > idx;
                  return (
                    <div 
                      key={idx}
                      className={`w-9 h-9 rounded-xl border-2 flex items-center justify-center font-black text-lg transition-all ${
                        adminPinError 
                          ? 'border-rose-300 bg-rose-50 text-rose-600' 
                          : hasVal
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                          : 'border-slate-200 bg-slate-50 text-slate-400'
                      }`}
                    >
                      {hasVal ? '•' : ''}
                    </div>
                  );
                })}
              </div>

              {adminPinError && (
                <div className="text-xs font-bold text-rose-600 bg-rose-50 border border-rose-100 p-2.5 rounded-xl animate-shake">
                  ⚠ {adminPinError}
                </div>
              )}

              {/* Keypad */}
              <div className="grid grid-cols-3 gap-2.5 max-w-[240px] mx-auto">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => {
                      setAdminPinError('');
                      if (adminPinInput.length < 6) {
                        const next = adminPinInput + num;
                        setAdminPinInput(next);
                        if (next === '118110') {
                          // Success!
                          setTimeout(() => {
                            setIsAdminAuthorized(true);
                            sessionStorage.setItem('mega_admin_authorized', 'true');
                            setIsAdminModalOpen(false);
                            setAdminPinInput('');
                            triggerToast('Admin authorization successful!', 'success');
                          }, 200);
                        } else if (next.length === 6) {
                          // Incorrect
                          setTimeout(() => {
                            setAdminPinError('Invalid passcode. Please try again!');
                            setAdminPinInput('');
                          }, 200);
                        }
                      }
                    }}
                    className="h-11 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/60 font-mono font-extrabold text-sm text-slate-800 flex items-center justify-center cursor-pointer transition-colors active:scale-95"
                  >
                    {num}
                  </button>
                ))}
                
                {/* Clear Button */}
                <button
                  type="button"
                  onClick={() => {
                    setAdminPinInput('');
                    setAdminPinError('');
                  }}
                  className="h-11 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/60 font-mono font-bold text-xs text-rose-600 flex items-center justify-center cursor-pointer transition-colors active:scale-95"
                >
                  Clear
                </button>

                {/* 0 button */}
                <button
                  key={0}
                  type="button"
                  onClick={() => {
                    setAdminPinError('');
                    if (adminPinInput.length < 6) {
                      const next = adminPinInput + '0';
                      setAdminPinInput(val => val + '0');
                      const combined = adminPinInput + '0';
                      if (combined === '118110') {
                        setTimeout(() => {
                          setIsAdminAuthorized(true);
                          sessionStorage.setItem('mega_admin_authorized', 'true');
                          setIsAdminModalOpen(false);
                          setAdminPinInput('');
                          triggerToast('Admin authorization successful!', 'success');
                        }, 200);
                      } else if (combined.length === 6) {
                        setTimeout(() => {
                          setAdminPinError('Invalid passcode. Please try again!');
                          setAdminPinInput('');
                        }, 200);
                      }
                    }
                  }}
                  className="h-11 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/60 font-mono font-extrabold text-sm text-slate-800 flex items-center justify-center cursor-pointer transition-colors active:scale-95"
                >
                  0
                </button>

                {/* Direct text/keyboard input option */}
                <div className="col-span-3 pt-2 text-center">
                  <input
                    type="password"
                    maxLength={6}
                    placeholder="Type PIN here"
                    value={adminPinInput}
                    onChange={(e) => {
                      setAdminPinError('');
                      const val = e.target.value.replace(/\D/g, '');
                      setAdminPinInput(val);
                      if (val === '118110') {
                        setIsAdminAuthorized(true);
                        sessionStorage.setItem('mega_admin_authorized', 'true');
                        setIsAdminModalOpen(false);
                        setAdminPinInput('');
                        triggerToast('Admin authorization successful!', 'success');
                      } else if (val.length === 6) {
                        setAdminPinError('Invalid passcode. Please try again!');
                        setAdminPinInput('');
                      }
                    }}
                    className="w-full text-center px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-600 font-mono tracking-widest bg-slate-50 font-bold"
                  />
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsAdminModalOpen(false);
                  setAdminPinInput('');
                  setAdminPinError('');
                }}
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs tracking-wide rounded-xl cursor-pointer"
              >
                Close Panel
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
