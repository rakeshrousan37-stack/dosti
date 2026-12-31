/* ============================================================
   DOSTI – Friend Treat | Pure Static Vanilla JavaScript
   Zero frameworks, zero Node.js, zero build dependencies.
   Directly uploadable to Hostinger public_html.
   ============================================================ */
(function () {
  'use strict';

  // ------------------------------------------------------------
  // 1. Constants & Storage Keys
  // ------------------------------------------------------------
  const VALIDITY_DAYS = 7;
  const STORAGE_KEYS = {
    coupons: 'dosti_static_coupons_v1',
    redemptions: 'dosti_static_redemptions_v1',
    customers: 'dosti_static_customers_v1',
    admin: 'dosti_static_admin_v1',
    testimonials: 'dosti_static_testimonials_v1',
    lang: 'dosti_static_lang_v1',
  };

  const ICONS = {
    check: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
    checkCircle: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>',
    clock: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    xCircle: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/></svg>',
    leaf: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>',
    coffee: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2v2"/><path d="M14 2v2"/><path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/><path d="M6 2v2"/></svg>',
    copy: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>',
    share: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/></svg>',
    download: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>',
    printer: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/></svg>',
    arrowRight: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',
    alert: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>',
  };

  // ------------------------------------------------------------
  // 2. Bilingual Dictionary (EN & BN)
  // ------------------------------------------------------------
  const COPY = {
    en: {
      nav: { home: 'Home', howItWorks: 'How It Works', myCoupon: 'My Coupon', admin: 'Admin', giftCup: 'Gift a Cup' },
      hero: {
        eyebrow: 'Friend Treat Campaign · DOSTI',
        headline: 'বন্ধুকে চা খাওয়াও, আনন্দ ছড়িয়ে দাও।',
        tagline: 'A LITTLE TREAT. A BIG SMILE.',
        desc: 'Buy one cup of tea at DOSTI and share a complimentary cup of spiced tea or freshly brewed coffee with a friend. Register your treat below to generate an instant QR coupon.',
        primaryCta: 'Create Friend Coupon',
        secondaryCta: 'Check Coupon Status',
        captionKicker: 'Buy One Tea · Gift One Free',
        captionTitle: 'Freshly brewed daily at DOSTI',
        steps: [
          { num: '01', label: 'Buy One Tea', detail: 'Enjoy your favorite cup of tea at DOSTI' },
          { num: '02', label: 'Register Friend', detail: 'Add your details & choose their drink' },
          { num: '03', label: 'Share QR Pass', detail: 'Send on WhatsApp or download card' },
          { num: '04', label: 'Sip Together', detail: 'Valid for 7 days at the tea counter' },
        ],
      },
      how: {
        title: 'Two drinks to gift, one simple promise',
        subtitle: 'Pick your friend’s favorite cup when creating their digital Friend Treat voucher.',
        teaTitle: 'One Free Tea',
        teaDesc: 'Slow-brewed Assam leaves simmered with green cardamom, fresh ginger, and velvety milk.',
        teaMeta: 'Complimentary Cup · Single Redemption',
        coffeeTitle: 'One Free Coffee',
        coffeeDesc: 'Freshly pulled espresso folded with silky steamed milk and warm roasted aroma.',
        coffeeMeta: 'Complimentary Cup · Single Redemption',
        choose: 'Choose',
        storyHeading: 'Brewed for quiet mornings and shared evenings',
        storyBody: 'At DOSTI, a cup of tea has always been an invitation to pause and catch up. Friend Treat turns every solo visit into a reason to bring someone along — because the best blends are shared.',
        storyDetails: [
          'Each qualifying purchase issues one unique digital coupon code.',
          'Coupons stay active for 7 days from the date of issue.',
          'One-time counter scan prevents duplicate redemptions.',
        ],
      },
      register: {
        title: 'Send a Friend Treat',
        subtitle: 'Fill in your details and your friend’s details after enjoying your cup of tea.',
        customerName: 'Your Full Name',
        customerNamePh: 'e.g. Rahim Uddin',
        customerPhone: 'Your Mobile Number',
        customerPhonePh: 'e.g. 01712345678',
        friendName: "Friend's Full Name",
        friendNamePh: 'e.g. Tanvir Ahmed',
        friendPhone: "Friend's Mobile Number",
        friendPhonePh: 'e.g. 01812345678',
        selectGift: 'Select Free Gift',
        giftTea: 'One Free Tea',
        giftCoffee: 'One Free Coffee',
        submit: 'Generate Coupon',
        privacyNote: 'Mobile numbers are stored locally in this browser for verification and never shown publicly.',
        purchaseConfirm: 'I have purchased a cup of tea at DOSTI.',
        historyTitle: 'View Past Coupons',
        historySubtitle: 'Already sent a treat? Enter your mobile number to view your past coupons.',
        historyPlaceholder: 'Your mobile number (e.g. 01712345678)',
        historyBtn: 'Find Past Coupons',
        historyEmpty: 'No past Friend Treat coupons were found for this mobile number.',
        historyShortcut: 'View past coupons for this number',
        historyCountSuffix: 'coupon(s) found',
        historyPrivacy: 'Phone numbers remain masked for privacy.',
        recentTitle: 'Created in this visit',
      },
      coupon: {
        title: 'Digital Gift Coupon',
        readyTitle: 'Your Friend Treat coupon is ready',
        subtitle: 'Present this QR pass at the DOSTI counter to claim your complimentary cup.',
        codeLabel: 'Coupon Code',
        fromLabel: 'Gifted By',
        toLabel: 'For Friend',
        giftLabel: 'Gift Drink',
        issuedLabel: 'Issued',
        expiresLabel: 'Expires',
        freeTea: 'One Free Tea',
        freeCoffee: 'One Free Coffee',
        statuses: { active: 'Active', redeemed: 'Redeemed', expired: 'Expired', cancelled: 'Cancelled' },
        shareWhatsApp: 'Share on WhatsApp',
        downloadPng: 'Download Image',
        printPdf: 'Print / PDF',
        copyCode: 'Copy Code',
        copied: 'Copied',
        createAnother: 'Gift Another Friend',
        expiryWarning: 'Expiring soon — redeem at the counter before expiry.',
        verifyHint: 'Single use only · Verified by shop staff',
      },
      lookup: {
        title: 'Check & Download Your Coupon',
        subtitle: 'Enter a unique DOSTI coupon code to view its live status, expiry date, or download the gift card again.',
        placeholder: 'Enter code, e.g. DS-8F2K-9M1A',
        button: 'Find Coupon',
        notFound: 'No coupon matched that code. Please double-check the characters and try again.',
        invalidFormat: 'Please enter a valid coupon code (format: DS-XXXX-XXXX).',
        privacyCaption: 'Phone numbers are masked on public lookup to protect customer privacy.',
      },
      modal: {
        historyTitle: 'Friend Treat Gift History',
        all: 'All',
        totalGifts: 'Total Gifts',
        teaCoffee: 'Tea / Coffee',
        openQr: 'Open QR Coupon',
        continueBtn: 'Continue Registration',
        emptyHint: 'Complete the registration form to generate your first Friend Treat coupon.',
        noMatch: 'No coupons match this status filter.',
        redeemedAt: 'Redeemed: ',
        cancelReason: 'Reason: ',
      },
      admin: {
        title: 'DOSTI Counter & Admin',
        setupTitle: 'First-Time Admin Setup',
        loginSubtitle: 'Sign in with your administrator credentials to verify coupons and view shop reports.',
        setupSubtitle: 'Create the initial administrator account stored locally in this browser.',
        fullName: 'Full Name',
        username: 'Username',
        password: 'Password',
        signIn: 'Sign In',
        createAdmin: 'Create Admin Account',
        logout: 'Log Out',
        staticNotice: 'Static mode: admin credentials and coupon records are stored locally in this browser.',
        latestCoupons: 'Latest Coupons',
        viewAll: 'View All',
        tabs: { overview: 'Overview', verify: 'Verify & Redeem', coupons: 'Coupons', customers: 'Customers', history: 'Redemptions', reports: 'Reports' },
        stats: {
          totalCoupons: 'Total Coupons',
          activeCoupons: 'Active Coupons',
          redeemedCoupons: 'Redeemed',
          expiredCoupons: 'Expired',
          totalCustomers: 'Total Customers',
          teaGifts: 'Free Tea Gifts',
          coffeeGifts: 'Free Coffee Gifts',
          expiringSoon: 'Expiring in 3 Days',
        },
        verify: {
          title: 'Coupon Verification & Redemption',
          subtitle: 'Enter a coupon code to inspect validity and redeem one complimentary cup at the counter.',
          manualPlaceholder: 'e.g. DS-XXXX-XXXX',
          checkBtn: 'Verify Code',
          redeemBtn: 'Confirm & Redeem Coupon',
          cancelBtn: 'Cancel Coupon',
          redeemSuccess: 'Coupon successfully redeemed. One complimentary cup approved.',
          alreadyRedeemed: 'This coupon has already been redeemed.',
          expiredMsg: 'This coupon has expired and can no longer be redeemed.',
          cancelledMsg: 'This coupon was cancelled by an administrator.',
          notesLabel: 'Counter Note (optional)',
          notesPh: 'e.g. Served hot at counter 1',
          emptyHint: 'Enter a coupon code on the left to verify validity and redeem at the counter.',
        },
        table: {
          code: 'Code',
          customer: 'Customer',
          friend: 'Friend',
          gift: 'Gift',
          status: 'Status',
          issued: 'Issued',
          expires: 'Expires',
          actions: 'Actions',
          searchPh: 'Search code, customer, or friend name...',
          allStatuses: 'All Statuses',
          allGifts: 'All Gifts',
          exportCsv: 'Export CSV',
          view: 'View',
          empty: 'No matching coupon records yet.',
        },
        reports: {
          analyticsTitle: 'Redemption Activity & Peak Hours',
          analyticsSubtitleDaily: 'Redemptions by hour of day, split by drink type.',
          analyticsSubtitleWeekly: 'Redemption trend comparing Tea vs Coffee gifts.',
          dailyToggle: 'Daily',
          weeklyToggle: 'Weekly',
          scopeAllTime: 'All Days',
          scopeToday: 'Today',
          scope7Days: 'Last 7 Days',
          scope8Weeks: 'Last 8 Weeks',
          peakHourLabel: 'Peak Hour',
          busiestDayLabel: 'Busiest Day',
          busiestWeekLabel: 'Busiest Week',
          windowTotalLabel: 'Total Redeemed',
          topDrinkLabel: 'Top Drink',
          popularGiftsTitle: 'Popular Gift Types',
          popularGiftsRedeemed: 'Redeemed',
          popularGiftsIssued: 'All Issued',
          teaSeries: 'Free Tea',
          coffeeSeries: 'Free Coffee',
          emptyRedemptions: 'No redemptions recorded for this period yet.',
          emptyGifts: 'No gift coupons recorded yet.',
          cupsSuffix: 'cups',
          tieLabel: 'Tie',
        },
      },
      testimonials: {
        eyebrow: 'Community Stories',
        title: 'Shared over a warm cup at DOSTI',
        subtitle: 'Read how regular tea lovers enjoyed gifting a free cup, or share your own Friend Treat moment.',
        formTitle: 'Share your experience',
        nameLabel: 'Your Name',
        namePh: 'e.g. Nadia Islam',
        drinkLabel: 'Favorite Treat',
        drinkTea: 'Tea',
        drinkCoffee: 'Coffee',
        ratingLabel: 'Your Rating',
        messageLabel: 'Your Story',
        messagePh: 'Tell us about sharing a Friend Treat cup with someone special...',
        submit: 'Post Your Story',
        success: 'Thank you for sharing your DOSTI moment!',
        emptyTitle: 'No stories yet',
        emptyBody: 'Be the first tea lover to share how you celebrated with a Friend Treat coupon.',
        storiesSuffix: 'story(ies)',
        nameError: 'Please enter your name (at least 2 characters).',
        messageError: 'Please share at least 10 characters about your experience.',
      },
      footer: {
        tagline: 'Buy one cup of tea, gift one cup to your friend.',
        rights: 'DOSTI Tea House. All rights reserved.',
      },
    },
    bn: {
      nav: { home: 'হোম', howItWorks: 'কীভাবে কাজ করে', myCoupon: 'আমার কুপন', admin: 'অ্যাডমিন', giftCup: 'চা উপহার দিন' },
      hero: {
        eyebrow: 'ফ্রেন্ড ট্রিট ক্যাম্পেইন · দোস্তি',
        headline: 'বন্ধুকে চা খাওয়াও, আনন্দ ছড়িয়ে দাও।',
        tagline: 'A LITTLE TREAT. A BIG SMILE.',
        desc: 'DOSTI-এ এক কাপ চা কিনলেই আপনার বন্ধুকে এক কাপ ফ্রি চা অথবা কফি উপহার দিন। নিচে তথ্য পূরণ করে সাথে সাথেই ডিজিটাল QR কুপন তৈরি করুন।',
        primaryCta: 'ফ্রেন্ড কুপন তৈরি করুন',
        secondaryCta: 'কুপন স্ট্যাটাস দেখুন',
        captionKicker: 'এক কাপ কিনুন · এক কাপ উপহার দিন',
        captionTitle: 'প্রতিটি কাপের সাথে একটি মিষ্টি হাসি',
        steps: [
          { num: '০১', label: 'এক কাপ চা কিনুন', detail: 'DOSTI-এ পছন্দের চা উপভোগ করুন' },
          { num: '০২', label: 'বন্ধুর তথ্য দিন', detail: 'নিজের ও বন্ধুর নাম ও মোবাইল লিখুন' },
          { num: '০৩', label: 'QR কুপন পাঠান', detail: 'হোয়াটসঅ্যাপে শেয়ার বা ডাউনলোড করুন' },
          { num: '০৪', label: 'একসাথে উপভোগ', detail: '৭ দিনের মধ্যে কাউন্টারে রিডিম করুন' },
        ],
      },
      how: {
        title: 'দুটি উপহার, একটি সহজ প্রতিশ্রুতি',
        subtitle: 'ডিজিটাল ফ্রেন্ড ট্রিট কুপন তৈরি করার সময় বন্ধুর পছন্দের পানীয়টি বেছে নিন।',
        teaTitle: 'এক কাপ ফ্রি চা',
        teaDesc: 'এলাচ, আদা ও খাঁটি দুধের সাথে ধীরে জ্বাল দেওয়া আসাম চায়ের সুবাস।',
        teaMeta: 'ফ্রি উপহার · একবার ব্যবহারযোগ্য',
        coffeeTitle: 'এক কাপ ফ্রি কফি',
        coffeeDesc: 'তাজা রোস্টেড কফি ও মসৃণ দুধের ফেনায় তৈরি সুস্বাদু কাপ।',
        coffeeMeta: 'ফ্রি উপহার · একবার ব্যবহারযোগ্য',
        choose: 'বেছে নিন',
        storyHeading: 'সকালের আড্ডা ও বিকেলের চায়ের জন্য',
        storyBody: 'DOSTI-এ এক কাপ চা মানেই একটু থেমে প্রিয়জনের সাথে গল্প করা। ফ্রেন্ড ট্রিট প্রতিটি ভিজিটকে বন্ধুত্বের আনন্দ ভাগ করে নেওয়ার সুযোগে বদলে দেয়।',
        storyDetails: [
          'প্রতিটি যোগ্য ক্রয়ের পর একটি ইউনিক ডিজিটাল কুপন কোড তৈরি হয়।',
          'কুপন ইস্যুর তারিখ থেকে ৭ দিন পর্যন্ত সক্রিয় থাকে।',
          'কাউন্টারে স্ক্যান করে একবারই রিডিম করা যায়।',
        ],
      },
      register: {
        title: 'বন্ধুকে ট্রিট পাঠান',
        subtitle: 'চা কেনার পর নিজের এবং আপনার বন্ধুর তথ্য দিয়ে কুপন তৈরি করুন।',
        customerName: 'আপনার নাম',
        customerNamePh: 'যেমন: রহিম উদ্দিন',
        customerPhone: 'আপনার মোবাইল নম্বর',
        customerPhonePh: 'যেমন: 01712345678',
        friendName: 'বন্ধুর নাম',
        friendNamePh: 'যেমন: তানভীর আহমেদ',
        friendPhone: 'বন্ধুর মোবাইল নম্বর',
        friendPhonePh: 'যেমন: 01812345678',
        selectGift: 'ফ্রি উপহার নির্বাচন করুন',
        giftTea: 'এক কাপ ফ্রি চা',
        giftCoffee: 'এক কাপ ফ্রি কফি',
        submit: 'কুপন তৈরি করুন',
        privacyNote: 'মোবাইল নম্বর যাচাইয়ের জন্য এই ব্রাউজারে সংরক্ষিত থাকে এবং প্রকাশ্যে দেখানো হয় না।',
        purchaseConfirm: 'আমি DOSTI থেকে এক কাপ চা ক্রয় করেছি।',
        historyTitle: 'আগের কুপনগুলো দেখুন',
        historySubtitle: 'আগেই ট্রিট পাঠিয়েছেন? আপনার মোবাইল নম্বর দিয়ে পুরোনো কুপনগুলো দেখুন।',
        historyPlaceholder: 'আপনার মোবাইল নম্বর (যেমন: 01712345678)',
        historyBtn: 'আগের কুপন খুঁজুন',
        historyEmpty: 'এই মোবাইল নম্বরে কোনো পুরোনো ফ্রেন্ড ট্রিট কুপন পাওয়া যায়নি।',
        historyShortcut: 'এই নম্বরের আগের কুপন দেখুন',
        historyCountSuffix: 'টি কুপন পাওয়া গেছে',
        historyPrivacy: 'গোপনীয়তা রক্ষার জন্য মোবাইল নম্বর আংশিক গোপন রাখা হয়।',
        recentTitle: 'এই ভিজিটে তৈরি কুপন',
      },
      coupon: {
        title: 'ডিজিটাল গিফট কুপন',
        readyTitle: 'আপনার ফ্রেন্ড ট্রিট কুপন প্রস্তুত!',
        subtitle: 'ফ্রি চা বা কফি পেতে DOSTI কাউন্টারে এই QR কুপনটি দেখান।',
        codeLabel: 'কুপন কোড',
        fromLabel: 'উপহারদাতা',
        toLabel: 'বন্ধুর নাম',
        giftLabel: 'উপহারের পানীয়',
        issuedLabel: 'তৈরির তারিখ',
        expiresLabel: 'মেয়াদ শেষ',
        freeTea: 'এক কাপ ফ্রি চা',
        freeCoffee: 'এক কাপ ফ্রি কফি',
        statuses: { active: 'সক্রিয়', redeemed: 'রিডিমড', expired: 'মেয়াদোত্তীর্ণ', cancelled: 'বাতিল' },
        shareWhatsApp: 'হোয়াটসঅ্যাপে শেয়ার',
        downloadPng: 'ছবি ডাউনলোড',
        printPdf: 'প্রিন্ট / PDF',
        copyCode: 'কোড কপি',
        copied: 'কপি হয়েছে',
        createAnother: 'আরেকজন বন্ধুকে পাঠান',
        expiryWarning: 'মেয়াদ শেষ হতে চলেছে — দ্রুত কাউন্টারে রিডিম করুন।',
        verifyHint: 'শুধুমাত্র একবার ব্যবহারযোগ্য · স্টাফ দ্বারা যাচাইকৃত',
      },
      lookup: {
        title: 'আপনার কুপন খুঁজুন ও ডাউনলোড করুন',
        subtitle: 'কুপন কোড লিখে বর্তমান স্ট্যাটাস, মেয়াদ দেখুন অথবা গিফট কার্ড পুনরায় ডাউনলোড করুন।',
        placeholder: 'কুপন কোড লিখুন, যেমন: DS-8F2K-9M1A',
        button: 'কুপন খুঁজুন',
        notFound: 'এই কোডে কোনো কুপন পাওয়া যায়নি। অনুগ্রহ করে কোডটি আবার যাচাই করুন।',
        invalidFormat: 'সঠিক কুপন কোড লিখুন (ফরম্যাট: DS-XXXX-XXXX)।',
        privacyCaption: 'গোপনীয়তা রক্ষার জন্য পাবলিক সার্চে মোবাইল নম্বর আংশিক গোপন রাখা হয়।',
      },
      modal: {
        historyTitle: 'আপনার ফ্রেন্ড ট্রিট ইতিহাস',
        all: 'সব',
        totalGifts: 'মোট উপহার',
        teaCoffee: 'চা / কফি',
        openQr: 'QR কুপন দেখুন',
        continueBtn: 'নতুন ট্রিট পাঠান',
        emptyHint: 'ফর্ম পূরণ করে আপনার প্রথম ফ্রেন্ড ট্রিট কুপন তৈরি করুন।',
        noMatch: 'এই স্ট্যাটাসে কোনো কুপন পাওয়া যায়নি।',
        redeemedAt: 'রিডিমের সময়: ',
        cancelReason: 'বাতিলের কারণ: ',
      },
      admin: {
        title: 'DOSTI কাউন্টার ও অ্যাডমিন',
        setupTitle: 'প্রথমবার অ্যাডমিন সেটআপ',
        loginSubtitle: 'কুপন যাচাই ও রিপোর্ট দেখতে অ্যাডমিন অ্যাকাউন্ট দিয়ে সাইন ইন করুন।',
        setupSubtitle: 'এই ব্রাউজারে সংরক্ষিত প্রথম অ্যাডমিন অ্যাকাউন্ট তৈরি করুন।',
        fullName: 'পূর্ণ নাম',
        username: 'ইউজারনেম',
        password: 'পাসওয়ার্ড',
        signIn: 'লগইন করুন',
        createAdmin: 'অ্যাডমিন তৈরি করুন',
        logout: 'লগআউট',
        staticNotice: 'স্ট্যাটিক মোড: অ্যাডমিন তথ্য ও কুপন রেকর্ড এই ব্রাউজারে সংরক্ষিত থাকে।',
        latestCoupons: 'সাম্প্রতিক কুপনসমূহ',
        viewAll: 'সব দেখুন',
        tabs: { overview: 'সারাংশ', verify: 'যাচাই ও রিডিম', coupons: 'কুপন তালিকা', customers: 'কাস্টমার', history: 'রিডিম হিস্টোরি', reports: 'রিপোর্ট' },
        stats: {
          totalCoupons: 'মোট কুপন',
          activeCoupons: 'সক্রিয় কুপন',
          redeemedCoupons: 'রিডিম হয়েছে',
          expiredCoupons: 'মেয়াদোত্তীর্ণ',
          totalCustomers: 'মোট কাস্টমার',
          teaGifts: 'ফ্রি চা উপহার',
          coffeeGifts: 'ফ্রি কফি উপহার',
          expiringSoon: '৩ দিনে মেয়াদ শেষ',
        },
        verify: {
          title: 'কুপন যাচাই ও রিডেম্পশন',
          subtitle: 'কুপন কোড লিখে যাচাই করুন এবং কাউন্টারে রিডিম করুন।',
          manualPlaceholder: 'যেমন: DS-XXXX-XXXX',
          checkBtn: 'যাচাই করুন',
          redeemBtn: 'রিডিম নিশ্চিত করুন',
          cancelBtn: 'কুপন বাতিল',
          redeemSuccess: 'কুপন সফলভাবে রিডিম হয়েছে। একটি ফ্রি কাপ অনুমোদিত।',
          alreadyRedeemed: 'এই কুপনটি ইতিমধ্যেই রিডিম করা হয়েছে।',
          expiredMsg: 'এই কুপনের মেয়াদ শেষ হয়ে গেছে।',
          cancelledMsg: 'এই কুপনটি অ্যাডমিন কর্তৃক বাতিল করা হয়েছে।',
          notesLabel: 'কাউন্টার নোট (ঐচ্ছিক)',
          notesPh: 'যেমন: কাউন্টার ১ থেকে গরম চা দেওয়া হয়েছে',
          emptyHint: 'যাচাই করতে বাম পাশে কুপন কোড লিখুন।',
        },
        table: {
          code: 'কোড',
          customer: 'কাস্টমার',
          friend: 'বন্ধু',
          gift: 'উপহার',
          status: 'স্ট্যাটাস',
          issued: 'ইস্যু',
          expires: 'মেয়াদ',
          actions: 'অ্যাকশন',
          searchPh: 'কোড, কাস্টমার বা বন্ধুর নাম খুঁজুন...',
          allStatuses: 'সব স্ট্যাটাস',
          allGifts: 'সব পানীয়',
          exportCsv: 'CSV ডাউনলোড',
          view: 'দেখুন',
          empty: 'কোনো কুপন পাওয়া যায়নি।',
        },
        reports: {
          analyticsTitle: 'রিডেম্পশন বিশ্লেষণ ও ব্যস্ত সময়',
          analyticsSubtitleDaily: 'দিনের কোন ঘণ্টায় সবচেয়ে বেশি চা বা কফি রিডিম হয়েছে।',
          analyticsSubtitleWeekly: 'চা ও কফি উপহারের সাপ্তাহিক ও দৈনিক রিডেম্পশন ট্রেন্ড।',
          dailyToggle: 'দৈনিক',
          weeklyToggle: 'সাপ্তাহিক',
          scopeAllTime: 'সব দিন',
          scopeToday: 'আজ',
          scope7Days: 'গত ৭ দিন',
          scope8Weeks: 'গত ৮ সপ্তাহ',
          peakHourLabel: 'ব্যস্ত সময়',
          busiestDayLabel: 'ব্যস্ত দিন',
          busiestWeekLabel: 'ব্যস্ত সপ্তাহ',
          windowTotalLabel: 'মোট রিডিম',
          topDrinkLabel: 'জনপ্রিয় পানীয়',
          popularGiftsTitle: 'জনপ্রিয় উপহারের ধরন',
          popularGiftsRedeemed: 'রিডিমড',
          popularGiftsIssued: 'মোট ইস্যু',
          teaSeries: 'ফ্রি চা',
          coffeeSeries: 'ফ্রি কফি',
          emptyRedemptions: 'এই সময়ের মধ্যে এখনো কোনো কুপন রিডিম হয়নি।',
          emptyGifts: 'এখনো কোনো গিফট কুপন তৈরি হয়নি।',
          cupsSuffix: 'কাপ',
          tieLabel: 'সমান',
        },
      },
      testimonials: {
        eyebrow: 'গ্রাহকদের অনুভূতি',
        title: 'এক কাপ চায়ের সাথে বন্ধুত্বের গল্প',
        subtitle: 'DOSTI-এর নিয়মিত চা-প্রেমীরা ফ্রেন্ড ট্রিট উপভোগ করে কী বলছেন পড়ুন, অথবা নিজের অভিজ্ঞতা শেয়ার করুন।',
        formTitle: 'আপনার অভিজ্ঞতা লিখুন',
        nameLabel: 'আপনার নাম',
        namePh: 'যেমন: নাদিয়া ইসলাম',
        drinkLabel: 'পছন্দের পানীয়',
        drinkTea: 'চা',
        drinkCoffee: 'কফি',
        ratingLabel: 'আপনার রেটিং',
        messageLabel: 'আপনার গল্প',
        messagePh: 'বন্ধুর সাথে ফ্রি চা বা কফি উপভোগের অভিজ্ঞতা লিখুন...',
        submit: 'গল্প পোস্ট করুন',
        success: 'আপনার সুন্দর অভিজ্ঞতা শেয়ার করার জন্য ধন্যবাদ!',
        emptyTitle: 'এখনো কোনো গল্প যোগ হয়নি',
        emptyBody: 'প্রথম চা-প্রেমী হিসেবে আপনার ফ্রেন্ড ট্রিট অভিজ্ঞতা শেয়ার করুন।',
        storiesSuffix: 'টি গল্প',
        nameError: 'অনুগ্রহ করে আপনার নাম লিখুন (কমপক্ষে ২ অক্ষর)।',
        messageError: 'অনুগ্রহ করে কমপক্ষে ১০ অক্ষরে আপনার অভিজ্ঞতা লিখুন।',
      },
      footer: {
        tagline: 'এক কাপ চা কিনুন, বন্ধুকে এক কাপ উপহার দিন।',
        rights: 'DOSTI টি হাউস। সর্বস্বত্ব সংরক্ষিত।',
      },
    },
  };

  // ------------------------------------------------------------
  // 3. App State
  // ------------------------------------------------------------
  const state = {
    lang: localStorage.getItem(STORAGE_KEYS.lang) === 'bn' ? 'bn' : 'en',
    view: 'home',
    selectedGift: 'tea',
    generatedCoupon: null,
    recentCoupons: [],
    modalFilter: 'all',
    modalPhone: '',
    modalCoupons: [],
    dismissedPhones: new Set(),
    adminSession: null, // strictly in-memory
    adminTab: 'overview',
    verifiedCode: null,
    chartMode: 'daily',
    dailyScope: 'all',
    weeklyScope: '7days',
    giftScope: 'redeemed',
    tDrink: 'tea',
    tRating: 5,
    tHover: 0,
  };

  // ------------------------------------------------------------
  // 4. Safe Utilities & Helpers
  // ------------------------------------------------------------
  function t(path) {
    const parts = path.split('.');
    let node = COPY[state.lang];
    for (let i = 0; i < parts.length; i++) {
      if (node == null) return path;
      node = node[parts[i]];
    }
    return node;
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function toAsciiDigits(val) {
    return String(val || '')
      .replace(/[০-৯]/g, (ch) => String(ch.charCodeAt(0) - 0x09e6))
      .replace(/\D/g, '');
  }

  function normalizePhone(raw) {
    const digits = toAsciiDigits(raw);
    if (digits.length === 13 && digits.startsWith('8801')) return digits.slice(2);
    return digits;
  }

  function isValidPhone(norm) {
    return /^01[3-9]\d{8}$/.test(norm) || (norm.length >= 10 && norm.length <= 15);
  }

  function maskPhone(phone) {
    const clean = String(phone || '').trim();
    if (clean.length <= 4) return '****';
    return '*'.repeat(Math.max(clean.length - 4, 4)) + clean.slice(-4);
  }

  function formatShortDate(iso) {
    try {
      return new Intl.DateTimeFormat(state.lang === 'bn' ? 'bn-BD' : 'en-US', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }).format(new Date(iso));
    } catch {
      return String(iso || '').slice(0, 10);
    }
  }

  function formatDateTime(iso) {
    try {
      return new Intl.DateTimeFormat(state.lang === 'bn' ? 'bn-BD' : 'en-US', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      }).format(new Date(iso));
    } catch {
      return String(iso || '').slice(0, 16);
    }
  }

  function daysUntilExpiry(iso) {
    return Math.ceil((new Date(iso).getTime() - Date.now()) / (24 * 60 * 60 * 1000));
  }

  function statusIcon(status) {
    if (status === 'active') return ICONS.checkCircle;
    if (status === 'redeemed') return ICONS.check;
    if (status === 'expired') return ICONS.clock;
    return ICONS.xCircle;
  }

  function renderStatusBadge(status) {
    const label = escapeHtml(t('coupon.statuses.' + status));
    return '<span class="status-inline status-' + status + '">' + statusIcon(status) + '<span>' + label + '</span></span>';
  }

  function buildWhatsAppUrl(coupon) {
    const drink = coupon.giftType === 'tea' ? t('coupon.freeTea') : t('coupon.freeCoffee');
    const msg =
      state.lang === 'bn'
        ? `DOSTI ফ্রেন্ড ট্রিট! ${coupon.customerName} আপনার জন্য ${drink} উপহার দিয়েছেন।\nকুপন কোড: ${coupon.code}\nমেয়াদ: ${formatShortDate(coupon.expiresAt)}\nকাউন্টারে কোডটি দেখিয়ে ফ্রি কাপ বুঝে নিন।`
        : `DOSTI Friend Treat! ${coupon.customerName} gifted you ${drink}.\nCoupon Code: ${coupon.code}\nValid until: ${formatShortDate(coupon.expiresAt)}\nShow this pass at the DOSTI counter to claim your cup.`;
    return 'https://wa.me/?text=' + encodeURIComponent(msg);
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function fallbackCopy(text) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      return true;
    } catch {
      return false;
    }
  }

  function sanitizeCsvCell(val) {
    const s = String(val == null ? '' : val).replace(/\r?\n/g, ' ');
    const safe = /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
    return /[",]/.test(safe) ? '"' + safe.replace(/"/g, '""') + '"' : safe;
  }

  // ------------------------------------------------------------
  // 5. LocalStorage Persistence Layer
  // ------------------------------------------------------------
  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeJson(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function expireOutdatedCoupons() {
    const coupons = readJson(STORAGE_KEYS.coupons, []);
    const now = Date.now();
    let changed = false;
    for (let i = 0; i < coupons.length; i++) {
      if (coupons[i].status === 'active' && new Date(coupons[i].expiresAt).getTime() <= now) {
        coupons[i].status = 'expired';
        changed = true;
      }
    }
    if (changed) writeJson(STORAGE_KEYS.coupons, coupons);
    return coupons;
  }

  function getCoupons() {
    return expireOutdatedCoupons();
  }

  function getRedemptions() {
    return readJson(STORAGE_KEYS.redemptions, []);
  }

  function getCustomers() {
    return readJson(STORAGE_KEYS.customers, []);
  }

  function generateCode(existing) {
    const alpha = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const used = new Set(existing.map((c) => c.code));
    for (let attempt = 0; attempt < 30; attempt++) {
      const bytes = new Uint8Array(8);
      if (window.crypto && window.crypto.getRandomValues) {
        window.crypto.getRandomValues(bytes);
      } else {
        for (let i = 0; i < 8; i++) bytes[i] = Math.floor(Math.random() * 256);
      }
      let s = '';
      for (let i = 0; i < 8; i++) s += alpha[bytes[i] % alpha.length];
      const code = 'DS-' + s.slice(0, 4) + '-' + s.slice(4, 8);
      if (!used.has(code)) return code;
    }
    return 'DS-' + String(Date.now()).slice(-4) + '-A1B2';
  }

  async function hashPassword(password, salt) {
    const payload = salt + ':' + password;
    if (window.crypto && window.crypto.subtle) {
      const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(payload));
      return Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
    // Lightweight fallback hash only for restricted file:// contexts without WebCrypto
    let h = 2166136261;
    for (let i = 0; i < payload.length; i++) {
      h ^= payload.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16).padStart(8, '0');
  }

  // ------------------------------------------------------------
  // 6. Pure-JS Scannable QR Code Generator (Version 2-M, 25x25)
  //    Zero external libraries or CDNs required!
  // ------------------------------------------------------------
  const QR_EXP = new Uint8Array(512);
  const QR_LOG = new Uint8Array(256);
  (function initGF256() {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      QR_EXP[i] = x;
      QR_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) QR_EXP[i] = QR_EXP[i - 255];
  })();

  function gfMul(a, b) {
    return a === 0 || b === 0 ? 0 : QR_EXP[QR_LOG[a] + QR_LOG[b]];
  }

  function rsGeneratorPoly(degree) {
    let poly = [1];
    for (let i = 0; i < degree; i++) {
      const next = new Array(poly.length + 1).fill(0);
      const factor = QR_EXP[i];
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsRemainder(data, ecLen) {
    const gen = rsGeneratorPoly(ecLen);
    const rem = new Uint8Array(data.length + ecLen);
    rem.set(data, 0);
    for (let i = 0; i < data.length; i++) {
      const coef = rem[i];
      if (coef !== 0) {
        for (let j = 0; j < gen.length; j++) {
          rem[i + j] ^= gfMul(gen[j], coef);
        }
      }
    }
    return rem.slice(data.length);
  }

  function encodeQrV2MBytes(text) {
    // Version 2-M: 28 data codewords, 16 EC codewords, byte capacity 26 bytes
    const bytes = new TextEncoder().encode(text).slice(0, 26);
    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
    };
    pushBits(0b0100, 4); // byte mode
    pushBits(bytes.length, 8);
    for (let i = 0; i < bytes.length; i++) pushBits(bytes[i], 8);
    const maxBits = 28 * 8;
    for (let i = 0; i < 4 && bits.length < maxBits; i++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);
    const data = [];
    for (let i = 0; i < bits.length; i += 8) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
      data.push(b);
    }
    const pads = [0xec, 0x11];
    let p = 0;
    while (data.length < 28) {
      data.push(pads[p % 2]);
      p++;
    }
    const ec = rsRemainder(new Uint8Array(data), 16);
    const full = new Uint8Array(44);
    full.set(data, 0);
    full.set(ec, 28);
    return full;
  }

  function buildQrMatrix(text) {
    const size = 25; // Version 2
    const grid = Array.from({ length: size }, () => new Int8Array(size).fill(-1));
    const isFunc = Array.from({ length: size }, () => new Uint8Array(size));

    const setMod = (r, c, val, fn) => {
      if (r < 0 || c < 0 || r >= size || c >= size) return;
      grid[r][c] = val ? 1 : 0;
      if (fn) isFunc[r][c] = 1;
    };

    const drawFinder = (r0, c0) => {
      for (let r = -1; r <= 7; r++) {
        for (let c = -1; c <= 7; c++) {
          const inBox = r >= 0 && r <= 6 && c >= 0 && c <= 6;
          const dark =
            inBox &&
            (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4));
          setMod(r0 + r, c0 + c, dark ? 1 : 0, true);
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    // Alignment pattern at (18, 18)
    for (let r = -2; r <= 2; r++) {
      for (let c = -2; c <= 2; c++) {
        const dark = Math.max(Math.abs(r), Math.abs(c)) !== 1;
        setMod(18 + r, 18 + c, dark ? 1 : 0, true);
      }
    }

    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      setMod(6, i, i % 2 === 0 ? 1 : 0, true);
      setMod(i, 6, i % 2 === 0 ? 1 : 0, true);
    }

    // Dark module
    setMod(size - 8, 8, 1, true);

    // Reserve format info bits
    for (let i = 0; i < 9; i++) {
      if (i !== 6) {
        isFunc[8][i] = 1;
        isFunc[i][8] = 1;
      }
    }
    for (let i = 0; i < 8; i++) {
      isFunc[8][size - 1 - i] = 1;
      isFunc[size - 1 - i][8] = 1;
    }

    // Place data codewords in zig-zag columns
    const cw = encodeQrV2MBytes(text);
    const totalBits = cw.length * 8;
    let bitIdx = 0;
    let upward = true;
    for (let col = size - 1; col >= 1; col -= 2) {
      if (col === 6) col--;
      for (let step = 0; step < size; step++) {
        const row = upward ? size - 1 - step : step;
        for (let dx = 0; dx < 2; dx++) {
          const c = col - dx;
          if (!isFunc[row][c]) {
            const bit = bitIdx < totalBits ? (cw[bitIdx >> 3] >>> (7 - (bitIdx & 7))) & 1 : 0;
            grid[row][c] = bit;
            bitIdx++;
          }
        }
      }
      upward = !upward;
    }

    const maskFn = (m, r, c) => {
      switch (m) {
        case 0: return (r + c) % 2 === 0;
        case 1: return r % 2 === 0;
        case 2: return c % 3 === 0;
        case 3: return (r + c) % 3 === 0;
        case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
        case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
        case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
        default: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
      }
    };

    const computeFormatBits = (mask) => {
      // EC Level M = 00
      const data5 = (0b00 << 3) | mask;
      let rem = data5 << 10;
      for (let i = 14; i >= 10; i--) {
        if ((rem >>> i) & 1) rem ^= 0x537 << (i - 10);
      }
      return ((data5 << 10) | rem) ^ 0x5412;
    };

    const applyFormat = (mat, mask) => {
      const fmt = computeFormatBits(mask);
      const getBit = (i) => (fmt >>> i) & 1;
      for (let i = 0; i <= 5; i++) mat[8][i] = getBit(i);
      mat[8][7] = getBit(6);
      mat[8][8] = getBit(7);
      mat[7][8] = getBit(8);
      for (let i = 9; i < 15; i++) mat[14 - i][8] = getBit(i);
      for (let i = 0; i < 8; i++) mat[8][size - 1 - i] = getBit(i);
      for (let i = 8; i < 15; i++) mat[size - 15 + i][8] = getBit(i);
      mat[size - 8][8] = 1;
    };

    const penalty = (mat) => {
      let score = 0;
      for (let r = 0; r < size; r++) {
        let run = 1;
        for (let c = 1; c < size; c++) {
          if (mat[r][c] === mat[r][c - 1]) {
            run++;
            if (run === 5) score += 3;
            else if (run > 5) score += 1;
          } else run = 1;
        }
      }
      for (let c = 0; c < size; c++) {
        let run = 1;
        for (let r = 1; r < size; r++) {
          if (mat[r][c] === mat[r - 1][c]) {
            run++;
            if (run === 5) score += 3;
            else if (run > 5) score += 1;
          } else run = 1;
        }
      }
      for (let r = 0; r < size - 1; r++) {
        for (let c = 0; c < size - 1; c++) {
          const v = mat[r][c];
          if (v === mat[r][c + 1] && v === mat[r + 1][c] && v === mat[r + 1][c + 1]) score += 3;
        }
      }
      return score;
    };

    let bestMat = null;
    let bestScore = Infinity;
    for (let m = 0; m < 8; m++) {
      const mat = grid.map((row) => new Int8Array(row));
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (!isFunc[r][c] && maskFn(m, r, c)) mat[r][c] ^= 1;
        }
      }
      applyFormat(mat, m);
      const sc = penalty(mat);
      if (sc < bestScore) {
        bestScore = sc;
        bestMat = mat;
      }
    }
    return bestMat;
  }

  function makeQrDataUrl(text) {
    const mat = buildQrMatrix(text);
    const size = mat.length;
    const quiet = 3;
    const scale = 8;
    const px = (size + quiet * 2) * scale;
    const canvas = document.createElement('canvas');
    canvas.width = px;
    canvas.height = px;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, px, px);
    ctx.fillStyle = '#1B3B2B';
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (mat[r][c] === 1) {
          ctx.fillRect((c + quiet) * scale, (r + quiet) * scale, scale, scale);
        }
      }
    }
    return canvas.toDataURL('image/png');
  }

  // ------------------------------------------------------------
  // 7. Canvas PNG Coupon Exporter
  // ------------------------------------------------------------
  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function loadImg(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  }

  async function downloadCouponPng(coupon) {
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    const width = 1080;
    const height = 600;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#EFE9DC';
    ctx.fillRect(0, 0, width, height);

    drawRoundedRect(ctx, 28, 28, width - 56, height - 56, 24);
    ctx.fillStyle = '#FBF9F4';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(27,59,43,0.16)';
    ctx.stroke();

    ctx.save();
    drawRoundedRect(ctx, 28, 28, 690, height - 56, 24);
    ctx.clip();
    ctx.fillStyle = '#1B3B2B';
    ctx.fillRect(28, 28, 690, 146);
    ctx.restore();

    ctx.save();
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(718, 52);
    ctx.lineTo(718, height - 52);
    ctx.strokeStyle = 'rgba(27,59,43,0.25)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#EFE9DC';
    ctx.beginPath();
    ctx.arc(718, 28, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(718, height - 28, 16, 0, Math.PI * 2);
    ctx.fill();

    let drawnLogo = false;
    try {
      const logoImg = await loadImg('./assets/logo.jpeg');
      const logoH = 76;
      const logoW = Math.round((logoImg.naturalWidth / Math.max(logoImg.naturalHeight, 1)) * logoH) || 114;
      const plateW = logoW + 24;
      const plateH = logoH + 12;
      drawRoundedRect(ctx, 64, 52, plateW, plateH, 14);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(223,196,125,0.5)';
      ctx.stroke();
      ctx.drawImage(logoImg, 76, 58, logoW, logoH);
      const tx = 64 + plateW + 24;
      ctx.fillStyle = '#DFC47D';
      ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('FRIEND TREAT · DIGITAL GIFT COUPON', tx, 88);
      ctx.fillStyle = 'rgba(251,249,244,0.88)';
      ctx.font = '400 19px "Hind Siliguri", "Plus Jakarta Sans", sans-serif';
      ctx.fillText('বন্ধুকে চা খাওয়াও, আনন্দ ছড়িয়ে দাও।', tx, 124);
      drawnLogo = true;
    } catch {
      drawnLogo = false;
    }
    if (!drawnLogo) {
      ctx.fillStyle = '#FBF9F4';
      ctx.font = '600 44px "Fraunces", Georgia, serif';
      ctx.fillText('DOSTI', 68, 120);
    }

    const drink = coupon.giftType === 'tea' ? t('coupon.freeTea') : t('coupon.freeCoffee');
    ctx.fillStyle = '#6B4423';
    ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(t('coupon.giftLabel').toUpperCase(), 68, 226);
    ctx.fillStyle = '#1D241E';
    ctx.font = '600 44px "Fraunces", "Hind Siliguri", Georgia, serif';
    ctx.fillText(drink, 68, 278);

    ctx.fillStyle = 'rgba(27,59,43,0.12)';
    ctx.fillRect(68, 306, 608, 1);

    ctx.fillStyle = '#5A6058';
    ctx.font = '500 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(t('coupon.fromLabel').toUpperCase(), 68, 344);
    ctx.fillText(t('coupon.toLabel').toUpperCase(), 370, 344);
    ctx.fillStyle = '#1D241E';
    ctx.font = '600 24px "Plus Jakarta Sans", "Hind Siliguri", sans-serif';
    ctx.fillText(coupon.customerName.slice(0, 22), 68, 378);
    ctx.fillText(coupon.friendName.slice(0, 22), 370, 378);

    ctx.fillStyle = '#5A6058';
    ctx.font = '500 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(t('coupon.issuedLabel').toUpperCase(), 68, 434);
    ctx.fillText(t('coupon.expiresLabel').toUpperCase(), 250, 434);
    ctx.fillText('STATUS', 432, 434);
    ctx.fillStyle = '#1D241E';
    ctx.font = '500 18px "Plus Jakarta Sans", "Hind Siliguri", sans-serif';
    ctx.fillText(formatShortDate(coupon.createdAt), 68, 466);
    ctx.fillText(formatShortDate(coupon.expiresAt), 250, 466);
    ctx.fillStyle = coupon.status === 'active' ? '#1B3B2B' : coupon.status === 'redeemed' ? '#6B4423' : '#9B2C2C';
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(coupon.status.toUpperCase(), 432, 466);

    ctx.fillStyle = '#5A6058';
    ctx.font = '400 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('A LITTLE TREAT. A BIG SMILE. · Single redemption at DOSTI counter.', 68, 530);

    // Right QR stub
    ctx.textAlign = 'center';
    ctx.fillStyle = '#6B4423';
    ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('SCAN AT COUNTER', 884, 96);

    try {
      const qrDataUrl = makeQrDataUrl('DOSTI:' + coupon.code);
      const qrImg = await loadImg(qrDataUrl);
      drawRoundedRect(ctx, 764, 118, 240, 240, 16);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = 'rgba(27,59,43,0.14)';
      ctx.stroke();
      ctx.drawImage(qrImg, 774, 128, 220, 220);
    } catch {
      // ignore
    }

    ctx.fillStyle = '#5A6058';
    ctx.font = '500 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('COUPON CODE', 884, 412);
    ctx.fillStyle = '#1B3B2B';
    ctx.font = '600 28px "IBM Plex Mono", monospace';
    ctx.fillText(coupon.code, 884, 452);
    ctx.fillStyle = '#C9A24B';
    ctx.fillRect(804, 474, 160, 2);
    ctx.fillStyle = '#5A6058';
    ctx.font = '400 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('DOSTI TEA HOUSE', 884, 514);

    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = 'DOSTI-' + coupon.code + '.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  // ------------------------------------------------------------
  // 8. Digital Coupon Card Renderer
  // ------------------------------------------------------------
  function renderCouponCard(mountEl, coupon, opts) {
    const showCreateAnother = Boolean(opts && opts.onCreateAnother);
    const qrUrl = makeQrDataUrl('DOSTI:' + coupon.code);
    const giftLabel = coupon.giftType === 'tea' ? t('coupon.freeTea') : t('coupon.freeCoffee');
    const giftIcon = coupon.giftType === 'tea' ? ICONS.leaf : ICONS.coffee;
    const daysLeft = daysUntilExpiry(coupon.expiresAt);
    const expiringSoon = coupon.status === 'active' && daysLeft > 0 && daysLeft <= 3;

    mountEl.innerHTML = `
      <div class="coupon-wrap animate-coupon-reveal">
        <div class="coupon-card">
          <div>
            <div class="coupon-header">
              <div class="gold-sweep-bar animate-gold-sweep" aria-hidden="true"></div>
              <div class="coupon-header-top">
                <div class="logo-plate"><img src="./assets/logo.jpeg" alt="DOSTI" /></div>
                <span class="coupon-campaign-label">FRIEND TREAT</span>
              </div>
              <p class="coupon-bn-line">বন্ধুকে চা খাওয়াও, আনন্দ ছড়িয়ে দাও।</p>
            </div>
            <div class="coupon-body">
              <div class="coupon-gift-row">
                <div>
                  <p style="font-size: 0.75rem; font-weight: 500; color: var(--tea);">${escapeHtml(t('coupon.giftLabel'))}</p>
                  <div class="coupon-gift-title">
                    <span style="color: ${coupon.giftType === 'tea' ? 'var(--forest)' : 'var(--tea)'}; display: inline-flex;">${giftIcon}</span>
                    <span>${escapeHtml(giftLabel)}</span>
                  </div>
                </div>
                ${renderStatusBadge(coupon.status)}
              </div>
              <div class="coupon-dashed-line"></div>
              <div class="coupon-meta-grid">
                <div>
                  <p style="font-size: 0.75rem; color: var(--muted);">${escapeHtml(t('coupon.fromLabel'))}</p>
                  <p style="font-weight: 600; margin-top: 2px;">${escapeHtml(coupon.customerName)}</p>
                  <p class="font-mono tabular-nums" style="font-size: 0.75rem; color: var(--muted);">${escapeHtml(maskPhone(coupon.customerPhone))}</p>
                </div>
                <div>
                  <p style="font-size: 0.75rem; color: var(--muted);">${escapeHtml(t('coupon.toLabel'))}</p>
                  <p style="font-weight: 600; margin-top: 2px;">${escapeHtml(coupon.friendName)}</p>
                  <p class="font-mono tabular-nums" style="font-size: 0.75rem; color: var(--muted);">${escapeHtml(maskPhone(coupon.friendPhone))}</p>
                </div>
                <div>
                  <p style="font-size: 0.75rem; color: var(--muted);">${escapeHtml(t('coupon.issuedLabel'))}</p>
                  <p class="tabular-nums" style="font-weight: 500; margin-top: 2px;">${escapeHtml(formatShortDate(coupon.createdAt))}</p>
                </div>
                <div>
                  <p style="font-size: 0.75rem; color: var(--muted);">${escapeHtml(t('coupon.expiresLabel'))}</p>
                  <p class="tabular-nums" style="font-weight: 500; margin-top: 2px;">${escapeHtml(formatShortDate(coupon.expiresAt))}</p>
                </div>
              </div>
              ${
                expiringSoon
                  ? `<div class="alert alert-warn" style="font-size: 0.78rem; padding: 10px 12px;">${ICONS.alert}<span>${escapeHtml(t('coupon.expiryWarning'))} (${daysLeft}d)</span></div>`
                  : ''
              }
              <p style="font-size: 0.75rem; color: var(--muted);">${escapeHtml(t('coupon.verifyHint'))}</p>
            </div>
          </div>

          <div class="coupon-stub">
            <div class="qr-frame">
              <img src="${qrUrl}" alt="QR code for ${escapeHtml(coupon.code)}" />
            </div>
            <div>
              <p style="font-size: 0.75rem; color: var(--muted);">${escapeHtml(t('coupon.codeLabel'))}</p>
              <button type="button" class="copy-code-btn" data-copy-code="${escapeHtml(coupon.code)}" title="${escapeHtml(t('coupon.copyCode'))}">
                <span class="tabular-nums">${escapeHtml(coupon.code)}</span>
                ${ICONS.copy}
              </button>
              <p class="copy-feedback hidden" style="font-size: 0.75rem; font-weight: 600; color: var(--forest); margin-top: 2px;">${escapeHtml(t('coupon.copied'))}</p>
            </div>
          </div>
        </div>

        <div class="coupon-actions">
          <div class="coupon-actions-left">
            <a href="${escapeHtml(buildWhatsAppUrl(coupon))}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">
              ${ICONS.share}<span>${escapeHtml(t('coupon.shareWhatsApp'))}</span>
            </a>
            <button type="button" class="btn btn-paper btn-sm" data-download-png="${escapeHtml(coupon.code)}">
              ${ICONS.download}<span>${escapeHtml(t('coupon.downloadPng'))}</span>
            </button>
            <button type="button" class="btn btn-paper btn-sm" data-print-coupon="1">
              ${ICONS.printer}<span>${escapeHtml(t('coupon.printPdf'))}</span>
            </button>
          </div>
          ${
            showCreateAnother
              ? `<button type="button" class="btn-text-link" data-create-another="1">${escapeHtml(t('coupon.createAnother'))}</button>`
              : ''
          }
        </div>
      </div>
    `;

    const copyBtn = mountEl.querySelector('[data-copy-code]');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        copyText(coupon.code).then(() => {
          const fb = mountEl.querySelector('.copy-feedback');
          if (fb) {
            fb.classList.remove('hidden');
            setTimeout(() => fb.classList.add('hidden'), 1800);
          }
        });
      });
    }

    const dlBtn = mountEl.querySelector('[data-download-png]');
    if (dlBtn) {
      dlBtn.addEventListener('click', () => {
        dlBtn.disabled = true;
        downloadCouponPng(coupon).finally(() => {
          dlBtn.disabled = false;
        });
      });
    }

    const printBtn = mountEl.querySelector('[data-print-coupon]');
    if (printBtn) {
      printBtn.addEventListener('click', () => window.print());
    }

    const anotherBtn = mountEl.querySelector('[data-create-another]');
    if (anotherBtn && opts && opts.onCreateAnother) {
      anotherBtn.addEventListener('click', opts.onCreateAnother);
    }
  }

  // ------------------------------------------------------------
  // 9. Translations & Static Copy Sync
  // ------------------------------------------------------------
  function applyTranslations() {
    document.documentElement.lang = state.lang === 'bn' ? 'bn' : 'en';

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const val = t(el.getAttribute('data-i18n'));
      if (typeof val === 'string') el.textContent = val;
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const val = t(el.getAttribute('data-i18n-placeholder'));
      if (typeof val === 'string') el.setAttribute('placeholder', val);
    });

    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-lang') === state.lang);
    });

    const year = new Date().getFullYear();
    const copyEl = document.getElementById('footerCopyright');
    if (copyEl) copyEl.textContent = `© ${year} ${t('footer.rights')}`;

    renderStepsStrip();
    renderStoryList();
    renderRecentSessionList();
    renderTestimonials();

    if (state.generatedCoupon) {
      renderCouponCard(document.getElementById('generatedCouponMount'), state.generatedCoupon, {
        onCreateAnother: () => {
          state.generatedCoupon = null;
          syncRegisterView();
        },
      });
    }

    if (state.view === 'admin') renderAdmin();
    if (!document.getElementById('pastHistoryModal').classList.contains('hidden')) {
      renderHistoryModal();
    }
  }

  function renderStepsStrip() {
    const el = document.getElementById('stepsStrip');
    if (!el) return;
    const steps = t('hero.steps');
    el.innerHTML = steps
      .map(
        (s, i) => `
      <div class="step-item animate-settle stagger-${i + 1}">
        <p class="step-num">${escapeHtml(s.num)}</p>
        <h3 class="step-title">${escapeHtml(s.label)}</h3>
        <p class="step-detail">${escapeHtml(s.detail)}</p>
      </div>`
      )
      .join('');
  }

  function renderStoryList() {
    const el = document.getElementById('storyList');
    if (!el) return;
    el.innerHTML = t('how.storyDetails')
      .map((line) => `<li><span class="story-check">${ICONS.check}</span><span>${escapeHtml(line)}</span></li>`)
      .join('');
  }

  function renderRecentSessionList() {
    const wrap = document.getElementById('recentSessionWrap');
    const list = document.getElementById('recentSessionList');
    if (!wrap || !list) return;
    if (state.recentCoupons.length === 0) {
      wrap.classList.add('hidden');
      return;
    }
    wrap.classList.remove('hidden');
    list.innerHTML = state.recentCoupons
      .slice(0, 3)
      .map(
        (c) => `
      <button type="button" class="recent-row-btn" data-open-coupon="${escapeHtml(c.code)}">
        <div>
          <p class="font-mono tabular-nums" style="font-size: 0.85rem; font-weight: 600; color: var(--forest);">${escapeHtml(c.code)}</p>
          <p style="font-size: 0.75rem; color: var(--muted);">${escapeHtml(c.friendName)} · ${escapeHtml(c.giftType === 'tea' ? t('coupon.freeTea') : t('coupon.freeCoffee'))}</p>
        </div>
        ${ICONS.arrowRight}
      </button>`
      )
      .join('');

    list.querySelectorAll('[data-open-coupon]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const code = btn.getAttribute('data-open-coupon');
        const found = getCoupons().find((c) => c.code === code) || state.recentCoupons.find((c) => c.code === code);
        if (found) {
          state.generatedCoupon = found;
          syncRegisterView();
          document.getElementById('register').scrollIntoView({ behavior: 'smooth' });
        }
      });
    });
  }

  function syncGiftToggleUI() {
    document.querySelectorAll('[data-gift-btn]').forEach((btn) => {
      const g = btn.getAttribute('data-gift-btn');
      btn.classList.remove('is-tea-active', 'is-coffee-active');
      if (g === state.selectedGift) {
        btn.classList.add(g === 'tea' ? 'is-tea-active' : 'is-coffee-active');
      }
    });
  }

  function syncRegisterView() {
    const formView = document.getElementById('registerFormView');
    const couponView = document.getElementById('registerCouponView');
    if (state.generatedCoupon) {
      formView.classList.add('hidden');
      couponView.classList.remove('hidden');
      renderCouponCard(document.getElementById('generatedCouponMount'), state.generatedCoupon, {
        onCreateAnother: () => {
          state.generatedCoupon = null;
          syncRegisterView();
        },
      });
    } else {
      couponView.classList.add('hidden');
      formView.classList.remove('hidden');
      formView.classList.add('is-visible');
    }
  }

  // ------------------------------------------------------------
  // 10. Navigation & Scroll Reveals
  // ------------------------------------------------------------
  function navigate(view, sectionId) {
    state.view = view;
    document.getElementById('view-home').classList.toggle('hidden', view !== 'home');
    document.getElementById('view-lookup').classList.toggle('hidden', view !== 'lookup');
    document.getElementById('view-admin').classList.toggle('hidden', view !== 'admin');

    document.querySelectorAll('.desktop-nav .nav-link').forEach((btn) => {
      const bv = btn.getAttribute('data-nav');
      const sc = btn.getAttribute('data-scroll');
      btn.classList.toggle('is-active', bv === view && (!sc || sc === 'top'));
    });

    closeMobileMenu();

    if (view === 'admin') renderAdmin();

    if (view === 'home' && sectionId) {
      requestAnimationFrame(() => {
        if (sectionId === 'top') window.scrollTo({ top: 0, behavior: 'smooth' });
        else {
          const el = document.getElementById(sectionId);
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function closeMobileMenu() {
    const drawer = document.getElementById('mobileDrawer');
    const btn = document.getElementById('mobileMenuBtn');
    const icon = document.getElementById('mobileMenuIconPath');
    if (drawer) drawer.classList.add('hidden');
    if (btn) btn.setAttribute('aria-expanded', 'false');
    if (icon) icon.setAttribute('d', 'M4 7h16M4 12h16M4 17h16');
  }

  function initScrollReveals() {
    const nodes = document.querySelectorAll('[data-reveal]');
    if (!('IntersectionObserver' in window)) {
      nodes.forEach((n) => n.classList.add('is-visible'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -20px 0px' }
    );
    nodes.forEach((n) => io.observe(n));
  }

  // ------------------------------------------------------------
  // 11. Customer Registration & Returning History Modal
  // ------------------------------------------------------------
  function findCustomerCoupons(rawPhone) {
    const norm = normalizePhone(rawPhone);
    if (!isValidPhone(norm)) return { invalid: true, coupons: [] };
    const list = getCoupons()
      .filter((c) => c.customerPhone === norm)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return { invalid: false, coupons: list, norm };
  }

  function openHistoryModal(rawPhone, coupons) {
    state.modalPhone = rawPhone;
    state.modalCoupons = coupons;
    state.modalFilter = 'all';
    document.getElementById('pastHistoryModal').classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    renderHistoryModal();
  }

  function closeHistoryModal() {
    const key = normalizePhone(state.modalPhone);
    if (key.length >= 10) state.dismissedPhones.add(key);
    document.getElementById('pastHistoryModal').classList.add('hidden');
    document.body.style.overflow = '';
  }

  function renderHistoryModal() {
    const list = state.modalCoupons;
    const masked = list[0] ? maskPhone(list[0].customerPhone) : maskPhone(state.modalPhone);
    document.getElementById('modalPhoneLabel').textContent = 'DOSTI · ' + masked;

    const kpiStrip = document.getElementById('modalKpiStrip');
    const filterRow = document.getElementById('modalFilterRow');
    const body = document.getElementById('modalHistoryBody');

    const counts = { total: list.length, active: 0, redeemed: 0, expired: 0, cancelled: 0, tea: 0, coffee: 0 };
    list.forEach((c) => {
      counts[c.status] = (counts[c.status] || 0) + 1;
      if (c.giftType === 'tea') counts.tea++;
      else counts.coffee++;
    });

    if (list.length > 0) {
      kpiStrip.classList.remove('hidden');
      filterRow.classList.remove('hidden');
      kpiStrip.innerHTML = `
        <div><p style="font-size:0.72rem;color:var(--muted);">${escapeHtml(t('modal.totalGifts'))}</p><p class="modal-kpi-num">${counts.total}</p></div>
        <div><p style="font-size:0.72rem;color:var(--muted);">${escapeHtml(t('coupon.statuses.active'))}</p><p class="modal-kpi-num">${counts.active}</p></div>
        <div><p style="font-size:0.72rem;color:var(--muted);">${escapeHtml(t('coupon.statuses.redeemed'))}</p><p class="modal-kpi-num" style="color:var(--tea);">${counts.redeemed}</p></div>
        <div><p style="font-size:0.72rem;color:var(--muted);">${escapeHtml(t('modal.teaCoffee'))}</p><p class="modal-kpi-num" style="color:var(--ink);">${counts.tea} / ${counts.coffee}</p></div>
      `;

      const tabs = [
        { id: 'all', label: t('modal.all'), n: counts.total },
        { id: 'active', label: t('coupon.statuses.active'), n: counts.active },
        { id: 'redeemed', label: t('coupon.statuses.redeemed'), n: counts.redeemed },
        { id: 'expired', label: t('coupon.statuses.expired'), n: counts.expired },
        { id: 'cancelled', label: t('coupon.statuses.cancelled'), n: counts.cancelled },
      ];
      filterRow.innerHTML = tabs
        .map(
          (tb) =>
            `<button type="button" class="filter-chip ${state.modalFilter === tb.id ? 'is-active' : ''}" data-modal-filter="${tb.id}"><span>${escapeHtml(tb.label)}</span><span class="tabular-nums">${tb.n}</span></button>`
        )
        .join('');
      filterRow.querySelectorAll('[data-modal-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.modalFilter = btn.getAttribute('data-modal-filter');
          renderHistoryModal();
        });
      });
    } else {
      kpiStrip.classList.add('hidden');
      filterRow.classList.add('hidden');
    }

    const filtered = state.modalFilter === 'all' ? list : list.filter((c) => c.status === state.modalFilter);
    if (list.length === 0) {
      body.innerHTML = `<div class="text-center" style="padding: 40px 16px;">
        <p style="font-weight: 600; color: var(--ink);">${escapeHtml(t('register.historyEmpty'))}</p>
        <p style="font-size: 0.8rem; color: var(--muted); margin-top: 6px;">${escapeHtml(t('modal.emptyHint'))}</p>
      </div>`;
      return;
    }
    if (filtered.length === 0) {
      body.innerHTML = `<p class="text-center" style="padding: 36px 16px; color: var(--muted); font-size: 0.875rem;">${escapeHtml(t('modal.noMatch'))}</p>`;
      return;
    }

    body.innerHTML = filtered
      .map((item) => {
        const drink = item.giftType === 'tea' ? t('coupon.freeTea') : t('coupon.freeCoffee');
        const daysLeft = daysUntilExpiry(item.expiresAt);
        const soon = item.status === 'active' && daysLeft > 0 && daysLeft <= 3;
        return `
        <article class="modal-coupon-card">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px;align-items:flex-start;">
            <div>
              <div style="display:flex;align-items:center;gap:8px;">
                <span class="font-mono tabular-nums" style="font-size:1rem;font-weight:600;color:var(--forest);">${escapeHtml(item.code)}</span>
                <button type="button" class="btn-text-link" data-modal-copy="${escapeHtml(item.code)}" style="color:var(--muted);text-decoration:none;display:inline-flex;" title="${escapeHtml(t('coupon.copyCode'))}">${ICONS.copy}</button>
              </div>
              <p style="font-size:0.78rem;color:var(--muted);margin-top:2px;">${escapeHtml(drink)}</p>
            </div>
            ${renderStatusBadge(item.status)}
          </div>
          <div class="modal-coupon-meta">
            <div><p style="color:var(--muted);">${escapeHtml(t('coupon.toLabel'))}</p><p style="font-weight:600;margin-top:2px;">${escapeHtml(item.friendName)}</p><p class="font-mono tabular-nums" style="color:var(--muted);">${escapeHtml(maskPhone(item.friendPhone))}</p></div>
            <div><p style="color:var(--muted);">${escapeHtml(t('coupon.issuedLabel'))}</p><p class="tabular-nums" style="margin-top:2px;">${escapeHtml(formatShortDate(item.createdAt))}</p></div>
            <div><p style="color:var(--muted);">${escapeHtml(t('coupon.expiresLabel'))}</p><p class="tabular-nums" style="margin-top:2px;">${escapeHtml(formatShortDate(item.expiresAt))}</p></div>
          </div>
          ${item.redeemedAt ? `<p style="font-size:0.76rem;color:var(--tea);">${escapeHtml(t('modal.redeemedAt'))}${escapeHtml(formatDateTime(item.redeemedAt))}</p>` : ''}
          ${item.cancelledReason ? `<p style="font-size:0.76rem;color:var(--danger);">${escapeHtml(t('modal.cancelReason'))}${escapeHtml(item.cancelledReason)}</p>` : ''}
          ${soon ? `<div class="alert alert-warn" style="font-size:0.76rem;padding:8px 10px;">${ICONS.alert}<span>${escapeHtml(t('coupon.expiryWarning'))} (${daysLeft}d)</span></div>` : ''}
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            <button type="button" class="btn btn-primary btn-sm" data-modal-open="${escapeHtml(item.code)}">
              <span>${escapeHtml(t('modal.openQr'))}</span>${ICONS.arrowRight}
            </button>
            ${
              item.status === 'active'
                ? `<a href="${escapeHtml(buildWhatsAppUrl(item))}" target="_blank" rel="noopener noreferrer" class="btn btn-paper btn-sm">${ICONS.share}<span>${escapeHtml(t('coupon.shareWhatsApp'))}</span></a>`
                : ''
            }
          </div>
        </article>`;
      })
      .join('');

    body.querySelectorAll('[data-modal-copy]').forEach((btn) => {
      btn.addEventListener('click', () => copyText(btn.getAttribute('data-modal-copy')));
    });

    body.querySelectorAll('[data-modal-open]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const code = btn.getAttribute('data-modal-open');
        const found = getCoupons().find((c) => c.code === code);
        if (found) {
          closeHistoryModal();
          state.generatedCoupon = found;
          syncRegisterView();
          document.getElementById('register').scrollIntoView({ behavior: 'smooth' });
        }
      });
    });
  }

  function renderInlineHistory(rawPhone) {
    const alertEl = document.getElementById('inlineHistoryAlert');
    const resultsEl = document.getElementById('inlineHistoryResults');
    alertEl.classList.add('hidden');
    resultsEl.classList.add('hidden');

    const res = findCustomerCoupons(rawPhone);
    if (res.invalid) {
      alertEl.className = 'alert alert-error';
      alertEl.innerHTML = ICONS.alert + `<span>${escapeHtml(state.lang === 'bn' ? 'অনুগ্রহ করে একটি সঠিক মোবাইল নম্বর লিখুন।' : 'Please enter a valid mobile number.')}</span>`;
      alertEl.classList.remove('hidden');
      return;
    }

    openHistoryModal(rawPhone, res.coupons);
    resultsEl.classList.remove('hidden');
    if (res.coupons.length === 0) {
      resultsEl.innerHTML = `<p style="font-size:0.78rem;color:var(--muted);background:rgba(239,233,220,0.65);padding:10px 12px;border-radius:10px;">${escapeHtml(t('register.historyEmpty'))}</p>`;
    } else {
      resultsEl.innerHTML =
        `<p style="font-size:0.76rem;color:var(--muted);margin-bottom:6px;"><strong style="color:var(--forest);">${res.coupons.length}</strong> ${escapeHtml(t('register.historyCountSuffix'))} · ${escapeHtml(t('register.historyPrivacy'))}</p>` +
        '<div class="history-list">' +
        res.coupons
          .map(
            (c) => `
          <button type="button" class="history-row-btn" data-inline-open="${escapeHtml(c.code)}">
            <div style="min-width:0;">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <span class="font-mono tabular-nums" style="font-size:0.85rem;font-weight:600;color:var(--forest);">${escapeHtml(c.code)}</span>
                ${renderStatusBadge(c.status)}
              </div>
              <p style="font-size:0.75rem;color:var(--muted);margin-top:2px;">${escapeHtml(c.friendName)} · ${escapeHtml(c.giftType === 'tea' ? t('coupon.freeTea') : t('coupon.freeCoffee'))} · ${escapeHtml(formatShortDate(c.createdAt))}</p>
            </div>
            ${ICONS.arrowRight}
          </button>`
          )
          .join('') +
        '</div>';
      resultsEl.querySelectorAll('[data-inline-open]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const found = getCoupons().find((c) => c.code === btn.getAttribute('data-inline-open'));
          if (found) {
            state.generatedCoupon = found;
            syncRegisterView();
            document.getElementById('register').scrollIntoView({ behavior: 'smooth' });
          }
        });
      });
    }
  }

  // ------------------------------------------------------------
  // 12. Admin Dashboard & Pure SVG Charts
  // ------------------------------------------------------------
  function computeStats() {
    const coupons = getCoupons();
    const redemptions = getRedemptions();
    const customers = getCustomers();
    const nowMs = Date.now();
    const soonMs = nowMs + 3 * 24 * 60 * 60 * 1000;

    let active = 0, redeemed = 0, expired = 0, cancelled = 0;
    let teaIssued = 0, coffeeIssued = 0, expiringSoon = 0;
    coupons.forEach((c) => {
      if (c.status === 'active') {
        active++;
        const exp = new Date(c.expiresAt).getTime();
        if (exp > nowMs && exp <= soonMs) expiringSoon++;
      } else if (c.status === 'redeemed') redeemed++;
      else if (c.status === 'expired') expired++;
      else if (c.status === 'cancelled') cancelled++;
      if (c.giftType === 'tea') teaIssued++;
      else coffeeIssued++;
    });

    const formatHour = (h) => (h === 0 ? '12 AM' : h < 12 ? h + ' AM' : h === 12 ? '12 PM' : h - 12 + ' PM');
    const localYmd = (d) =>
      d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const monNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    const hourlyAll = Array.from({ length: 24 }, (_, h) => ({ label: formatHour(h), tea: 0, coffee: 0, total: 0 }));
    const hourlyToday = Array.from({ length: 24 }, (_, h) => ({ label: formatHour(h), tea: 0, coffee: 0, total: 0 }));
    const todayKey = localYmd(new Date(nowMs));

    const last7 = new Map();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(nowMs - i * 86400000);
      last7.set(localYmd(d), { label: dayNames[d.getDay()] + ' ' + d.getDate(), tea: 0, coffee: 0, total: 0 });
    }

    const weekStart = (d) => {
      const copy = new Date(d.getFullYear(), d.getMonth(), d.getDate());
      copy.setDate(copy.getDate() - ((copy.getDay() + 6) % 7));
      return copy;
    };
    const weekly = new Map();
    const thisMon = weekStart(new Date(nowMs));
    for (let i = 7; i >= 0; i--) {
      const wk = new Date(thisMon.getFullYear(), thisMon.getMonth(), thisMon.getDate() - i * 7);
      weekly.set(localYmd(wk), { label: monNames[wk.getMonth()] + ' ' + wk.getDate(), tea: 0, coffee: 0, total: 0 });
    }

    let teaRedeemed = 0, coffeeRedeemed = 0;
    redemptions.forEach((rec) => {
      const isTea = rec.giftType === 'tea';
      if (isTea) teaRedeemed++;
      else coffeeRedeemed++;
      const d = new Date(rec.redeemedAt);
      if (isNaN(d.getTime())) return;
      const h = d.getHours();
      const ymd = localYmd(d);
      const bAll = hourlyAll[h];
      if (isTea) bAll.tea++; else bAll.coffee++;
      bAll.total++;
      if (ymd === todayKey) {
        const bTd = hourlyToday[h];
        if (isTea) bTd.tea++; else bTd.coffee++;
        bTd.total++;
      }
      const b7 = last7.get(ymd);
      if (b7) {
        if (isTea) b7.tea++; else b7.coffee++;
        b7.total++;
      }
      const wkKey = localYmd(weekStart(d));
      const bWk = weekly.get(wkKey);
      if (bWk) {
        if (isTea) bWk.tea++; else bWk.coffee++;
        bWk.total++;
      }
    });

    return {
      totalCoupons: coupons.length,
      active,
      redeemed,
      expired,
      cancelled,
      totalCustomers: customers.length,
      teaIssued,
      coffeeIssued,
      teaRedeemed,
      coffeeRedeemed,
      expiringSoon,
      hourlyAll,
      hourlyToday,
      last7: Array.from(last7.values()),
      weekly: Array.from(weekly.values()),
    };
  }

  function showChartTip(ev, html) {
    const tip = document.getElementById('chartTooltip');
    tip.innerHTML = html;
    tip.classList.remove('hidden');
    const pad = 12;
    let x = ev.clientX + pad;
    let y = ev.clientY - 12;
    const rect = tip.getBoundingClientRect();
    if (x + rect.width > window.innerWidth - 10) x = ev.clientX - rect.width - pad;
    if (y + rect.height > window.innerHeight - 10) y = window.innerHeight - rect.height - 10;
    tip.style.left = Math.max(8, x) + 'px';
    tip.style.top = Math.max(8, y) + 'px';
  }

  function hideChartTip() {
    document.getElementById('chartTooltip').classList.add('hidden');
  }

  function buildStackedBarSvg(series, isDaily) {
    const W = 680, H = 240;
    const padL = 34, padR = 12, padT = 14, padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const maxVal = Math.max(2, ...series.map((s) => s.total));
    const yMax = Math.ceil(maxVal);
    const step = plotW / series.length;
    const barW = Math.min(34, step * 0.68);

    let grid = '';
    const yTicks = yMax <= 4 ? yMax : 4;
    for (let i = 0; i <= yTicks; i++) {
      const val = Math.round((yMax / yTicks) * i);
      const y = padT + plotH - (val / yMax) * plotH;
      grid += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="rgba(27,59,43,0.09)" stroke-dasharray="3 3" />`;
      grid += `<text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="#5A6058">${val}</text>`;
    }

    let bars = '';
    series.forEach((p, idx) => {
      const cx = padL + step * idx + step / 2;
      const x = cx - barW / 2;
      const teaH = (p.tea / yMax) * plotH;
      const cofH = (p.coffee / yMax) * plotH;
      const teaY = padT + plotH - teaH;
      const cofY = teaY - cofH;
      const tipData = `${escapeHtml(p.label)}|${p.tea}|${p.coffee}|${p.total}`;

      bars += `<g class="svg-bar-group" data-tip="${tipData}" style="cursor:pointer;">`;
      bars += `<rect x="${padL + step * idx}" y="${padT}" width="${step}" height="${plotH}" fill="transparent" />`;
      if (p.tea > 0) {
        bars += `<rect x="${x}" y="${teaY}" width="${barW}" height="${teaH}" fill="#1B3B2B" rx="${p.coffee > 0 ? 0 : 3}" />`;
      }
      if (p.coffee > 0) {
        bars += `<rect x="${x}" y="${cofY}" width="${barW}" height="${cofH}" fill="#C9A24B" rx="3" />`;
      }
      bars += `</g>`;

      if (!isDaily || idx % 3 === 0) {
        bars += `<text x="${cx}" y="${H - 12}" text-anchor="middle" font-size="10.5" fill="#5A6058">${escapeHtml(p.label)}</text>`;
      }
    });

    return `<svg viewBox="0 0 ${W} ${H}" width="100%" style="max-height:260px;overflow:visible;" role="img" aria-label="Redemption activity chart">${grid}<line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="rgba(27,59,43,0.16)" />${bars}</svg>`;
  }

  function buildDonutSvg(teaCount, coffeeCount) {
    const total = teaCount + coffeeCount;
    const size = 184, r = 68, stroke = 26, cx = size / 2, cy = size / 2;
    const C = 2 * Math.PI * r;
    if (total === 0) {
      return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="rgba(27,59,43,0.1)" stroke-width="${stroke}" /></svg>`;
    }
    const teaLen = (teaCount / total) * C;
    const cofLen = (coffeeCount / total) * C;
    const gap = teaCount > 0 && coffeeCount > 0 ? 4 : 0;
    return `
      <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="transform:rotate(-90deg);" role="img" aria-label="Popular gift types chart">
        ${teaCount > 0 ? `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#1B3B2B" stroke-width="${stroke}" stroke-dasharray="${Math.max(0, teaLen - gap)} ${C}" stroke-dashoffset="0" />` : ''}
        ${coffeeCount > 0 ? `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#C9A24B" stroke-width="${stroke}" stroke-dasharray="${Math.max(0, cofLen - gap)} ${C}" stroke-dashoffset="${-teaLen}" />` : ''}
      </svg>`;
  }

  function renderAnalyticsInto(mountId, stats) {
    const mount = document.getElementById(mountId);
    if (!mount) return;
    const r = t('admin.reports');

    const series =
      state.chartMode === 'daily'
        ? state.dailyScope === 'today'
          ? stats.hourlyToday
          : stats.hourlyAll
        : state.weeklyScope === '7days'
          ? stats.last7
          : stats.weekly;

    let totalTea = 0, totalCoffee = 0, peakLabel = null, peakTotal = 0;
    series.forEach((p) => {
      totalTea += p.tea;
      totalCoffee += p.coffee;
      if (p.total > peakTotal) {
        peakTotal = p.total;
        peakLabel = p.label;
      }
    });
    const grand = totalTea + totalCoffee;
    const topDrink = grand === 0 ? '—' : totalTea === totalCoffee ? r.tieLabel : totalTea > totalCoffee ? r.teaSeries : r.coffeeSeries;
    const peakTitle = state.chartMode === 'daily' ? r.peakHourLabel : state.weeklyScope === '7days' ? r.busiestDayLabel : r.busiestWeekLabel;

    const gTea = state.giftScope === 'redeemed' ? stats.teaRedeemed : stats.teaIssued;
    const gCoffee = state.giftScope === 'redeemed' ? stats.coffeeRedeemed : stats.coffeeIssued;
    const gTotal = gTea + gCoffee;
    const gTeaPct = gTotal > 0 ? Math.round((gTea / gTotal) * 100) : 0;
    const gCofPct = gTotal > 0 ? 100 - gTeaPct : 0;

    mount.innerHTML = `
      <div class="analytics-grid">
        <div class="chart-card">
          <div class="chart-header">
            <div>
              <h2 style="font-size:1.2rem;font-weight:600;color:var(--forest);">${escapeHtml(r.analyticsTitle)}</h2>
              <p style="font-size:0.8rem;color:var(--muted);margin-top:2px;">${escapeHtml(state.chartMode === 'daily' ? r.analyticsSubtitleDaily : r.analyticsSubtitleWeekly)}</p>
            </div>
            <div class="lang-switch">
              <button type="button" class="lang-btn ${state.chartMode === 'daily' ? 'is-active' : ''}" data-chart-mode="daily">${escapeHtml(r.dailyToggle)}</button>
              <button type="button" class="lang-btn ${state.chartMode === 'weekly' ? 'is-active' : ''}" data-chart-mode="weekly">${escapeHtml(r.weeklyToggle)}</button>
            </div>
          </div>

          <div class="chart-subbar">
            ${
              state.chartMode === 'daily'
                ? `<div class="underline-tabs">
                     <button type="button" class="underline-tab ${state.dailyScope === 'all' ? 'is-active' : ''}" data-daily-scope="all">${escapeHtml(r.scopeAllTime)}</button>
                     <button type="button" class="underline-tab ${state.dailyScope === 'today' ? 'is-active' : ''}" data-daily-scope="today">${escapeHtml(r.scopeToday)}</button>
                   </div>`
                : `<div class="underline-tabs">
                     <button type="button" class="underline-tab ${state.weeklyScope === '7days' ? 'is-active' : ''}" data-weekly-scope="7days">${escapeHtml(r.scope7Days)}</button>
                     <button type="button" class="underline-tab ${state.weeklyScope === '8weeks' ? 'is-active' : ''}" data-weekly-scope="8weeks">${escapeHtml(r.scope8Weeks)}</button>
                   </div>`
            }
            <div class="chart-highlights">
              <span>${escapeHtml(peakTitle)}: <strong class="tabular-nums">${peakLabel ? escapeHtml(peakLabel) + ' (' + peakTotal + ')' : '—'}</strong></span>
              <span>${escapeHtml(r.windowTotalLabel)}: <strong class="tabular-nums">${grand}</strong></span>
              <span>${escapeHtml(r.topDrinkLabel)}: <strong style="color:var(--tea);">${escapeHtml(topDrink)}</strong></span>
            </div>
          </div>

          <div class="svg-chart-wrap" style="display:flex;flex-direction:column;justify-content:center;">
            ${
              grand === 0
                ? `<p class="text-center" style="padding:60px 16px;font-size:0.875rem;color:var(--muted);">${escapeHtml(r.emptyRedemptions)}</p>`
                : buildStackedBarSvg(series, state.chartMode === 'daily') +
                  `<div class="chart-legend">
                     <span><i class="legend-swatch" style="background:#1B3B2B;"></i>${escapeHtml(r.teaSeries)}</span>
                     <span><i class="legend-swatch" style="background:#C9A24B;"></i>${escapeHtml(r.coffeeSeries)}</span>
                   </div>`
            }
          </div>
        </div>

        <div class="chart-card" style="justify-content:space-between;">
          <div>
            <h2 style="font-size:1.2rem;font-weight:600;color:var(--forest);">${escapeHtml(r.popularGiftsTitle)}</h2>
            <div class="underline-tabs" style="margin-top:12px;padding-bottom:8px;border-bottom:1px solid rgba(27,59,43,0.1);width:100%;">
              <button type="button" class="underline-tab ${state.giftScope === 'redeemed' ? 'is-active' : ''}" data-gift-scope="redeemed">${escapeHtml(r.popularGiftsRedeemed)}</button>
              <button type="button" class="underline-tab ${state.giftScope === 'issued' ? 'is-active' : ''}" data-gift-scope="issued">${escapeHtml(r.popularGiftsIssued)}</button>
            </div>
          </div>

          <div class="donut-center-wrap">
            ${buildDonutSvg(gTea, gCoffee)}
            <div class="donut-center-text">
              <span class="font-display tabular-nums" style="font-size:1.85rem;font-weight:600;color:var(--forest);line-height:1;">${gTotal}</span>
              <span style="font-size:0.72rem;color:var(--muted);margin-top:4px;">${escapeHtml(r.cupsSuffix)}</span>
            </div>
          </div>

          <div class="donut-breakdown">
            <div class="donut-row">
              <span><i class="legend-swatch" style="background:#1B3B2B;"></i>${escapeHtml(r.teaSeries)}</span>
              <strong class="tabular-nums" style="color:var(--forest);">${gTea} <span style="font-weight:400;font-size:0.78rem;color:var(--muted);">(${gTeaPct}%)</span></strong>
            </div>
            <div class="donut-row">
              <span><i class="legend-swatch" style="background:#C9A24B;"></i>${escapeHtml(r.coffeeSeries)}</span>
              <strong class="tabular-nums" style="color:var(--tea);">${gCoffee} <span style="font-weight:400;font-size:0.78rem;color:var(--muted);">(${gCofPct}%)</span></strong>
            </div>
          </div>
        </div>
      </div>
    `;

    mount.querySelectorAll('[data-chart-mode]').forEach((b) =>
      b.addEventListener('click', () => {
        state.chartMode = b.getAttribute('data-chart-mode');
        renderAnalyticsInto('analyticsMountOverview', stats);
        renderAnalyticsInto('analyticsMountReports', stats);
      })
    );
    mount.querySelectorAll('[data-daily-scope]').forEach((b) =>
      b.addEventListener('click', () => {
        state.dailyScope = b.getAttribute('data-daily-scope');
        renderAnalyticsInto('analyticsMountOverview', stats);
        renderAnalyticsInto('analyticsMountReports', stats);
      })
    );
    mount.querySelectorAll('[data-weekly-scope]').forEach((b) =>
      b.addEventListener('click', () => {
        state.weeklyScope = b.getAttribute('data-weekly-scope');
        renderAnalyticsInto('analyticsMountOverview', stats);
        renderAnalyticsInto('analyticsMountReports', stats);
      })
    );
    mount.querySelectorAll('[data-gift-scope]').forEach((b) =>
      b.addEventListener('click', () => {
        state.giftScope = b.getAttribute('data-gift-scope');
        renderAnalyticsInto('analyticsMountOverview', stats);
        renderAnalyticsInto('analyticsMountReports', stats);
      })
    );

    mount.querySelectorAll('.svg-bar-group').forEach((g) => {
      g.addEventListener('mousemove', (ev) => {
        const parts = (g.getAttribute('data-tip') || '').split('|');
        showChartTip(
          ev,
          `<p style="font-weight:600;color:var(--forest);margin-bottom:4px;">${escapeHtml(parts[0])}</p>
           <div style="display:flex;justify-content:space-between;gap:14px;"><span><i class="legend-swatch" style="background:#1B3B2B;"></i>${escapeHtml(r.teaSeries)}</span><strong class="tabular-nums">${escapeHtml(parts[1])}</strong></div>
           <div style="display:flex;justify-content:space-between;gap:14px;"><span><i class="legend-swatch" style="background:#C9A24B;"></i>${escapeHtml(r.coffeeSeries)}</span><strong class="tabular-nums">${escapeHtml(parts[2])}</strong></div>
           <div style="display:flex;justify-content:space-between;gap:14px;border-top:1px solid rgba(27,59,43,0.1);margin-top:4px;padding-top:4px;color:var(--forest);font-weight:600;"><span>${escapeHtml(r.windowTotalLabel)}</span><span class="tabular-nums">${escapeHtml(parts[3])}</span></div>`
        );
      });
      g.addEventListener('mouseleave', hideChartTip);
    });
  }

  function renderAdmin() {
    const adminRec = readJson(STORAGE_KEYS.admin, null);
    const authSec = document.getElementById('adminAuthSection');
    const appSec = document.getElementById('adminAppSection');

    if (!state.adminSession) {
      authSec.classList.remove('hidden');
      appSec.classList.add('hidden');
      document.getElementById('adminAuthError').classList.add('hidden');
      const setupForm = document.getElementById('adminSetupForm');
      const loginForm = document.getElementById('adminLoginForm');
      if (!adminRec) {
        document.getElementById('adminAuthTitle').textContent = t('admin.setupTitle');
        document.getElementById('adminAuthSubtitle').textContent = t('admin.setupSubtitle');
        setupForm.classList.remove('hidden');
        loginForm.classList.add('hidden');
      } else {
        document.getElementById('adminAuthTitle').textContent = t('admin.title');
        document.getElementById('adminAuthSubtitle').textContent = t('admin.loginSubtitle');
        setupForm.classList.add('hidden');
        loginForm.classList.remove('hidden');
      }
      return;
    }

    authSec.classList.add('hidden');
    appSec.classList.remove('hidden');
    document.getElementById('adminWelcomeLine').textContent =
      'DOSTI · ' + state.adminSession.fullName + ' (@' + state.adminSession.username + ')';

    // Tabs
    ['overview', 'verify', 'coupons', 'customers', 'history', 'reports'].forEach((id) => {
      document.getElementById('admin-tab-' + id).classList.toggle('hidden', state.adminTab !== id);
    });
    document.querySelectorAll('[data-admin-tab]').forEach((btn) => {
      if (btn.classList.contains('tab-btn')) {
        btn.classList.toggle('is-active', btn.getAttribute('data-admin-tab') === state.adminTab);
      }
    });

    const stats = computeStats();
    const coupons = getCoupons().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    // KPI grid
    const s = t('admin.stats');
    document.getElementById('adminKpiGrid').innerHTML = [
      [s.totalCoupons, stats.totalCoupons],
      [s.activeCoupons, stats.active],
      [s.redeemedCoupons, stats.redeemed],
      [s.expiredCoupons, stats.expired],
      [s.totalCustomers, stats.totalCustomers],
      [s.teaGifts, stats.teaIssued],
      [s.coffeeGifts, stats.coffeeIssued],
      [s.expiringSoon, stats.expiringSoon],
    ]
      .map(([lbl, val]) => `<div class="kpi-card"><p class="kpi-label">${escapeHtml(lbl)}</p><p class="kpi-value">${val}</p></div>`)
      .join('');

    renderAnalyticsInto('analyticsMountOverview', stats);
    renderAnalyticsInto('analyticsMountReports', stats);

    // Expiring soon alert
    const soonBox = document.getElementById('expiringAlertBox');
    const soonList = coupons.filter((c) => c.status === 'active' && daysUntilExpiry(c.expiresAt) > 0 && daysUntilExpiry(c.expiresAt) <= 3);
    if (soonList.length > 0) {
      soonBox.classList.remove('hidden');
      soonBox.className = 'alert alert-warn';
      soonBox.style.flexDirection = 'column';
      soonBox.innerHTML =
        `<strong style="color:var(--tea);">${soonList.length} active coupon(s) expiring within 3 days</strong>` +
        `<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:6px;">` +
        soonList.slice(0, 6).map((c) => `<button type="button" class="btn btn-paper btn-sm font-mono" data-quick-verify="${escapeHtml(c.code)}">${escapeHtml(c.code)} (${daysUntilExpiry(c.expiresAt)}d)</button>`).join('') +
        `</div>`;
      soonBox.querySelectorAll('[data-quick-verify]').forEach((b) =>
        b.addEventListener('click', () => {
          state.adminTab = 'verify';
          state.verifiedCode = b.getAttribute('data-quick-verify');
          document.getElementById('verifyCodeInput').value = state.verifiedCode;
          renderAdmin();
        })
      );
    } else {
      soonBox.classList.add('hidden');
    }

    // Overview latest table
    renderCouponsTableInto('overviewLatestTable', coupons.slice(0, 6), true);

    // Verify tab
    renderVerifyPanel();

    // Filtered coupons table
    const q = (document.getElementById('adminSearchInput').value || '').trim().toLowerCase();
    const sf = document.getElementById('adminStatusFilter').value;
    const gf = document.getElementById('adminGiftFilter').value;
    const filtered = coupons.filter((c) => {
      if (sf !== 'all' && c.status !== sf) return false;
      if (gf !== 'all' && c.giftType !== gf) return false;
      if (q) {
        const hay = (c.code + ' ' + c.customerName + ' ' + c.friendName + ' ' + c.customerPhone + ' ' + c.friendPhone).toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    renderCouponsTableInto('adminCouponsTable', filtered, false);

    // Customers table
    const customers = getCustomers().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    document.getElementById('adminCustomersTable').innerHTML = `
      <table>
        <thead><tr>
          <th>${escapeHtml(t('admin.table.customer'))}</th>
          <th>${escapeHtml(t('register.customerPhone'))}</th>
          <th class="text-right">Purchases</th>
          <th class="text-right">First Visit</th>
        </tr></thead>
        <tbody>
          ${
            customers.length === 0
              ? `<tr><td colspan="4" class="text-center" style="padding:36px;color:var(--muted);">No customer registrations yet.</td></tr>`
              : customers
                  .map(
                    (cu) => `<tr>
                <td style="font-weight:500;">${escapeHtml(cu.name)}</td>
                <td class="font-mono tabular-nums" style="font-size:0.8rem;color:var(--muted);">${escapeHtml(cu.phone)}</td>
                <td class="text-right tabular-nums" style="font-weight:600;color:var(--forest);">${cu.totalPurchases}</td>
                <td class="text-right tabular-nums" style="font-size:0.78rem;color:var(--muted);">${escapeHtml(formatShortDate(cu.createdAt))}</td>
              </tr>`
                  )
                  .join('')
          }
        </tbody>
      </table>`;

    // Redemptions table
    const redemptions = getRedemptions().sort((a, b) => new Date(b.redeemedAt) - new Date(a.redeemedAt));
    document.getElementById('adminRedemptionsTable').innerHTML = `
      <table>
        <thead><tr>
          <th>${escapeHtml(t('admin.table.code'))}</th>
          <th>${escapeHtml(t('admin.table.friend'))}</th>
          <th>${escapeHtml(t('admin.table.customer'))}</th>
          <th>${escapeHtml(t('admin.table.gift'))}</th>
          <th>Verified By</th>
          <th class="text-right">Redeemed At</th>
        </tr></thead>
        <tbody>
          ${
            redemptions.length === 0
              ? `<tr><td colspan="6" class="text-center" style="padding:36px;color:var(--muted);">No redemption history yet.</td></tr>`
              : redemptions
                  .map(
                    (rec) => `<tr>
                <td class="font-mono tabular-nums" style="font-size:0.78rem;font-weight:600;color:var(--forest);white-space:nowrap;">${escapeHtml(rec.couponCode)}</td>
                <td style="font-weight:500;">${escapeHtml(rec.friendName)}</td>
                <td style="color:var(--muted);">${escapeHtml(rec.customerName)}</td>
                <td style="color:var(--muted);white-space:nowrap;">${escapeHtml(rec.giftType === 'tea' ? t('coupon.freeTea') : t('coupon.freeCoffee'))}</td>
                <td class="font-mono" style="font-size:0.76rem;color:var(--muted);">${escapeHtml(rec.adminUsername)}${rec.notes ? ' · ' + escapeHtml(rec.notes) : ''}</td>
                <td class="text-right tabular-nums" style="font-size:0.76rem;color:var(--muted);white-space:nowrap;">${escapeHtml(formatDateTime(rec.redeemedAt))}</td>
              </tr>`
                  )
                  .join('')
          }
        </tbody>
      </table>`;
  }

  function renderCouponsTableInto(elId, rows, compact) {
    const el = document.getElementById(elId);
    el.innerHTML = `
      <table>
        <thead><tr>
          <th>${escapeHtml(t('admin.table.code'))}</th>
          <th>${escapeHtml(t('admin.table.customer'))}</th>
          <th>${escapeHtml(t('admin.table.friend'))}</th>
          <th>${escapeHtml(t('admin.table.gift'))}</th>
          <th>${escapeHtml(t('admin.table.status'))}</th>
          ${compact ? '' : `<th>${escapeHtml(t('admin.table.issued'))}</th>`}
          <th class="text-right">${escapeHtml(t('admin.table.expires'))}</th>
          ${compact ? '' : `<th class="text-right">${escapeHtml(t('admin.table.actions'))}</th>`}
        </tr></thead>
        <tbody>
          ${
            rows.length === 0
              ? `<tr><td colspan="${compact ? 6 : 8}" class="text-center" style="padding:36px;color:var(--muted);">${escapeHtml(t('admin.table.empty'))}</td></tr>`
              : rows
                  .map(
                    (c) => `<tr ${compact ? `data-view-coupon="${escapeHtml(c.code)}" style="cursor:pointer;"` : ''}>
                <td class="font-mono tabular-nums" style="font-size:0.78rem;font-weight:600;color:var(--forest);white-space:nowrap;">${escapeHtml(c.code)}</td>
                <td><span style="font-weight:500;">${escapeHtml(c.customerName)}</span>${compact ? '' : `<br/><span class="font-mono tabular-nums" style="font-size:0.72rem;color:var(--muted);">${escapeHtml(c.customerPhone)}</span>`}</td>
                <td><span style="font-weight:500;">${escapeHtml(c.friendName)}</span>${compact ? '' : `<br/><span class="font-mono tabular-nums" style="font-size:0.72rem;color:var(--muted);">${escapeHtml(c.friendPhone)}</span>`}</td>
                <td style="color:var(--muted);white-space:nowrap;">${escapeHtml(c.giftType === 'tea' ? t('coupon.freeTea') : t('coupon.freeCoffee'))}</td>
                <td>${renderStatusBadge(c.status)}</td>
                ${compact ? '' : `<td class="tabular-nums" style="font-size:0.76rem;color:var(--muted);white-space:nowrap;">${escapeHtml(formatShortDate(c.createdAt))}</td>`}
                <td class="text-right tabular-nums" style="font-size:0.76rem;color:var(--muted);white-space:nowrap;">${escapeHtml(formatShortDate(c.expiresAt))}</td>
                ${compact ? '' : `<td class="text-right"><button type="button" class="btn-text-link" data-view-coupon="${escapeHtml(c.code)}">${escapeHtml(t('admin.table.view'))}</button></td>`}
              </tr>`
                  )
                  .join('')
          }
        </tbody>
      </table>`;

    el.querySelectorAll('[data-view-coupon]').forEach((node) => {
      node.addEventListener('click', () => openAdminCouponModal(node.getAttribute('data-view-coupon')));
    });
  }

  function renderVerifyPanel() {
    const panel = document.getElementById('verifyResultPanel');
    if (!state.verifiedCode) {
      panel.innerHTML = `<div class="text-center" style="padding:56px 20px;color:var(--muted);font-size:0.875rem;">${escapeHtml(t('admin.verify.emptyHint'))}</div>`;
      return;
    }
    const coupon = getCoupons().find((c) => c.code === state.verifiedCode);
    if (!coupon) {
      panel.innerHTML = `<div class="alert alert-error">${ICONS.alert}<span>${escapeHtml(t('lookup.notFound'))}</span></div>`;
      return;
    }
    panel.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:18px;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;padding-bottom:14px;border-bottom:1px solid rgba(27,59,43,0.1);">
          <div>
            <p style="font-size:0.75rem;color:var(--muted);">${escapeHtml(t('coupon.codeLabel'))}</p>
            <h3 class="font-mono tabular-nums" style="font-size:1.5rem;font-weight:600;color:var(--forest);">${escapeHtml(coupon.code)}</h3>
          </div>
          ${renderStatusBadge(coupon.status)}
        </div>
        <div class="coupon-meta-grid">
          <div><p style="font-size:0.75rem;color:var(--muted);">${escapeHtml(t('coupon.fromLabel'))}</p><p style="font-weight:600;">${escapeHtml(coupon.customerName)}</p><p class="font-mono tabular-nums" style="font-size:0.76rem;color:var(--muted);">${escapeHtml(coupon.customerPhone)}</p></div>
          <div><p style="font-size:0.75rem;color:var(--muted);">${escapeHtml(t('coupon.toLabel'))}</p><p style="font-weight:600;">${escapeHtml(coupon.friendName)}</p><p class="font-mono tabular-nums" style="font-size:0.76rem;color:var(--muted);">${escapeHtml(coupon.friendPhone)}</p></div>
          <div><p style="font-size:0.75rem;color:var(--muted);">${escapeHtml(t('coupon.giftLabel'))}</p><p style="font-weight:600;">${escapeHtml(coupon.giftType === 'tea' ? t('coupon.freeTea') : t('coupon.freeCoffee'))}</p></div>
          <div><p style="font-size:0.75rem;color:var(--muted);">${escapeHtml(t('coupon.expiresLabel'))}</p><p class="tabular-nums">${escapeHtml(formatShortDate(coupon.expiresAt))}</p></div>
        </div>
        <div id="verifyFeedback" class="hidden"></div>
        ${
          coupon.status === 'active'
            ? `<div style="padding-top:12px;border-top:1px solid rgba(27,59,43,0.1);display:flex;flex-direction:column;gap:12px;">
                 <div>
                   <label class="field-label" style="font-size:0.78rem;color:var(--muted);" for="redeemNoteInput">${escapeHtml(t('admin.verify.notesLabel'))}</label>
                   <input id="redeemNoteInput" type="text" maxlength="160" class="input input-sm" placeholder="${escapeHtml(t('admin.verify.notesPh'))}" />
                 </div>
                 <div style="display:flex;flex-wrap:wrap;gap:10px;">
                   <button type="button" class="btn btn-primary" id="confirmRedeemBtn">${escapeHtml(t('admin.verify.redeemBtn'))}</button>
                   <button type="button" class="btn btn-danger-outline" id="verifyCancelBtn">${escapeHtml(t('admin.verify.cancelBtn'))}</button>
                 </div>
               </div>`
            : `<div style="padding:12px 14px;border-radius:10px;background:var(--cream-soft);font-size:0.85rem;color:var(--muted);">
                 ${
                   coupon.status === 'redeemed'
                     ? escapeHtml(t('admin.verify.alreadyRedeemed')) + (coupon.redeemedAt ? ' (' + escapeHtml(formatDateTime(coupon.redeemedAt)) + ')' : '')
                     : coupon.status === 'expired'
                       ? escapeHtml(t('admin.verify.expiredMsg'))
                       : escapeHtml(t('admin.verify.cancelledMsg')) + (coupon.cancelledReason ? ' (' + escapeHtml(coupon.cancelledReason) + ')' : '')
                 }
               </div>`
        }
      </div>`;

    const redeemBtn = document.getElementById('confirmRedeemBtn');
    if (redeemBtn) {
      redeemBtn.addEventListener('click', () => {
        const note = (document.getElementById('redeemNoteInput').value || '').trim();
        const all = getCoupons();
        const idx = all.findIndex((c) => c.code === coupon.code);
        if (idx < 0 || all[idx].status !== 'active') return;
        const nowIso = new Date().toISOString();
        all[idx].status = 'redeemed';
        all[idx].redeemedAt = nowIso;
        all[idx].redeemedByUsername = state.adminSession.username;
        writeJson(STORAGE_KEYS.coupons, all);

        const reds = getRedemptions();
        reds.push({
          couponCode: all[idx].code,
          customerName: all[idx].customerName,
          friendName: all[idx].friendName,
          giftType: all[idx].giftType,
          adminUsername: state.adminSession.username,
          redeemedAt: nowIso,
          notes: note || null,
        });
        writeJson(STORAGE_KEYS.redemptions, reds);
        renderAdmin();
        const fb = document.getElementById('verifyFeedback');
        if (fb) {
          fb.className = 'alert alert-success';
          fb.innerHTML = ICONS.checkCircle + `<span>${escapeHtml(t('admin.verify.redeemSuccess'))}</span>`;
          fb.classList.remove('hidden');
        }
      });
    }

    const cancelBtn = document.getElementById('verifyCancelBtn');
    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => openAdminCouponModal(coupon.code));
    }
  }

  function openAdminCouponModal(code) {
    const coupon = getCoupons().find((c) => c.code === code);
    if (!coupon) return;
    document.getElementById('adminModalCode').textContent = coupon.code;
    const body = document.getElementById('adminModalBody');
    body.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;">${renderStatusBadge(coupon.status)}<span style="font-size:0.8rem;color:var(--muted);">${escapeHtml(coupon.giftType === 'tea' ? t('coupon.freeTea') : t('coupon.freeCoffee'))}</span></div>
      <div class="coupon-meta-grid" style="font-size:0.82rem;">
        <div><p style="color:var(--muted);">${escapeHtml(t('coupon.fromLabel'))}</p><p style="font-weight:600;">${escapeHtml(coupon.customerName)}</p><p class="font-mono">${escapeHtml(coupon.customerPhone)}</p></div>
        <div><p style="color:var(--muted);">${escapeHtml(t('coupon.toLabel'))}</p><p style="font-weight:600;">${escapeHtml(coupon.friendName)}</p><p class="font-mono">${escapeHtml(coupon.friendPhone)}</p></div>
        <div><p style="color:var(--muted);">${escapeHtml(t('coupon.issuedLabel'))}</p><p>${escapeHtml(formatShortDate(coupon.createdAt))}</p></div>
        <div><p style="color:var(--muted);">${escapeHtml(t('coupon.expiresLabel'))}</p><p>${escapeHtml(formatShortDate(coupon.expiresAt))}</p></div>
      </div>
      ${
        coupon.status === 'active' || coupon.status === 'expired'
          ? `<div style="padding-top:12px;border-top:1px solid rgba(27,59,43,0.1);display:flex;flex-direction:column;gap:10px;">
               <label class="field-label" style="font-size:0.78rem;color:var(--muted);" for="modalCancelReason">Cancellation Reason (optional)</label>
               <input id="modalCancelReason" type="text" class="input input-sm" maxlength="140" placeholder="e.g. Duplicate request" />
               <button type="button" class="btn btn-danger btn-sm" id="confirmCancelCouponBtn">${escapeHtml(t('admin.verify.cancelBtn'))}</button>
             </div>`
          : ''
      }
    `;
    document.getElementById('adminCouponModal').classList.remove('hidden');
    document.body.style.overflow = 'hidden';

    const cancelBtn = document.getElementById('confirmCancelCouponBtn');
    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => {
        const reason = (document.getElementById('modalCancelReason').value || '').trim() || 'Cancelled by admin';
        const all = getCoupons();
        const idx = all.findIndex((c) => c.code === code);
        if (idx >= 0) {
          all[idx].status = 'cancelled';
          all[idx].cancelledAt = new Date().toISOString();
          all[idx].cancelledReason = reason;
          writeJson(STORAGE_KEYS.coupons, all);
        }
        closeAdminModal();
        renderAdmin();
      });
    }
  }

  function closeAdminModal() {
    document.getElementById('adminCouponModal').classList.add('hidden');
    document.body.style.overflow = '';
  }

  function exportCouponsCsv() {
    const rows = getCoupons();
    const header = ['Code', 'Customer Name', 'Customer Phone', 'Friend Name', 'Friend Phone', 'Gift Type', 'Status', 'Created At', 'Expires At', 'Redeemed At', 'Verified By', 'Cancelled Reason'];
    const lines = [header.join(',')];
    rows.forEach((r) => {
      lines.push(
        [r.code, r.customerName, r.customerPhone, r.friendName, r.friendPhone, r.giftType, r.status, r.createdAt, r.expiresAt, r.redeemedAt || '', r.redeemedByUsername || '', r.cancelledReason || '']
          .map(sanitizeCsvCell)
          .join(',')
      );
    });
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'dosti-friend-treat-coupons.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  // ------------------------------------------------------------
  // 13. Event Wiring
  // ------------------------------------------------------------
  function bindEvents() {
    // Nav links
    document.querySelectorAll('[data-nav]').forEach((el) => {
      el.addEventListener('click', () => navigate(el.getAttribute('data-nav'), el.getAttribute('data-scroll')));
    });

    // Mobile drawer
    document.getElementById('mobileMenuBtn').addEventListener('click', () => {
      const drawer = document.getElementById('mobileDrawer');
      const open = drawer.classList.toggle('hidden') === false;
      document.getElementById('mobileMenuBtn').setAttribute('aria-expanded', String(open));
      document.getElementById('mobileMenuIconPath').setAttribute('d', open ? 'M18 6 6 18M6 6l12 12' : 'M4 7h16M4 12h16M4 17h16');
    });

    // Language switches
    document.querySelectorAll('.lang-btn[data-lang]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.lang = btn.getAttribute('data-lang') === 'bn' ? 'bn' : 'en';
        localStorage.setItem(STORAGE_KEYS.lang, state.lang);
        applyTranslations();
      });
    });

    // Drink showcase cards select gift + scroll to form
    document.querySelectorAll('[data-select-gift]').forEach((card) => {
      card.addEventListener('click', () => {
        state.selectedGift = card.getAttribute('data-select-gift');
        state.generatedCoupon = null;
        syncRegisterView();
        syncGiftToggleUI();
        document.getElementById('register').scrollIntoView({ behavior: 'smooth' });
      });
    });

    // Gift toggle buttons
    document.querySelectorAll('[data-gift-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedGift = btn.getAttribute('data-gift-btn');
        syncGiftToggleUI();
      });
    });

    // Customer phone shortcut & auto history modal check
    let phoneTimer = null;
    const customerPhoneInput = document.getElementById('customerPhone');
    const shortcutBtn = document.getElementById('customerHistoryShortcut');
    customerPhoneInput.addEventListener('input', () => {
      const norm = normalizePhone(customerPhoneInput.value);
      shortcutBtn.classList.toggle('hidden', norm.length < 10);
      clearTimeout(phoneTimer);
      const looksComplete = /^01[3-9]\d{8}$/.test(norm) || (norm.length >= 11 && norm.length <= 15 && !norm.startsWith('01'));
      if (!looksComplete || state.dismissedPhones.has(norm) || state.generatedCoupon) return;
      phoneTimer = setTimeout(() => {
        const res = findCustomerCoupons(customerPhoneInput.value);
        if (!res.invalid && res.coupons.length > 0 && !state.dismissedPhones.has(res.norm)) {
          openHistoryModal(customerPhoneInput.value, res.coupons);
        }
      }, 550);
    });
    shortcutBtn.addEventListener('click', () => renderInlineHistory(customerPhoneInput.value));

    // Inline history lookup form
    document.getElementById('inlineHistoryForm').addEventListener('submit', (e) => {
      e.preventDefault();
      renderInlineHistory(document.getElementById('historyPhoneInput').value);
    });

    // Registration form submit
    document.getElementById('couponRegisterForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const errEl = document.getElementById('registerError');
      errEl.classList.add('hidden');

      const customerName = document.getElementById('customerName').value.trim();
      const customerPhoneRaw = document.getElementById('customerPhone').value.trim();
      const friendName = document.getElementById('friendName').value.trim();
      const friendPhoneRaw = document.getElementById('friendPhone').value.trim();
      const confirmed = document.getElementById('purchaseConfirmed').checked;

      const showErr = (msg) => {
        errEl.innerHTML = ICONS.alert + `<span>${escapeHtml(msg)}</span>`;
        errEl.classList.remove('hidden');
      };

      if (customerName.length < 2) return showErr(state.lang === 'bn' ? 'অনুগ্রহ করে আপনার পূর্ণ নাম লিখুন।' : 'Please enter your full name.');
      if (friendName.length < 2) return showErr(state.lang === 'bn' ? 'অনুগ্রহ করে বন্ধুর পূর্ণ নাম লিখুন।' : "Please enter your friend's full name.");
      const cPhone = normalizePhone(customerPhoneRaw);
      const fPhone = normalizePhone(friendPhoneRaw);
      if (!isValidPhone(cPhone)) return showErr(state.lang === 'bn' ? 'অনুগ্রহ করে সঠিক মোবাইল নম্বর লিখুন।' : 'Please enter a valid customer mobile number.');
      if (!isValidPhone(fPhone)) return showErr(state.lang === 'bn' ? 'অনুগ্রহ করে বন্ধুর সঠিক মোবাইল নম্বর লিখুন।' : "Please enter a valid friend's mobile number.");
      if (cPhone === fPhone) return showErr(state.lang === 'bn' ? 'বন্ধুর মোবাইল নম্বর আপনার নম্বর থেকে ভিন্ন হতে হবে।' : "Your friend's mobile number must be different from yours.");
      if (!confirmed) return showErr(state.lang === 'bn' ? 'অনুগ্রহ করে নিশ্চিত করুন যে আপনি এক কাপ চা ক্রয় করেছেন।' : 'Please confirm that you have purchased a cup of tea at DOSTI.');

      const coupons = getCoupons();
      const dup = coupons.find((c) => c.friendPhone === fPhone && c.status === 'active');
      if (dup) {
        return showErr(
          state.lang === 'bn'
            ? 'এই বন্ধুর নামে ইতিমধ্যেই একটি সক্রিয় কুপন রয়েছে।'
            : 'This friend already has an active unredeemed Friend Treat coupon.'
        );
      }

      const nowIso = new Date().toISOString();
      const expiresAt = new Date(Date.now() + VALIDITY_DAYS * 86400000).toISOString();
      const newCoupon = {
        code: generateCode(coupons),
        customerName,
        customerPhone: cPhone,
        friendName,
        friendPhone: fPhone,
        giftType: state.selectedGift,
        status: 'active',
        createdAt: nowIso,
        expiresAt,
        redeemedAt: null,
        redeemedByUsername: null,
        cancelledAt: null,
        cancelledReason: null,
      };
      coupons.push(newCoupon);
      writeJson(STORAGE_KEYS.coupons, coupons);

      const customers = getCustomers();
      const existingCust = customers.find((c) => c.phone === cPhone);
      if (existingCust) {
        existingCust.name = customerName;
        existingCust.totalPurchases += 1;
      } else {
        customers.push({ name: customerName, phone: cPhone, totalPurchases: 1, createdAt: nowIso });
      }
      writeJson(STORAGE_KEYS.customers, customers);

      state.recentCoupons = [newCoupon, ...state.recentCoupons.filter((x) => x.code !== newCoupon.code)].slice(0, 6);
      state.generatedCoupon = newCoupon;
      document.getElementById('couponRegisterForm').reset();
      document.getElementById('purchaseConfirmed').checked = true;
      shortcutBtn.classList.add('hidden');
      renderRecentSessionList();
      syncRegisterView();
      document.getElementById('register').scrollIntoView({ behavior: 'smooth' });
    });

    // Public lookup form
    document.getElementById('lookupForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const errEl = document.getElementById('lookupError');
      const mount = document.getElementById('lookupResultMount');
      errEl.classList.add('hidden');
      mount.innerHTML = '';

      const cleaned = (document.getElementById('lookupCodeInput').value || '')
        .trim()
        .toUpperCase()
        .replace(/^(?:DOSTI|CHAKHOR):/, '');
      if (!/^(?:DS|CK)-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(cleaned)) {
        errEl.innerHTML = ICONS.alert + `<span>${escapeHtml(t('lookup.invalidFormat'))}</span>`;
        errEl.classList.remove('hidden');
        return;
      }
      const found = getCoupons().find((c) => c.code === cleaned);
      if (!found) {
        errEl.innerHTML = ICONS.alert + `<span>${escapeHtml(t('lookup.notFound'))}</span>`;
        errEl.classList.remove('hidden');
        return;
      }
      renderCouponCard(mount, found, {});
    });

    // Admin setup & login
    document.getElementById('adminSetupForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const err = document.getElementById('adminAuthError');
      err.classList.add('hidden');
      const fullName = document.getElementById('setupFullName').value.trim();
      const username = document.getElementById('setupUsername').value.trim().toLowerCase();
      const password = document.getElementById('setupPassword').value;
      if (password.length < 6) {
        err.innerHTML = ICONS.alert + '<span>Password must be at least 6 characters.</span>';
        err.classList.remove('hidden');
        return;
      }
      const salt = String(Date.now()) + '-' + Math.random().toString(36).slice(2);
      const hash = await hashPassword(password, salt);
      const admin = { fullName, username, salt, hash, createdAt: new Date().toISOString() };
      writeJson(STORAGE_KEYS.admin, admin);
      state.adminSession = { fullName, username };
      renderAdmin();
    });

    document.getElementById('adminLoginForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const err = document.getElementById('adminAuthError');
      err.classList.add('hidden');
      const username = document.getElementById('loginUsername').value.trim().toLowerCase();
      const password = document.getElementById('loginPassword').value;
      const saved = readJson(STORAGE_KEYS.admin, null);
      if (!saved || saved.username !== username || (await hashPassword(password, saved.salt)) !== saved.hash) {
        err.innerHTML = ICONS.alert + '<span>Invalid username or password.</span>';
        err.classList.remove('hidden');
        return;
      }
      state.adminSession = { fullName: saved.fullName, username: saved.username };
      renderAdmin();
    });

    document.getElementById('adminLogoutBtn').addEventListener('click', () => {
      state.adminSession = null;
      state.verifiedCode = null;
      renderAdmin();
    });

    document.getElementById('exportCsvBtn').addEventListener('click', exportCouponsCsv);

    // Admin tabs
    document.querySelectorAll('[data-admin-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.adminTab = btn.getAttribute('data-admin-tab');
        renderAdmin();
      });
    });

    // Verify form
    document.getElementById('verifyCodeForm').addEventListener('submit', (e) => {
      e.preventDefault();
      state.verifiedCode = (document.getElementById('verifyCodeInput').value || '')
        .trim()
        .toUpperCase()
        .replace(/^(?:DOSTI|CHAKHOR):/, '');
      renderVerifyPanel();
    });

    // Filters
    ['adminSearchInput', 'adminStatusFilter', 'adminGiftFilter'].forEach((id) => {
      document.getElementById(id).addEventListener('input', () => {
        if (state.adminSession) renderAdmin();
      });
      document.getElementById(id).addEventListener('change', () => {
        if (state.adminSession) renderAdmin();
      });
    });

    // Modals close
    document.getElementById('closeHistoryModalBtn').addEventListener('click', closeHistoryModal);
    document.getElementById('continueRegBtn').addEventListener('click', closeHistoryModal);
    document.getElementById('pastHistoryModal').addEventListener('click', (e) => {
      if (e.target.id === 'pastHistoryModal') closeHistoryModal();
    });
    document.getElementById('closeAdminModalBtn').addEventListener('click', closeAdminModal);
    document.getElementById('adminCouponModal').addEventListener('click', (e) => {
      if (e.target.id === 'adminCouponModal') closeAdminModal();
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!document.getElementById('pastHistoryModal').classList.contains('hidden')) closeHistoryModal();
        if (!document.getElementById('adminCouponModal').classList.contains('hidden')) closeAdminModal();
      }
    });

    // Testimonial drink toggle
    document.querySelectorAll('[data-t-drink]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.tDrink = btn.getAttribute('data-t-drink');
        syncTestimonialDrinkUI();
      });
    });

    // Testimonial character counter
    const tMsgInput = document.getElementById('testimonialMessage');
    if (tMsgInput) {
      tMsgInput.addEventListener('input', () => {
        const cc = document.getElementById('testimonialCharCount');
        if (cc) cc.textContent = tMsgInput.value.length + '/360';
      });
    }

    // Testimonial form submission
    const tForm = document.getElementById('testimonialForm');
    if (tForm) {
      tForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const errEl = document.getElementById('testimonialError');
        const okEl = document.getElementById('testimonialSuccess');
        errEl.classList.add('hidden');
        okEl.classList.add('hidden');

        const name = (document.getElementById('testimonialName').value || '').trim().slice(0, 60);
        const message = (tMsgInput.value || '').trim().replace(/\s+/g, ' ').slice(0, 360);

        if (name.length < 2) {
          errEl.innerHTML = ICONS.alert + `<span>${escapeHtml(t('testimonials.nameError'))}</span>`;
          errEl.classList.remove('hidden');
          return;
        }
        if (message.length < 10) {
          errEl.innerHTML = ICONS.alert + `<span>${escapeHtml(t('testimonials.messageError'))}</span>`;
          errEl.classList.remove('hidden');
          return;
        }

        const list = readJson(STORAGE_KEYS.testimonials, []);
        list.unshift({
          id: Date.now(),
          customerName: name,
          favoriteDrink: state.tDrink === 'coffee' ? 'coffee' : 'tea',
          rating: state.tRating,
          message,
          createdAt: new Date().toISOString(),
        });
        writeJson(STORAGE_KEYS.testimonials, list.slice(0, 50));

        tForm.reset();
        const cc = document.getElementById('testimonialCharCount');
        if (cc) cc.textContent = '0/360';
        state.tDrink = 'tea';
        state.tRating = 5;
        state.tHover = 0;
        syncTestimonialDrinkUI();
        renderStarPicker();
        renderTestimonials();

        okEl.innerHTML = ICONS.checkCircle + `<span>${escapeHtml(t('testimonials.success'))}</span>`;
        okEl.classList.remove('hidden');
      });
    }
  }

  // ------------------------------------------------------------
  // 13b. Customer Testimonials Helpers
  // ------------------------------------------------------------
  function starSvg(filled, size) {
    const fill = filled ? '#C9A24B' : 'none';
    const stroke = filled ? '#C9A24B' : 'currentColor';
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`;
  }

  function syncTestimonialDrinkUI() {
    document.querySelectorAll('[data-t-drink]').forEach((btn) => {
      const g = btn.getAttribute('data-t-drink');
      btn.classList.remove('is-tea-active', 'is-coffee-active');
      if (g === state.tDrink) btn.classList.add(g === 'tea' ? 'is-tea-active' : 'is-coffee-active');
    });
  }

  function renderStarPicker() {
    const picker = document.getElementById('testimonialStarPicker');
    if (!picker) return;
    const active = state.tHover || state.tRating;
    picker.innerHTML = [1, 2, 3, 4, 5]
      .map(
        (n) =>
          `<button type="button" class="star-btn ${n <= active ? 'is-filled' : ''}" data-star="${n}" aria-label="${n} star">${starSvg(n <= active, 16)}</button>`
      )
      .join('');
    picker.onmouseleave = () => {
      state.tHover = 0;
      renderStarPicker();
    };
    picker.querySelectorAll('[data-star]').forEach((b) => {
      const n = Number(b.getAttribute('data-star'));
      b.addEventListener('mouseenter', () => {
        state.tHover = n;
        renderStarPicker();
      });
      b.addEventListener('click', () => {
        state.tRating = n;
        renderStarPicker();
      });
    });
  }

  function renderTestimonials() {
    const list = readJson(STORAGE_KEYS.testimonials, []);
    const mount = document.getElementById('testimonialsListMount');
    const summary = document.getElementById('testimonialsAvgSummary');
    if (!mount || !summary) return;

    renderStarPicker();
    syncTestimonialDrinkUI();

    if (list.length === 0) {
      summary.classList.add('hidden');
      mount.innerHTML = `<div class="testimonial-empty">
        <div style="color:rgba(201,162,75,0.65);">${starSvg(false, 28)}</div>
        <h3 style="font-size:1.25rem;font-weight:600;color:var(--forest);">${escapeHtml(t('testimonials.emptyTitle'))}</h3>
        <p style="font-size:0.875rem;color:var(--muted);max-width:360px;">${escapeHtml(t('testimonials.emptyBody'))}</p>
      </div>`;
      return;
    }

    const avg = list.reduce((sum, x) => sum + (Number(x.rating) || 5), 0) / list.length;
    summary.classList.remove('hidden');
    summary.innerHTML = `
      <div style="display:inline-flex;gap:3px;color:var(--gold);">${[1, 2, 3, 4, 5].map((n) => starSvg(n <= Math.round(avg), 16)).join('')}</div>
      <span class="font-display tabular-nums" style="font-size:1.25rem;font-weight:600;color:var(--forest);">${avg.toFixed(1)}</span>
      <span class="tabular-nums" style="font-size:0.85rem;color:var(--muted);">· ${list.length} ${escapeHtml(t('testimonials.storiesSuffix'))}</span>
    `;

    mount.innerHTML =
      '<div class="testimonial-cards-grid">' +
      list
        .slice(0, 24)
        .map((item) => {
          const isTea = item.favoriteDrink === 'tea';
          const drinkLbl = isTea ? t('testimonials.drinkTea') : t('testimonials.drinkCoffee');
          return `<article class="testimonial-card animate-settle">
            <div style="display:flex;flex-direction:column;gap:12px;">
              <div style="display:flex;gap:2px;color:rgba(90,96,88,0.28);">${[1, 2, 3, 4, 5].map((n) => starSvg(n <= item.rating, 14)).join('')}</div>
              <p style="font-size:0.9rem;line-height:1.6;color:var(--ink);">“${escapeHtml(item.message)}”</p>
            </div>
            <div class="testimonial-meta">
              <div style="min-width:0;">
                <p style="font-weight:600;color:var(--forest);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(item.customerName)}</p>
                <p class="tabular-nums" style="color:var(--muted);margin-top:2px;">${escapeHtml(formatShortDate(item.createdAt))}</p>
              </div>
              <span style="display:inline-flex;align-items:center;gap:4px;font-weight:500;color:var(--tea);flex-shrink:0;">
                <span style="display:inline-flex;color:${isTea ? 'var(--forest)' : 'var(--tea)'};">${isTea ? ICONS.leaf : ICONS.coffee}</span>
                <span>${escapeHtml(drinkLbl)}</span>
              </span>
            </div>
          </article>`;
        })
        .join('') +
      '</div>';
  }

  // ------------------------------------------------------------
  // 14. Boot
  // ------------------------------------------------------------
  document.addEventListener('DOMContentLoaded', () => {
    bindEvents();
    applyTranslations();
    syncGiftToggleUI();
    initScrollReveals();
  });
})();
