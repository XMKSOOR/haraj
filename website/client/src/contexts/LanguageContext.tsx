import React, { createContext, useContext, useState, useEffect } from 'react';

type Language = 'ar' | 'en';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  isRTL: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// Translation keys
const translations = {
  ar: {
    // App
    'app.title': 'سوق سوريا',
    'app.description': 'منصة سوريا الإلكترونية للبيع والشراء',
    
    // Navigation
    'nav.home': 'الرئيسية',
    'nav.products': 'المنتجات',
    'nav.categories': 'الفئات',
    'nav.search': 'البحث',
    'nav.login': 'تسجيل الدخول',
    'nav.register': 'إنشاء حساب',
    'nav.profile': 'الملف الشخصي',
    'nav.logout': 'تسجيل الخروج',
    'nav.myProducts': 'منتجاتي',
    'nav.favorites': 'المفضلة',
    'nav.createProduct': 'إضافة منتج',
    
    // Auth
    'auth.login': 'تسجيل الدخول',
    'auth.register': 'إنشاء حساب',
    'auth.email': 'البريد الإلكتروني',
    'auth.password': 'كلمة المرور',
    'auth.confirmPassword': 'تأكيد كلمة المرور',
    'auth.firstName': 'الاسم الأول',
    'auth.lastName': 'اسم العائلة',
    'auth.username': 'اسم المستخدم',
    'auth.phone': 'رقم الهاتف',
    'auth.city': 'المدينة',
    'auth.governorate': 'المحافظة',
    'auth.forgotPassword': 'نسيت كلمة المرور؟',
    'auth.rememberMe': 'تذكرني',
    'auth.alreadyHaveAccount': 'لديك حساب بالفعل؟',
    'auth.dontHaveAccount': 'ليس لديك حساب؟',
    'auth.loginSuccess': 'تم تسجيل الدخول بنجاح',
    'auth.registerSuccess': 'تم إنشاء الحساب بنجاح',
    'auth.logoutSuccess': 'تم تسجيل الخروج بنجاح',
    
    // Products
    'products.title': 'المنتجات',
    'products.create': 'إضافة منتج جديد',
    'products.edit': 'تعديل المنتج',
    'products.delete': 'حذف المنتج',
    'products.view': 'عرض المنتج',
    'products.addToFavorites': 'إضافة للمفضلة',
    'products.removeFromFavorites': 'إزالة من المفضلة',
    'products.contactSeller': 'تواصل مع البائع',
    'products.negotiable': 'قابل للتفاوض',
    'products.urgent': 'عاجل',
    'products.featured': 'مميز',
    'products.condition': 'الحالة',
    'products.price': 'السعر',
    'products.location': 'الموقع',
    'products.description': 'الوصف',
    'products.images': 'الصور',
    'products.category': 'الفئة',
    'products.subcategory': 'الفئة الفرعية',
    'products.currency': 'العملة',
    'products.status': 'الحالة',
    'products.views': 'المشاهدات',
    'products.daysLeft': 'أيام متبقية',
    'products.expired': 'منتهي الصلاحية',
    
    // Categories
    'categories.title': 'الفئات',
    'categories.cars': 'سيارات',
    'categories.realEstate': 'عقارات',
    'categories.electronics': 'إلكترونيات',
    'categories.furniture': 'أثاث',
    'categories.jobs': 'وظائف',
    'categories.services': 'خدمات',
    'categories.fashion': 'أزياء',
    'categories.books': 'كتب',
    'categories.sports': 'رياضة',
    'categories.pets': 'حيوانات أليفة',
    'categories.other': 'أخرى',
    
    // Search
    'search.title': 'البحث',
    'search.placeholder': 'ابحث عن منتجات...',
    'search.filters': 'المرشحات',
    'search.clearFilters': 'مسح المرشحات',
    'search.minPrice': 'السعر الأدنى',
    'search.maxPrice': 'السعر الأقصى',
    'search.location': 'الموقع',
    'search.category': 'الفئة',
    'search.condition': 'الحالة',
    'search.sortBy': 'ترتيب حسب',
    'search.newest': 'الأحدث',
    'search.oldest': 'الأقدم',
    'search.priceLow': 'السعر: من الأقل',
    'search.priceHigh': 'السعر: من الأعلى',
    'search.popular': 'الأكثر شعبية',
    'search.relevance': 'الأكثر صلة',
    
    // Profile
    'profile.title': 'الملف الشخصي',
    'profile.edit': 'تعديل الملف الشخصي',
    'profile.save': 'حفظ التغييرات',
    'profile.cancel': 'إلغاء',
    'profile.verified': 'موثق',
    'profile.notVerified': 'غير موثق',
    'profile.stats': 'الإحصائيات',
    'profile.totalProducts': 'إجمالي المنتجات',
    'profile.totalSales': 'إجمالي المبيعات',
    'profile.rating': 'التقييم',
    'profile.reviews': 'المراجعات',
    
    // Common
    'common.loading': 'جاري التحميل...',
    'common.error': 'حدث خطأ',
    'common.success': 'تم بنجاح',
    'common.cancel': 'إلغاء',
    'common.save': 'حفظ',
    'common.delete': 'حذف',
    'common.edit': 'تعديل',
    'common.view': 'عرض',
    'common.close': 'إغلاق',
    'common.back': 'رجوع',
    'common.next': 'التالي',
    'common.previous': 'السابق',
    'common.submit': 'إرسال',
    'common.reset': 'إعادة تعيين',
    'common.search': 'بحث',
    'common.filter': 'تصفية',
    'common.sort': 'ترتيب',
    'common.all': 'الكل',
    'common.none': 'لا شيء',
    'common.yes': 'نعم',
    'common.no': 'لا',
    'common.new': 'جديد',
    'common.used': 'مستعمل',
    'common.likeNew': 'كالجديد',
    'common.good': 'جيد',
    'common.fair': 'مقبول',
    'common.poor': 'سيء',
    
    // Messages
    'messages.noProducts': 'لا توجد منتجات',
    'messages.noFavorites': 'لا توجد منتجات في المفضلة',
    'messages.noResults': 'لا توجد نتائج',
    'messages.loading': 'جاري التحميل...',
    'messages.error': 'حدث خطأ أثناء التحميل',
    'messages.success': 'تم العملية بنجاح',
    'messages.confirmDelete': 'هل أنت متأكد من الحذف؟',
    'messages.deleteSuccess': 'تم الحذف بنجاح',
    'messages.updateSuccess': 'تم التحديث بنجاح',
    'messages.createSuccess': 'تم الإنشاء بنجاح',
    
    // Footer
    'footer.about': 'حول الموقع',
    'footer.contact': 'اتصل بنا',
    'footer.privacy': 'سياسة الخصوصية',
    'footer.terms': 'شروط الاستخدام',
    'footer.help': 'المساعدة',
    'footer.faq': 'الأسئلة الشائعة',
  },
  en: {
    // App
    'app.title': 'Syria Marketplace',
    'app.description': 'Syria\'s leading online marketplace for buying and selling',
    
    // Navigation
    'nav.home': 'Home',
    'nav.products': 'Products',
    'nav.categories': 'Categories',
    'nav.search': 'Search',
    'nav.login': 'Login',
    'nav.register': 'Register',
    'nav.profile': 'Profile',
    'nav.logout': 'Logout',
    'nav.myProducts': 'My Products',
    'nav.favorites': 'Favorites',
    'nav.createProduct': 'Add Product',
    
    // Auth
    'auth.login': 'Login',
    'auth.register': 'Register',
    'auth.email': 'Email',
    'auth.password': 'Password',
    'auth.confirmPassword': 'Confirm Password',
    'auth.firstName': 'First Name',
    'auth.lastName': 'Last Name',
    'auth.username': 'Username',
    'auth.phone': 'Phone Number',
    'auth.city': 'City',
    'auth.governorate': 'Governorate',
    'auth.forgotPassword': 'Forgot Password?',
    'auth.rememberMe': 'Remember Me',
    'auth.alreadyHaveAccount': 'Already have an account?',
    'auth.dontHaveAccount': "Don't have an account?",
    'auth.loginSuccess': 'Login successful',
    'auth.registerSuccess': 'Registration successful',
    'auth.logoutSuccess': 'Logout successful',
    
    // Products
    'products.title': 'Products',
    'products.create': 'Add New Product',
    'products.edit': 'Edit Product',
    'products.delete': 'Delete Product',
    'products.view': 'View Product',
    'products.addToFavorites': 'Add to Favorites',
    'products.removeFromFavorites': 'Remove from Favorites',
    'products.contactSeller': 'Contact Seller',
    'products.negotiable': 'Negotiable',
    'products.urgent': 'Urgent',
    'products.featured': 'Featured',
    'products.condition': 'Condition',
    'products.price': 'Price',
    'products.location': 'Location',
    'products.description': 'Description',
    'products.images': 'Images',
    'products.category': 'Category',
    'products.subcategory': 'Subcategory',
    'products.currency': 'Currency',
    'products.status': 'Status',
    'products.views': 'Views',
    'products.daysLeft': 'Days Left',
    'products.expired': 'Expired',
    
    // Categories
    'categories.title': 'Categories',
    'categories.cars': 'Cars',
    'categories.realEstate': 'Real Estate',
    'categories.electronics': 'Electronics',
    'categories.furniture': 'Furniture',
    'categories.jobs': 'Jobs',
    'categories.services': 'Services',
    'categories.fashion': 'Fashion',
    'categories.books': 'Books',
    'categories.sports': 'Sports',
    'categories.pets': 'Pets',
    'categories.other': 'Other',
    
    // Search
    'search.title': 'Search',
    'search.placeholder': 'Search for products...',
    'search.filters': 'Filters',
    'search.clearFilters': 'Clear Filters',
    'search.minPrice': 'Min Price',
    'search.maxPrice': 'Max Price',
    'search.location': 'Location',
    'search.category': 'Category',
    'search.condition': 'Condition',
    'search.sortBy': 'Sort By',
    'search.newest': 'Newest',
    'search.oldest': 'Oldest',
    'search.priceLow': 'Price: Low to High',
    'search.priceHigh': 'Price: High to Low',
    'search.popular': 'Most Popular',
    'search.relevance': 'Most Relevant',
    
    // Profile
    'profile.title': 'Profile',
    'profile.edit': 'Edit Profile',
    'profile.save': 'Save Changes',
    'profile.cancel': 'Cancel',
    'profile.verified': 'Verified',
    'profile.notVerified': 'Not Verified',
    'profile.stats': 'Statistics',
    'profile.totalProducts': 'Total Products',
    'profile.totalSales': 'Total Sales',
    'profile.rating': 'Rating',
    'profile.reviews': 'Reviews',
    
    // Common
    'common.loading': 'Loading...',
    'common.error': 'An error occurred',
    'common.success': 'Success',
    'common.cancel': 'Cancel',
    'common.save': 'Save',
    'common.delete': 'Delete',
    'common.edit': 'Edit',
    'common.view': 'View',
    'common.close': 'Close',
    'common.back': 'Back',
    'common.next': 'Next',
    'common.previous': 'Previous',
    'common.submit': 'Submit',
    'common.reset': 'Reset',
    'common.search': 'Search',
    'common.filter': 'Filter',
    'common.sort': 'Sort',
    'common.all': 'All',
    'common.none': 'None',
    'common.yes': 'Yes',
    'common.no': 'No',
    'common.new': 'New',
    'common.used': 'Used',
    'common.likeNew': 'Like New',
    'common.good': 'Good',
    'common.fair': 'Fair',
    'common.poor': 'Poor',
    
    // Messages
    'messages.noProducts': 'No products found',
    'messages.noFavorites': 'No favorites found',
    'messages.noResults': 'No results found',
    'messages.loading': 'Loading...',
    'messages.error': 'Error loading data',
    'messages.success': 'Operation completed successfully',
    'messages.confirmDelete': 'Are you sure you want to delete?',
    'messages.deleteSuccess': 'Deleted successfully',
    'messages.updateSuccess': 'Updated successfully',
    'messages.createSuccess': 'Created successfully',
    
    // Footer
    'footer.about': 'About',
    'footer.contact': 'Contact',
    'footer.privacy': 'Privacy Policy',
    'footer.terms': 'Terms of Service',
    'footer.help': 'Help',
    'footer.faq': 'FAQ',
  },
};

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('language');
    return (saved as Language) || 'ar';
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('language', lang);
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  };

  const t = (key: string): string => {
    return translations[language][key] || key;
  };

  const isRTL = language === 'ar';

  useEffect(() => {
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
  }, [language]);

  const value: LanguageContextType = {
    language,
    setLanguage,
    t,
    isRTL,
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

