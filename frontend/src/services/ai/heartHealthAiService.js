/**
 * Phase 2 AI Service Contract: Heart Health Data Analysis
 * Prepares clean interfaces for reviewing blood pressure and heart rate log trends.
 * Never diagnoses cardiac conditions or claims to predict heart attacks.
 */
export const HEART_HEALTH_AI_CONTRACT = {
  id: 'heart-health-data-analysis',
  phase: 'Phase 2',
  status: 'planned',
  capabilities: [
    'Blood pressure & heart rate log trend summaries',
    'Clinician-ready visit summary formatting',
    'Reminder adherence pattern overviews',
  ],
  disclaimer:
    'Informational tracking only. Does not diagnose heart disease or predict heart attacks.',
};

export async function getHeartHealthPlaceholder() {
  return {
    configured: false,
    contract: HEART_HEALTH_AI_CONTRACT,
  };
}
