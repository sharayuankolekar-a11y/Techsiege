export const SIGN_ALPHABET = [
  { symbol: 'A', handshape: 'Closed fist with thumb resting upright against the side of the index finger.' },
  { symbol: 'B', handshape: 'Flat open palm facing forward, fingers straight together, thumb tucked across palm.' },
  { symbol: 'C', handshape: 'Curved fingers and thumb forming a clean C-shape profile.' },
  { symbol: 'D', handshape: 'Index finger pointing straight up while thumb meets tips of middle, ring, and pinky.' },
  { symbol: 'E', handshape: 'Fingertips curled down gently onto the thumb tucked across the palm.' },
  { symbol: 'F', handshape: 'Thumb and index fingertips pinch into a circle; other three fingers spread upward.' },
  { symbol: 'G', handshape: 'Index finger and thumb extended horizontally parallel, pointing sideways.' },
  { symbol: 'H', handshape: 'Index and middle fingers extended together horizontally, pointing sideways.' },
  { symbol: 'I', handshape: 'Closed fist with only the pinky finger extended straight upward.' },
  { symbol: 'J', handshape: 'Start with I-handshape and trace a small J-curve downward in the air.' },
  { symbol: 'K', handshape: 'Index and middle fingers raised in a V while thumb rests between their base.' },
  { symbol: 'L', handshape: 'Thumb and index finger extended at a 90-degree angle forming an L.' },
  { symbol: 'M', handshape: 'Thumb tucked under the first three fingers (index, middle, ring) folded forward.' },
  { symbol: 'N', handshape: 'Thumb tucked under the first two fingers (index and middle) folded forward.' },
  { symbol: 'O', handshape: 'All fingertips curved smoothly to meet the thumb tip in an O-ring.' },
  { symbol: 'P', handshape: 'Same finger configuration as K, angled downward toward the floor.' },
  { symbol: 'Q', handshape: 'Same finger configuration as G, angled downward toward the floor.' },
  { symbol: 'R', handshape: 'Index and middle fingers extended upward and crossed tightly.' },
  { symbol: 'S', handshape: 'Closed fist with thumb wrapped firmly across the front of the curled fingers.' },
  { symbol: 'T', handshape: 'Closed fist with thumb tucked neatly between the index and middle fingers.' },
  { symbol: 'U', handshape: 'Index and middle fingers extended straight upward and held together.' },
  { symbol: 'V', handshape: 'Index and middle fingers extended upward and separated into a V-shape.' },
  { symbol: 'W', handshape: 'Index, middle, and ring fingers extended upward and spread apart.' },
  { symbol: 'X', handshape: 'Index finger bent like a hook while remaining fingers stay closed.' },
  { symbol: 'Y', handshape: 'Thumb and pinky extended outward while middle three fingers remain curled.' },
  { symbol: 'Z', handshape: 'Extend index finger and draw a crisp Z-path in the air.' },
];

export const SIGN_NUMBERS = [
  { number: '0', cue: 'Form a clean O-ring with all fingertips touching the thumb.' },
  { number: '1', cue: 'Extend index finger straight up, palm facing inward or outward depending on context.' },
  { number: '2', cue: 'Extend index and middle fingers in a V-shape.' },
  { number: '3', cue: 'Extend thumb, index, and middle fingers.' },
  { number: '4', cue: 'Extend four fingers upward with thumb tucked across palm.' },
  { number: '5', cue: 'Open all five fingers naturally with palm facing forward.' },
  { number: '6', cue: 'Tap thumb tip to pinky tip; keep other three fingers up.' },
  { number: '7', cue: 'Tap thumb tip to ring fingertip; keep other three fingers up.' },
  { number: '8', cue: 'Tap thumb tip to middle fingertip; keep other three fingers up.' },
  { number: '9', cue: 'Tap thumb tip to index fingertip; keep other three fingers up.' },
  { number: '10', cue: 'Thumbs-up handshape gently shaken side to side.' },
];

export const SIGN_LESSONS = {
  greetings: [
    { id: 'hello', phrase: 'Hello', motion: 'Open hand raised near temple, moving outward in a gentle salute.' },
    { id: 'good-morning', phrase: 'Good morning', motion: 'Sign "Good" from chin to palm, then raise flat forearm from elbow like sunrise.' },
    { id: 'thank-you', phrase: 'Thank you', motion: 'Fingertips touch chin and move forward smoothly toward the listener.' },
    { id: 'nice-to-meet', phrase: 'Nice to meet you', motion: 'Slide flat palm across palm, then bring two upright index fingers together.' },
  ],
  phrases: [
    { id: 'need-help', phrase: 'I need help', motion: 'Place closed thumbs-up fist on flat open palm and lift both upward.' },
    { id: 'water', phrase: 'I need water', motion: 'Form W-handshape and tap index finger lightly against chin twice.' },
    { id: 'please-wait', phrase: 'Please wait', motion: 'Open hands facing up, wiggle fingers gently while holding steady.' },
    { id: 'understand', phrase: 'I understand', motion: 'Closed fist near forehead flicks index finger upward.' },
  ],
  emergency: [
    { id: 'emergency-help', phrase: 'Emergency / Help now', motion: 'Repeat "Help" sign clearly with attentive facial expression and eye contact.' },
    { id: 'pain', phrase: 'I am in pain', motion: 'Point two index fingers toward each other and twist slightly near affected area.' },
    { id: 'doctor', phrase: 'Call a doctor', motion: 'Tap wrist pulse point with fingertips of opposite curved hand.' },
    { id: 'allergy', phrase: 'Medical allergy', motion: 'Point to nose, then pull opposing index fingers apart to show sensitivity.' },
  ],
  conversations: [
    {
      id: 'clinic-checkin',
      title: 'Clinic Check-In Dialogue',
      steps: [
        '1. Greet: "Hello" (open-hand salute)',
        '2. State need: "I have an appointment" / "I need to register"',
        '3. Confirm: "Thank you" / "I understand"',
      ],
    },
    {
      id: 'asking-clarification',
      title: 'Asking Someone to Slow Down',
      steps: [
        '1. Signal pause: Flat open palm held comfortably',
        '2. Request clarity: "Please write it down" (mimic writing on opposite palm)',
        '3. Confirm understanding with a clear nod or thumbs-up',
      ],
    },
  ],
};
