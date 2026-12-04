/**
 * Phase 2 AI Service Contract: Autism Personalized Assistance
 * Prepares clean interfaces for sensory-aware communication adaptation,
 * routine planning assistance, and plain-language phrasing without diagnostic claims.
 */
export const AUTISM_AI_CONTRACT = {
  id: 'autism-personalized-assistance',
  phase: 'Phase 2',
  status: 'planned',
  capabilities: [
    'Sensory-friendly communication phrasing adaptation',
    'Personalized visual routine scheduling support',
    'Calm emotional check-in language prompts',
  ],
  disclaimer:
    'Supportive personalization only; never diagnoses autism or treats spectrum traits as universal symptoms.',
};

export async function getAutismSupportPlaceholder() {
  return {
    configured: false,
    contract: AUTISM_AI_CONTRACT,
  };
}
