export type Language = 'en' | 'my';

export const UI_TRANSLATIONS: Record<Language, Record<string, string>> = {
  en: {
    // Nav & Header
    home: "Home",
    events: "Events",
    courses: "Courses",
    hotDeals: "Hot Deals",
    coupons: "Coupons",
    shops: "Shops",
    vendorDashboard: "Vendor Dashboard",
    dashboard: "Dashboard",
    joinNetwork: "Join Network",
    backToStorefront: "Back to Storefront",
    vendorAdminActive: "Vendor Admin Active",
    allDirectories: "All Directories",
    directoryShowcase: "Directory Showcase",
    
    // Hero Section
    welcomeTagline: "🇲🇲 MYANMAR’S PREMIER DIGITAL DIRECTORY & SMART BOUTIQUE",
    heroTitlePrefix: "Discover Events, Classes & Local Products in ",
    heroTitleHighlight: "One Unified Hub",
    heroDescription: "Find and book premium local events, upskill with top-tier Burmese language classes, unlock massive cashback coupons, and shop authentic products with direct KBZPay checkouts.",
    searchPlaceholder: "Search 'Yangon Music', 'Marketing class', 'Coffee'...",
    allCities: "All Cities",
    searchHubBtn: "Search Hub",
    popularSearches: "POPULAR SEARCHES:",
    
    // Category Headers
    directoryShowcaseSub: "Showing featured items across all major directories in Myanmar.",
    eventsSubHeader: "🎟️ Entertainment & Live Events",
    eventsSubDesc: "Book ticket entries online. Verified safety guidelines apply.",
    coursesSubHeader: "📚 Vocational Classes & Academies",
    coursesSubDesc: "Practical career training classes led by verified local leaders.",
    dealsSubHeader: "🏷️ Exclusive Promo Codes & Coupons",
    dealsSubDesc: "Click coupons to scratch-reveal. Apply revealed promo codes during booking checkout.",
    shopsSubHeader: "🛍️ Curated Myanmar Boutiques",
    shopsSubDesc: "Explore premium handcrafted items, agricultural exports, and designer collections.",

    // Filters & Search
    activeFilters: "ACTIVE FILTERS:",
    keywordLabel: "Keyword:",
    cityLabel: "City:",
    foundResults: "Found {count} matching results",
    noResultsTitle: "No matching items found",
    noResultsDesc: "We couldn't find anything matching your search. Try resetting your query or category filters to explore Myanmar's leading hubs.",
    resetSearchBtn: "Reset Search & Filters",
    
    // Cards & Badges
    ticketsAvailable: "TICKETS AVAILABLE",
    viewAllEvents: "View All Events",
    viewAllCourses: "View All Courses",
    viewAllCoupons: "View All Coupons",
    viewAllProducts: "View All Products",
    ticketPrice: "TICKET PRICE",
    bookTicket: "Book Ticket",
    certifiedClass: "CERTIFIED CLASS",
    reviews: "reviews",
    instructor: "Instructor:",
    tuitionFee: "TUITION FEE",
    joinClass: "Join Class",
    minSpend: "Min Spend:",
    expiry: "Expiry:",
    revealPromoCode: "Reveal Promo Code",
    applyBtn: "Apply",
    appliedLabel: "Applied",
    buyers: "buyers",
    retailPrice: "RETAIL PRICE",
    addToCart: "Add to Cart",
    inStock: "In Stock",
    onlyLeft: "Only {count} Left!",
    chatWithVendor: "Chat with Vendor",
    
    // Vendor Portal
    simulationConsole: "SIMULATION CONSOLE",
    vendorPortalTitle: "Myanmar Vendor Portal & Inventory Manager",
    vendorPortalDesc: "Easily simulate listing operations: add new courses, edit event details, update product pricing, or delete old directory items. All updates are instantly live on the storefront.",
    previewLiveStorefront: "Preview Live Storefront",
    editListing: "Edit Directory Listing",
    addListing: "Add New Listing",
    modificationMode: "MODIFICATION MODE",
    createProtocol: "CREATE PROTOCOL",
    listingCategory: "Listing Directory Category *",
    eventCat: "🎟️ Event",
    courseCat: "📚 Course",
    retailCat: "🛍️ Retail",
    itemTitleLabel: "Item Title / Name *",
    priceKyatsLabel: "Price in Kyats (Ks) *",
    eventSpecifics: "EVENT SPECIFICS",
    dateLabel: "Date *",
    timeLabel: "Time *",
    locationLabel: "Location *",
    courseSpecifics: "COURSE SPECIFICS",
    leadInstructorLabel: "Lead Instructor *",
    durationLabel: "Duration / Frequency *",
    productSpecifics: "PRODUCT SPECIFICS",
    merchantShopNameLabel: "Merchant / Shop Name *",
    stockStatusLabel: "Stock Status / Tag *",
    imageURLLabel: "Upload Cover Image *",
    itemDescLabel: "Item Description / Details *",
    saveListingBtn: "Save Directory Listing",
    cancelEditBtn: "Cancel Edit",
    activeListings: "Active Directory Listings",
    categoryCol: "Category",
    priceCol: "Price",
    detailsCol: "Details",
    actionsCol: "Actions",
    noListingsFound: "No listings found. Create one above to populate your custom directory!",
    deleteConfirm: "Are you sure you want to delete this listing?",
    
    // Checkout Modal
    secureMyanmarGateway: "SECURE MYANMAR GATEWAY",
    bookingTitle: "Book: {title}",
    cartCheckoutTitle: "Cart Checkout",
    originalPrice: "Original Price:",
    simulatePromoCodes: "SIMULATE PROMO CODES",
    unlockText: "Unlock {value}",
    removeCode: "Remove Code",
    codeAppliedSave: "✓ Code applied! You saved {amount} Ks.",
    clientDetailsHeader: "1. CLIENT & CONTACT DETAILS",
    fullNameLabel: "Full Name *",
    myanmarPhoneLabel: "Myanmar Phone Number *",
    choosePaymentSystem: "2. CHOOSE PAYMENT SYSTEM",
    kpayDesc: "Instant transfer pin code redirection",
    waveDesc: "WavePay account OTP security",
    subtotalAmount: "Subtotal Amount",
    promoDiscount: "Promo Coupon Discount ({code})",
    networkFee: "Network Processing Fee",
    totalDue: "Total Due",
    redirectionNotice: "Redirection Notice:",
    redirectionNoticeDesc: "By clicking pay, you will simulate a secure deep-link redirection to your selected banking app (KBZPay/WavePay).",
    confirmPaymentBtn: "Confirm & Complete Payment",
    cancelReturnBtn: "Cancel & Return",
    fillAllFieldsToast: "Please fill out all fields",
    validPhoneToast: "Please enter a valid Myanmar mobile number",
    
    // Checkout Success
    transactionSuccessful: "🎉 TRANSACTION SUCCESSFUL!",
    simulationCompleted: "KPay / WavePay Simulation Completed",
    successReceiptDesc: "Your booking and receipt have been registered successfully with our merchants. Below is your official simulation ticket receipt:",
    receiptId: "Digital Receipt ID:",
    itemsPurchased: "Items Booked / Purchased:",
    paymentSettled: "Total Payment Settled:",
    methodOfPayment: "Method of Payment:",
    customerPhone: "Customer Phone:",
    authorizedStamp: "Authorized Merchant Stamp",
    verifiedSecurity: "VERIFIED SECURITY",
    closeReturnBtn: "Close & Return to Directory",
    
    // Vendor Partner Registration Modal
    registerMegaPartner: "🚀 REGISTER AS A MEGA PARTNER",
    joinLeadingDirectory: "Join Myanmar's Leading Digital Directory",
    registerPartnerDesc: "Fill out the registration details below to apply for a verified shop owner badge. Our team will review and approve your simulation storefront integration.",
    businessShopNameLabel: "Business / Shop Name *",
    contactPersonLabel: "Contact Person Name *",
    primaryCategoryLabel: "Primary Category *",
    baseCityLabel: "Base City Location *",
    businessBioLabel: "Brief Business Bio / Pitch",
    submitMerchantBtn: "Submit Merchant Application",
    appSubmittedTitle: "APPLICATION SUBMITTED!",
    appSubmittedDesc: "Thank you for applying to join the Mega Digital Network. We have registered your application under reference ID:",
    complianceNotice: "Our compliance agents will review your listings within 24 hours. Your simulated merchant status is now",
    pendingApproval: "PENDING APPROVAL",
    
    // Shopping Cart Sidebar
    shoppingCart: "Shopping Cart",
    basketEmpty: "Your basket is empty",
    basketEmptyDesc: "Add premium courses, event tickets, or handcrafted items from our store directory to fill your cart.",
    orderSummary: "Order Summary",
    clearCart: "Clear Cart",
    secureCheckout: "Secure Checkout",
    
    // Chatbox
    liveChatHub: "Live Chat Hub",
    chatHubDesc: "Select a shop or instructor channel below to speak directly with verified local vendors powered by Gemini AI.",
    inquireAbout: "Inquire About:",
    isTyping: "{name} is typing...",
    chatInputPlaceholder: "Type message (e.g., 'price', 'location')...",
  },
  my: {
    // Nav & Header
    home: "ပင်မစာမျက်နှာ",
    events: "ပွဲလမ်းသဘင်",
    courses: "သင်တန်းများ",
    hotDeals: "အထူးလျှော့စျေး",
    coupons: "ကူပွန်များ",
    shops: "စျေးဆိုင်များ",
    vendorDashboard: "ရောင်းသူထိန်းချုပ်ခန်း",
    dashboard: "ထိန်းချုပ်ခန်း",
    joinNetwork: "ကွန်ရက်သို့ဝင်ရန်",
    backToStorefront: "ဆိုင်မျက်နှာစာသို့",
    vendorAdminActive: "ရောင်းသူစီမံခန့်ခွဲသူစနစ်",
    allDirectories: "ကဏ္ဍအားလုံး",
    directoryShowcase: "လမ်းညွှန်စာမျက်နှာပြကွက်",
    
    // Hero Section
    welcomeTagline: "🇲🇲 မြန်မာနိုင်ငံ၏ ထိပ်တန်းဒစ်ဂျစ်တယ်လမ်းညွှန်နှင့် စမတ်စျေးဆိုင်",
    heroTitlePrefix: "ပွဲလမ်းသဘင်များ၊ သင်တန်းများနှင့် ဒေသထွက်ကုန်များကို ",
    heroTitleHighlight: "တစ်နေရာတည်းတွင် ရှာဖွေပါ",
    heroDescription: "ပရီမီယံဒေသတွင်းပွဲများကို ကြိုတင်မှာယူပါ၊ အရည်အသွေးမြင့်သင်တန်းများဖြင့် စွမ်းရည်မြှင့်တင်ပါ၊ ကြီးမားသောကက်ရှ်ဘတ်ကူပွန်များကို ရယူပါ၊ နှင့် KBZPay ဖြင့် စိတ်ချရသော ပြည်တွင်းဖြစ်ပစ္စည်းများကို တိုက်ရိုက်ဝယ်ယူပါ။",
    searchPlaceholder: "'ရန်ကုန်ဂီတပွဲ'၊ 'မာကတ်တင်းသင်တန်း'၊ 'ကော်ဖီ' စသည်ဖြင့် ရှာဖွေရန်...",
    allCities: "မြို့အားလုံး",
    searchHubBtn: "ရှာဖွေမည်",
    popularSearches: "လူကြိုက်များသောရှာဖွေမှုများ -",
    
    // Category Headers
    directoryShowcaseSub: "မြန်မာနိုင်ငံရှိ အဓိကလမ်းညွှန်များအားလုံးမှ ထင်ရှားသောပစ္စည်းများကို ပြသလျက်ရှိသည်။",
    eventsSubHeader: "🎟️ ဖျော်ဖြေရေးနှင့် တိုက်ရိုက်ပွဲလမ်းသဘင်များ",
    eventsSubDesc: "အွန်လိုင်းမှတစ်ဆင့် လက်မှတ်များဝယ်ယူပါ။ စစ်ဆေးပြီး ဘေးကင်းလုံခြုံရေးလမ်းညွှန်ချက်များနှင့်အညီ ဆောင်ရွက်ထားပါသည်။",
    coursesSubHeader: "📚 သက်မွေးဝမ်းကျောင်း သင်တန်းများနှင့် အကယ်ဒမီများ",
    coursesSubDesc: "စိစစ်ပြီး ပြည်တွင်းဦးဆောင်ကျွမ်းကျင်သူများ သင်ကြားပေးသော လက်တွေ့ကျသော အသက်မွေးဝမ်းကျောင်း သင်တန်းများ။",
    dealsSubHeader: "🏷️ သီးသန့်ပရိုမိုးရှင်းကုဒ်များနှင့် ကူပွန်များ",
    dealsSubDesc: "ကူပွန်ကုဒ်များကို ခြစ်ပြီးဖော်ထုတ်ရန် နှိပ်ပါ။ ငွေရှင်းချိန်တွင် ရရှိလာသော ပရိုမိုးရှင်းကုဒ်ကို ထည့်သွင်းအသုံးပြုပါ။",
    shopsSubHeader: "🛍️ လက်ရွေးစင် မြန်မာ့ဒေသထွက်ကုန်နှင့် စျေးဆိုင်များ",
    shopsSubDesc: "ပရီမီယံ လက်မှုအနုပညာပစ္စည်းများ၊ စိုက်ပျိုးရေးထွက်ကုန်များနှင့် ဒီဇိုင်နာလက်ရာများကို လေ့လာစူးစမ်းပါ။",

    // Filters & Search
    activeFilters: "လက်ရှိစစ်ထုတ်မှုများ -",
    keywordLabel: "သော့ချက်စကားလုံး -",
    cityLabel: "မြို့ -",
    foundResults: "ကိုက်ညီသောရလဒ် {count} ခု တွေ့ရှိသည်",
    noResultsTitle: "ကိုက်ညီသောပစ္စည်းများ ရှာမတွေ့ပါ",
    noResultsDesc: "လူကြီးမင်း ရှာဖွေမှုနှင့် ကိုက်ညီသော ပစ္စည်းမရှိပါ။ မြန်မာ့ဦးဆောင်ဟတ်ဘ်များကို ဆက်လက်လေ့လာရန် ရှာဖွေမှုကို ပြန်လည်သတ်မှတ်ကြည့်ပါ။",
    resetSearchBtn: "ပြန်လည်ပြင်ဆင်ရန်",
    
    // Cards & Badges
    ticketsAvailable: "လက်မှတ်များ ရရှိနိုင်သည်",
    viewAllEvents: "ပွဲအားလုံးကြည့်ရန်",
    viewAllCourses: "သင်တန်းအားလုံးကြည့်ရန်",
    viewAllCoupons: "ကူပွန်အားလုံးကြည့်ရန်",
    viewAllProducts: "ကုန်ပစ္စည်းအားလုံးကြည့်ရန်",
    ticketPrice: "လက်မှတ်ဈေးနှုန်း",
    bookTicket: "လက်မှတ်ဝယ်ယူရန်",
    certifiedClass: "အသိအမှတ်ပြုသင်တန်း",
    reviews: "သုံးသပ်ချက်",
    instructor: "ဆရာ/မ -",
    tuitionFee: "သင်တန်းကြေး",
    joinClass: "သင်တန်းတက်ရောက်ရန်",
    minSpend: "အနည်းဆုံးဝယ်ယူမှု -",
    expiry: "သက်တမ်းကုန်ရက် -",
    revealPromoCode: "ကုဒ်ခြစ်ဖော်ရန်",
    applyBtn: "သုံးစွဲမည်",
    appliedLabel: "သုံးစွဲပြီး",
    buyers: "ဦး ဝယ်ယူခဲ့သည်",
    retailPrice: "လက်လီဈေးနှုန်း",
    addToCart: "ခြင်းထဲထည့်ရန်",
    inStock: "ပစ္စည်းရှိသည်",
    onlyLeft: "{count} ခုသာ ကျန်တော့သည်!",
    chatWithVendor: "ဆိုင်ရှင်နှင့် စကားပြောရန်",
    
    // Vendor Portal
    simulationConsole: "စမ်းသပ်အသုံးပြုရန် ကွန်ဆိုး",
    vendorPortalTitle: "မြန်မာ့ရောင်းသူပေါ်တယ်နှင့် ပစ္စည်းစာရင်းထိန်းချုပ်စနစ်",
    vendorPortalDesc: "လမ်းညွှန်စာရင်းများကို လွယ်ကူစွာ စမ်းသပ်စီမံပါ - သင်တန်းသစ်များ ထည့်သွင်းခြင်း၊ ပွဲအသေးစိတ်ပြင်ဆင်ခြင်း၊ စျေးနှုန်းမွမ်းမံခြင်း သို့မဟုတ် ပစ္စည်းဟောင်းများကို ဖျက်ခြင်းတို့ ပြုလုပ်နိုင်သည်။ ပြောင်းလဲမှုအားလုံးသည် ဆိုင်မျက်နှာစာတွင် ချက်ချင်း အသက်ဝင်ပါမည်။",
    previewLiveStorefront: "ဆိုင်မျက်နှာစာကို တိုက်ရိုက်ကြည့်ရှုရန်",
    editListing: "လမ်းညွှန်စာရင်းကို ပြင်ဆင်ရန်",
    addListing: "စာရင်းအသစ် ထည့်သွင်းရန်",
    modificationMode: "ပြင်ဆင်သည့်စနစ်",
    createProtocol: "အသစ်ဖန်တီးခြင်း",
    listingCategory: "စာရင်းသွင်းမည့် ကဏ္ဍ *",
    eventCat: "🎟️ ပွဲလမ်းသဘင်",
    courseCat: "📚 သင်တန်း",
    retailCat: "🛍️ လက်လီပစ္စည်း",
    itemTitleLabel: "ပစ္စည်းအမည်/ခေါင်းစဉ် *",
    priceKyatsLabel: "ကျပ်ငွေဖြင့် ဈေးနှုန်း (Ks) *",
    eventSpecifics: "ပွဲအသေးစိတ် အချက်အလက်များ",
    dateLabel: "ရက်စွဲ *",
    timeLabel: "အချိန် *",
    locationLabel: "နေရာ *",
    courseSpecifics: "သင်တန်းအသေးစိတ် အချက်အလက်များ",
    leadInstructorLabel: "ဦးဆောင်ဆရာ/မ *",
    durationLabel: "ကြာမြင့်ချိန်/အကြိမ်ရေ *",
    productSpecifics: "ကုန်ပစ္စည်းအသေးစိတ် အချက်အလက်များ",
    merchantShopNameLabel: "ဆိုင်/ကုန်သည်အမည် *",
    stockStatusLabel: "ပစ္စည်းလက်ကျန် အခြေအနေ *",
    imageURLLabel: "နဖူးစည်းဓာတ်ပုံ တင်သွင်းရန် *",
    itemDescLabel: "အသေးစိတ်ဖော်ပြချက် *",
    saveListingBtn: "လမ်းညွှန်စာရင်းကို သိမ်းဆည်းရန်",
    cancelEditBtn: "ပြင်ဆင်မှုကို ပယ်ဖျက်ရန်",
    activeListings: "လက်ရှိလမ်းညွှန်စာရင်းများ",
    categoryCol: "ကဏ္ဍ",
    priceCol: "ဈေးနှုန်း",
    detailsCol: "အသေးစိတ်",
    actionsCol: "လုပ်ဆောင်ချက်များ",
    noListingsFound: "မည်သည့်စာရင်းမျှ မရှိသေးပါ။ သင်ကိုယ်တိုင် စိတ်ကြိုက်ထည့်သွင်းရန် အထက်တွင် အသစ်တစ်ခု ဖန်တီးပါ!",
    deleteConfirm: "ဤစာရင်းကို ဖျက်ရန် သေချာပါသလား။",
    
    // Checkout Modal
    secureMyanmarGateway: "လုံခြုံစိတ်ချရသော မြန်မာ့ငွေပေးချေမှုစနစ်",
    bookingTitle: "စာရင်းပေးသွင်းရန် - {title}",
    cartCheckoutTitle: "ခြင်းတောင်းထဲမှပစ္စည်းများ ငွေရှင်းရန်",
    originalPrice: "မူရင်းဈေးနှုန်း -",
    simulatePromoCodes: "ပရိုမိုးရှင်းကုဒ်များ စမ်းသုံးရန်",
    unlockText: "{value} လျှော့စျေးရယူရန်",
    removeCode: "ကုဒ်ဖယ်ရှားရန်",
    codeAppliedSave: "✓ ကုဒ်အောင်မြင်စွာ အသုံးပြုပြီးပါပြီ။ သင် {amount} Ks သက်သာခွင့်ရရှိသည်။",
    clientDetailsHeader: "၁။ ဝယ်ယူသူ အချက်အလက်များ",
    fullNameLabel: "အမည်အပြည့်အစုံ *",
    myanmarPhoneLabel: "မြန်မာဖုန်းနံပါတ် *",
    choosePaymentSystem: "၂။ ငွေပေးချေမှုစနစ် ရွေးချယ်ရန်",
    kpayDesc: "တိုက်ရိုက်လွှဲပြောင်းရန် လမ်းညွှန်မှု",
    waveDesc: "WavePay အကောင့် OTP လုံခြုံရေးစနစ်",
    subtotalAmount: "ပစ္စည်းစုစုပေါင်း တန်ဖိုး",
    promoDiscount: "ပရိုမိုးရှင်းကူပွန် လျှော့စျေး ({code})",
    networkFee: "ကွန်ရက် ဝန်ဆောင်ခ",
    totalDue: "ပေးချေရမည့် စုစုပေါင်းငွေ",
    redirectionNotice: "လွှဲပြောင်းခြင်းဆိုင်ရာ အသိပေးချက် -",
    redirectionNoticeDesc: "ငွေပေးချေမည်ကို နှိပ်ပါက လူကြီးမင်းရွေးချယ်ထားသော ဘဏ်အက်ပ် (KBZPay/WavePay) သို့ လုံခြုံစိတ်ချစွာ လွှဲပြောင်းခြင်းကို သရုပ်ပြလုပ်ဆောင်မည် ဖြစ်သည်။",
    confirmPaymentBtn: "ငွေပေးချေမှုကို အတည်ပြုပြီး ပြီးမြောက်ရန်",
    cancelReturnBtn: "ပယ်ဖျက်ပြီး ပြန်သွားရန်",
    fillAllFieldsToast: "ကျေးဇူးပြု၍ လိုအပ်သော အချက်အလက်များ ဖြည့်စွက်ပါ",
    validPhoneToast: "ကျေးဇူးပြု၍ မှန်ကန်သော မြန်မာဖုန်းနံပါတ်တစ်ခု ထည့်သွင်းပေးပါ",
    
    // Checkout Success
    transactionSuccessful: "🎉 ငွေပေးချေမှု အောင်မြင်ပါသည်!",
    simulationCompleted: "KPay / WavePay သရုပ်ပြမှု ပြီးမြောက်ပါပြီ",
    successReceiptDesc: "လူကြီးမင်း၏ ဝယ်ယူမှုနှင့် ပြေစာကို ကျွန်ုပ်တို့၏ ဆိုင်ရှင်များထံ အောင်မြင်စွာ မှတ်ပုံတင်ပြီးပါပြီ။ အောက်ပါတို့မှာ တရားဝင် သရုပ်ပြလက်မှတ်ပြေစာ ဖြစ်ပါသည် -",
    receiptId: "ဒစ်ဂျစ်တယ် ပြေစာ ID -",
    itemsPurchased: "ဝယ်ယူထားသော ပစ္စည်းများ -",
    paymentSettled: "ပေးချေပြီး စုစုပေါင်းငွေ -",
    methodOfPayment: "ငွေပေးချေမှုစနစ် -",
    customerPhone: "ဝယ်ယူသူ ဖုန်းနံပါတ် -",
    authorizedStamp: "ခွင့်ပြုပြီး ကုန်သည်တံဆိပ်တုံး",
    verifiedSecurity: "အတည်ပြုပြီး လုံခြုံရေး",
    closeReturnBtn: "ပိတ်ပြီး လမ်းညွှန်စာမျက်နှာသို့ပြန်သွားရန်",
    
    // Vendor Partner Registration Modal
    registerMegaPartner: "🚀 MEGA ပါတနာအဖြစ် မှတ်ပုံတင်ရန်",
    joinLeadingDirectory: "မြန်မာ့ထိပ်တန်း ဒစ်ဂျစ်တယ်လမ်းညွှန်တွင် ပူးပေါင်းပါဝင်ပါ",
    registerPartnerDesc: "စစ်ဆေးပြီးသား ဆိုင်ရှင်တံဆိပ် ရရှိရန် အောက်ပါ မှတ်ပုံတင်မှု အချက်အလက်များကို ဖြည့်စွက်ပါ။ ကျွန်ုပ်တို့အဖွဲ့မှ လူကြီးမင်း၏ စမ်းသပ်ဆိုင်မျက်နှာစာ ပူးပေါင်းမှုကို စစ်ဆေးပြီး အတည်ပြုပေးပါမည်။",
    businessShopNameLabel: "စီးပွားရေးလုပ်ငန်း/ဆိုင်အမည် *",
    contactPersonLabel: "ဆက်သွယ်ရမည့်သူ အမည် *",
    primaryCategoryLabel: "အဓိကကဏ္ဍ *",
    baseCityLabel: "အခြေစိုက်ရာ မြို့ပြ *",
    businessBioLabel: "လုပ်ငန်းအကြောင်း အကျဉ်းချုပ်ဖော်ပြချက်",
    submitMerchantBtn: "ကုန်သည်လျှောက်လွှာ တင်သွင်းရန်",
    appSubmittedTitle: "လျှောက်လွှာတင်သွင်းပြီးပါပြီ!",
    appSubmittedDesc: "Mega ဒစ်ဂျစ်တယ်ကွန်ရက်သို့ ပူးပေါင်းရန် လျှောက်ထားပေးသည့်အတွက် ကျေးဇူးတင်ရှိပါသည်။ လူကြီးမင်း၏ လျှောက်လွှာကို အောက်ပါ ရည်ညွှန်း ID ဖြင့် မှတ်ပုံတင်ထားပါသည် -",
    complianceNotice: "ကျွန်ုပ်တို့၏ စစ်ဆေးရေးအဖွဲ့သည် လူကြီးမင်း၏စာရင်းများကို ၂၄ နာရီအတွင်း စစ်ဆေးပါမည်။ လူကြီးမင်း၏ သရုပ်ပြကုန်သည်အဆင့်မှာ ယခုအခါ -",
    pendingApproval: "အတည်ပြုရန် စောင့်ဆိုင်းဆဲ",
    
    // Shopping Cart Sidebar
    shoppingCart: "ဝယ်ယူမှု ခြင်းတောင်း",
    basketEmpty: "လူကြီးမင်း၏ခြင်းတောင်းမှာ အလွတ်ဖြစ်နေပါသည်",
    basketEmptyDesc: "ခြင်းတောင်း ဖြည့်ရန်အတွက် ကျွန်ုပ်တို့၏ ဆိုင်လမ်းညွှန်မှ သင်တန်းများ၊ လက်မှတ်များ သို့မဟုတ် ပြည်တွင်းဖြစ်ပစ္စည်းများကို ထည့်သွင်းပါ။",
    orderSummary: "အော်ဒါ အကျဉ်းချုပ်",
    clearCart: "ခြင်းတောင်းရှင်းရန်",
    secureCheckout: "လုံခြုံစိတ်ချစွာ ငွေရှင်းရန်",
    
    // Chatbox
    liveChatHub: "တိုက်ရိုက်စကားပြောခန်း",
    chatHubDesc: "Gemini AI သုံး စိစစ်ပြီး ပြည်တွင်းဆိုင်ရှင်များနှင့် တိုက်ရိုက်စကားပြောဆိုရန် အောက်မှ ဆိုင် သို့မဟုတ် ဆရာ/မ ချန်နယ်ကို ရွေးချယ်ပါ။",
    inquireAbout: "စူးစမ်းမေးမြန်းမှု -",
    isTyping: "{name} က စာရိုက်နေသည်...",
    chatInputPlaceholder: "မက်ဆေ့ခ်ျရိုက်ပါ (ဥပမာ - 'ဈေးနှုန်း'၊ 'နေရာ')...",
  }
};

export const ITEM_TRANSLATIONS: Record<Language, Record<string, {
  title: string;
  description: string;
  location?: string;
  instructor?: string;
  duration?: string;
  shopName?: string;
  merchantName?: string;
  stockStatus?: string;
  discountValue?: string;
  minSpend?: string;
  expiryDate?: string;
}>> = {
  en: {
    'evt-1': {
      title: 'Yangon Music Festival 2026',
      description: "Myanmar's biggest annual music gathering featuring top local artists, rock bands, and EDM DJs live under the stars.",
      location: "People's Park, Yangon"
    },
    'evt-2': {
      title: 'Neon Glow Club Night',
      description: 'Dance the night away in a neon wonderland. Free-flow glow sticks and signature mocktails for VIP ticket holders.',
      location: 'The Vibe Club, Kabar Aye Pagoda Rd, Yangon'
    },
    'evt-3': {
      title: 'Myanmar Film Premiere & Meetup',
      description: 'Exclusive screening of the latest award-winning Burmese indie drama, followed by an interactive Q&A session with the cast and director.',
      location: 'Junction City JCGV, Yangon'
    },
    'crs-1': {
      title: 'Digital Marketing Mastery (Burmese)',
      description: 'Master Facebook Ads, local SEO, copywriting, and TikTok algorithm strategy tailored directly for the Myanmar consumer demographic.',
      instructor: 'Daw Hla Hla Win (Ex-Telenor Lead)',
      duration: '8 Weeks (Saturdays, 2PM-5PM)'
    },
    'crs-2': {
      title: 'Practical Conversational English',
      description: 'Gain ultimate confidence speaking English for job interviews, formal business pitches, and general international workplaces.',
      instructor: 'Teacher Ronald Davies (MA, TESOL)',
      duration: '6 Weeks (Mon & Wed, 7PM-9PM)'
    },
    'crs-3': {
      title: 'AI for Business & Office Productivity',
      description: 'Learn to integrate ChatGPT, Midjourney, automation tools, and smart templates into your workflows to triple your speed.',
      instructor: 'Ko Nay Myo (AI Research Engineer)',
      duration: '4 Weeks (Sundays, 10AM-1PM)'
    },
    'deal-1': {
      title: 'KPay Instant 10% Cashback',
      merchantName: 'KBZPay Partners',
      discountValue: '10% Cashback',
      minSpend: '20,000 Ks',
      expiryDate: 'Nov 30, 2026',
      description: 'Enjoy instant cashback in your KBZPay wallet when booking any event or course through the Mega Directory.'
    },
    'deal-2': {
      title: 'Mega Academy Study Grant',
      merchantName: 'Mega Education',
      discountValue: '25,000 Ks OFF',
      minSpend: '80,000 Ks',
      expiryDate: 'Dec 15, 2026',
      description: 'A special student discount voucher to make professional vocational skills more accessible for young people in Myanmar.'
    },
    'deal-3': {
      title: 'Yangon Eats Monsoon Delivery',
      merchantName: 'Yangon Eats Delivery',
      discountValue: 'Free Delivery',
      minSpend: '15,000 Ks',
      expiryDate: 'Oct 31, 2026',
      description: 'Order food from any partner restaurant in Yangon with absolute zero delivery charges using this coupon.'
    },
    'shp-1': {
      title: 'Premium Shan Hills Organic Coffee (500g)',
      shopName: 'Ywangan Gold Coffee Co.',
      stockStatus: 'In Stock',
      description: 'Single-origin Arabica coffee beans grown ethically in Ywangan, Southern Shan State. Handpicked and expert medium-dark roasted.'
    },
    'shp-2': {
      title: 'Traditional Handcrafted Lotus Silk Scarf',
      shopName: 'Inle Traditional Lotus Weaving',
      stockStatus: 'Only 5 Left!',
      description: 'An elegant, highly breathable scarf woven from pure lotus flower stems harvested in Inle Lake. Authentic luxury heirloom craft.'
    },
    'shp-3': {
      title: 'Eco-Friendly Bamboo Desktop Organizer',
      shopName: 'Pyin Oo Lwin Bamboo EcoCrafts',
      stockStatus: 'In Stock',
      description: 'Keep your working space tidy and fresh with this minimalist desk organizer crafted from local, mature, cured bamboo poles.'
    }
  },
  my: {
    'evt-1': {
      title: 'ရန်ကုန်ဂီတပွဲတော် ၂၀၂၆',
      description: "ကြယ်ပွင့်များအောက်မှာ မြန်မာ့ထိပ်တန်းအနုပညာရှင်များ၊ ရော့ခ်တီးဝိုင်းများနှင့် EDM DJ များ ပါဝင်ဖျော်ဖြေမည့် အကြီးမားဆုံး နှစ်ပတ်လည် တေးဂီတပွဲတော်။",
      location: "ပြည်သူ့ရင်ပြင်၊ ရန်ကုန်မြို့"
    },
    'evt-2': {
      title: 'နီယွန်ရောင်စုံ ကလပ်ည',
      description: 'နီယွန်အလင်းတန်းများအလယ်တွင် စည်းချက်ကျကျ ကခုန်လိုက်ပါ။ VIP လက်မှတ်ဝယ်ယူသူများအတွက် အထူးနီယွန်လက်ပတ်များနှင့် Signature Mocktails များ အခမဲ့ပေးအပ်ပါမည်။',
      location: "The Vibe ကလပ်၊ ကမ္ဘာအေးဘုရားလမ်း၊ ရန်ကုန်မြို့"
    },
    'evt-3': {
      title: 'မြန်မာ့ရုပ်ရှင်အထူးပြပွဲနှင့် တွေ့ဆုံပွဲ',
      description: 'ဆုရမြန်မာ့ရုပ်ရှင်ဇာတ်ကားသစ်ကို အထူးကြည့်ရှုခြင်းနှင့် ဒါရိုက်တာ၊ သရုပ်ဆောင်များနှင့် ရင်းနှီးပွင့်လင်းစွာ ဆွေးနွေးမေးမြန်းနိုင်မည့် အခွင့်အရေး။',
      location: "JCGV Junction City၊ ရန်ကုန်မြို့"
    },
    'crs-1': {
      title: 'ဒစ်ဂျစ်တယ်မာကတ်တင်း ကျွမ်းကျင်မှုသင်တန်း',
      description: 'မြန်မာနိုင်ငံ၏ လူဦးရေနှင့် စျေးကွက်အခြေအနေနှင့် အကိုက်ညီဆုံးဖြစ်မည့် Facebook Ads၊ ပြည်တွင်း SEO၊ Copywriting နှင့် TikTok Strategy များကို အသေးစိတ် သင်ကြားပေးမည့်သင်တန်း။',
      instructor: 'ဒေါ်လှလှဝင်း (Telenor ခေါင်းဆောင်ဟောင်း)',
      duration: '၈ ပတ် (စနေနေ့တိုင်း၊ နေ့လယ် ၂ နာရီမှ ၅ နာရီ)'
    },
    'crs-2': {
      title: 'လက်တွေ့ပြောဆိုသုံးစွဲနိုင်မည့် အင်္ဂလိပ်စာသင်တန်း',
      description: 'အလုပ်အင်တာဗျူးများ၊ စီးပွားရေးဆွေးနွေးပွဲများနှင့် နိုင်ငံတကာလုပ်ငန်းခွင်များတွင် အင်္ဂလိပ်စကားကို ယုံကြည်မှုအပြည့်ဖြင့် ပြောဆိုနိုင်ရန် အထူးသင်တန်း။',
      instructor: 'ဆရာ ရော်နယ်ဒေးဗီးစ် (MA, TESOL)',
      duration: '၆ ပတ် (တနင်္လာနှင့် ဗုဒ္ဓဟူး၊ ည ၇ နာရီမှ ၉ နာရီ)'
    },
    'crs-3': {
      title: 'စီးပွားရေးနှင့် လုပ်ငန်းစွမ်းဆောင်ရည်မြှင့် AI သင်တန်း',
      description: 'လူကြီးမင်း၏ အလုပ်လုပ်နှုန်းကို သုံးဆပိုမိုမြန်ဆန်လာစေရန် ChatGPT၊ Midjourney နှင့် Automation tools များကို စနစ်တကျပေါင်းစပ်အသုံးပြုပုံ သင်တန်း။',
      instructor: 'ကိုနေမျိုး (AI သုတေသနအင်ဂျင်နီယာ)',
      duration: '၄ ပတ် (တနင်္ဂနွေနေ့တိုင်း၊ မနက် ၁၀ နာရီမှ နေ့လယ် ၁ နာရီ)'
    },
    'deal-1': {
      title: 'KPay Instant ၁၀% ပြန်အမ်းငွေ',
      merchantName: 'KBZPay မိတ်ဖက်များ',
      discountValue: '၁၀% ငွေပြန်အမ်းမည်',
      minSpend: '၂၀,၀၀၀ ကျပ်',
      expiryDate: 'နိုဝင်ဘာ ၃၀၊ ၂၀၂၆',
      description: 'Mega Directory မှတစ်ဆင့် ပွဲများ သို့မဟုတ် သင်တန်းများကို မှာယူရာတွင် လူကြီးမင်း၏ KBZPay ပိုက်ဆံအိတ်ထဲသို့ ချက်ချင်း ငွေပြန်အမ်းရယူပါ။'
    },
    'deal-2': {
      title: 'Mega အကယ်ဒမီ ပညာသင်ဆုအထောက်အပံ့',
      merchantName: 'Mega Education',
      discountValue: '၂၅,၀၀၀ ကျပ် လျှော့စျေး',
      minSpend: '၈၀,၀၀၀ ကျပ်',
      expiryDate: 'ဒီဇင်ဘာ ၁၅၊ ၂၀၂၆',
      description: 'မြန်မာလူငယ်များအတွက် သက်မွေးပညာရပ်များကို ပိုမိုလွယ်ကူစွာ လေ့လာနိုင်စေရန် အထူးကျောင်းသားပညာသင်ဆု ကူပွန်လက်မှတ်။'
    },
    'deal-3': {
      title: 'ရန်ကုန်စားသောက်ကုန် မိုးရာသီပို့ဆောင်ခအခမဲ့',
      merchantName: 'Yangon Eats Delivery',
      discountValue: 'အခမဲ့ ပို့ဆောင်ခ',
      minSpend: '၁၅,၀၀၀ ကျပ်',
      expiryDate: 'အောက်တိုဘာ ၃၁၊ ၂၀၂၆',
      description: 'ဤကူပွန်ကို အသုံးပြုပြီး ရန်ကုန်ရှိ မိတ်ဖက်စားသောက်ဆိုင်များအားလုံးမှ ပို့ဆောင်ခ လုံးဝမပေးရဘဲ အစားအစာများကို မှာယူလိုက်ပါ။'
    },
    'shp-1': {
      title: 'ရှမ်းကုန်းပြင်မြင့် အော်ဂဲနစ်ကော်ဖီစေ့ (၅ဝဝ ဂရမ်)',
      shopName: 'ရွာငံရွှေကော်ဖီ ကုမ္ပဏီ',
      stockStatus: 'ပစ္စည်းအသင့်ရှိသည်',
      description: 'တောင်ပိုင်းရှမ်းပြည်နယ်၊ ရွာငံမြို့တွင် စနစ်တကျစိုက်ပျိုးထားသော Single-origin Arabica ကော်ဖီစေ့စစ်စစ်။ လက်ဖြင့်ရွေးချယ်ပြီး အလယ်အလတ်အဆင့်လှော်ထားသည်။'
    },
    'shp-2': {
      title: 'အင်းလေးကြာချည် ဖဲလည်စည်းခြုံစောင်',
      shopName: 'အင်းလေးရိုးရာ ကြာချည်ရက်ကန်း',
      stockStatus: '၅ ထည်သာ ကျန်တော့သည်!',
      description: 'အင်းလေးကန်မှ ဆွတ်ခူးရရှိသော ကြာရိုးစစ်စစ်များမှ ရက်လုပ်ထားသော လေဝင်လေထွက်ကောင်းပြီး ကျက်သရေရှိလှသော ပဝါခြုံစောင်။ စစ်မှန်သော ရိုးရာလက်ရာ။'
    },
    'shp-3': {
      title: 'ဝါးဖြင့်ပြုလုပ်ထားသော စားပွဲတင် ပစ္စည်းတင်စင်',
      shopName: 'ပြင်ဦးလွင် ဝါးသဘာဝလက်မှုထည်',
      stockStatus: 'ပစ္စည်းအသင့်ရှိသည်',
      description: 'ဒေသထွက် ဝါးရင့်ဝါးချောများကို အသုံးပြုပြီး သဘာဝအတိုင်းလှပစွာ ပြုလုပ်ထားသော ရိုးရှင်းလှပသည့် စားပွဲတင်ပစ္စည်းထည့်စင်။'
    }
  }
};
