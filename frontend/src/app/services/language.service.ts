import { Injectable, signal, computed } from '@angular/core';

export type Locale = 'fr' | 'ar';

// Comprehensive built-in dictionary for instant 0ms translation
const DICTIONARY: Record<string, { ar: string; fr: string }> = {
  // Categories
  'mode': { fr: 'Mode', ar: 'الموضة والملابس' },
  'vêtements': { fr: 'Vêtements', ar: 'الملابس' },
  'vetements': { fr: 'Vêtements', ar: 'الملابس' },
  'électronique': { fr: 'Électronique', ar: 'إلكترونيات' },
  'electronique': { fr: 'Électronique', ar: 'إلكترونيات' },
  'maison': { fr: 'Maison', ar: 'الأجهزة المنزلية' },
  'appareils de la maison': { fr: 'Appareils de la Maison', ar: 'الأجهزة المنزلية' },
  'beauté': { fr: 'Beauté', ar: 'مستحضرات التجميل' },
  'beaute': { fr: 'Beauté', ar: 'مستحضرات التجميل' },
  'cosmétiques': { fr: 'Cosmétiques', ar: 'مستحضرات التجميل' },
  'cosmetiques': { fr: 'Cosmétiques', ar: 'مستحضرات التجميل' },
  'accessoires': { fr: 'Accessoires', ar: 'إكسسوارات' },
  'chaussures': { fr: 'Chaussures', ar: 'الأحذية' },
  'chaussure': { fr: 'Chaussure', ar: 'حذاء' },
  'parfum': { fr: 'Parfum', ar: 'عطور' },
  'parfums': { fr: 'Parfums', ar: 'العطور' },

  // Genders
  'homme': { fr: 'Homme', ar: 'رجالي' },
  'hommes': { fr: 'Hommes', ar: 'رجال' },
  'femme': { fr: 'Femme', ar: 'نسائي' },
  'femmes': { fr: 'Femmes', ar: 'نساء' },
  'enfant': { fr: 'Enfant', ar: 'أطفال' },
  'enfants': { fr: 'Enfants', ar: 'أطفال' },
  'mixte': { fr: 'Mixte', ar: 'للجنسين' },
  'unisexe': { fr: 'Unisexe', ar: 'للجنسين' },

  // Colors
  'noir': { fr: 'Noir', ar: 'أسود' },
  'noire': { fr: 'Noire', ar: 'سوداء' },
  'blanc': { fr: 'Blanc', ar: 'أبيض' },
  'blanche': { fr: 'Blanche', ar: 'بيضاء' },
  'rouge': { fr: 'Rouge', ar: 'أحمر' },
  'bleu': { fr: 'Bleu', ar: 'أزرق' },
  'bleue': { fr: 'Bleue', ar: 'زرقاء' },
  'vert': { fr: 'Vert', ar: 'أخضر' },
  'verte': { fr: 'Verte', ar: 'خضراء' },
  'jaune': { fr: 'Jaune', ar: 'أصفر' },
  'marron': { fr: 'Marron', ar: 'بني' },
  'gris': { fr: 'Gris', ar: 'رمادي' },
  'grise': { fr: 'Grise', ar: 'رمادية' },
  'rose': { fr: 'Rose', ar: 'وردي' },
  'violet': { fr: 'Violet', ar: 'بنفسجي' },
  'orange': { fr: 'Orange', ar: 'برتقالي' },
  'doré': { fr: 'Doré', ar: 'ذهبي' },
  'dore': { fr: 'Doré', ar: 'ذهبي' },
  'argenté': { fr: 'Argenté', ar: 'فضي' },
  'argente': { fr: 'Argenté', ar: 'فضي' },
  'or': { fr: 'Or', ar: 'ذهبي' },
  'argent': { fr: 'Argent', ar: 'فضي' },
  'beige': { fr: 'Beige', ar: 'بيج' },
  'kaki': { fr: 'Kaki', ar: 'كاكي' },
  'multicolore': { fr: 'Multicolore', ar: 'متعدد الألوان' },

  // Sizes & Attributes
  'taille': { fr: 'Taille', ar: 'المقاس' },
  'tailles': { fr: 'Tailles', ar: 'المقاسات' },
  'couleur': { fr: 'Couleur', ar: 'اللون' },
  'couleurs': { fr: 'Couleurs', ar: 'الألوان' },
  'petit': { fr: 'Petit', ar: 'صغير' },
  'petite': { fr: 'Petite', ar: 'صغيرة' },
  'moyen': { fr: 'Moyen', ar: 'متوسط' },
  'moyenne': { fr: 'Moyenne', ar: 'متوسطة' },
  'grand': { fr: 'Grand', ar: 'كبير' },
  'grande': { fr: 'Grande', ar: 'كبيرة' },

  // Common Product Words
  'montre': { fr: 'Montre', ar: 'ساعة' },
  'montre connectée': { fr: 'Montre connectée', ar: 'ساعة ذكية' },
  'smartwatch': { fr: 'Smartwatch', ar: 'ساعة ذكية' },
  'sac': { fr: 'Sac', ar: 'حقيبة' },
  'sac à main': { fr: 'Sac à main', ar: 'حقيبة يد' },
  'sac à dos': { fr: 'Sac à dos', ar: 'حقيبة ظهر' },
  'lunettes': { fr: 'Lunettes', ar: 'نظارات' },
  'lunettes de soleil': { fr: 'Lunettes de soleil', ar: 'نظارات شمسية' },
  'chemise': { fr: 'Chemise', ar: 'قميص' },
  't-shirt': { fr: 'T-shirt', ar: 'تيشيرت' },
  'robe': { fr: 'Robe', ar: 'فستان' },
  'pantalon': { fr: 'Pantalon', ar: 'بنطلون' },
  'jeans': { fr: 'Jeans', ar: 'جينز' },
  'veste': { fr: 'Veste', ar: 'سترة' },
  'manteau': { fr: 'Manteau', ar: 'معطف' },
  'baskets': { fr: 'Baskets', ar: 'حذاء رياضي' },
  'sandales': { fr: 'Sandales', ar: 'صندل' },
  'escarpins': { fr: 'Escarpins', ar: 'حذاء كعب' },
  'collier': { fr: 'Collier', ar: 'قلادة' },
  'bague': { fr: 'Bague', ar: 'خاتم' },
  'bracelet': { fr: 'Bracelet', ar: 'سوار' },
  'écouteurs': { fr: 'Écouteurs', ar: 'سماعات أذن' },
  'casque': { fr: 'Casque', ar: 'سماعات رأس' },
  'airpods': { fr: 'AirPods', ar: 'سماعات لاسلكية' },
  'téléphone': { fr: 'Téléphone', ar: 'هاتف' },
  'smartphone': { fr: 'Smartphone', ar: 'هاتف ذكي' },
  'coque': { fr: 'Coque', ar: 'غلاف حماية' },
  'chargeur': { fr: 'Chargeur', ar: 'شاحن' },
  'câble': { fr: 'Câble', ar: 'سلك شحن' },
  'luxe': { fr: 'Luxe', ar: 'فاخر' },
  'qualité': { fr: 'Qualité', ar: 'جودة' },
  'cuir': { fr: 'Cuir', ar: 'جلد' },
  'coton': { fr: 'Coton', ar: 'قطن' },
  'étanche': { fr: 'Étanche', ar: 'مقاوم للماء' },
  'sans fil': { fr: 'Sans fil', ar: 'لاسلكي' },
  'bluetooth': { fr: 'Bluetooth', ar: 'بلوتوث' },
  'livraison': { fr: 'Livraison', ar: 'توصيل' },
  'livraison gratuite': { fr: 'Livraison gratuite', ar: 'توصيل مجاني' },
  'en stock': { fr: 'En stock', ar: 'متوفر' },
  'rupture de stock': { fr: 'Rupture de stock', ar: 'نفذت الكمية' },
  'nouveau': { fr: 'Nouveau', ar: 'جديد' },
  'promotion': { fr: 'Promotion', ar: 'تخفيض' },
  'solde': { fr: 'Solde', ar: 'تخفيضات' },
  'gratuit': { fr: 'Gratuit', ar: 'مجاني' },
  'gratuite': { fr: 'Gratuite', ar: 'مجاني' }
};

const FR_TRANSLATIONS = {
      'nav.home': 'Accueil',
      'nav.shop': 'Boutique',
      'nav.cart': 'Panier',
      'nav.profile': 'Profil',
      'nav.register': 'S\'INSCRIRE',
      'nav.login': 'Connexion',
      'nav.logout': 'Déconnexion',
      'nav.search': 'Rechercher un produit...',
      'footer.made_in': 'Fièrement fabriqué en Mauritanie',
      'footer.developed_by': 'plateforme développée par',
      'home.shop_now': 'ACHETEZ MAINTENANT',
      'home.cat_msg': 'Collections sélectionnées pour vous',
      'home.all_msg': 'Les articles les plus convoités',
      'home.categories': 'Nos Catégories',
      'home.category_label': 'Catégorie',
      'home.all_products': 'Nos Pépites',
      'home.full_catalog': 'Catalogue Complet',
      'product.add_to_cart': 'AJOUTER AU PANIER',
      'product.buy_now': 'ACHETER MAINTENANT',
      'product.stock_in': 'En stock',
      'product.stock_out': 'Rupture',
      'product.description': 'Description',
      'product.colors': 'Couleurs',
      'product.sizes': 'Tailles',
      'product.features': 'Caractéristiques',
      'product.shipping_info': 'Nouakchott uniquement',
      'common.price_label': 'MRU',
      'common.loading': 'Chargement...',
      'common.error': 'Erreur',
      'common.back': 'Retour',
      'common.contact': 'Contact :',
      'cart.title': 'Mon Panier',
      'cart.empty': 'Votre panier est vide',
      'cart.empty_msg': 'Il semble que vous n\'ayez pas encore trouvé votre bonheur. Explorez nos dernières collections !',
      'cart.total': 'Total',
      'cart.checkout': 'COMMANDER',
      'cart.clear': 'Vider le panier',
      'cart.quality_badge': 'Produit de qualité',
      'cart.vat_included': 'TVA Incluse',
      'cart.security_badge': 'Sécurité 100%',
      'checkout.title': 'Finaliser la commande',
      'checkout.delivery': 'Détails de livraison',
      'checkout.name': 'Nom complet',
      'checkout.address': 'Adresse de livraison',
      'checkout.phone': 'Numéro de téléphone',
      'checkout.confirm': 'CONFIRMER LA COMMANDE',
      'checkout.district_placeholder': 'Sélectionner votre quartier',
      'checkout.fill_fields': 'Veuillez remplir tous les champs obligatoires',
      'checkout.exact_amount': 'Préparez le montant exact pour faciliter l\'échange avec le livreur.',
      'district.tevragh': 'Tevragh Zeina',
      'district.ksar': 'Ksar',
      'district.teyarett': 'Teyarett',
      'district.darnaim': 'Dar Naim',
      'district.toujounine': 'Toujounine',
      'district.arafat': 'Arafat',
      'district.sebkha': 'Sebkha',
      'district.elmina': 'El Mina',
      'district.riyadh': 'Riyadh',
      'checkout.district_label': 'Quartier / Côté de la ville',
      'checkout.address_label': 'Emplacement précis',
      'checkout.payment_method': 'Mode de paiement',
      'checkout.payment_cash': 'Paiement à la livraison',
      'checkout.summary': 'Récapitulatif',
      'checkout.subtotal': 'Sous-total',
      'checkout.shipping_fee': 'Frais de livraison',
      'checkout.success_title': 'Commande confirmée !',
      'checkout.success_msg': 'Merci pour votre confiance. Notre livreur vous contactera sous peu au numéro indiqué pour la remise de votre colis.',
      'checkout.order_num': 'Numéro de commande',
      'checkout.track_order': 'Suivre ma commande',
      'auth.register_title': 'Créer un compte',
      'auth.please_login': 'Veuillez vous inscrire ou vous connecter pour commander',
      'auth.remember_me': 'Mémoriser',
      'auth.forgot_pwd': 'Mot de passe oublié ?',
      'auth.forgot_title': 'Réinitialiser le mot de passe',
      'auth.forgot_subtitle': 'Entrez votre numéro de téléphone pour recevoir un code sur votre email.',
      'auth.forgot_send_otp': 'Envoyer le code',
      'auth.forgot_no_email': 'Aucun email associé à ce compte. Contactez-nous sur WhatsApp pour récupérer votre compte.',
      'auth.forgot_otp_sent': 'Code envoyé à',
      'auth.new_password': 'Nouveau mot de passe',
      'auth.confirm_new_pwd': 'Confirmer le nouveau mot de passe',
      'auth.reset_password': 'Réinitialiser',
      'auth.reset_success': 'Mot de passe réinitialisé ! Vous pouvez maintenant vous connecter.',
      'auth.back_to_login': 'Retour à la connexion',
      'auth.no_account': 'Pas de compte ?',
      'auth.have_account': 'Déjà un compte ?',
      'auth.otp_verify': 'Vérification du code',
      'auth.otp_msg': 'Un code vous a été envoyé pour vérifier votre identité.',
      'auth.otp_expire': 'Expire dans',
      'auth.resend_otp': 'Renvoyer le code',
      'admin.dashboard': 'Tableau de Bord',
      'admin.stats': 'Statistiques',
      'admin.catalog': 'Gestion des produits',
      'admin.categories': 'Catégories',
      'admin.orders': 'Commandes Client',
      'admin.settings': 'Configuration',
      'admin.control_panel': 'Panneau de Contrôle',
      'profile.title': 'Mon Profil',
      'profile.orders': 'Mes Commandes',
      'profile.email_optional': 'Email (ajoutez un email pour vous connecter en cas de mot de passe oublié)',
      'profile.password_change': 'Changer le mot de passe',
      'profile.password_placeholder': 'Laisser vide pour conserver',
      'profile.save': 'Enregistrer',
      'profile.no_orders': 'Aucune commande',
      'profile.no_orders_msg': 'Vous n\'avez pas encore passé de commande chez YamiShop.',
      'profile.order_prefix': 'Commande',
      'profile.order_confirmed': 'Confirmée',
      'profile.order_pending': 'En attente',
      'profile.loading_orders': 'Chargement de vos commandes...',
      'profile.updated': 'Profil mis à jour !',
      'profile.invoice': 'Facture',
      'profile.download_invoice': 'Télécharger la facture',
      'cat.fashion': 'Vêtements',
      'cat.electronics': 'Électronique',
      'cat.home': 'Appareils de la Maison',
      'cat.beauty': 'Cosmétiques',
      'cat.accessories': 'Accessoires',
      'cat.shoes': 'Chaussures',
      'cat.perfume': 'Parfum',
      'msg.added_to_cart': 'Produit ajouté au panier',
      'msg.item_removed': 'Produit retiré',
      'msg.logged_in': 'Connexion réussie',
      'msg.logged_out': 'Déconnexion réussie',
      'msg.order_placed': 'Commande effectuée avec succès !',
      'msg.error_occurred': 'Une erreur est survenue',
      'msg.profile_updated': 'Profil mis à jour !',
      'msg.register_success': 'Compte créé avec succès !',
      'msg.welcome': 'Bienvenue',
      'auth.error_required': 'Champ requis',
      'auth.error_phone': 'Numéro invalide (ex: 4XXXXXXX)',
      'auth.error_pwd_len': 'Minimum 6 caractères',
      'auth.error_pwd_match': 'Les mots de passe ne correspondent pas',
      'welcome.title': 'Bienvenue sur',
      'welcome.subtitle': 'Votre destination e-commerce numéro 1. Paiement à la livraison, simple et sécurisé.',
      'welcome.start': 'COMMENCER MES ACHATS',
      'welcome.login': 'SE CONNECTER',
      'shop.no_products': 'Aucun produit trouvé',
      'shop.no_products_msg': 'Nous n\'avons aucun article correspondant à ces critères pour le moment.',
      'shop.reset_filters': 'Réinitialiser les filtres',
      'footer.return_policy': 'Politique de retour',
      'footer.privacy_policy': 'Confidentialité',
      'footer.about': 'À propos',
      'footer.about_title': 'À Propos de YamiShop',
      'footer.about_desc': 'Bienvenue chez YamiShop, votre plateforme e-commerce de référence en Mauritanie. Nous nous engageons à rapprocher le shopping de haute qualité de votre porte. Chaque article de notre catalogue est rigoureusement sélectionné pour répondre aux standards d\'excellence que vous méritez. Notre mission est de simplifier votre quotidien en vous offrant un accès facile, rapide et sécurisé aux dernières tendances.',
      'footer.how_to_order_title': 'Comment Commander ?',
      'footer.how_to_order_desc': 'Suivez ces étapes simples pour recevoir vos articles :\n\n1. **Explorez** : Parcourez notre catalogue et choisissez vos articles préférés.\n2. **Ajoutez au panier** : Sélectionnez votre couleur et taille, puis validez.\n3. **Coordonnées** : Remplissez vos informations de livraison (nom, téléphone, quartier). Pas besoin de carte bancaire !\n4. **Livraison Express** : Notre équipe vous contacte pour convenir du rendez-vous.\n5. **Paiement à la livraison** : Payez en espèces seulement après avoir reçu et vérifié votre colis.',
      'footer.symbols_title': 'Nos Engagements',
      'footer.symbols_desc_quality': 'Qualité Premium : Sélection rigoureuse de chaque article.',
      'footer.symbols_desc_security': 'Expérience Sûre : Vos données restent 100% confidentielles.',
      'footer.symbols_desc_local': 'Proximité : Une plateforme pensée par et pour les Mauritaniens.',
      'product.stock_left': 'Stock : ',
      'product.stock_finished': 'Stock épuisé',
      'seo.home_title': 'YamiShop - Meilleure Boutique E-Commerce en Mauritanie',
      'seo.home_description': 'Découvrez YamiShop, la destination shopping n°1 en Mauritanie. Mode, électronique et bien plus avec paiement à la livraison.',
      'seo.home_keywords': 'boutique mauritanie, meilleur boutique en mauritanie, shopping nouakchott, achat en ligne mauritanie, chaussures mauritanie, parfum mauritanie, électronique mauritanie, mode mauritanie'
    } as const;

export type TranslationKey = keyof typeof FR_TRANSLATIONS;

@Injectable({
  providedIn: 'root'
})
export class LanguageService {
  currentLocale = signal<Locale>('ar');
  cacheVersion = signal<number>(0);
  
  isRTL = computed(() => this.currentLocale() === 'ar');

  private apiBaseUrl = typeof window !== 'undefined' && window.location.hostname === 'localhost'
    ? 'http://localhost:5000/api'
    : 'https://yamishop-api.onrender.com/api';

  private translations: { fr: Record<TranslationKey, string>; ar: Record<TranslationKey, string> } = {
    fr: FR_TRANSLATIONS,
    ar: {
      'nav.home': 'الرئيسية',
      'nav.shop': 'المتجر',
      'nav.cart': 'السلة',
      'nav.profile': 'الملف الشخصي',
      'nav.register': 'إنشاء حساب',
      'nav.login': 'تسجيل الدخول',
      'nav.logout': 'تسجيل الخروج',
      'nav.search': 'ابحث عن منتج...',
      'footer.made_in': 'صنع بكل فخر في موريتانيا',
      'footer.developed_by': 'تم تطوير المنصة بواسطة',
      'home.shop_now': 'تسوق الآن',
      'home.cat_msg': 'تشكيلة مختارة لك',
      'home.all_msg': 'القطع الأكثر طلباً',
      'home.categories': 'أقسامنا',
      'home.category_label': 'القسم',
      'home.all_products': 'منتجاتنا المختارة',
      'home.full_catalog': 'المتجر الكامل',
      'product.add_to_cart': 'أضف للسلة',
      'product.buy_now': 'اشتري الآن',
      'product.stock_in': 'متوفر',
      'product.stock_out': 'نفذ',
      'product.description': 'الوصف',
      'product.colors': 'الألوان',
      'product.sizes': 'المقاسات',
      'product.features': 'المميزات',
      'product.shipping_info': 'نواكشوط فقط',
      'common.price_label': 'أوقية',
      'common.loading': 'جاري التحميل...',
      'common.error': 'خطأ',
      'common.back': 'رجوع',
      'common.contact': 'اتصل بنا :',
      'cart.title': 'سلة التسوق',
      'cart.empty': 'سلة التسوق فارغة حالياً',
      'cart.empty_msg': 'يبدو أنك لم تجد ما تبحث عنه بعد. استكشف أحدث مجموعاتنا!',
      'cart.total': 'الإجمالي',
      'cart.checkout': 'إتمام الطلب',
      'cart.clear': 'تفريغ السلة',
      'cart.quality_badge': 'منتج عالي الجودة',
      'cart.vat_included': 'شامل الضريبة',
      'cart.security_badge': 'أمان 100%',
      'checkout.title': 'تأكيد الطلب',
      'checkout.delivery': 'تفاصيل التوصيل',
      'checkout.name': 'الاسم الكامل',
      'checkout.address': 'عنوان التوصيل',
      'checkout.phone': 'رقم الهاتف',
      'checkout.confirm': 'تأكيد الشراء',
      'checkout.district_placeholder': 'اختر الحي الخاص بك',
      'checkout.fill_fields': 'يرجى ملء جميع الحقول المطلوبة',
      'checkout.exact_amount': 'يرجى تحضير المبلغ المحدد لتسهيل عملية التبادل مع المندوب.',
      'district.tevragh': 'تفرغ زينة',
      'district.ksar': 'لكصر',
      'district.teyarett': 'تيارت',
      'district.darnaim': 'دار النعيم',
      'district.toujounine': 'توجنين',
      'district.arafat': 'عرفات',
      'district.sebkha': 'السبخة',
      'district.elmina': 'الميناء',
      'district.riyadh': 'الرياض',
      'checkout.district_label': 'المقاطعة / الحي',
      'checkout.address_label': 'العنوان الدقيق',
      'checkout.payment_method': 'طريقة الدفع',
      'checkout.payment_cash': 'الدفع عند الاستلام',
      'checkout.summary': 'ملخص الطلب',
      'checkout.subtotal': 'المجموع الفرعي',
      'checkout.shipping_fee': 'رسوم التوصيل',
      'checkout.success_title': 'تم تأكيد طلبك!',
      'checkout.success_msg': 'شكراً لثقتكم بنا. سيتصل بكم عمال التوصيل قريباً على الرقم المسجل لتسليم طلبكم.',
      'checkout.order_num': 'رقم الطلب',
      'checkout.track_order': 'تتبع طلبي',
      'auth.register_title': 'إنشاء حساب جديد',
      'auth.please_login': 'يرجى التسجيل أو تسجيل الدخول لإتمام الطلب',
      'auth.remember_me': 'تذكرني',
      'auth.forgot_pwd': 'نسيت كلمة المرور؟',
      'auth.forgot_title': 'إعادة تعيين كلمة المرور',
      'auth.forgot_subtitle': 'أدخل رقم هاتفك لاستلام الرمز على بريدك الإلكتروني.',
      'auth.forgot_send_otp': 'إرسال الرمز',
      'auth.forgot_no_email': 'لا يوجد بريد إلكتروني مرتبط بهذا الحساب. تواصل معنا عبر واتساب للمساعدة.',
      'auth.forgot_otp_sent': 'تم إرسال الرمز إلى',
      'auth.new_password': 'كلمة المرور الجديدة',
      'auth.confirm_new_pwd': 'تأكيد كلمة المرور الجديدة',
      'auth.reset_password': 'إعادة التعيين',
      'auth.reset_success': 'تمت إعادة تعيين كلمة المرور! يمكنك الآن تسجيل الدخول.',
      'auth.back_to_login': 'العودة لتسجيل الدخول',
      'auth.no_account': 'ليس لديك حساب؟',
      'auth.have_account': 'لديك حساب بالفعل؟',
      'auth.otp_verify': 'تأكيد رمز التحقق',
      'auth.otp_msg': 'تم إرسال رمز للتحقق من هويتكم.',
      'auth.otp_expire': 'تنتهي الصلاحية خلال',
      'auth.resend_otp': 'إعادة إرسال الرمز',
      'admin.dashboard': 'لوحة التحكم',
      'admin.stats': 'الإحصائيات',
      'admin.catalog': 'إدارة المنتجات',
      'admin.categories': 'الأقسام',
      'admin.orders': 'طلبات العملاء',
      'admin.settings': 'الإعدادات',
      'admin.control_panel': 'مركز الإدارة',
      'profile.title': 'ملفي الشخصي',
      'profile.orders': 'طلباتي',
      'profile.email_optional': 'البريد الإلكتروني (أضف بريداً لتسجيل الدخول في حال نسيان كلمة المرور)',
      'profile.password_change': 'تغيير كلمة المرور',
      'profile.password_placeholder': 'اتركه فارغاً للحفاظ على الحالية',
      'profile.save': 'حفظ التغييرات',
      'profile.no_orders': 'لا توجد طلبات بعد',
      'profile.no_orders_msg': 'لم تقم بإجراء أي عمليات شراء في يامي شوب حتى الآن.',
      'profile.order_prefix': 'طلب رقم',
      'profile.order_confirmed': 'تم التأكيد',
      'profile.order_pending': 'قيد الانتظار',
      'profile.loading_orders': 'جاري تحميل طلباتك...',
      'profile.updated': 'تم تحديث الملف الشخصي بنجاح!',
      'profile.invoice': 'الفاتورة',
      'profile.download_invoice': 'تحميل الفاتورة',
      'cat.fashion': 'الملابس',
      'cat.electronics': 'إلكترونيات',
      'cat.home': 'الأجهزة المنزلية',
      'cat.beauty': 'مستحضرات التجميل',
      'cat.accessories': 'إكسسوارات',
      'cat.shoes': 'الأحذية',
      'cat.perfume': 'العطور',
      'msg.added_to_cart': 'تمت الإضافة إلى السلة بنجاح',
      'msg.item_removed': 'تمت إزالة المنتج من السلة',
      'msg.logged_in': 'تم تسجيل الدخول بنجاح',
      'msg.logged_out': 'تم تسجيل الخروج بنجاح',
      'msg.order_placed': 'تم إرسال طلبك بنجاح!',
      'msg.error_occurred': 'حدث خطأ ما، يرجى المحاولة لاحقاً',
      'msg.profile_updated': 'تم تحديث بياناتك بنجاح!',
      'msg.register_success': 'تم إنشاء حسابك بنجاح!',
      'msg.welcome': 'مرحباً',
      'auth.error_required': 'هذا الحقل مطلوب',
      'auth.error_phone': 'رقم غير صالح (مثال: 4XXXXXXX)',
      'auth.error_pwd_len': 'يجب أن تكون كلمة المرور 6 أحرف على الأقل',
      'auth.error_pwd_match': 'كلمات المرور غير متطابقة',
      'welcome.title': 'مرحباً بكم في',
      'welcome.subtitle': 'وجهتكم الأولى للتسوق الإلكتروني. الدفع عند الاستلام، سهل وآمن.',
      'welcome.start': 'ابدأ التسوق',
      'welcome.login': 'تسجيل الدخول',
      'shop.no_products': 'لم يتم العثور على أي منتجات',
      'shop.no_products_msg': 'ليس لدينا أي عناصر تطابق هذه المعايير في الوقت الحالي.',
      'shop.reset_filters': 'إعادة ضبط الفلاتر',
      'footer.return_policy': 'سياسة الاسترجاع',
      'footer.privacy_policy': 'سياسة الخصوصية',
      'footer.about': 'حولنا',
      'footer.about_title': 'حول يامي شوب',
      'footer.about_desc': 'مرحباً بكم في يامي شوب، منصتكم الرائدة للتسوق الإلكتروني في موريتانيا. نحن نلتزم بتقريب أفضل المنتجات ذات الجودة العالية من باب منزلكم. كل قطعة في الكتالوج يتم اختيارها بدقة لتلبية معايير التميز التي تستحقونها. مهمتنا هي تسهيل حياتكم اليومية من خلال توفير وصول سهل وسريع وآمن لأحدث الصيحات.',
      'footer.how_to_order_title': 'كيفية الطلب؟',
      'footer.how_to_order_desc': 'اتبع هذه الخطوات البسيطة لاستلام طلبك:\n\n1. **تصفح الكتالوج**: استعرض منتجاتنا المتنوعة واختر ما يناسبك.\n2. **أضف للسلة**: اختر اللون والمقاس المناسبين واضغط على إضافة.\n3. **تفاصيل التوصيل**: أدخل الاسم والحي ورقم الهاتف. لا حاجة لبطاقة بنكية!\n4. **التوصيل**: سيتصل بك فريقنا لتنسيق موعد التسليم في أقرب وقت.\n5. **الدفع عند الاستلام**: ادفع نقداً للمندوب فقط بعد فحص طلبك والتأكد منه.',
      'footer.symbols_title': 'التزاماتنا',
      'footer.symbols_desc_quality': 'جودة ممتازة: اختيار دقيق لكل قطعة في متجرنا.',
      'footer.symbols_desc_security': 'تجربة آمنة: بياناتكم في سرية تامة ومحمية 100%.',
      'footer.symbols_desc_local': 'منصة محلية: مصممة خصيصاً لتلبية احتياجات السوق الموريتاني.',
      'product.stock_left': 'متوفر: ',
      'product.stock_finished': 'انتهت الكمية',
      'seo.home_title': 'يامي شوب - أفضل متجر إلكتروني في موريتانيا',
      'seo.home_description': 'اكتشف يامي شوب، وجهتك الأولى للتسوق في موريتانيا. موضة، إلكترونيات، وأكثر مع خدمة الدفع عند الاستلام.',
      'seo.home_keywords': 'متجر موريتانيا، أفضل متجر في موريتانيا، تسوق موريتانيا، بوتيك موريتانيا، ملابس، أحذية، عطور، إلكترونيات، نواكشوط'
    },
  };

  private translationCache = new Map<string, string>();
  private inFlightRequests = new Set<string>();

  // Batch queue: texts waiting to be sent to the API
  private batchQueue: Array<{ text: string; locale: Locale; key: string }> = [];
  private batchTimer: ReturnType<typeof setTimeout> | null = null;
  private readonly BATCH_DELAY_MS = 50;

  constructor() {
    this.loadPersistentCache();
    const saved = (typeof localStorage !== 'undefined' && localStorage.getItem('yamishop_locale') as Locale) || 'ar';
    this.setLocale(saved);
  }

  private loadPersistentCache() {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.removeItem('yamishop_translations_v2');
      const raw = localStorage.getItem('yamishop_translations_v3');
      if (raw) {
        const parsed = JSON.parse(raw);
        Object.entries(parsed).forEach(([k, v]) => {
          if (typeof v === 'string') this.translationCache.set(k, v);
        });
      }
    } catch (e) {
      console.warn('Could not load translation cache', e);
    }
  }

  private savePersistentCache() {
    if (typeof localStorage === 'undefined') return;
    try {
      const obj: Record<string, string> = {};
      this.translationCache.forEach((v, k) => { obj[k] = v; });
      localStorage.setItem('yamishop_translations_v3', JSON.stringify(obj));
    } catch (e) {}
  }

  setLocale(locale: Locale) {
    this.currentLocale.set(locale);
    if (typeof document !== 'undefined') {
      document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
      document.documentElement.lang = locale;
    }
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('yamishop_locale', locale);
    }
    this.cacheVersion.update(v => v + 1);
  }

  /** Checks if the string contains any Arabic characters */
  isArabic(text: string): boolean {
    return /[\u0600-\u06FF]/.test(text);
  }

  /** Checks if the string needs translation for the given target locale */
  private needsTranslation(text: string, targetLocale: Locale): boolean {
    if (targetLocale === 'fr') return this.isArabic(text);
    return /[A-Za-zÀ-ÿ]/.test(text) && !this.isArabic(text);
  }

  /**
   * Returns the localized field directly from DB (e.g. nameAr / nameFr) if available (0ms),
   * otherwise falls back to autoTranslate for legacy or untranslated records.
   */
  localized(item: any, field: string, fallback: string = ''): string {
    if (!item) return fallback;
    const locale = this.currentLocale();
    const suffix = locale === 'ar' ? 'Ar' : 'Fr';
    const pretranslated = item[`${field}${suffix}`];
    if (typeof pretranslated === 'string' && pretranslated.trim()) {
      // If French is requested but DB still has Arabic inside nameFr/descriptionFr, translate it
      if (locale === 'fr' && this.isArabic(pretranslated)) {
        return this.autoTranslate(pretranslated, 'fr');
      }
      return pretranslated.trim();
    }
    const base = item[field];
    if (typeof base === 'string' && base.trim()) {
      return this.autoTranslate(base, locale);
    }
    return fallback;
  }

  /**
   * Translates an exact localization key (e.g. 'nav.home')
   */
  translate(key: TranslationKey | (string & {}), locale?: Locale): string {
    const targetLocale = locale || this.currentLocale();
    return (this.translations[targetLocale] as Record<string, string>)?.[key] || key;
  }

  /**
   * Translates a category name
   */
  translateCategory(category: string | undefined, locale?: Locale): string {
    if (!category) return '';
    return this.autoTranslate(category, locale);
  }

  /**
   * Fast synchronous dictionary lookup (0ms)
   */
  lookupDictionary(text: string, targetLocale: Locale): string | null {
    const clean = text.trim().toLowerCase();
    
    // Direct match in dictionary
    if (DICTIONARY[clean]) {
      return DICTIONARY[clean][targetLocale];
    }

    // Check if clean matches Arabic or French value in dictionary
    for (const item of Object.values(DICTIONARY)) {
      if (item.ar.toLowerCase() === clean) {
        return item[targetLocale];
      }
      if (item.fr.toLowerCase() === clean) {
        return item[targetLocale];
      }
    }

    return null;
  }

  /**
   * Smart automatic translation for ANY text.
   * Returns immediately (dictionary/cache) and queues background batch translation.
   */
  autoTranslate(text: string | null | undefined, locale?: Locale): string {
    if (!text || typeof text !== 'string') return '';
    const trimmed = text.trim();
    if (!trimmed) return '';

    const targetLocale = locale || this.currentLocale();
    this.cacheVersion(); // reactive tracking for impure pipes

    // Already in target language → return immediately
    if (!this.needsTranslation(trimmed, targetLocale)) return trimmed;

    // Static dictionary hit
    const dictResult = this.lookupDictionary(trimmed, targetLocale);
    if (dictResult) return dictResult;

    // Cache hit
    const cacheKey = `${targetLocale}:${trimmed}`;
    if (this.translationCache.has(cacheKey)) {
      return this.translationCache.get(cacheKey)!;
    }

    // Queue for batch translation
    if (!this.inFlightRequests.has(cacheKey)) {
      this.inFlightRequests.add(cacheKey);
      this.batchQueue.push({ text: trimmed, locale: targetLocale, key: cacheKey });
      this.scheduleBatch();
    }

    return trimmed;
  }

  /**
   * Schedules a batch translation flush after BATCH_DELAY_MS.
   * Multiple calls coalesce into a single API request.
   */
  private scheduleBatch() {
    if (this.batchTimer !== null) return;
    this.batchTimer = setTimeout(() => {
      this.batchTimer = null;
      this.flushBatch();
    }, this.BATCH_DELAY_MS);
  }

  /**
   * Flushes the pending batch queue in ONE single request to our backend /api/translate
   * (server-side Google Translate + MyMemory fallback + server cache).
   */
  private async flushBatch() {
    if (this.batchQueue.length === 0) return;

    const byLocale: Record<Locale, Array<{ text: string; key: string }>> = { fr: [], ar: [] };
    const seen = new Set<string>();

    for (const item of this.batchQueue) {
      if (!seen.has(item.key)) {
        seen.add(item.key);
        byLocale[item.locale].push({ text: item.text, key: item.key });
      }
    }
    this.batchQueue = [];

    let anySuccess = false;

    for (const locale of ['ar', 'fr'] as Locale[]) {
      const items = byLocale[locale];
      if (items.length === 0) continue;

      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 8000);

        const res = await fetch(`${this.apiBaseUrl}/translate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ texts: items.map((i) => i.text), target: locale }),
          signal: controller.signal,
        });
        clearTimeout(timer);

        if (res.ok) {
          const data = await res.json();
          const map: Record<string, string> = data?.translations || {};
          const unresolved: Array<{ text: string; key: string }> = [];
          for (const item of items) {
            const translated = map[item.text];
            if (translated && translated !== item.text && !(locale === 'fr' && this.isArabic(translated))) {
              this.translationCache.set(item.key, translated);
              anySuccess = true;
              this.inFlightRequests.delete(item.key);
            } else {
              unresolved.push(item);
            }
          }
          if (unresolved.length > 0) {
            await this.fallbackBrowserMyMemory(unresolved, locale, () => { anySuccess = true; });
          }
          continue;
        }
      } catch {
        // Backend unreachable or timed out → fallback to browser-side MyMemory
        await this.fallbackBrowserMyMemory(items, locale, () => { anySuccess = true; });
        continue;
      }

      for (const item of items) {
        this.inFlightRequests.delete(item.key);
      }
    }

    if (anySuccess) {
      this.savePersistentCache();
      this.cacheVersion.update(v => v + 1);
    }
  }

  private async fallbackBrowserMyMemory(
    items: Array<{ text: string; key: string }>,
    locale: Locale,
    onSuccess: () => void
  ) {
    await Promise.all(
      items.map(async (item) => {
        try {
          const srcLang = this.isArabic(item.text) ? 'ar' : 'fr';
          const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(item.text)}&langpair=${srcLang}|${locale}`;
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 5000);
          const res = await fetch(url, { signal: controller.signal });
          clearTimeout(timer);
          if (res.ok) {
            const data = await res.json();
            const translated: string = data?.responseData?.translatedText;
            if (translated && translated !== item.text && !(locale === 'fr' && this.isArabic(translated))) {
              this.translationCache.set(item.key, translated);
              onSuccess();
            }
          }
        } catch {
          // Ignore network errors
        }
        this.inFlightRequests.delete(item.key);
      })
    );
  }

  /**
   * Pre-load multiple translations in batch — fires immediately.
   * Call this in ngOnInit after loading data for instant smooth UI.
   */
  preloadTranslations(texts: (string | undefined | null)[], locale?: Locale) {
    const target = locale || this.currentLocale();
    let queued = 0;

    for (const t of texts) {
      if (!t) continue;
      const trimmed = t.trim();
      if (!trimmed) continue;
      if (!this.needsTranslation(trimmed, target)) continue;
      if (this.lookupDictionary(trimmed, target)) continue;
      const key = `${target}:${trimmed}`;
      if (this.translationCache.has(key) || this.inFlightRequests.has(key)) continue;

      this.inFlightRequests.add(key);
      this.batchQueue.push({ text: trimmed, locale: target, key });
      queued++;
    }

    if (queued > 0) this.scheduleBatch();
  }

  /**
   * Promise-based translation — resolves when the batch system has translated the text.
   * Returns immediately from cache/dictionary, otherwise waits for the batch to flush.
   */
  translateText(text: string | null | undefined, locale?: Locale): Promise<string> {
    if (!text || typeof text !== 'string') return Promise.resolve('');
    const trimmed = text.trim();
    if (!trimmed) return Promise.resolve('');

    const targetLocale = locale || this.currentLocale();

    // Already in target language
    if (!this.needsTranslation(trimmed, targetLocale)) return Promise.resolve(trimmed);

    // Dictionary hit
    const dictResult = this.lookupDictionary(trimmed, targetLocale);
    if (dictResult) return Promise.resolve(dictResult);

    // Cache hit
    const cacheKey = `${targetLocale}:${trimmed}`;
    if (this.translationCache.has(cacheKey)) {
      return Promise.resolve(this.translationCache.get(cacheKey)!);
    }

    // Queue and wait for batch
    return new Promise<string>((resolve) => {
      if (!this.inFlightRequests.has(cacheKey)) {
        this.inFlightRequests.add(cacheKey);
        this.batchQueue.push({ text: trimmed, locale: targetLocale, key: cacheKey });
        this.scheduleBatch();
      }

      // Poll until available (batch usually flushes in <100ms)
      const poll = setInterval(() => {
        if (this.translationCache.has(cacheKey)) {
          clearInterval(poll);
          resolve(this.translationCache.get(cacheKey)!);
        }
      }, 50);

      // Timeout fallback after 3s
      setTimeout(() => {
        clearInterval(poll);
        resolve(this.translationCache.get(cacheKey) || trimmed);
      }, 3000);
    });
  }
}

