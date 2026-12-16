'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { PackSize, SpiceLevel } from '@/types/product';

export type Language = 'en' | 'te';

const STORAGE_KEY = 'ikshwak_lang';

const CATEGORY_TRANSLATIONS_TE: Record<string, string> = {
  'Chicken Pickles': 'చికెన్ పచ్చళ్ళు',
  'Mutton Pickle': 'మటన్ పచ్చడి',
  'Seafood Pickles': 'సీఫుడ్ పచ్చళ్ళు',
  'Veg Pickles': 'వెజ్ పచ్చళ్ళు',
  'Pastes & Essentials': 'పేస్ట్‌లు & నిత్యావసరాలు',
  Others: 'ఇతరాలు',
  'Non-Veg Pickles': 'నాన్-వెజ్ పచ్చళ్ళు',
  'Kitchen Pastes': 'వంటగది పేస్ట్‌లు',
};

export function translateCategory(category: string, lang: Language): string {
  const trimmed = category.trim();
  if (lang === 'en') return trimmed;
  return CATEGORY_TRANSLATIONS_TE[trimmed] ?? trimmed;
}

export function translatePackSize(size: PackSize, lang: Language): string {
  if (lang === 'te' && size === 'Bulk') return 'బల్క్';
  return size;
}

export function translateSpiceLevel(
  spice: SpiceLevel | 'Classic',
  lang: Language
): string {
  if (lang === 'en') return spice;
  switch (spice) {
    case 'Mild':
      return 'తక్కువ కారం';
    case 'Medium':
      return 'మధ్యస్థం';
    case 'Spicy':
      return 'ఎక్కువ కారం';
    case 'Classic':
      return 'సంప్రదాయ రుచి';
  }
}

export interface TranslationDictionary {
  storefront: {
    brandTitle: string;
    brandSubtitle: string;
    navMenu: string;
    navPromise: string;
    navContact: string;
    admin: string;
    inquiryBag: string;
    whatsappShort: string;
    heroPill: string;
    heroHeadlineStart: string;
    heroHeadlineAccent: string;
    heroDescription: string;
    badgeSpice: string;
    badgePreservatives: string;
    badgeBulk: string;
    exploreMenuCta: string;
    chatWhatsappCta: string;
    menuEyebrow: string;
    menuHeading: string;
    menuSubheading: string;
    categoryAll: string;
    emptyCategoryTitle: string;
    emptyCategoryDesc: string;
    placeholderSub: string;
    availableFresh: string;
    batchFull: string;
    jarSuffix: string;
    quoteLabel: string;
    customBulkQuote: string;
    packSizeLabel: string;
    spiceLevelLabel: string;
    addToBag: string;
    orderOnWhatsapp: string;
    promiseEyebrow: string;
    promiseHeading: string;
    pillars: {
      madeFreshTitle: string;
      madeFreshDesc: string;
      customSpiceTitle: string;
      customSpiceDesc: string;
      zeroPreservativesTitle: string;
      zeroPreservativesDesc: string;
      hygieneTitle: string;
      hygieneDesc: string;
    };
    footerLocation: string;
    footerWhatsappOrder: string;
    footerCopyright: string;
    bag: {
      title: string;
      emptyShort: string;
      itemsReadySingular: string;
      itemsReadyPlural: string;
      clear: string;
      emptyTitle: string;
      emptyDesc: string;
      spicePrefix: string;
      eachLabel: string;
      bulkNoteShort: string;
      estimatedTotal: string;
      customQuote: string;
      bulkFooterNote: string;
      standardFooterNote: string;
      sendFullOrder: string;
    };
  };
  admin: {
    backToStorefront: string;
    storefrontLink: string;
    portalTitle: string;
    loginTitle: string;
    loginSubtitle: string;
    emailLabel: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    signIn: string;
    signingIn: string;
    signOut: string;
    authenticatedOwner: string;
    checkingSession: string;
    supabaseMissingNotice: string;
    addNewVariety: string;
    newCategoryHint: string;
    editVarietyPrefix: string;
    form: {
      itemNameLabel: string;
      itemNamePlaceholder: string;
      categoryLabel: string;
      categoryPlaceholder: string;
      quickTapCategories: string;
      descriptionLabel: string;
      descriptionPlaceholder: string;
      price250gLabel: string;
      price500gLabel: string;
      price1kgLabel: string;
      badgeLabel: string;
      badgeDefault: string;
      allowSpiceLabel: string;
      photoLabel: string;
      replacePhotoLabel: string;
      selectedLabel: string;
      removePhoto: string;
      photoHelper: string;
      validationMissing: string;
      validationPrices: string;
      save: string;
      addVarietyBtn: string;
      saving: string;
      cancel: string;
    };
    liveMenuHeading: string;
    liveMenuSubheading: string;
    searchPlaceholder: string;
    noProductsDb: string;
    noProductsMatch: string;
    noProductsDbHint: string;
    noProductsMatchHint: string;
    noPhoto: string;
    spiceCustomizableTag: string;
    fixedRecipeTag: string;
    availableFresh: string;
    soldOut: string;
    edit: string;
    closeEditor: string;
    deleteBtn: string;
    confirmDelete: string;
    deleting: string;
    cancel: string;
    feedbackAdded: string;
    feedbackUpdated: string;
    feedbackDeleted: string;
    feedbackStockPrefix: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationDictionary> = {
  en: {
    storefront: {
      brandTitle: 'IKSHWAK PICKLES',
      brandSubtitle: '100% Homemade • Hyderabad',
      navMenu: 'Menu',
      navPromise: 'Our Promise',
      navContact: 'Contact',
      admin: 'Admin',
      inquiryBag: 'Inquiry Bag',
      whatsappShort: 'WhatsApp',
      heroPill: 'MADE FRESH ON ORDER • HYDERABAD, TELANGANA',
      heroHeadlineStart: 'Authentic Homemade Pickles,',
      heroHeadlineAccent: 'Just the way you want it.',
      heroDescription:
        'Small-batch artisanal Telugu non-veg pickles and pure kitchen pastes handcrafted with stone-ground spices, cold-pressed oil, and uncompromising home hygiene.',
      badgeSpice: 'Choose Spice: Mild / Medium / Spicy',
      badgePreservatives: 'Zero Preservatives & No Artificial Colors',
      badgeBulk: 'Bulk & Retail Orders Available',
      exploreMenuCta: 'Explore Menu & Prices',
      chatWhatsappCta: 'Chat on WhatsApp',
      menuEyebrow: 'Fresh Batch Menu',
      menuHeading: 'Artisanal Pickles & Pure Pastes',
      menuSubheading:
        'Select your jar size and spice preference below, then add to your Inquiry Bag or order directly on WhatsApp.',
      categoryAll: 'All',
      emptyCategoryTitle: 'No items found in this category yet.',
      emptyCategoryDesc:
        'Try switching categories or message us on WhatsApp for custom requests.',
      placeholderSub: 'Handcrafted Small Batch',
      availableFresh: 'Available Fresh',
      batchFull: 'Batch Full',
      jarSuffix: 'Jar',
      quoteLabel: 'Quote',
      customBulkQuote: 'Custom Bulk Quote',
      packSizeLabel: 'Pack Size',
      spiceLevelLabel: 'Spice Level',
      addToBag: 'Add to Bag',
      orderOnWhatsapp: 'Order on WhatsApp',
      promiseEyebrow: 'The Ikshwak Standard',
      promiseHeading: 'Crafted Like Family Kitchen Heritage',
      pillars: {
        madeFreshTitle: 'Made Fresh on Order',
        madeFreshDesc:
          'Every jar is slow-cooked only after your order is confirmed — never warehoused or sitting on dusty retail shelves.',
        customSpiceTitle: 'Custom Spice Levels',
        customSpiceDesc:
          'Tailored to your family table: choose Mild, Medium, or fiery Telugu-style Spicy for every non-veg pickle batch.',
        zeroPreservativesTitle: 'Zero Preservatives',
        zeroPreservativesDesc:
          'No artificial colors, chemical stabilizers, or synthetic taste enhancers — preserved naturally with pure oils and spices.',
        hygieneTitle: 'Hygiene & Care',
        hygieneDesc:
          'Prepared in a dedicated artisanal kitchen in Hyderabad using hand-cleaned cuts, roasted spices, and sealed food-grade jars.',
      },
      footerLocation: 'Hyderabad, Telangana • Bulk & Retail Orders Available',
      footerWhatsappOrder: 'Order on WhatsApp',
      footerCopyright: '© Ikshwak Pickles. 100% Homemade • Hyderabad.',
      bag: {
        title: 'Inquiry Bag',
        emptyShort: 'No jars selected yet',
        itemsReadySingular: 'item ready for WhatsApp',
        itemsReadyPlural: 'items ready for WhatsApp',
        clear: 'Clear',
        emptyTitle: 'Your inquiry bag is empty',
        emptyDesc:
          'Pick your preferred jar sizes and spice levels from the menu to send one combined order on WhatsApp.',
        spicePrefix: 'Spice',
        eachLabel: 'each',
        bulkNoteShort: 'Quote confirmed on WhatsApp',
        estimatedTotal: 'Estimated Total',
        customQuote: 'Custom Quote',
        bulkFooterNote:
          'Bulk items will be quoted directly on WhatsApp based on batch volume.',
        standardFooterNote:
          'Final confirmation & delivery slot shared on WhatsApp.',
        sendFullOrder: 'Send Full Order on WhatsApp',
      },
    },
    admin: {
      backToStorefront: 'Back to Storefront',
      storefrontLink: 'Storefront',
      portalTitle: 'Ikshwak Pickles Admin',
      loginTitle: 'Admin Login',
      loginSubtitle: 'Sign in to manage menu varieties, stock & pricing',
      emailLabel: 'Email',
      passwordLabel: 'Password',
      passwordPlaceholder: 'Enter your password',
      signIn: 'Sign In',
      signingIn: 'Signing In...',
      signOut: 'Sign Out',
      authenticatedOwner: 'Authenticated Owner',
      checkingSession: 'Checking admin session...',
      supabaseMissingNotice:
        'Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.',
      addNewVariety: 'Add New Variety',
      newCategoryHint: 'New categories appear automatically on the storefront',
      editVarietyPrefix: 'Edit Variety:',
      form: {
        itemNameLabel: 'Item Name *',
        itemNamePlaceholder: 'e.g., Chicken Boneless Pickle',
        categoryLabel: 'Category *',
        categoryPlaceholder: 'Select or type a category',
        quickTapCategories: 'Quick Tap Category',
        descriptionLabel: 'Description *',
        descriptionPlaceholder:
          'Describe ingredients, cooking style, and taste profile...',
        price250gLabel: '250g Price (₹) *',
        price500gLabel: '500g Price (₹) *',
        price1kgLabel: '1kg Price (₹) *',
        badgeLabel: 'Highlight Badge',
        badgeDefault: 'Made Fresh on Order',
        allowSpiceLabel: 'Allow Spice Selection (Mild / Medium / Spicy)',
        photoLabel: 'Product Photo',
        replacePhotoLabel: 'Replace Product Photo (Optional)',
        selectedLabel: 'Selected:',
        removePhoto: 'Remove',
        photoHelper: 'Uploads to Supabase Storage bucket product-images.',
        validationMissing:
          'Please fill in item name, category, and description.',
        validationPrices: 'Please enter valid non-negative numeric prices.',
        save: 'Save',
        addVarietyBtn: 'Save',
        saving: 'Saving...',
        cancel: 'Cancel',
      },
      liveMenuHeading: 'Live Menu Varieties',
      liveMenuSubheading:
        'Tap stock badges for instant updates, or edit details inline.',
      searchPlaceholder: 'Search name or category...',
      noProductsDb: 'No menu items in Supabase yet.',
      noProductsMatch: 'No varieties match your search or filter.',
      noProductsDbHint:
        'Use the "Add New Variety" form above to add your first pickle or paste.',
      noProductsMatchHint:
        'Try clearing your search term or selecting "All" categories.',
      noPhoto: 'No Photo',
      spiceCustomizableTag: 'Spice: Mild / Med / Spicy',
      fixedRecipeTag: 'Fixed Recipe',
      availableFresh: 'Available Fresh',
      soldOut: 'Sold Out',
      edit: 'Edit',
      closeEditor: 'Close Editor',
      deleteBtn: 'Delete',
      confirmDelete: 'Confirm Delete',
      deleting: 'Deleting...',
      cancel: 'Cancel',
      feedbackAdded: 'Added to the live menu:',
      feedbackUpdated: 'Updated successfully:',
      feedbackDeleted: 'Deleted from the menu:',
      feedbackStockPrefix: 'Stock updated:',
    },
  },
  te: {
    storefront: {
      brandTitle: 'ఇక్ష్వాక్ పికిల్స్',
      brandSubtitle: '100% ఇంట్లో తయారు • హైదరాబాద్',
      navMenu: 'మెనూ',
      navPromise: 'మా హామీ',
      navContact: 'సంప్రదించండి',
      admin: 'అడ్మిన్',
      inquiryBag: 'ఆర్డర్ బ్యాగ్',
      whatsappShort: 'వాట్సాప్',
      heroPill: 'ఆర్డర్‌పై తాజాగా తయారీ • హైదరాబాద్, తెలంగాణ',
      heroHeadlineStart: 'అసలైన ఇంటి పచ్చళ్ళు,',
      heroHeadlineAccent: 'మీరు కోరుకున్న రుచిలో.',
      heroDescription:
        'సంప్రదాయ తెలుగు నాన్-వెజ్ పచ్చళ్ళు మరియు స్వచ్ఛమైన వంటగది పేస్ట్‌లు — రోట్లో దంచిన మసాలాలు, గానుగ నూనె మరియు పూర్తి ఇంటి శుభ్రతతో తాజాగా తయారు చేయబడతాయి.',
      badgeSpice: 'కారం ఎంపిక: తక్కువ / మధ్యస్థం / ఎక్కువ',
      badgePreservatives: 'ప్రిజర్వేటివ్స్ & కృత్రిమ రంగులు లేవు',
      badgeBulk: 'బల్క్ & రిటైల్ ఆర్డర్లు అందుబాటులో ఉన్నాయి',
      exploreMenuCta: 'మెనూ & ధరలు చూడండి',
      chatWhatsappCta: 'వాట్సాప్‌లో చాట్ చేయండి',
      menuEyebrow: 'తాజా బ్యాచ్ మెనూ',
      menuHeading: 'సంప్రదాయ పచ్చళ్ళు & స్వచ్ఛమైన పేస్ట్‌లు',
      menuSubheading:
        'మీకు కావలసిన ప్యాక్ సైజు మరియు కారం స్థాయిని ఎంచుకుని ఆర్డర్ బ్యాగ్‌లో వేయండి లేదా నేరుగా వాట్సాప్‌లో ఆర్డర్ చేయండి.',
      categoryAll: 'అన్నీ',
      emptyCategoryTitle: 'ఈ వర్గంలో ఇంకా రకాలు లేవు.',
      emptyCategoryDesc:
        'మరో వర్గాన్ని చూడండి లేదా ప్రత్యేక ఆర్డర్ కోసం వాట్సాప్‌లో మెసేజ్ చేయండి.',
      placeholderSub: 'ఇంట్లో తాజాగా తయారు',
      availableFresh: 'అందుబాటులో ఉంది',
      batchFull: 'స్టాక్ అయిపోయింది',
      jarSuffix: 'ప్యాక్',
      quoteLabel: 'ధర',
      customBulkQuote: 'బల్క్ ధర కోసం సంప్రదించండి',
      packSizeLabel: 'ప్యాక్ పరిమాణం',
      spiceLevelLabel: 'కారం స్థాయి',
      addToBag: 'బ్యాగ్‌లో వేయండి',
      orderOnWhatsapp: 'వాట్సాప్‌లో ఆర్డర్ చేయండి',
      promiseEyebrow: 'ఇక్ష్వాక్ నాణ్యత ప్రమాణం',
      promiseHeading: 'ఇంటి వంట సంప్రదాయంతో తయారీ',
      pillars: {
        madeFreshTitle: 'ఆర్డర్‌పై తాజాగా తయారీ',
        madeFreshDesc:
          'మీ ఆర్డర్ నిర్ధారించిన తర్వాతే ప్రతి బ్యాచ్ తాజాగా వండుతాము — నిల్వ ఉంచిన పాత పచ్చళ్ళు ఎప్పటికీ ఇవ్వము.',
        customSpiceTitle: 'మీ రుచికి తగ్గ కారం',
        customSpiceDesc:
          'మీ ఇంటి రుచికి అనుగుణంగా ప్రతి నాన్-వెజ్ పచ్చడిలో తక్కువ, మధ్యస్థం లేదా ఎక్కువ కారం ఎంచుకోవచ్చు.',
        zeroPreservativesTitle: 'ప్రిజర్వేటివ్స్ లేవు',
        zeroPreservativesDesc:
          'కృత్రిమ రంగులు, రసాయనాలు లేవు — స్వచ్ఛమైన నూనెలు మరియు సంప్రదాయ మసాలాలతోనే సహజంగా నిల్వ ఉంటుంది.',
        hygieneTitle: 'పరిశుభ్రత & జాగ్రత్త',
        hygieneDesc:
          'హైదరాబాద్‌లోని మా ఇంటి వంటగదిలో శుభ్రమైన ముక్కలు, వేయించిన మసాలాలు మరియు సీల్ చేసిన ఫుడ్-గ్రేడ్ జార్లలో ప్యాక్ చేస్తాము.',
      },
      footerLocation: 'హైదరాబాద్, తెలంగాణ • బల్క్ & రిటైల్ ఆర్డర్లు అందుబాటులో ఉన్నాయి',
      footerWhatsappOrder: 'వాట్సాప్‌లో ఆర్డర్ చేయండి',
      footerCopyright: '© ఇక్ష్వాక్ పికిల్స్. 100% ఇంట్లో తయారు • హైదరాబాద్.',
      bag: {
        title: 'ఆర్డర్ బ్యాగ్',
        emptyShort: 'ఇంకా ఏవీ ఎంచుకోలేదు',
        itemsReadySingular: 'వస్తువు వాట్సాప్ ఆర్డర్‌కు సిద్ధం',
        itemsReadyPlural: 'వస్తువులు వాట్సాప్ ఆర్డర్‌కు సిద్ధం',
        clear: 'ఖాళీ చేయండి',
        emptyTitle: 'మీ ఆర్డర్ బ్యాగ్ ఖాళీగా ఉంది',
        emptyDesc:
          'మెనూ నుండి మీకు నచ్చిన ప్యాక్ సైజులు మరియు కారం స్థాయిలను ఎంచుకుని ఒకేసారి వాట్సాప్‌లో ఆర్డర్ పంపండి.',
        spicePrefix: 'కారం',
        eachLabel: 'ఒక్కోటి',
        bulkNoteShort: 'బల్క్ ధర వాట్సాప్‌లో తెలియజేస్తాము',
        estimatedTotal: 'అంచనా మొత్తం',
        customQuote: 'బల్క్ ధర',
        bulkFooterNote:
          'బల్క్ పరిమాణాన్ని బట్టి వాట్సాప్‌లో ఖచ్చితమైన ధర తెలియజేయబడుతుంది.',
        standardFooterNote:
          'తుది నిర్ధారణ & డెలివరీ వివరాలు వాట్సాప్‌లో పంపబడతాయి.',
        sendFullOrder: 'పూర్తి ఆర్డర్ వాట్సాప్‌లో పంపండి',
      },
    },
    admin: {
      backToStorefront: 'స్టోర్‌ఫ్రంట్‌కు తిరిగి వెళ్ళండి',
      storefrontLink: 'స్టోర్‌ఫ్రంట్',
      portalTitle: 'ఇక్ష్వాక్ పికిల్స్ అడ్మిన్',
      loginTitle: 'అడ్మిన్ లాగిన్',
      loginSubtitle: 'మెనూ రకాలు, స్టాక్ & ధరలను నిర్వహించడానికి లాగిన్ అవ్వండి',
      emailLabel: 'ఇమెయిల్',
      passwordLabel: 'పాస్‌వర్డ్',
      passwordPlaceholder: 'మీ పాస్‌వర్డ్ నమోదు చేయండి',
      signIn: 'లాగిన్ అవ్వండి',
      signingIn: 'లాగిన్ అవుతోంది...',
      signOut: 'లాగ్ అవుట్',
      authenticatedOwner: 'నిర్వాహకులు',
      checkingSession: 'అడ్మిన్ సెషన్ తనిఖీ చేస్తోంది...',
      supabaseMissingNotice:
        'Supabase కాన్ఫిగర్ చేయబడలేదు. .env.local ఫైల్‌లో NEXT_PUBLIC_SUPABASE_URL మరియు NEXT_PUBLIC_SUPABASE_ANON_KEY జతచేయండి.',
      addNewVariety: 'కొత్త రకం జోడించండి',
      newCategoryHint: 'కొత్త వర్గాలు స్టోర్‌ఫ్రంట్‌లో స్వయంచాలకంగా కనిపిస్తాయి',
      editVarietyPrefix: 'రకాన్ని మార్చండి:',
      form: {
        itemNameLabel: 'పచ్చడి పేరు *',
        itemNamePlaceholder: 'ఉదా: చికెన్ బోన్‌లెస్ పచ్చడి',
        categoryLabel: 'వర్గం *',
        categoryPlaceholder: 'వర్గాన్ని ఎంచుకోండి లేదా టైప్ చేయండి',
        quickTapCategories: 'త్వరిత వర్గం ఎంపిక',
        descriptionLabel: 'వివరణ *',
        descriptionPlaceholder: 'పదార్థాలు, తయారీ విధానం మరియు రుచి వివరించండి...',
        price250gLabel: '250గ్రా ధర (₹) *',
        price500gLabel: '500గ్రా ధర (₹) *',
        price1kgLabel: '1కేజీ ధర (₹) *',
        badgeLabel: 'ప్రత్యేక బ్యాడ్జ్',
        badgeDefault: 'Made Fresh on Order',
        allowSpiceLabel: 'కారం స్థాయి ఎంపిక (తక్కువ / మధ్యస్థం / ఎక్కువ)',
        photoLabel: 'ఫోటో ఎంచుకోండి',
        replacePhotoLabel: 'కొత్త ఫోటో మార్చండి (ఐచ్ఛికం)',
        selectedLabel: 'ఎంచుకున్నది:',
        removePhoto: 'తొలగించండి',
        photoHelper: 'Supabase Storage (product-images) లో అప్‌లోడ్ అవుతుంది.',
        validationMissing: 'దయచేసి పచ్చడి పేరు, వర్గం మరియు వివరణ నమోదు చేయండి.',
        validationPrices: 'దయచేసి సరైన ధరలు (0 లేదా అంతకంటే ఎక్కువ) నమోదు చేయండి.',
        save: 'సేవ్ చేయండి',
        addVarietyBtn: 'సేవ్ చేయండి',
        saving: 'సేవ్ అవుతోంది...',
        cancel: 'రద్దు',
      },
      liveMenuHeading: 'ప్రస్తుత మెనూ రకాలు',
      liveMenuSubheading:
        'స్టాక్ మార్చడానికి బటన్‌పై నొక్కండి లేదా వివరాలు మార్చండి.',
      searchPlaceholder: 'పేరు లేదా వర్గం ద్వారా వెతకండి...',
      noProductsDb: 'Supabase లో ఇంకా మెనూ రకాలు లేవు.',
      noProductsMatch: 'మీ శోధనకు సరిపోయే రకాలు కనుగొనబడలేదు.',
      noProductsDbHint:
        'మొదటి పచ్చడి లేదా పేస్ట్‌ను జోడించడానికి పై ఫారమ్‌ను ఉపయోగించండి.',
      noProductsMatchHint:
        'వెతుకులాట క్లియర్ చేయండి లేదా "అన్నీ" వర్గాన్ని ఎంచుకోండి.',
      noPhoto: 'ఫోటో లేదు',
      spiceCustomizableTag: 'కారం: తక్కువ / మధ్య / ఎక్కువ',
      fixedRecipeTag: 'స్థిర రుచి',
      availableFresh: 'అందుబాటులో ఉంది',
      soldOut: 'స్టాక్ అయిపోయింది',
      edit: 'మార్చండి',
      closeEditor: 'మూసివేయండి',
      deleteBtn: 'తొలగించండి',
      confirmDelete: 'తొలగించడం నిర్ధారించండి',
      deleting: 'తొలగిస్తోంది...',
      cancel: 'రద్దు',
      feedbackAdded: 'మెనూకు జోడించబడింది:',
      feedbackUpdated: 'విజయవంతంగా అప్‌డేట్ చేయబడింది:',
      feedbackDeleted: 'మెనూ నుండి తొలగించబడింది:',
      feedbackStockPrefix: 'స్టాక్ అప్‌డేట్:',
    },
  },
};

interface LanguageContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: TranslationDictionary;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(
  undefined
);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>('en');

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'te' || saved === 'en') {
      const frame = window.requestAnimationFrame(() => {
        setLangState(saved);
      });
      return () => window.cancelAnimationFrame(frame);
    }
    return undefined;
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((nextLang: Language) => {
    setLangState(nextLang);
    try {
      window.localStorage.setItem(STORAGE_KEY, nextLang);
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => {
      const next: Language = prev === 'en' ? 'te' : 'en';
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      setLang,
      toggleLang,
      t: TRANSLATIONS[lang],
    }),
    [lang, setLang, toggleLang]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
