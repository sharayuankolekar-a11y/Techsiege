/**
 * Phase 2 AI Service Contract: General Symptom Information Assistance
 * Prepares clean interfaces for organizing recorded symptoms and plain-language health info.
 * Never presents symptom matching as a confirmed medical diagnosis.
 */
export const GENERAL_HEALTH_AI_CONTRACT = {
  id: 'general-symptom-information',
  phase: 'Phase 2',
  status: 'planned',
  capabilities: [
    'Structured symptom timeline summaries for clinician visits',
    'Plain-language educational reference retrieval',
    'Clear escalation checklist prompts',
  ],
  disclaimer:
    'Educational information only. Symptom logs and guidance are never a confirmed medical diagnosis.',
};

export async function getGeneralHealthPlaceholder() {
  return {
    configured: false,
    contract: GENERAL_HEALTH_AI_CONTRACT,
  };
}
