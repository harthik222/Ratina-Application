export type AppLanguage = 'en' | 'ta' | 'hi' | 'te' | 'es';

export interface LanguageOption {
  code: AppLanguage;
  nativeName: string;
  englishName: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', nativeName: 'English', englishName: 'English' },
  { code: 'ta', nativeName: 'தமிழ்', englishName: 'Tamil' },
  { code: 'hi', nativeName: 'हिन्दी', englishName: 'Hindi' },
  { code: 'te', nativeName: 'తెలుగు', englishName: 'Telugu' },
  { code: 'es', nativeName: 'Español', englishName: 'Spanish' },
];

export interface TranslationStrings {
  appTitle: string;
  appSubtitle: string;
  unifiedBadge: string;
  navDashboard: string;
  navStudio: string;
  navPatients: string;
  navHistory: string;
  navReports: string;
  navBenchmarks: string;
  navSettings: string;
  navDashboardShort: string;
  navStudioShort: string;
  navPatientsShort: string;
  navHistoryShort: string;
  navReportsShort: string;
  navBenchmarksShort: string;
  navSettingsShort: string;

  // Landing Page
  landingBadge: string;
  landingHeadline: string;
  landingSubhead: string;
  landingGetStarted: string;
  landingSignIn: string;
  landingDemoAccess: string;
  landingFeature1Title: string;
  landingFeature1Desc: string;
  landingFeature2Title: string;
  landingFeature2Desc: string;
  landingFeature3Title: string;
  landingFeature3Desc: string;
  landingMetricsTitle: string;

  // Auth Pages
  loginTitle: string;
  loginSubtitle: string;
  registerTitle: string;
  registerSubtitle: string;
  emailLabel: string;
  passwordLabel: string;
  confirmPasswordLabel: string;
  fullNameLabel: string;
  roleLabel: string;
  institutionLabel: string;
  signInButton: string;
  createAccountButton: string;
  switchToRegister: string;
  switchToLogin: string;
  backToLanding: string;
  continueDemo: string;

  // Settings
  settingsTitle: string;
  settingsSubtitle: string;
  appearanceTitle: string;
  appearanceDesc: string;
  themeLabel: string;
  themeDark: string;
  themeLight: string;
  themeSystem: string;
  accentLabel: string;
  languageTitle: string;
  languageDesc: string;
  accountTitle: string;
  signOutButton: string;
  firebaseTitle: string;
}

const EN: TranslationStrings = {
  appTitle: 'RetinaOCT U-Net',
  appSubtitle: 'Enhanced Preprocessing + U-Net Architecture · Shared Cross-Platform Database',
  unifiedBadge: 'Unified Web & Android',
  navDashboard: 'Dashboard',
  navStudio: 'OCT Studio',
  navPatients: 'Patients',
  navHistory: 'Scan Archive',
  navReports: 'Reports',
  navBenchmarks: 'Benchmarks',
  navSettings: 'Settings & Cloud',
  navDashboardShort: 'Home',
  navStudioShort: 'Studio',
  navPatientsShort: 'Patients',
  navHistoryShort: 'Archive',
  navReportsShort: 'Reports',
  navBenchmarksShort: 'Stats',
  navSettingsShort: 'Settings',

  landingBadge: 'SIMATS Engineering · Tech Star Summit 2026',
  landingHeadline: 'Automated Retinal Layer Segmentation in OCT Images',
  landingSubhead:
    'Clinical-grade Web & Android platform powered by Enhanced Preprocessing, U-Net deep architecture, and real-time Firebase Cloud Firestore synchronization.',
  landingGetStarted: 'Create Account',
  landingSignIn: 'Sign In',
  landingDemoAccess: 'Launch Demo Workspace',
  landingFeature1Title: 'Enhanced OCT Preprocessing',
  landingFeature1Desc:
    'Noise & speckle reduction, percentile intensity normalization, CLAHE contrast boost, and vertical boundary sharpening.',
  landingFeature2Title: '6-Layer U-Net Segmentation',
  landingFeature2Desc:
    'Segments RNFL, GCL+IPL, INL, OPL+ONL, IS/OS, and RPE with micrometer thickness profiling and Dice/IoU metrics.',
  landingFeature3Title: 'Same UI & Firebase DB',
  landingFeature3Desc:
    'Identical responsive interface across Web and Android APK synced live through Firebase Firestore.',
  landingMetricsTitle: 'Validated Across Diabetic Retinopathy, AMD & Glaucoma',

  loginTitle: 'Welcome Back',
  loginSubtitle: 'Sign in to sync your OCT scans, patients, language, and theme across Web & Android.',
  registerTitle: 'Create Clinical Account',
  registerSubtitle: 'Register once to access the unified RetinaOCT U-Net workspace on Web & Android.',
  emailLabel: 'Email Address',
  passwordLabel: 'Password',
  confirmPasswordLabel: 'Confirm Password',
  fullNameLabel: 'Full Name',
  roleLabel: 'Clinical Role',
  institutionLabel: 'Hospital / Institution',
  signInButton: 'Sign In to Workspace',
  createAccountButton: 'Register & Open Workspace',
  switchToRegister: "Don't have an account? Register",
  switchToLogin: 'Already registered? Sign In',
  backToLanding: 'Back to Overview',
  continueDemo: 'Continue as Guest (Demo)',

  settingsTitle: 'Application Settings & Cloud Sync',
  settingsSubtitle:
    'Manage language preferences, visual theme, account profile, Firebase database, and U-Net engine.',
  appearanceTitle: 'Theme & Appearance',
  appearanceDesc: 'Customize dark/light mode and accent styling across both Web and Android.',
  themeLabel: 'Color Mode',
  themeDark: 'Dark Clinical',
  themeLight: 'Light Clinical',
  themeSystem: 'System Default',
  accentLabel: 'Accent Color',
  languageTitle: 'Language Preferences',
  languageDesc: 'Choose your preferred interface language. Synced across your devices.',
  accountTitle: 'Signed-In Account',
  signOutButton: 'Sign Out',
  firebaseTitle: 'Shared Firebase Firestore Database & U-Net Engine',
};

const TA: TranslationStrings = {
  ...EN,
  appTitle: 'RetinaOCT U-Net',
  appSubtitle: 'மேம்பட்ட முன்செயலாக்கம் + U-Net கட்டமைப்பு · பகிரப்பட்ட தரவுத்தளம்',
  unifiedBadge: 'இணையம் & ஆண்ட்ராய்டு',
  navDashboard: 'டாஷ்போர்டு',
  navStudio: 'OCT ஆய்வுக்கூடம்',
  navPatients: 'நோயாளிகள்',
  navHistory: 'ஸ்கேன் பதிவுகள்',
  navReports: 'அறிக்கைகள்',
  navBenchmarks: 'செயல்திறன்',
  navSettings: 'அமைப்புகள் & கிளவுட்',
  navDashboardShort: 'முகப்பு',
  navStudioShort: 'ஆய்வு',
  navPatientsShort: 'நோயாளி',
  navHistoryShort: 'பதிவு',
  navReportsShort: 'அறிக்கை',
  navBenchmarksShort: 'புள்ளி',
  navSettingsShort: 'அமைப்பு',

  landingHeadline: 'OCT படங்களில் தானியங்கி விழித்திரை அடுக்கு பிரித்தல்',
  landingSubhead:
    'மேம்பட்ட முன்செயலாக்கம், U-Net ஆழ்கற்றல் மற்றும் Firebase நிகழ்நேர ஒத்திசைவுடன் கூடிய இணையம் மற்றும் ஆண்ட்ராய்டு தளம்.',
  landingGetStarted: 'கணக்கை உருவாக்கு',
  landingSignIn: 'உள்நுழைக',
  landingDemoAccess: 'டெமோ பணியிடத்தைத் திற',
  landingFeature1Title: 'மேம்பட்ட OCT முன்செயலாக்கம்',
  landingFeature2Title: '6-அடுக்கு U-Net பிரித்தல்',
  landingFeature3Title: 'ஒரே UI & Firebase தரவுத்தளம்',

  loginTitle: 'மீண்டும் வருக',
  loginSubtitle: 'இணையம் மற்றும் ஆண்ட்ராய்டில் உங்கள் OCT பதிவுகளை ஒத்திசைக்க உள்நுழையவும்.',
  registerTitle: 'புதிய கணக்கை உருவாக்குக',
  registerSubtitle: 'இணையம் மற்றும் ஆண்ட்ராய்டில் ஒரே கணக்கைப் பயன்படுத்த பதிவு செய்யவும்.',
  emailLabel: 'மின்னஞ்சல் முகவரி',
  passwordLabel: 'கடவுச்சொல்',
  confirmPasswordLabel: 'கடவுச்சொல்லை உறுதி செய்க',
  fullNameLabel: 'முழு பெயர்',
  roleLabel: 'பங்கு',
  institutionLabel: 'மருத்துவமனை / நிறுவனம்',
  signInButton: 'உள்நுழைக',
  createAccountButton: 'பதிவு செய்து தொடங்குக',
  switchToRegister: 'கணக்கு இல்லையா? பதிவு செய்க',
  switchToLogin: 'ஏற்கனவே கணக்கு உள்ளதா? உள்நுழைக',
  backToLanding: 'முகப்புக்குத் திரும்பு',
  continueDemo: 'விருந்தினராகத் தொடரவும்',

  settingsTitle: 'பயன்பாட்டு அமைப்புகள் & கிளவுட் ஒத்திசைவு',
  appearanceTitle: 'தீம் & தோற்றம்',
  appearanceDesc: 'இணையம் மற்றும் ஆண்ட்ராய்டில் இருண்ட/ஒளி தீம்களைத் தேர்ந்தெடுக்கவும்.',
  themeLabel: 'வண்ண முறை',
  themeDark: 'இருண்ட மருத்துவ தீம்',
  themeLight: 'ஒளி மருத்துவ தீம்',
  themeSystem: 'கணினி இயல்புநிலை',
  accentLabel: 'சிறப்பு நிறம்',
  languageTitle: 'மொழி விருப்பங்கள்',
  languageDesc: 'உங்கள் விருப்பமான இடைமுக மொழியைத் தேர்ந்தெடுக்கவும்.',
  accountTitle: 'உள்நுழைந்த கணக்கு',
  signOutButton: 'வெளியேறு',
};

const HI: TranslationStrings = {
  ...EN,
  appSubtitle: 'उन्नत प्रीप्रोसेसिंग + U-Net आर्किटेक्चर · साझा क्रॉस-प्लेटफ़ॉर्म डेटाबेस',
  unifiedBadge: 'वेब और एंड्रॉइड एकीकृत',
  navDashboard: 'डैशबोर्ड',
  navStudio: 'OCT स्टूडियो',
  navPatients: 'मरीज़',
  navHistory: 'स्कैन संग्रह',
  navReports: 'रिपोर्ट्स',
  navBenchmarks: 'बेंचमार्क',
  navSettings: 'सेटिंग्स और क्लाउड',
  navDashboardShort: 'होम',
  navStudioShort: 'स्टूडियो',
  navPatientsShort: 'मरीज़',
  navHistoryShort: 'संग्रह',
  navReportsShort: 'रिपोर्ट',
  navBenchmarksShort: 'आँकड़े',
  navSettingsShort: 'सेटिंग्स',

  landingHeadline: 'OCT छवियों में स्वचालित रेटिना परत विभाजन',
  landingSubhead:
    'उन्नत प्रीप्रोसेसिंग, U-Net आर्किटेक्चर और Firebase Firestore रीयल-टाइम सिंक द्वारा संचालित वेब और एंड्रॉइड क्लिनिकल प्लेटफ़ॉर्म।',
  landingGetStarted: 'खाता बनाएँ',
  landingSignIn: 'साइन इन करें',
  landingDemoAccess: 'डेमो कार्यक्षेत्र खोलें',

  loginTitle: 'वापसी पर स्वागत है',
  registerTitle: 'क्लिनिकल खाता बनाएँ',
  emailLabel: 'ईमेल पता',
  passwordLabel: 'पासवर्ड',
  confirmPasswordLabel: 'पासवर्ड की पुष्टि करें',
  fullNameLabel: 'पूरा नाम',
  roleLabel: 'क्लिनिकल भूमिका',
  institutionLabel: 'अस्पताल / संस्थान',
  signInButton: 'साइन इन करें',
  createAccountButton: 'पंजीकरण करें',
  backToLanding: 'मुख्य पृष्ठ पर वापस',
  continueDemo: 'अतिथि के रूप में जारी रखें',

  settingsTitle: 'ऐप सेटिंग्स और क्लाउड सिंक',
  appearanceTitle: 'थीम और दिखावट',
  themeLabel: 'रंग मोड',
  themeDark: 'डार्क क्लिनिकल',
  themeLight: 'लाइट क्लिनिकल',
  themeSystem: 'सिस्टम डिफ़ॉल्ट',
  accentLabel: 'एक्सेंट रंग',
  languageTitle: 'भाषा प्राथमिकताएँ',
  languageDesc: 'अपनी पसंदीदा इंटरफ़ेस भाषा चुनें।',
  accountTitle: 'साइन-इन खाता',
  signOutButton: 'साइन आउट',
};

const TE: TranslationStrings = {
  ...EN,
  unifiedBadge: 'వెబ్ & ఆండ్రాయిడ్',
  navDashboard: 'డ్యాష్‌బోర్డ్',
  navStudio: 'OCT స్టూడియో',
  navPatients: 'రోగులు',
  navHistory: 'స్కాన్ ఆర్కైవ్',
  navReports: 'నివేదికలు',
  navBenchmarks: 'బెంచ్‌మార్క్‌లు',
  navSettings: 'సెట్టింగ్‌లు & క్లౌడ్',
  navDashboardShort: 'హోమ్',
  navStudioShort: 'స్టూడియో',
  navPatientsShort: 'రోగులు',
  navHistoryShort: 'ఆర్కైవ్',
  navReportsShort: 'నివేదిక',
  navBenchmarksShort: 'గణాంకాలు',
  navSettingsShort: 'సెట్టింగ్‌లు',

  landingHeadline: 'OCT చిత్రాలలో ఆటోమేటెడ్ రెటీనా లేయర్ సెగ్మెంటేషన్',
  landingGetStarted: 'ఖాతా సృష్టించండి',
  landingSignIn: 'సైన్ ఇన్',
  landingDemoAccess: 'డెమో వర్క్‌స్పేస్ తెరవండి',

  loginTitle: 'తిరిగి స్వాగతం',
  registerTitle: 'ఖాతా నమోదు చేయండి',
  emailLabel: 'ఇమెయిల్ చిరునామా',
  passwordLabel: 'పాస్‌వర్డ్',
  fullNameLabel: 'పూర్తి పేరు',
  signInButton: 'సైన్ ఇన్ చేయండి',
  createAccountButton: 'నమోదు చేయండి',
  backToLanding: 'హోమ్ పేజీకి తిరిగి వెళ్ళు',
  continueDemo: 'గెస్ట్‌గా కొనసాగండి',

  settingsTitle: 'యాప్ సెట్టింగ్‌లు & క్లౌడ్ సింక్',
  appearanceTitle: 'థీమ్ & రూపం',
  themeDark: 'డార్క్ క్లినికల్',
  themeLight: 'లైట్ క్లినికల్',
  themeSystem: 'సిస్టమ్ డిఫాల్ట్',
  languageTitle: 'భాష ప్రాధాన్యతలు',
  accountTitle: 'సైన్-ఇన్ ఖాతా',
  signOutButton: 'సైన్ అవుట్',
};

const ES: TranslationStrings = {
  ...EN,
  appSubtitle: 'Preprocesamiento Avanzado + Arquitectura U-Net · Base de Datos Compartida',
  unifiedBadge: 'Web y Android Unificados',
  navDashboard: 'Panel',
  navStudio: 'Estudio OCT',
  navPatients: 'Pacientes',
  navHistory: 'Archivo de Escaneos',
  navReports: 'Informes',
  navBenchmarks: 'Métricas',
  navSettings: 'Ajustes y Nube',
  navDashboardShort: 'Inicio',
  navStudioShort: 'Estudio',
  navPatientsShort: 'Pacientes',
  navHistoryShort: 'Archivo',
  navReportsShort: 'Informes',
  navBenchmarksShort: 'Métricas',
  navSettingsShort: 'Ajustes',

  landingHeadline: 'Segmentación Automática de Capas Retinianas en Imágenes OCT',
  landingSubhead:
    'Plataforma clínica Web y Android impulsada por preprocesamiento avanzado, arquitectura U-Net y sincronización en tiempo real con Firebase Firestore.',
  landingGetStarted: 'Crear Cuenta',
  landingSignIn: 'Iniciar Sesión',
  landingDemoAccess: 'Abrir Espacio Demo',

  loginTitle: 'Bienvenido de Nuevo',
  registerTitle: 'Crear Cuenta Clínica',
  emailLabel: 'Correo Electrónico',
  passwordLabel: 'Contraseña',
  confirmPasswordLabel: 'Confirmar Contraseña',
  fullNameLabel: 'Nombre Completo',
  roleLabel: 'Rol Clínico',
  institutionLabel: 'Hospital / Institución',
  signInButton: 'Iniciar Sesión',
  createAccountButton: 'Registrarse y Continuar',
  switchToRegister: '¿No tienes cuenta? Regístrate',
  switchToLogin: '¿Ya tienes cuenta? Inicia sesión',
  backToLanding: 'Volver al Inicio',
  continueDemo: 'Continuar como Invitado',

  settingsTitle: 'Ajustes de Aplicación y Sincronización',
  appearanceTitle: 'Tema y Apariencia',
  themeLabel: 'Modo de Color',
  themeDark: 'Clínico Oscuro',
  themeLight: 'Clínico Claro',
  themeSystem: 'Sistema',
  accentLabel: 'Color de Acento',
  languageTitle: 'Preferencias de Idioma',
  languageDesc: 'Selecciona tu idioma preferido para Web y Android.',
  accountTitle: 'Cuenta Conectada',
  signOutButton: 'Cerrar Sesión',
};

export const TRANSLATIONS: Record<AppLanguage, TranslationStrings> = {
  en: EN,
  ta: TA,
  hi: HI,
  te: TE,
  es: ES,
};
