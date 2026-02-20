import fs from 'fs';
import path from 'path';
import type { AOPFormData } from './schema';

/**
 * Loads the master AOP prompt from disk and injects the
 * client JSON safely (no template-injection risk).
 */
export function buildPrompt(formData: AOPFormData): string {
  const promptPath = path.join(process.cwd(), 'prompts', 'aop_prompt.txt');

  let template: string;
  try {
    template = fs.readFileSync(promptPath, 'utf-8');
  } catch {
    throw new Error(
      `Could not read prompt file at ${promptPath}. ` +
      'Make sure prompts/aop_prompt.txt exists.'
    );
  }

  // Build a clean, human-readable client summary to inject
  const clientSummary = buildClientSummary(formData);

  // Replace the placeholder — use a literal string, not regex, to avoid
  // any regex special-character issues with user-supplied data.
  const prompt = template.replace('{{CLIENT_JSON}}', clientSummary);

  return prompt;
}

function buildClientSummary(f: AOPFormData): string {
  const priorities = [f.priority1, f.priority2, f.priority3]
    .filter(Boolean)
    .map((p, i) => `  ${i + 1}. ${p}`)
    .join('\n');

  const industryLabels: Record<string, string> = {
    B2B_SERVICES:  'B2B Services',
    D2C_ECOM:      'D2C E-Commerce',
    SAAS:          'SaaS / Software',
    MANUFACTURING: 'Manufacturing',
    OTHER:         'Other',
  };

  const stageLabels: Record<string, string> = {
    early:       'Early-Stage (< 2 yrs)',
    growth:      'Growth (2–5 yrs)',
    scaling:     'Scaling (5–10 yrs)',
    established: 'Established (10+ yrs)',
  };

  const outputPrefLabels: Record<string, string> = {
    balanced:             'Standard Balanced AOP',
    'detailed-financial': 'Include Detailed Financial Model',
    'high-level-financial': 'Keep Financials High-Level',
    'ops-focused':        'Focus More on Operations',
    'strategy-focused':   'Focus More on Strategy',
  };

  return `
Company Name:         ${f.companyName}
Business Type:        ${industryLabels[f.industryType] ?? f.industryType}
Company Stage:        ${stageLabels[f.companyStage] ?? f.companyStage}
Employee Headcount:   ${f.headcount || 'Not specified'}

Planning Year:        ${f.planningYear}
Currency:             ${f.currency}
Current Annual Revenue: ${f.annualRevenue || 'Not specified'}
Revenue Target:       ${f.revenueTarget || 'Not specified (derive logically)'}

Top Priorities for the Year:
${priorities}

Budget Approach:      ${f.budgetApproach}
Key Baseline Metrics: ${f.keyMetricsBaseline || 'Not specified'}
Biggest Challenge:    ${f.biggestChallenge || 'Not specified'}

Output Preference:    ${outputPrefLabels[f.outputPreference] ?? f.outputPreference}
Tone:                 ${f.tone}
Length:               ${f.length}
Financial Depth:      ${f.financialDepth}
`.trim();
}
