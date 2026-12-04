const ISLRTC_ATTRIBUTION = {
  organization: 'Indian Sign Language Research and Training Centre (ISLRTC)',
  ministry: 'Ministry of Social Justice and Empowerment, Government of India',
  portalUrl: 'https://islrtc.nic.in',
  note: 'Use the official ISLRTC ISL Dictionary and Sign Learn portal for verified video demonstrations of Indian Sign Language (ISL).',
};

const KNOWLEDGE_CATEGORIES = [
  {
    id: 'isl-learning',
    title: 'Indian Sign Language (ISL) Learning',
    description:
      'Beginner-friendly ISL concepts and hospital vocabulary with verified ISLRTC references.',
    lessonCount: 12,
    iconName: 'Hand',
  },
  {
    id: 'hospital-communication',
    title: 'Hospital Communication Learning',
    description:
      'Step-by-step guides for expressing needs, pain, directions, and urgent situations clearly.',
    lessonCount: 7,
    iconName: 'Hospital',
  },
  {
    id: 'visual-cards',
    title: 'Visual Communication Cards',
    description:
      'Ready-to-show picture and text cards for non-verbal, multilingual, or high-stress moments.',
    cardCount: 10,
    iconName: 'LayoutGrid',
  },
  {
    id: 'adhd-friendly-support',
    title: 'Focus & Bite-Sized Learning Support',
    description:
      'Optional short lessons, single-task steps, focus timer presets, and break reminders.',
    iconName: 'Timer',
  },
  {
    id: 'autism-friendly-support',
    title: 'Predictable & Sensory-Friendly Support',
    description:
      'Optional consistent lesson structure, clear literal language, visual cues, and calm pacing.',
    iconName: 'Sparkles',
  },
];

const KNOWLEDGE_LESSONS = [
  // A. Indian Sign Language (ISL) Learning
  {
    id: 'isl-alphabet-a-z',
    title: 'ISL Alphabet (A–Z)',
    category: 'isl-learning',
    description:
      'Understand how Indian Sign Language fingerspelling works using two-handed letter formations for names and medical terms.',
    difficultyLevel: 'beginner',
    learningInstructions: [
      'Indian Sign Language (ISL) uses a two-handed manual alphabet for A–Z, unlike ASL which uses a one-handed alphabet.',
      'Open the official ISLRTC ISL Dictionary or Sign Learn resource to view verified video demonstrations for each letter A through Z.',
      'Practice 5 letters at a time at a comfortable pace (for example, A–E first), focusing on clear hand positioning at chest height.',
      'Use fingerspelling in hospitals mainly for spelling your name or unfamiliar words when needed.',
    ],
    mediaUrl: null,
    sourceUrl: 'https://islrtc.nic.in',
    attribution: ISLRTC_ATTRIBUTION,
    estimatedMinutes: 5,
    quizAvailable: true,
    quizId: 'quiz-isl-basics',
    microTasks: [
      'Review letters A–E in the ISLRTC dictionary.',
      'Spell your first name slowly using verified ISL letters.',
    ],
    predictableStructure: {
      goal: 'Learn how to look up and practice ISL A–Z letters using official ISLRTC videos.',
      visualCue: 'Look for clear two-handed shapes centered near chest level.',
      sensoryTip: 'Pause after every 5 letters if visual focus feels tiring.',
    },
  },
  {
    id: 'isl-numbers',
    title: 'ISL Numbers',
    category: 'isl-learning',
    description:
      'Learn how numbers are used in ISL for counter numbers, room numbers, ages, and appointment times.',
    difficultyLevel: 'beginner',
    learningInstructions: [
      'Look up numbers 0 to 10 in the official ISLRTC ISL Dictionary to verify the exact regional and standard ISL hand forms.',
      'Practice pointing or showing written digits alongside signs in noisy hospital counters to avoid confusion.',
      'Confirm important numbers such as Counter 3 or Dosage 2 using visual cards or written confirmation.',
    ],
    mediaUrl: null,
    sourceUrl: 'https://islrtc.nic.in',
    attribution: ISLRTC_ATTRIBUTION,
    estimatedMinutes: 4,
    quizAvailable: true,
    quizId: 'quiz-isl-basics',
    microTasks: [
      'Watch numbers 1–5 in the ISLRTC dictionary.',
      'Practice matching counter numbers (1–5) with finger counts.',
    ],
    predictableStructure: {
      goal: 'Practice everyday numbers for counters, rooms, and times.',
      visualCue: 'Keep your palm steady and clearly visible to the listener.',
      sensoryTip: 'Always double-check critical numbers on paper or screen.',
    },
  },
  {
    id: 'isl-greetings',
    title: 'ISL Greetings',
    category: 'isl-learning',
    description:
      'Learn respectful everyday ISL greetings such as Hello, Namaste, and Good Morning for starting conversations.',
    difficultyLevel: 'beginner',
    learningInstructions: [
      'Check the ISLRTC ISL Dictionary entries for "Hello", "Namaste", and "Good Morning".',
      'In ISL, warm facial expression and eye contact (when comfortable) are part of natural greeting communication.',
      'Start a hospital desk interaction calmly with a greeting before sharing your request card.',
    ],
    mediaUrl: null,
    sourceUrl: 'https://islrtc.nic.in',
    attribution: ISLRTC_ATTRIBUTION,
    estimatedMinutes: 3,
    quizAvailable: true,
    quizId: 'quiz-isl-basics',
    microTasks: [
      'Look up "Hello" and "Namaste" in the ISLRTC dictionary.',
      'Practice greeting someone calmly before showing a request.',
    ],
    predictableStructure: {
      goal: 'Start a polite interaction at reception or clinic desks.',
      visualCue: 'Gentle wave or folded-hands greeting depending on preference.',
      sensoryTip: 'Eye contact is optional if uncomfortable; facing the person is enough.',
    },
  },
  {
    id: 'isl-thank-you',
    title: 'ISL Sign for "Thank You"',
    category: 'isl-learning',
    description:
      'Learn how to express gratitude politely in Indian Sign Language using verified ISLRTC references.',
    difficultyLevel: 'beginner',
    learningInstructions: [
      'Search "Thank you" in the official ISLRTC ISL Dictionary to see the verified movement and expression.',
      'Observe how a gentle nod accompanies the sign in everyday ISL conversation.',
      'Practice pairing "Thank you" after receiving help or directions.',
    ],
    mediaUrl: null,
    sourceUrl: 'https://islrtc.nic.in',
    attribution: ISLRTC_ATTRIBUTION,
    estimatedMinutes: 2,
    quizAvailable: true,
    quizId: 'quiz-isl-basics',
    microTasks: [
      'Watch the "Thank you" entry on the ISLRTC portal.',
      'Repeat the movement slowly 3 times.',
    ],
    predictableStructure: {
      goal: 'Express appreciation clearly in ISL.',
      visualCue: 'Smooth, unhurried hand movement paired with a calm nod.',
      sensoryTip: 'Short 2-minute practice activity.',
    },
  },
  {
    id: 'isl-yes-no',
    title: 'ISL Signs for "Yes" and "No"',
    category: 'isl-learning',
    description:
      'Essential confirmation signs in ISL for answering registration and check-in questions clearly.',
    difficultyLevel: 'beginner',
    learningInstructions: [
      'Look up "Yes" and "No" in the official ISLRTC ISL Dictionary.',
      'Pay attention to non-manual markers (head nod for Yes, head shake for No), which are key grammatical features in ISL.',
      'If staff ask an unclear question, use the "Please repeat" visual card instead of guessing Yes or No.',
    ],
    mediaUrl: null,
    sourceUrl: 'https://islrtc.nic.in',
    attribution: ISLRTC_ATTRIBUTION,
    estimatedMinutes: 3,
    quizAvailable: true,
    quizId: 'quiz-isl-basics',
    microTasks: [
      'Verify "Yes" and "No" on ISLRTC.',
      'Practice distinguishing confirmation vs asking to repeat.',
    ],
    predictableStructure: {
      goal: 'Confirm or decline simple questions clearly.',
      visualCue: 'Clear head nod or shake alongside the verified ISL sign.',
      sensoryTip: 'You can always tap "I do not understand" if unsure.',
    },
  },
  {
    id: 'isl-help',
    title: 'ISL Sign for "Help"',
    category: 'isl-learning',
    description:
      'Learn how to request assistance in Indian Sign Language during registration or wayfinding.',
    difficultyLevel: 'beginner',
    learningInstructions: [
      'Look up "Help" in the official ISLRTC ISL Dictionary to verify the exact handshape and directional movement.',
      'Notice how directionality in ISL can show who needs help (me vs another person).',
      'Combine with the "I need help." visual card in Accessibility Bridge when speaking with staff who do not know ISL.',
    ],
    mediaUrl: null,
    sourceUrl: 'https://islrtc.nic.in',
    attribution: ISLRTC_ATTRIBUTION,
    estimatedMinutes: 3,
    quizAvailable: true,
    quizId: 'quiz-isl-hospital-signs',
    microTasks: [
      'Look up "Help" on the ISLRTC dictionary.',
      'Practice pairing the sign with the "I need help." card.',
    ],
    predictableStructure: {
      goal: 'Ask for assistance promptly in public or hospital spaces.',
      visualCue: 'Clear, deliberate movement without rushing.',
      sensoryTip: 'Use the visual card if staff do not understand ISL.',
    },
  },
  {
    id: 'isl-water',
    title: 'ISL Sign for "Water"',
    category: 'isl-learning',
    description:
      'Communicate a basic comfort need for drinking water using verified ISL vocabulary.',
    difficultyLevel: 'beginner',
    learningInstructions: [
      'Open the ISLRTC ISL Dictionary and search for "Water".',
      'Watch the video carefully to note hand orientation and repetition.',
      'Pair with the "I need water." visual card when communicating with non-signing staff.',
    ],
    mediaUrl: null,
    sourceUrl: 'https://islrtc.nic.in',
    attribution: ISLRTC_ATTRIBUTION,
    estimatedMinutes: 2,
    quizAvailable: true,
    quizId: 'quiz-isl-hospital-signs',
    microTasks: [
      'View "Water" in the ISLRTC dictionary.',
      'Locate the matching "I need water." card.',
    ],
    predictableStructure: {
      goal: 'Request drinking water easily.',
      visualCue: 'Watch official ISLRTC reference video before practicing.',
      sensoryTip: 'Short single-concept lesson.',
    },
  },
  {
    id: 'isl-pain',
    title: 'ISL Sign for "Pain"',
    category: 'isl-learning',
    description:
      'Communicate discomfort or pain clearly using verified ISL vocabulary and pointing cues.',
    difficultyLevel: 'beginner',
    learningInstructions: [
      'Search "Pain" in the official ISLRTC ISL Dictionary.',
      'Notice how ISL indicates pain intensity through facial expression and location near where discomfort is felt.',
      'In urgent situations, immediately show the "I am in pain." visual card or alert hospital staff directly.',
    ],
    mediaUrl: null,
    sourceUrl: 'https://islrtc.nic.in',
    attribution: ISLRTC_ATTRIBUTION,
    estimatedMinutes: 3,
    quizAvailable: true,
    quizId: 'quiz-isl-hospital-signs',
    microTasks: [
      'Verify the "Pain" entry in ISLRTC.',
      'Practice pointing calmly to the general area while using the visual card.',
    ],
    predictableStructure: {
      goal: 'Let staff know you are experiencing pain.',
      visualCue: 'Show the "I am in pain." card right away for fast triage.',
      sensoryTip: 'If pain is severe, seek immediate staff attention rather than completing lessons.',
    },
  },
  {
    id: 'isl-doctor',
    title: 'ISL Sign for "Doctor"',
    category: 'isl-learning',
    description:
      'Learn the verified ISL vocabulary entry for "Doctor" for clinic and hospital visits.',
    difficultyLevel: 'beginner',
    learningInstructions: [
      'Look up "Doctor" in the official ISLRTC ISL Dictionary.',
      'Observe the hand placement and movement shown in the official video.',
      'Use alongside the "I need a doctor." visual card at reception desks.',
    ],
    mediaUrl: null,
    sourceUrl: 'https://islrtc.nic.in',
    attribution: ISLRTC_ATTRIBUTION,
    estimatedMinutes: 2,
    quizAvailable: true,
    quizId: 'quiz-isl-hospital-signs',
    microTasks: [
      'Watch "Doctor" in the ISLRTC dictionary.',
      'Practice combining "Help" + "Doctor" concepts.',
    ],
    predictableStructure: {
      goal: 'Identify or ask for a doctor in ISL.',
      visualCue: 'Verified ISLRTC video reference.',
      sensoryTip: 'Keep your hands relaxed while practicing.',
    },
  },
  {
    id: 'isl-hospital',
    title: 'ISL Sign for "Hospital"',
    category: 'isl-learning',
    description:
      'Learn the verified ISL sign for "Hospital" for navigation, transport, and medical visits.',
    difficultyLevel: 'beginner',
    learningInstructions: [
      'Search "Hospital" in the official ISLRTC ISL Dictionary.',
      'Notice the clear visual landmark pattern taught in standard ISL.',
      'Combine with wayfinding questions when asking where to go.',
    ],
    mediaUrl: null,
    sourceUrl: 'https://islrtc.nic.in',
    attribution: ISLRTC_ATTRIBUTION,
    estimatedMinutes: 2,
    quizAvailable: true,
    quizId: 'quiz-isl-hospital-signs',
    microTasks: [
      'Watch "Hospital" in the ISLRTC dictionary.',
      'Review how to pair it with direction requests.',
    ],
    predictableStructure: {
      goal: 'Recognize and sign the word Hospital in ISL.',
      visualCue: 'Refer to the ISLRTC portal for exact hand movement.',
      sensoryTip: 'One-step focused practice.',
    },
  },
  {
    id: 'isl-medicine',
    title: 'ISL Sign for "Medicine"',
    category: 'isl-learning',
    description:
      'Learn the ISL sign for "Medicine" to assist with pharmacy counter and prescription questions.',
    difficultyLevel: 'beginner',
    learningInstructions: [
      'Look up "Medicine" and "Tablet" in the official ISLRTC ISL Dictionary.',
      'Always ask pharmacy or clinical staff to write down dosage timing clearly on paper or use the "Explain Simply" tool.',
      'Never guess medicine instructions—use "Please repeat." or "I do not understand." if anything is unclear.',
    ],
    mediaUrl: null,
    sourceUrl: 'https://islrtc.nic.in',
    attribution: ISLRTC_ATTRIBUTION,
    estimatedMinutes: 3,
    quizAvailable: true,
    quizId: 'quiz-isl-hospital-signs',
    microTasks: [
      'Watch "Medicine" in the ISLRTC dictionary.',
      'Practice asking for written/plain-language confirmation.',
    ],
    predictableStructure: {
      goal: 'Communicate about medicine counters and written instructions.',
      visualCue: 'Bring your prescription paper or phone pass to the counter.',
      sensoryTip: 'Take your time reading written dosage steps.',
    },
  },
  {
    id: 'isl-emergency',
    title: 'ISL Sign for "Emergency"',
    category: 'isl-learning',
    description:
      'Learn how to signal an urgent situation in ISL and immediately alert hospital personnel.',
    difficultyLevel: 'beginner',
    learningInstructions: [
      'Look up "Emergency" in the official ISLRTC ISL Dictionary.',
      'In any real emergency, do not wait for sign recognition or apps—wave to get immediate attention from nearby hospital staff, security, or call local emergency services.',
      'Use high-visibility urgent cards ("I am in pain.", "I need a doctor.") together with pointing.',
    ],
    mediaUrl: null,
    sourceUrl: 'https://islrtc.nic.in',
    attribution: ISLRTC_ATTRIBUTION,
    estimatedMinutes: 3,
    quizAvailable: true,
    quizId: 'quiz-isl-hospital-signs',
    microTasks: [
      'Check "Emergency" in the ISLRTC dictionary.',
      'Bookmark urgent visual cards for instant one-tap display.',
    ],
    predictableStructure: {
      goal: 'Know how to signal urgent needs immediately.',
      visualCue: 'Urgent red/high-contrast alert card + direct staff attention.',
      sensoryTip: 'Safety comes first—alert nearby staff right away in real emergencies.',
    },
  },

  // B. Hospital Communication Learning
  {
    id: 'hc-asking-for-help',
    title: 'Asking for Help at Reception',
    category: 'hospital-communication',
    description:
      'Simple, calm steps for getting assistance at a hospital help desk or kiosk.',
    difficultyLevel: 'beginner',
    learningInstructions: [
      'Step 1: Approach the reception or help desk and show the "I need help." card or type a short message.',
      'Step 2: Mention what you need first (registration, directions, or an interpreter).',
      'Step 3: Ask staff to reply in short sentences or show written counter numbers.',
    ],
    mediaUrl: null,
    sourceUrl: null,
    attribution: {
      organization: 'Accessibility Bridge Learning Guide',
      note: 'Educational communication guide; not medical advice.',
    },
    estimatedMinutes: 3,
    quizAvailable: true,
    quizId: 'quiz-hospital-communication',
    microTasks: [
      'Read the 3 steps for approaching reception.',
      'Try selecting the "I need help." visual card.',
    ],
    predictableStructure: {
      goal: 'Ask for general assistance without feeling rushed.',
      visualCue: 'Show your phone or tablet screen to the staff member.',
      sensoryTip: 'You can ask to step aside from noisy queues if needed.',
    },
  },
  {
    id: 'hc-communicating-pain',
    title: 'Communicating Pain Clearly',
    category: 'hospital-communication',
    description:
      'How to tell staff you are in pain and indicate where it hurts without needing complex words.',
    difficultyLevel: 'beginner',
    learningInstructions: [
      'Step 1: Tap or show the "I am in pain." visual card immediately.',
      'Step 2: Point gently to the area where you feel discomfort.',
      'Step 3: Use simple words like "sharp", "dull", "started today", or a 1–10 number if comfortable.',
      'Important: Hospital staff and doctors will assess your symptoms; this guide only helps you communicate them.',
    ],
    mediaUrl: null,
    sourceUrl: null,
    attribution: {
      organization: 'Accessibility Bridge Learning Guide',
      note: 'Communication support only; does not diagnose conditions.',
    },
    estimatedMinutes: 3,
    quizAvailable: true,
    quizId: 'quiz-hospital-communication',
    microTasks: [
      'Practice showing "I am in pain." first.',
      'Choose 1–2 simple describing words you are comfortable using.',
    ],
    predictableStructure: {
      goal: 'Let staff know quickly where and when pain started.',
      visualCue: 'Urgent card + pointing.',
      sensoryTip: 'Tap "I need a break." if bright lights or noise worsen discomfort.',
    },
  },
  {
    id: 'hc-asking-for-water',
    title: 'Asking for Water',
    category: 'hospital-communication',
    description:
      'Quickly request drinking water or ask where a water dispenser is located.',
    difficultyLevel: 'beginner',
    learningInstructions: [
      'Step 1: Show the "I need water." visual card to staff or a helper.',
      'Step 2: If you are waiting before a test or procedure, ask staff: "Is it okay to drink water now?"',
    ],
    mediaUrl: null,
    sourceUrl: null,
    attribution: {
      organization: 'Accessibility Bridge Learning Guide',
      note: 'Educational communication guide.',
    },
    estimatedMinutes: 2,
    quizAvailable: true,
    quizId: 'quiz-hospital-communication',
    microTasks: [
      'Locate the "I need water." card.',
      'Remember to ask if fasting is required before tests.',
    ],
    predictableStructure: {
      goal: 'Request water safely and politely.',
      visualCue: 'Water cup icon card.',
      sensoryTip: 'Fast 2-minute lesson.',
    },
  },
  {
    id: 'hc-finding-doctor',
    title: 'Finding a Doctor or Clinic Room',
    category: 'hospital-communication',
    description:
      'Learn what details to keep ready so staff can guide you to the right doctor.',
    difficultyLevel: 'beginner',
    learningInstructions: [
      'Step 1: Keep your appointment slip, SMS booking, or hospital ID card ready.',
      'Step 2: Show the "I need a doctor." card along with your booking paper.',
      'Step 3: Ask staff to write down the floor, wing, and room number.',
    ],
    mediaUrl: null,
    sourceUrl: null,
    attribution: {
      organization: 'Accessibility Bridge Learning Guide',
      note: 'Educational communication guide.',
    },
    estimatedMinutes: 3,
    quizAvailable: true,
    quizId: 'quiz-hospital-communication',
    microTasks: [
      'Check what documents to keep handy.',
      'Practice asking for room and floor numbers in writing.',
    ],
    predictableStructure: {
      goal: 'Reach the right doctor or department smoothly.',
      visualCue: 'Show appointment slip + "I need a doctor." card.',
      sensoryTip: 'Ask for written room details so you do not have to memorize them.',
    },
  },
  {
    id: 'hc-hospital-directions',
    title: 'Understanding Hospital Directions',
    category: 'hospital-communication',
    description:
      'How to ask for simple step-by-step directions inside large hospital buildings.',
    difficultyLevel: 'beginner',
    learningInstructions: [
      'Step 1: Ask staff to break directions into short steps (for example: "1. Take the lift to Floor 2. 2. Turn left.").',
      'Step 2: Use the "Explain Simply" button on staff replies to turn long directions into numbered steps.',
      'Step 3: If you get lost, show "Please repeat." or "I need help." at the nearest counter.',
    ],
    mediaUrl: null,
    sourceUrl: null,
    attribution: {
      organization: 'Accessibility Bridge Learning Guide',
      note: 'Educational communication guide.',
    },
    estimatedMinutes: 3,
    quizAvailable: true,
    quizId: 'quiz-hospital-communication',
    microTasks: [
      'Practice converting a direction into 2 short steps.',
      'Locate the "Please repeat." card.',
    ],
    predictableStructure: {
      goal: 'Follow hospital wayfinding instructions one step at a time.',
      visualCue: 'Look for floor numbers, color lines on walls, and counter signs.',
      sensoryTip: 'Take one landmark at a time instead of trying to remember the whole route.',
    },
  },
  {
    id: 'hc-asking-for-medicine',
    title: 'Asking for Medicine at the Pharmacy',
    category: 'hospital-communication',
    description:
      'How to communicate clearly at a pharmacy counter and confirm written instructions.',
    difficultyLevel: 'beginner',
    learningInstructions: [
      'Step 1: Hand over your prescription or show your digital prescription screen.',
      'Step 2: If instructions are spoken too fast, show the "Please repeat." or "I do not understand." card.',
      'Step 3: Ask the pharmacist to mark morning, afternoon, or night timings clearly on the packet.',
    ],
    mediaUrl: null,
    sourceUrl: null,
    attribution: {
      organization: 'Accessibility Bridge Learning Guide',
      note: 'Communication support only; follow your doctor and pharmacist instructions.',
    },
    estimatedMinutes: 3,
    quizAvailable: true,
    quizId: 'quiz-hospital-communication',
    microTasks: [
      'Practice asking for written timing marks on medicine packets.',
      'Review the "I do not understand." card.',
    ],
    predictableStructure: {
      goal: 'Receive clear, written medicine timing instructions.',
      visualCue: 'Prescription + written labels.',
      sensoryTip: 'Double-check labels in a quiet spot after stepping away from the counter.',
    },
  },
  {
    id: 'hc-communicating-emergency',
    title: 'Communicating an Emergency',
    category: 'hospital-communication',
    description:
      'Know the fastest actions to alert nearby hospital staff or emergency responders.',
    difficultyLevel: 'beginner',
    learningInstructions: [
      'Step 1: In a medical emergency, contact nearby hospital staff, a nurse station, or local emergency services immediately.',
      'Step 2: Do not spend time typing long messages—show urgent cards like "I am in pain." or "I need a doctor." and point to the person or area needing help.',
      'Step 3: If you want family notified, show "I want to contact my family." once staff are assisting you.',
    ],
    mediaUrl: null,
    sourceUrl: null,
    attribution: {
      organization: 'Accessibility Bridge Learning Guide',
      note: 'In any emergency, contact hospital staff or emergency services immediately.',
    },
    estimatedMinutes: 2,
    quizAvailable: true,
    quizId: 'quiz-hospital-communication',
    microTasks: [
      'Identify the 2 fastest urgent visual cards.',
      'Remember: contact staff directly first in emergencies.',
    ],
    predictableStructure: {
      goal: 'Alert help immediately during an urgent event.',
      visualCue: 'High-contrast urgent cards + waving for nearby staff.',
      sensoryTip: 'Keep emergency contact info ready on your phone lock screen or card.',
    },
  },
];

// C. Visual Communication Cards (10 required phrases)
const VISUAL_COMMUNICATION_CARDS = [
  {
    id: 'card-need-help',
    text: 'I need help.',
    category: 'General Assistance',
    description: 'Use when you need a staff member or volunteer to assist you.',
    iconName: 'LifeBuoy',
    imageUrl: null,
    translations: {
      en: 'I need help.',
      kn: 'ನನಗೆ ಸಹಾಯ ಬೇಕು.',
      hi: 'मुझे मदद चाहिए।',
    },
  },
  {
    id: 'card-in-pain',
    text: 'I am in pain.',
    category: 'Urgent Medical',
    description: 'Use immediately if you feel pain or physical distress.',
    iconName: 'HeartPulse',
    imageUrl: null,
    translations: {
      en: 'I am in pain.',
      kn: 'ನನಗೆ ನೋವು ಆಗುತ್ತಿದೆ.',
      hi: 'मुझे दर्द हो रहा है।',
    },
  },
  {
    id: 'card-need-water',
    text: 'I need water.',
    category: 'Basic Comfort',
    description: 'Use to ask for drinking water or directions to a water station.',
    iconName: 'GlassWater',
    imageUrl: null,
    translations: {
      en: 'I need water.',
      kn: 'ನನಗೆ ನೀರು ಬೇಕು.',
      hi: 'मुझे पानी चाहिए।',
    },
  },
  {
    id: 'card-need-doctor',
    text: 'I need a doctor.',
    category: 'Medical Care',
    description: 'Use when you need to see a doctor or find your consultation room.',
    iconName: 'Stethoscope',
    imageUrl: null,
    translations: {
      en: 'I need a doctor.',
      kn: 'ನನಗೆ ವೈದ್ಯರು ಬೇಕು.',
      hi: 'मुझे डॉक्टर की ज़रूरत है।',
    },
  },
  {
    id: 'card-need-break',
    text: 'I need a break.',
    category: 'Sensory & Pacing',
    description: 'Use when noise, crowds, or instructions feel overwhelming and you need a pause.',
    iconName: 'PauseCircle',
    imageUrl: null,
    translations: {
      en: 'I need a break.',
      kn: 'ನನಗೆ ಸ್ವಲ್ಪ ವಿರಾಮ ಬೇಕು.',
      hi: 'मुझे थोड़ा आराम चाहिए।',
    },
  },
  {
    id: 'card-do-not-understand',
    text: 'I do not understand.',
    category: 'Clarification',
    description: 'Use when spoken or written instructions are unclear or use hard words.',
    iconName: 'HelpCircle',
    imageUrl: null,
    translations: {
      en: 'I do not understand.',
      kn: 'ನನಗೆ ಅರ್ಥವಾಗುತ್ತಿಲ್ಲ.',
      hi: 'मुझे समझ नहीं आ रहा है।',
    },
  },
  {
    id: 'card-please-repeat',
    text: 'Please repeat.',
    category: 'Clarification',
    description: 'Use to ask staff to say or show their message again more slowly.',
    iconName: 'RotateCcw',
    imageUrl: null,
    translations: {
      en: 'Please repeat.',
      kn: 'ದಯವಿಟ್ಟು ಮತ್ತೆ ಹೇಳಿ.',
      hi: 'कृपया फिर से दोहराएँ।',
    },
  },
  {
    id: 'card-need-restroom',
    text: 'I need to use the restroom.',
    category: 'Basic Comfort',
    description: 'Use to ask for directions to the nearest accessible restroom.',
    iconName: 'DoorOpen',
    imageUrl: null,
    translations: {
      en: 'I need to use the restroom.',
      kn: 'ನಾನು ಶೌಚಾಲಯಕ್ಕೆ ಹೋಗಬೇಕು.',
      hi: 'मुझे शौचालय जाना है।',
    },
  },
  {
    id: 'card-feel-uncomfortable',
    text: 'I feel uncomfortable.',
    category: 'Sensory & Comfort',
    description: 'Use when light, sound, temperature, or waiting conditions cause discomfort.',
    iconName: 'AlertCircle',
    imageUrl: null,
    translations: {
      en: 'I feel uncomfortable.',
      kn: 'ನನಗೆ ಅಸೌಕರ್ಯವಾಗುತ್ತಿದೆ.',
      hi: 'मुझे असहज महसूस हो रहा है।',
    },
  },
  {
    id: 'card-contact-family',
    text: 'I want to contact my family.',
    category: 'Family & Support',
    description: 'Use when you need help reaching a family member, caregiver, or companion.',
    iconName: 'PhoneCall',
    imageUrl: null,
    translations: {
      en: 'I want to contact my family.',
      kn: 'ನಾನು ನನ್ನ ಕುಟುಂಬವನ್ನು ಸಂಪರ್ಕಿಸಲು ಬಯಸುತ್ತೇನೆ.',
      hi: 'मैं अपने परिवार से संपर्क करना चाहता हूँ।',
    },
  },
];

// Curated educational resources & optional neurodivergent-friendly support configurations
const KNOWLEDGE_RESOURCES = {
  externalResources: [
    {
      id: 'islrtc-portal',
      title: 'ISLRTC Official Portal & ISL Dictionary',
      type: 'official-dictionary',
      languageFocus: 'Indian Sign Language (ISL)',
      url: 'https://islrtc.nic.in',
      attribution: ISLRTC_ATTRIBUTION,
      description:
        'Government of India portal offering official ISL dictionaries, self-learning basic ISL course materials, and interpreter directories.',
    },
    {
      id: 'islrtc-sign-learn',
      title: 'Sign Learn — Official ISLRTC Mobile Dictionary',
      type: 'mobile-dictionary',
      languageFocus: 'Indian Sign Language (ISL)',
      url: 'https://islrtc.nic.in',
      attribution: ISLRTC_ATTRIBUTION,
      description:
        'Official searchable ISL dictionary resource referenced from the ISLRTC portal for everyday, medical, and educational terms.',
    },
  ],
  supportProfiles: {
    adhdFriendly: {
      id: 'adhd-friendly',
      label: 'Focus & Bite-Sized Learning Support (Optional)',
      isDiagnostic: false,
      note: 'Optional customizable study tools for any learner who prefers short tasks and gentle pacing. Not a diagnostic or medical tool.',
      features: {
        shortLessonsMinutes: '2–5 minutes per lesson',
        oneActivityAtATime: true,
        focusTimerPresetsMinutes: [5, 10, 15],
        breakReminderOptionsMinutes: [5, 10, 15],
        microTaskChecklists: true,
        progressTracking: true,
      },
      recommendedPreferences: {
        focusMode: true,
        simplifiedLanguage: true,
        preferredLearningPace: 'bite-sized',
      },
    },
    autismFriendly: {
      id: 'autism-friendly',
      label: 'Predictable & Sensory-Friendly Learning Support (Optional)',
      isDiagnostic: false,
      note: 'Optional customizable display and structure tools. Everyone has individual preferences; choose only the settings that feel comfortable for you.',
      features: {
        predictableLessonStructure: [
          '1. Lesson Goal',
          '2. Step-by-Step Instructions',
          '3. Visual Cue',
          '4. Sensory & Pacing Tip',
        ],
        clearLiteralLanguage: true,
        visualInstructions: true,
        sensoryRecommendations: [
          'Enable Reduced Motion to turn off distracting animations.',
          'Lower screen brightness or turn off Audio if sounds feel overwhelming.',
          'Review one step at a time using predictable card layouts.',
        ],
      },
      recommendedPreferences: {
        reducedMotion: true,
        visualInstructions: true,
        simplifiedLanguage: true,
        preferredLearningPace: 'step-by-step',
      },
    },
  },
};

// Module 2: Quizzes (Public view vs Separate Internal Answer Keys)
const QUIZZES_PUBLIC = [
  {
    id: 'quiz-isl-basics',
    title: 'Beginner Indian Sign Language (ISL) Foundations',
    category: 'isl-learning',
    difficultyLevel: 'beginner',
    description:
      'Check your understanding of foundational Indian Sign Language (ISL) concepts and polite communication.',
    estimatedMinutes: 3,
    isDiagnostic: false,
    questions: [
      {
        id: 'q1',
        prompt: 'How is the English alphabet (A–Z) normally fingerspelled in Indian Sign Language (ISL)?',
        options: [
          { id: 'a', text: 'Using a two-handed manual alphabet' },
          { id: 'b', text: 'Only by writing letters in the air with one finger' },
          { id: 'c', text: 'By clapping once for each letter' },
        ],
      },
      {
        id: 'q2',
        prompt: 'Which official Indian institute provides verified ISL dictionary videos and self-learning resources?',
        options: [
          { id: 'a', text: 'A random unverified social media meme page' },
          { id: 'b', text: 'ISLRTC (Indian Sign Language Research and Training Centre)' },
          { id: 'c', text: 'American Sign Language (ASL) sports federation' },
        ],
      },
      {
        id: 'q3',
        prompt: 'What helps support clear "Yes" and "No" meaning in ISL?',
        options: [
          { id: 'a', text: 'Turning away from the listener completely' },
          { id: 'b', text: 'Signing as fast as possible without pausing' },
          { id: 'c', text: 'Verified hand signs paired with natural head nods or shakes' },
        ],
      },
      {
        id: 'q4',
        prompt: 'What is a helpful habit when practicing ISL numbers for hospital counters?',
        options: [
          { id: 'a', text: 'Confirm important numbers visually or in writing to avoid mistakes' },
          { id: 'b', text: 'Guess the counter number without checking' },
          { id: 'c', text: 'Hide your hands below the desk' },
        ],
      },
    ],
  },
  {
    id: 'quiz-isl-hospital-signs',
    title: 'ISL Hospital Vocabulary Readiness',
    category: 'isl-learning',
    difficultyLevel: 'beginner',
    description:
      'Practice choosing safe, clear ways to communicate hospital needs using ISL and visual cards.',
    estimatedMinutes: 3,
    isDiagnostic: false,
    questions: [
      {
        id: 'q1',
        prompt: 'If a hospital staff member does not know ISL, what can you pair with your signs?',
        options: [
          { id: 'a', text: 'Visual Communication Cards or typed text in Accessibility Bridge' },
          { id: 'b', text: 'Leave the hospital without telling anyone' },
          { id: 'c', text: 'Wait silently and hope they guess' },
        ],
      },
      {
        id: 'q2',
        prompt: 'In an urgent medical emergency, what should you do first?',
        options: [
          { id: 'a', text: 'Spend 20 minutes practicing alphabet fingerspelling first' },
          { id: 'b', text: 'Alert nearby hospital staff or emergency services immediately' },
          { id: 'c', text: 'Close your screen and wait outside' },
        ],
      },
      {
        id: 'q3',
        prompt: 'When receiving medicine at a pharmacy counter, what should you ask for?',
        options: [
          { id: 'a', text: 'Clear written dosage timings on the packet or in plain text' },
          { id: 'b', text: 'Only fast spoken instructions with no labels' },
          { id: 'c', text: 'Unlabeled loose tablets' },
        ],
      },
    ],
  },
  {
    id: 'quiz-hospital-communication',
    title: 'Hospital Communication & Self-Advocacy Basics',
    category: 'hospital-communication',
    difficultyLevel: 'beginner',
    description:
      'Short check-in on clear, calm strategies for hospital navigation, clarification, and comfort.',
    estimatedMinutes: 3,
    isDiagnostic: false,
    questions: [
      {
        id: 'q1',
        prompt: 'If staff explain directions too quickly, which visual card helps most?',
        options: [
          { id: 'a', text: '"Please repeat." or "I do not understand."' },
          { id: 'b', text: '"I am leaving now."' },
          { id: 'c', text: 'Say "Yes" even though you are unsure' },
        ],
      },
      {
        id: 'q2',
        prompt: 'Before drinking water while waiting for a medical test, what is a safe question to ask?',
        options: [
          { id: 'a', text: 'Never speak to any nurse or reception staff' },
          { id: 'b', text: 'Drink someone else’s water bottle' },
          { id: 'c', text: 'Ask staff whether fasting is required before drinking water' },
        ],
      },
      {
        id: 'q3',
        prompt: 'What can you show if noise or bright lights at the clinic feel overwhelming?',
        options: [
          { id: 'a', text: 'Try to ignore severe discomfort without telling anyone' },
          { id: 'b', text: 'Show the "I need a break." or "I feel uncomfortable." card' },
          { id: 'c', text: 'Throw away your appointment pass' },
        ],
      },
    ],
  },
];

// Kept strictly internal on the backend — never returned by GET /api/knowledge/quizzes
const QUIZ_ANSWER_KEYS = {
  'quiz-isl-basics': {
    q1: {
      correctOptionId: 'a',
      explanation: 'Standard ISL uses a two-handed manual alphabet for A–Z.',
    },
    q2: {
      correctOptionId: 'b',
      explanation: 'ISLRTC (islrtc.nic.in) is the official Government of India centre for ISL resources.',
    },
    q3: {
      correctOptionId: 'c',
      explanation: 'Non-manual markers like natural head nods/shakes accompany ISL signs for Yes and No.',
    },
    q4: {
      correctOptionId: 'a',
      explanation: 'Confirming counter or room numbers visually or in writing prevents confusion.',
    },
  },
  'quiz-isl-hospital-signs': {
    q1: {
      correctOptionId: 'a',
      explanation: 'Visual Communication Cards help bridge communication immediately with non-signing staff.',
    },
    q2: {
      correctOptionId: 'b',
      explanation: 'In an emergency, contacting nearby hospital staff or emergency services immediately is always first.',
    },
    q3: {
      correctOptionId: 'a',
      explanation: 'Written dosage timings ensure you never have to guess medicine instructions.',
    },
  },
  'quiz-hospital-communication': {
    q1: {
      correctOptionId: 'a',
      explanation: 'Asking staff to repeat or clarify ensures you follow the right steps safely.',
    },
    q2: {
      correctOptionId: 'c',
      explanation: 'Some lab tests or scans require fasting, so checking with staff is safest.',
    },
    q3: {
      correctOptionId: 'b',
      explanation: 'Visual comfort cards let staff know calmly if you need a quieter space or a pause.',
    },
  },
};

module.exports = {
  KNOWLEDGE_CATEGORIES,
  KNOWLEDGE_LESSONS,
  VISUAL_COMMUNICATION_CARDS,
  KNOWLEDGE_RESOURCES,
  QUIZZES_PUBLIC,
  QUIZ_ANSWER_KEYS,
};
