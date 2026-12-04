/**
 * Phase 2 AI Service Contract: ADHD Productivity Assistance
 * Prepares clean interfaces for breaking large goals into small steps
 * and suggesting focus-friendly time blocks.
 */
export const ADHD_AI_CONTRACT = {
  id: 'adhd-productivity-assistance',
  phase: 'Phase 2',
  status: 'planned',
  capabilities: [
    'Micro-step task breakdown suggestions',
    'Adaptive focus-session pacing prompts',
    'Gentle reminder prioritization',
  ],
  disclaimer: 'Productivity organization aid only; does not provide clinical ADHD evaluation.',
};

export async function getAdhdAssistancePlaceholder() {
  return {
    configured: false,
    contract: ADHD_AI_CONTRACT,
  };
}
