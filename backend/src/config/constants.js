const COMMUNICATION_OPTIONS = [
  {
    id: 'need-help',
    label: 'I need help.',
    category: 'General Assistance',
    iconName: 'LifeBuoy',
    tone: 'navy',
    translations: {
      en: 'I need help.',
      kn: 'ನನಗೆ ಸಹಾಯ ಬೇಕು.',
      hi: 'मुझे मदद चाहिए।',
    },
  },
  {
    id: 'need-water',
    label: 'I need water.',
    category: 'Basic Comfort',
    iconName: 'GlassWater',
    tone: 'sky',
    translations: {
      en: 'I need water.',
      kn: 'ನನಗೆ ನೀರು ಬೇಕು.',
      hi: 'मुझे पानी चाहिए।',
    },
  },
  {
    id: 'in-pain',
    label: 'I am in pain.',
    category: 'Urgent Medical',
    iconName: 'HeartPulse',
    tone: 'urgent',
    translations: {
      en: 'I am in pain.',
      kn: 'ನನಗೆ ನೋವು ಆಗುತ್ತಿದೆ.',
      hi: 'मुझे दर्द हो रहा है।',
    },
  },
  {
    id: 'need-register',
    label: 'I need to register.',
    category: 'Registration',
    iconName: 'ClipboardList',
    tone: 'teal',
    translations: {
      en: 'I need to register.',
      kn: 'ನಾನು ನೋಂದಣಿ ಮಾಡಿಸಬೇಕು.',
      hi: 'मुझे पंजीकरण कराना है।',
    },
  },
  {
    id: 'call-someone',
    label: 'Please call someone.',
    category: 'Staff Assistance',
    iconName: 'PhoneCall',
    tone: 'navy',
    translations: {
      en: 'Please call someone.',
      kn: 'ದಯವಿಟ್ಟು ಯಾರನ್ನಾದರೂ ಕರೆಯಿರಿ.',
      hi: 'कृपया किसी को बुलाएँ।',
    },
  },
  {
    id: 'need-interpreter',
    label: 'I need an interpreter.',
    category: 'Language Support',
    iconName: 'Languages',
    tone: 'teal',
    translations: {
      en: 'I need an interpreter.',
      kn: 'ನನಗೆ ಭಾಷಾಂತರಕಾರರು ಬೇಕು.',
      hi: 'मुझे दुभाषिए की ज़रूरत है।',
    },
  },
  {
    id: 'show-where-to-go',
    label: 'Please show me where to go.',
    category: 'Wayfinding',
    iconName: 'MapPin',
    tone: 'sky',
    translations: {
      en: 'Please show me where to go.',
      kn: 'ದಯವಿಟ್ಟು ಎಲ್ಲಿಗೆ ಹೋಗಬೇಕೆಂದು ತೋರಿಸಿ.',
      hi: 'कृपया मुझे बताएँ कि कहाँ जाना है।',
    },
  },
  {
    id: 'need-sit-down',
    label: 'I need to sit down.',
    category: 'Mobility & Comfort',
    iconName: 'Armchair',
    tone: 'teal',
    translations: {
      en: 'I need to sit down.',
      kn: 'ನನಗೆ ಕುಳಿತುಕೊಳ್ಳಬೇಕು.',
      hi: 'मुझे बैठना है।',
    },
  },
];

const LANGUAGE_OPTIONS = [
  { code: 'en', label: 'English', speechLocale: 'en-IN' },
  { code: 'kn', label: 'Kannada (ಕನ್ನಡ)', speechLocale: 'kn-IN' },
  { code: 'hi', label: 'Hindi (हिन्दी)', speechLocale: 'hi-IN' },
];

const LANGUAGE_NAMES = {
  en: 'English',
  kn: 'Kannada',
  hi: 'Hindi',
};

const QUICK_RESPONSES = [
  'Please proceed to registration counter.',
  'Please wait here.',
  'We will call someone to assist you.',
  'Please show your appointment document.',
  'Do you need further assistance?',
];

const QUICK_RESPONSE_TRANSLATIONS = {
  'Please proceed to registration counter.': {
    kn: 'ದಯವಿಟ್ಟು ನೋಂದಣಿ ಕೌಂಟರ್‌ಗೆ ತೆರಳಿ.',
    hi: 'कृपया पंजीकरण काउंटर पर जाएँ।',
  },
  'Please wait here.': {
    kn: 'ದಯವಿಟ್ಟು ಇಲ್ಲಿ ಕಾಯಿರಿ.',
    hi: 'कृपया यहाँ प्रतीक्षा करें।',
  },
  'We will call someone to assist you.': {
    kn: 'ನಿಮಗೆ ಸಹಾಯ ಮಾಡಲು ನಾವು ಯಾರನ್ನಾದರೂ ಕರೆಯುತ್ತೇವೆ.',
    hi: 'हम आपकी सहायता के लिए किसी को बुला रहे हैं।',
  },
  'Please show your appointment document.': {
    kn: 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ದಾಖಲೆಯನ್ನು ತೋರಿಸಿ.',
    hi: 'कृपया अपना अपॉइंटमेंट दस्तावेज़ दिखाएँ।',
  },
  'Do you need further assistance?': {
    kn: 'ನಿಮಗೆ ಇನ್ನಷ್ಟು ಸಹಾಯ ಬೇಕೇ?',
    hi: 'क्या आपको और सहायता चाहिए?',
  },
};

const ACCESSIBILITY_NEEDS = [
  {
    id: 'speech',
    title: 'Speech accessibility',
    description: 'Tap clear pictogram cards or type messages that can be read aloud.',
    iconName: 'MessageSquare',
  },
  {
    id: 'hearing',
    title: 'Hearing accessibility',
    description: 'Clear visual staff responses, plain-language steps, and live status cues.',
    iconName: 'Ear',
  },
  {
    id: 'vision',
    title: 'Vision accessibility',
    description: 'Adjustable text scaling up to Extra Large, High Contrast mode, and audio playback.',
    iconName: 'Eye',
  },
  {
    id: 'motor',
    title: 'Motor accessibility',
    description: 'Large tap targets, keyboard navigation, and optional voice dictation.',
    iconName: 'Hand',
  },
  {
    id: 'cognitive',
    title: 'Cognitive accessibility',
    description: 'Calm uncluttered layout, simplified explanations, and one-tap confirmation.',
    iconName: 'Brain',
  },
];

const INITIAL_DEMO_REQUESTS = [
  {
    id: 'REQ-1042',
    message: 'Visitor needs assistance with hospital registration.',
    customMessage: '',
    selectedPictograms: [
      { id: 'need-help', label: 'I need help.', category: 'General Assistance' },
      { id: 'need-register', label: 'I need to register.', category: 'Registration' },
    ],
    category: 'Registration',
    language: 'en',
    createdAt: '2 mins ago',
    deliveryStage: 'waiting',
    status: 'pending',
    staffResponse: '',
    respondedAt: null,
    patientFeedback: null,
    confirmationMessage: '',
    simplifiedExplanation: '',
    explanationSource: '',
    clarificationNote: '',
    isDemoSample: true,
  },
];

module.exports = {
  COMMUNICATION_OPTIONS,
  LANGUAGE_OPTIONS,
  LANGUAGE_NAMES,
  QUICK_RESPONSES,
  QUICK_RESPONSE_TRANSLATIONS,
  ACCESSIBILITY_NEEDS,
  INITIAL_DEMO_REQUESTS,
};
