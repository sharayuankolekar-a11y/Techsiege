/**
 * Phase 2 AI Service Contract: Kidney Health Data Analysis
 * Prepares clean interfaces for organizing lab report entries and hydration logs.
 * Never provides personalized medical treatment or medication recommendations.
 */
export const KIDNEY_HEALTH_AI_CONTRACT = {
  id: 'kidney-health-data-analysis',
  phase: 'Phase 2',
  status: 'planned',
  capabilities: [
    'Structured lab report extraction & trend notes',
    'Hydration log consistency summaries',
    'Plain-language medical glossary explanations',
  ],
  disclaimer:
    'Informational organization only. Never provides personalized medical treatment or medication advice.',
};

export async function getKidneyHealthPlaceholder() {
  return {
    configured: false,
    contract: KIDNEY_HEALTH_AI_CONTRACT,
  };
}
