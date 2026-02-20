import { z } from 'zod';

// ─────────────────────────────────────────────
// Enums / constants (re-exported for the UI)
// ─────────────────────────────────────────────

export const INDUSTRY_OPTIONS = [
  { value: 'B2B_SERVICES',   label: 'B2B Services' },
  { value: 'D2C_ECOM',       label: 'D2C E-Commerce' },
  { value: 'SAAS',           label: 'SaaS / Software' },
  { value: 'MANUFACTURING',  label: 'Manufacturing' },
  { value: 'OTHER',          label: 'Other' },
] as const;

export const STAGE_OPTIONS = [
  { value: 'early',       label: 'Early-Stage (< 2 yrs)' },
  { value: 'growth',      label: 'Growth (2–5 yrs)' },
  { value: 'scaling',     label: 'Scaling (5–10 yrs)' },
  { value: 'established', label: 'Established (10+ yrs)' },
] as const;

export const CURRENCY_OPTIONS = [
  { value: 'INR', label: '₹  INR – Indian Rupee' },
  { value: 'USD', label: '$  USD – US Dollar' },
  { value: 'EUR', label: '€  EUR – Euro' },
  { value: 'GBP', label: '£  GBP – British Pound' },
  { value: 'AED', label: 'AED – UAE Dirham' },
  { value: 'SGD', label: 'SGD – Singapore Dollar' },
  { value: 'OTHER', label: 'Other' },
] as const;

export const BUDGET_OPTIONS = [
  { value: 'top-down', label: 'Top-Down (Leadership sets targets)' },
  { value: 'bottom-up', label: 'Bottom-Up (Teams submit budgets)' },
  { value: 'hybrid',   label: 'Hybrid (Blend of both)' },
] as const;

export const OUTPUT_PREF_OPTIONS = [
  { value: 'balanced',           label: 'Standard Balanced AOP' },
  { value: 'detailed-financial', label: 'Include Detailed Financial Model' },
  { value: 'high-level-financial', label: 'Keep Financials High-Level' },
  { value: 'ops-focused',        label: 'Focus More on Operations' },
  { value: 'strategy-focused',   label: 'Focus More on Strategy' },
] as const;

export const TONE_OPTIONS = [
  { value: 'standard',   label: 'Standard' },
  { value: 'boardroom',  label: 'Boardroom / Investor-Ready' },
] as const;

export const LENGTH_OPTIONS = [
  { value: 'concise',  label: 'Concise (shorter sections)' },
  { value: 'standard', label: 'Standard (full depth)' },
] as const;

export const FINANCIAL_DEPTH_OPTIONS = [
  { value: 'low',    label: 'Low (directional numbers only)' },
  { value: 'medium', label: 'Medium (key line items)' },
  { value: 'high',   label: 'High (granular budget tables)' },
] as const;

// ─────────────────────────────────────────────
// Zod Schema
// ─────────────────────────────────────────────

export const aopFormSchema = z.object({
  // Company
  companyName:    z.string().min(2, 'Company name must be at least 2 characters'),
  industryType:   z.enum(['B2B_SERVICES', 'D2C_ECOM', 'SAAS', 'MANUFACTURING', 'OTHER'], {
    errorMap: () => ({ message: 'Please select a business type' }),
  }),
  companyStage:   z.enum(['early', 'growth', 'scaling', 'established'], {
    errorMap: () => ({ message: 'Please select a company stage' }),
  }),
  headcount:      z.string().optional(),

  // FY / Region
  planningYear:   z.string().min(2, 'Please enter the planning year (e.g. FY 2025-26)'),
  currency:       z.enum(['INR', 'USD', 'EUR', 'GBP', 'AED', 'SGD', 'OTHER'], {
    errorMap: () => ({ message: 'Please select a currency' }),
  }),
  annualRevenue:  z.string().optional(),
  revenueTarget:  z.string().optional(),

  // Goals
  priority1:      z.string().min(5, 'Please enter at least one priority'),
  priority2:      z.string().optional(),
  priority3:      z.string().optional(),

  // Context
  budgetApproach:     z.enum(['top-down', 'bottom-up', 'hybrid'], {
    errorMap: () => ({ message: 'Please select a budget approach' }),
  }),
  biggestChallenge:   z.string().optional(),
  keyMetricsBaseline: z.string().optional(), // free-text: "ARR $2M, NPS 42, Churn 8%"

  // Output prefs
  outputPreference: z.enum([
    'balanced', 'detailed-financial', 'high-level-financial', 'ops-focused', 'strategy-focused',
  ], { errorMap: () => ({ message: 'Please select an output preference' }) }),

  // Advanced
  tone:           z.enum(['standard', 'boardroom']).default('standard'),
  length:         z.enum(['concise', 'standard']).default('standard'),
  financialDepth: z.enum(['low', 'medium', 'high']).default('medium'),
});

export type AOPFormData = z.infer<typeof aopFormSchema>;

// ─────────────────────────────────────────────
// API Request / Response types
// ─────────────────────────────────────────────

export interface GenerateRequest {
  formData: AOPFormData;
}

export interface GenerateResponse {
  markdown: string;
  tokensUsed?: number;
}

export interface GenerateErrorResponse {
  error: string;
  details?: string;
}
