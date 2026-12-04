/**
 * Phase 2 AI Service Contract: Sign Language Learning & Recognition
 * Prepares clean interfaces for future computer-vision sign recognition
 * and guided practice feedback. No fake recognition outputs are returned in Phase 1.
 */
export const SIGN_LANGUAGE_AI_CONTRACT = {
  id: 'sign-language-learning',
  phase: 'Phase 2',
  status: 'planned',
  capabilities: [
    'Future camera-based sign pose & gesture feedback',
    'Adaptive lesson pacing by mastered vocabulary',
    'Practice quiz recommendations',
  ],
  disclaimer:
    'Sign recognition models are not connected in Phase 1; reference lessons are static educational guides.',
};

export async function getSignLanguagePlaceholder() {
  return {
    configured: false,
    contract: SIGN_LANGUAGE_AI_CONTRACT,
  };
}
