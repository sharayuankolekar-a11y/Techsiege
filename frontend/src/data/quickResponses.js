export const QUICK_RESPONSES = [
  'Please proceed to registration counter.',
  'Please wait here.',
  'We will call someone to assist you.',
  'Please show your appointment document.',
  'Do you need further assistance?',
];

export const INITIAL_DEMO_REQUESTS = [
  {
    id: 'REQ-1042',
    message: 'Visitor needs assistance with hospital registration.',
    selectedPictograms: [
      { id: 'need-help', label: 'I need help.' },
      { id: 'need-register', label: 'I need to register.' },
    ],
    category: 'Registration',
    createdAt: '2 mins ago',
    status: 'pending',
    staffResponse: '',
    respondedAt: null,
    patientFeedback: null,
    simplifiedExplanation: '',
    isDemoSample: true,
  },
];

export function buildPlainLanguageFallback(responseText) {
  if (!responseText || !responseText.trim()) {
    return '';
  }

  const normalized = responseText.toLowerCase();
  const counterMatch = responseText.match(/counter\s*(?:number\s*)?(\d+)/i);

  if (counterMatch && normalized.includes('appointment')) {
    return `Simple steps:\n1. Walk to Counter ${counterMatch[1]}.\n2. Keep your appointment paper or phone pass ready to show the staff member.`;
  }

  if (counterMatch) {
    return `Simple steps:\n1. Go to Counter ${counterMatch[1]}.\n2. A staff member there will help you next.`;
  }

  if (normalized.includes('registration counter')) {
    return 'Simple steps:\n1. Go to the Registration Counter.\n2. Staff there will check you in.';
  }

  if (normalized.includes('wait here')) {
    return 'Simple steps:\n1. Please stay where you are.\n2. A staff member is coming to help you.';
  }

  if (normalized.includes('call someone')) {
    return 'Simple steps:\n1. We are calling a helper for you now.\n2. Please wait a moment and someone will arrive.';
  }

  if (normalized.includes('appointment document')) {
    return 'Simple steps:\n1. Take out your appointment paper or booking screen.\n2. Show it to the staff member.';
  }

  const sentences = responseText
    .split(/(?<=[.!?])\s+/)
    .map((part) => part.trim())
    .filter(Boolean);

  if (sentences.length <= 1) {
    return `Simple summary: ${responseText.trim()}`;
  }

  return `Simple steps:\n${sentences.map((line, index) => `${index + 1}. ${line}`).join('\n')}`;
}

export function buildConfirmationMessage(responseText) {
  if (!responseText) {
    return 'Thank you. Your confirmation has been shared with hospital staff.';
  }

  const normalized = responseText.toLowerCase();
  const counterMatch = responseText.match(/counter\s*(?:number\s*)?(\d+)/i);

  if (counterMatch) {
    return `Thank you. Your next step is to proceed to registration counter number ${counterMatch[1]}.`;
  }

  if (normalized.includes('registration counter')) {
    return 'Thank you. Your next step is to proceed to the registration counter.';
  }

  if (normalized.includes('wait here')) {
    return 'Thank you. Please wait comfortably here — staff know you are ready.';
  }

  return `Thank you. Confirmed next step: ${responseText}`;
}
