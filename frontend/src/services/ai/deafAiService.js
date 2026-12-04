/**
 * Phase 2 AI Service Contract: Deaf Communication Assistance
 * Prepares clean interfaces for real-time speech-to-text captions
 * and plain-language visual conversation summaries.
 */
export const DEAF_AI_CONTRACT = {
  id: 'deaf-communication-assistance',
  phase: 'Phase 2',
  status: 'planned',
  capabilities: [
    'Real-time live captioning stream integration',
    'Visual conversation transcript formatting',
    'Two-way text-to-speech & visual reply bridging',
  ],
  disclaimer: 'Live captioning and AI communication assistance will be connected in Phase 2.',
};

export async function getDeafAssistancePlaceholder() {
  return {
    configured: false,
    contract: DEAF_AI_CONTRACT,
  };
}
