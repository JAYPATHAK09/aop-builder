'use client';

import { useState, useCallback, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  aopFormSchema,
  type AOPFormData,
  INDUSTRY_OPTIONS,
  STAGE_OPTIONS,
  CURRENCY_OPTIONS,
  BUDGET_OPTIONS,
  OUTPUT_PREF_OPTIONS,
  TONE_OPTIONS,
  LENGTH_OPTIONS,
  FINANCIAL_DEPTH_OPTIONS,
} from '@/lib/schema';
import { buildPrintableHTML } from '@/lib/render';

// ─────────────────────────────────────────────
// Default form state
// ─────────────────────────────────────────────

const DEFAULT_FORM: AOPFormData = {
  companyName: '',
  industryType: 'SAAS',
  companyStage: 'growth',
  headcount: '',
  planningYear: 'FY 2025-26',
  currency: 'USD',
  annualRevenue: '',
  revenueTarget: '',
  priority1: '',
  priority2: '',
  priority3: '',
  budgetApproach: 'hybrid',
  biggestChallenge: '',
  keyMetricsBaseline: '',
  outputPreference: 'balanced',
  tone: 'standard',
  length: 'standard',
  financialDepth: 'medium',
};

// ─────────────────────────────────────────────
// Example data (Load Example button)
// ─────────────────────────────────────────────

const EXAMPLE_FORM: AOPFormData = {
  companyName: 'Nexora Technologies',
  industryType: 'SAAS',
  companyStage: 'scaling',
  headcount: '120',
  planningYear: 'FY 2025-26',
  currency: 'USD',
  annualRevenue: '$8M ARR',
  revenueTarget: '$14M ARR',
  priority1: 'Expand into the US mid-market segment (250–2,000 employee companies)',
  priority2: 'Reduce net churn from 12% to below 6% through a new Customer Success program',
  priority3: 'Launch AI-powered analytics module to increase NPS and LTV',
  budgetApproach: 'hybrid',
  biggestChallenge: 'Competitive pressure from well-funded US incumbents; talent shortage in engineering',
  keyMetricsBaseline: 'ARR $8M, MRR $667K, Churn 12%, NPS 34, CAC $18K, LTV $72K, LTV:CAC 4x, Team 120 FTE',
  outputPreference: 'detailed-financial',
  tone: 'boardroom',
  length: 'standard',
  financialDepth: 'high',
};

// ─────────────────────────────────────────────
// Validation helper
// ─────────────────────────────────────────────

function validateForm(form: AOPFormData): Record<string, string> {
  const result = aopFormSchema.safeParse(form);
  if (result.success) return {};
  const errors: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const key = issue.path[0] as string;
    if (!errors[key]) errors[key] = issue.message;
  }
  return errors;
}

// ─────────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────────

function Label({ htmlFor, children, required }: {
  htmlFor: string;
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <label htmlFor={htmlFor} className="block text-xs font-semibold text-slate-700 mb-1 uppercase tracking-wide">
      {children}
      {required && <span className="text-red-500 ml-1">*</span>}
    </label>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1 text-xs text-red-600">{message}</p>;
}

function Input({
  id, value, onChange, placeholder, type = 'text', error,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  error?: string;
}) {
  return (
    <input
      id={id}
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={`w-full px-3 py-2 text-sm rounded-md border bg-white shadow-sm
        focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500
        transition-colors
        ${error ? 'border-red-400 bg-red-50' : 'border-slate-300 hover:border-slate-400'}`}
    />
  );
}

function Select({
  id, value, onChange, options, error,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  options: readonly { value: string; label: string }[];
  error?: string;
}) {
  return (
    <select
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`w-full px-3 py-2 text-sm rounded-md border bg-white shadow-sm
        focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500
        transition-colors appearance-none cursor-pointer
        ${error ? 'border-red-400 bg-red-50' : 'border-slate-300 hover:border-slate-400'}`}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  );
}

function Textarea({
  id, value, onChange, placeholder, rows = 3, error,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
  error?: string;
}) {
  return (
    <textarea
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      className={`w-full px-3 py-2 text-sm rounded-md border bg-white shadow-sm
        focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500
        transition-colors resize-y
        ${error ? 'border-red-400 bg-red-50' : 'border-slate-300 hover:border-slate-400'}`}
    />
  );
}

function RadioGroup({
  name, value, onChange, options,
}: {
  name: string;
  value: string;
  onChange: (v: string) => void;
  options: readonly { value: string; label: string }[];
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <label
          key={o.value}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium cursor-pointer transition-all
            ${value === o.value
              ? 'bg-brand-600 text-white border-brand-600 shadow-sm'
              : 'bg-white text-slate-700 border-slate-300 hover:border-brand-400 hover:text-brand-700'}`}
        >
          <input
            type="radio"
            name={name}
            value={o.value}
            checked={value === o.value}
            onChange={() => onChange(o.value)}
            className="sr-only"
          />
          {o.label}
        </label>
      ))}
    </div>
  );
}

function SectionHeader({ step, title, description }: {
  step: number;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-start gap-3 mb-4">
      <div className="flex-shrink-0 w-7 h-7 rounded-full bg-brand-600 text-white text-xs font-bold flex items-center justify-center">
        {step}
      </div>
      <div>
        <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
        <p className="text-xs text-slate-500 mt-0.5">{description}</p>
      </div>
    </div>
  );
}

function ActionButton({
  onClick, disabled, variant = 'default', children, title,
}: {
  onClick: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'default' | 'ghost';
  children: React.ReactNode;
  title?: string;
}) {
  const base = 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-40 disabled:cursor-not-allowed';
  const styles = {
    primary: 'bg-brand-600 text-white hover:bg-brand-700 focus:ring-brand-500 shadow',
    default: 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 hover:border-slate-400 focus:ring-brand-500',
    ghost:   'bg-transparent text-slate-600 hover:bg-slate-100 focus:ring-brand-400',
  };
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`${base} ${styles[variant]}`}
    >
      {children}
    </button>
  );
}

// ─────────────────────────────────────────────
// Main Page
// ─────────────────────────────────────────────

export default function AOPBuilderPage() {
  const [form, setForm]         = useState<AOPFormData>(DEFAULT_FORM);
  const [errors, setErrors]     = useState<Record<string, string>>({});
  const [markdown, setMarkdown] = useState<string>('');
  const [loading, setLoading]   = useState(false);
  const [apiError, setApiError] = useState<string>('');
  const [copied, setCopied]     = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [tokensUsed, setTokensUsed] = useState<number | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  // ── Field updater ──
  const set = useCallback(<K extends keyof AOPFormData>(key: K, value: AOPFormData[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }, []);

  // ── Generate ──
  const handleGenerate = useCallback(async () => {
    const errs = validateForm(form);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      // Scroll to first error
      const firstKey = Object.keys(errs)[0];
      document.getElementById(firstKey)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    setLoading(true);
    setApiError('');
    setMarkdown('');
    setTokensUsed(null);

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ formData: form }),
      });

      const data = await res.json();

      if (!res.ok) {
        setApiError(data.error ?? `Server error (${res.status})`);
        if (data.details) console.error('API details:', data.details);
        return;
      }

      setMarkdown(data.markdown ?? '');
      setTokensUsed(data.tokensUsed ?? null);

      // Scroll preview into view on mobile
      setTimeout(() => {
        previewRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);

    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Network error. Please check your connection.');
    } finally {
      setLoading(false);
    }
  }, [form]);

  // ── Load Example ──
  const handleLoadExample = useCallback(() => {
    setForm(EXAMPLE_FORM);
    setErrors({});
    setApiError('');
  }, []);

  // ── Copy ──
  const handleCopy = useCallback(async () => {
    if (!markdown) return;
    await navigator.clipboard.writeText(markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [markdown]);

  // ── Download .md ──
  const handleDownloadMd = useCallback(() => {
    if (!markdown) return;
    const slug = form.companyName.replace(/\s+/g, '-').toLowerCase() || 'aop';
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slug}-aop.md`;
    a.click();
    URL.revokeObjectURL(url);
  }, [markdown, form.companyName]);

  // ── Download .html ──
  const handleDownloadHtml = useCallback(() => {
    if (!markdown) return;
    const html = buildPrintableHTML(markdown, form.companyName);
    const slug = form.companyName.replace(/\s+/g, '-').toLowerCase() || 'aop';
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slug}-aop.html`;
    a.click();
    URL.revokeObjectURL(url);
  }, [markdown, form.companyName]);

  // ── Print to PDF ──
  const handlePrint = useCallback(() => {
    if (!markdown) return;
    const html = buildPrintableHTML(markdown, form.companyName);
    const printWindow = window.open('', '_blank', 'width=900,height=700');
    if (!printWindow) {
      alert('Pop-ups are blocked. Please allow pop-ups and try again.');
      return;
    }
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => printWindow.print(), 800);
  }, [markdown, form.companyName]);

  const hasOutput = markdown.trim().length > 0;

  // ─────────────────────────────────────────────
  // Render
  // ─────────────────────────────────────────────
  return (
    <div className="min-h-screen flex flex-col">

      {/* ── Header ── */}
      <header className="bg-gradient-to-r from-slate-900 via-brand-950 to-slate-900 text-white shadow-lg">
        <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-brand-500 flex items-center justify-center text-white font-bold text-lg shadow">
              A
            </div>
            <div>
              <h1 className="text-base font-bold leading-tight tracking-tight">AOP Builder</h1>
              <p className="text-xs text-slate-400 leading-none">Annual Operating Plan Generator</p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-4 text-xs text-slate-400">
            <span>Powered by Claude</span>
            <span className="w-1 h-1 rounded-full bg-slate-600" />
            <span>v1.0.0</span>
          </div>
        </div>
      </header>

      {/* ── Main layout ── */}
      <main className="flex-1 max-w-screen-2xl w-full mx-auto px-2 sm:px-4 py-4 flex flex-col lg:flex-row gap-4">

        {/* ════════════════════════════════
            LEFT PANEL — INTAKE FORM
            ════════════════════════════════ */}
        <aside className="w-full lg:w-[420px] xl:w-[460px] flex-shrink-0 flex flex-col gap-3">

          {/* Generate / Example buttons */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
            <div className="flex flex-col gap-2">
              <button
                onClick={handleGenerate}
                disabled={loading}
                className="w-full py-2.5 px-4 rounded-lg bg-brand-600 hover:bg-brand-700 active:bg-brand-800
                  text-white font-semibold text-sm shadow transition-all
                  focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2
                  disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                    </svg>
                    Generating AOP…
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    Generate AOP
                  </>
                )}
              </button>
              <button
                onClick={handleLoadExample}
                disabled={loading}
                className="w-full py-2 px-4 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700
                  font-medium text-sm transition-all focus:outline-none focus:ring-2 focus:ring-slate-400
                  focus:ring-offset-1 disabled:opacity-40 flex items-center justify-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
                Load Example (Nexora Technologies)
              </button>
            </div>
            {apiError && (
              <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-xs font-semibold text-red-700">Generation Failed</p>
                <p className="text-xs text-red-600 mt-0.5">{apiError}</p>
              </div>
            )}
          </div>

          {/* ── Section 1: Company Information ── */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 form-section">
            <SectionHeader
              step={1}
              title="Company Information"
              description="Basic details about your organisation."
            />
            <div className="space-y-3">
              <div>
                <Label htmlFor="companyName" required>Company Name</Label>
                <Input
                  id="companyName"
                  value={form.companyName}
                  onChange={(v) => set('companyName', v)}
                  placeholder="e.g. Acme Corp"
                  error={errors.companyName}
                />
                <FieldError message={errors.companyName} />
              </div>

              <div>
                <Label htmlFor="industryType" required>Business Type</Label>
                <Select
                  id="industryType"
                  value={form.industryType}
                  onChange={(v) => set('industryType', v as AOPFormData['industryType'])}
                  options={INDUSTRY_OPTIONS}
                  error={errors.industryType}
                />
                <FieldError message={errors.industryType} />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="companyStage" required>Stage</Label>
                  <Select
                    id="companyStage"
                    value={form.companyStage}
                    onChange={(v) => set('companyStage', v as AOPFormData['companyStage'])}
                    options={STAGE_OPTIONS}
                    error={errors.companyStage}
                  />
                  <FieldError message={errors.companyStage} />
                </div>
                <div>
                  <Label htmlFor="headcount">Headcount</Label>
                  <Input
                    id="headcount"
                    value={form.headcount ?? ''}
                    onChange={(v) => set('headcount', v)}
                    placeholder="e.g. 85"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* ── Section 2: FY / Region / Currency ── */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 form-section">
            <SectionHeader
              step={2}
              title="Financial Year & Revenue"
              description="Planning period and financial scale."
            />
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="planningYear" required>Planning Year</Label>
                  <Input
                    id="planningYear"
                    value={form.planningYear}
                    onChange={(v) => set('planningYear', v)}
                    placeholder="e.g. FY 2025-26"
                    error={errors.planningYear}
                  />
                  <FieldError message={errors.planningYear} />
                </div>
                <div>
                  <Label htmlFor="currency" required>Currency</Label>
                  <Select
                    id="currency"
                    value={form.currency}
                    onChange={(v) => set('currency', v as AOPFormData['currency'])}
                    options={CURRENCY_OPTIONS}
                    error={errors.currency}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="annualRevenue">Current Revenue</Label>
                  <Input
                    id="annualRevenue"
                    value={form.annualRevenue ?? ''}
                    onChange={(v) => set('annualRevenue', v)}
                    placeholder="e.g. $4M ARR"
                  />
                </div>
                <div>
                  <Label htmlFor="revenueTarget">Revenue Target</Label>
                  <Input
                    id="revenueTarget"
                    value={form.revenueTarget ?? ''}
                    onChange={(v) => set('revenueTarget', v)}
                    placeholder="e.g. $7M ARR"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="keyMetricsBaseline">Key Baseline Metrics</Label>
                <Input
                  id="keyMetricsBaseline"
                  value={form.keyMetricsBaseline ?? ''}
                  onChange={(v) => set('keyMetricsBaseline', v)}
                  placeholder="e.g. NPS 38, Churn 9%, CAC $12K, LTV $60K"
                />
                <p className="mt-1 text-xs text-slate-400">
                  Comma-separated key metrics the AOP should reference.
                </p>
              </div>
            </div>
          </div>

          {/* ── Section 3: Goals & Priorities ── */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 form-section">
            <SectionHeader
              step={3}
              title="Goals & Priorities"
              description="Top 3 business priorities for the planning year."
            />
            <div className="space-y-3">
              {[
                { key: 'priority1' as const, label: 'Priority 1', required: true,  placeholder: 'e.g. Expand into the US mid-market segment' },
                { key: 'priority2' as const, label: 'Priority 2', required: false, placeholder: 'e.g. Reduce net churn below 6%' },
                { key: 'priority3' as const, label: 'Priority 3', required: false, placeholder: 'e.g. Launch AI analytics module' },
              ].map(({ key, label, required, placeholder }) => (
                <div key={key}>
                  <Label htmlFor={key} required={required}>{label}</Label>
                  <Input
                    id={key}
                    value={form[key] ?? ''}
                    onChange={(v) => set(key, v)}
                    placeholder={placeholder}
                    error={errors[key]}
                  />
                  <FieldError message={errors[key]} />
                </div>
              ))}
            </div>
          </div>

          {/* ── Section 4: Context & Constraints ── */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 form-section">
            <SectionHeader
              step={4}
              title="Context & Constraints"
              description="Budget approach and key risks or challenges."
            />
            <div className="space-y-3">
              <div>
                <Label htmlFor="budgetApproach" required>Budget Planning Approach</Label>
                <Select
                  id="budgetApproach"
                  value={form.budgetApproach}
                  onChange={(v) => set('budgetApproach', v as AOPFormData['budgetApproach'])}
                  options={BUDGET_OPTIONS}
                  error={errors.budgetApproach}
                />
              </div>
              <div>
                <Label htmlFor="biggestChallenge">Biggest Challenge / Risk</Label>
                <Textarea
                  id="biggestChallenge"
                  value={form.biggestChallenge ?? ''}
                  onChange={(v) => set('biggestChallenge', v)}
                  placeholder="e.g. Rising CAC, engineering talent crunch, competitive pricing pressure…"
                  rows={3}
                />
              </div>
            </div>
          </div>

          {/* ── Section 5: Output Preferences ── */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 form-section">
            <SectionHeader
              step={5}
              title="Output Preferences"
              description="How you want the AOP structured and weighted."
            />
            <div>
              <Label htmlFor="outputPreference" required>Preference</Label>
              <Select
                id="outputPreference"
                value={form.outputPreference}
                onChange={(v) => set('outputPreference', v as AOPFormData['outputPreference'])}
                options={OUTPUT_PREF_OPTIONS}
                error={errors.outputPreference}
              />
            </div>
          </div>

          {/* ── Section 6: Advanced Options (collapsible) ── */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden form-section">
            <button
              onClick={() => setAdvancedOpen((o) => !o)}
              className="w-full px-4 py-3 flex items-center justify-between text-sm font-semibold text-slate-700
                hover:bg-slate-50 transition-colors focus:outline-none"
            >
              <span className="flex items-center gap-2">
                <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                </svg>
                Advanced Options
              </span>
              <svg
                className={`w-4 h-4 text-slate-400 transition-transform ${advancedOpen ? 'rotate-180' : ''}`}
                fill="none" stroke="currentColor" viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {advancedOpen && (
              <div className="px-4 pb-4 pt-2 border-t border-slate-100 space-y-4">
                <div>
                  <Label htmlFor="tone">Tone</Label>
                  <RadioGroup
                    name="tone"
                    value={form.tone}
                    onChange={(v) => set('tone', v as AOPFormData['tone'])}
                    options={TONE_OPTIONS}
                  />
                </div>
                <div>
                  <Label htmlFor="length">Length</Label>
                  <RadioGroup
                    name="length"
                    value={form.length}
                    onChange={(v) => set('length', v as AOPFormData['length'])}
                    options={LENGTH_OPTIONS}
                  />
                </div>
                <div>
                  <Label htmlFor="financialDepth">Financial Depth</Label>
                  <RadioGroup
                    name="financialDepth"
                    value={form.financialDepth}
                    onChange={(v) => set('financialDepth', v as AOPFormData['financialDepth'])}
                    options={FINANCIAL_DEPTH_OPTIONS}
                  />
                  <p className="mt-1.5 text-xs text-slate-400">
                    High depth will generate granular P&L tables and monthly cash flow projections.
                  </p>
                </div>
              </div>
            )}
          </div>

        </aside>

        {/* ════════════════════════════════
            RIGHT PANEL — PREVIEW
            ════════════════════════════════ */}
        <section
          ref={previewRef}
          className="flex-1 flex flex-col gap-3 min-w-0"
        >
          {/* Preview toolbar */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-3 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 mr-1">
              {hasOutput ? 'AOP Output' : 'Preview'}
            </span>
            {hasOutput && (
              <span className="text-xs text-emerald-600 bg-emerald-50 border border-emerald-200 rounded-full px-2 py-0.5 font-medium">
                ✓ Generated
              </span>
            )}
            {tokensUsed && (
              <span className="text-xs text-slate-400">
                ({tokensUsed.toLocaleString()} tokens)
              </span>
            )}
            <div className="ml-auto flex flex-wrap gap-2">
              <ActionButton
                onClick={handleCopy}
                disabled={!hasOutput}
                title="Copy Markdown to clipboard"
              >
                {copied ? '✓ Copied!' : (
                  <>
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    Copy .md
                  </>
                )}
              </ActionButton>
              <ActionButton
                onClick={handleDownloadMd}
                disabled={!hasOutput}
                title="Download as Markdown file"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Download .md
              </ActionButton>
              <ActionButton
                onClick={handleDownloadHtml}
                disabled={!hasOutput}
                title="Download as print-ready HTML"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                </svg>
                Download .html
              </ActionButton>
              <ActionButton
                onClick={handlePrint}
                disabled={!hasOutput}
                variant="primary"
                title="Open print dialog to save as PDF"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                </svg>
                Print to PDF
              </ActionButton>
            </div>
          </div>

          {/* Preview content */}
          <div className="flex-1 bg-white rounded-xl shadow-sm border border-slate-200 overflow-auto">
            {loading ? (
              /* Loading state */
              <div className="p-8 space-y-4">
                <div className="flex items-center gap-3 mb-6">
                  <div className="animate-spin w-5 h-5 border-2 border-brand-600 border-t-transparent rounded-full" />
                  <span className="text-sm font-medium text-slate-600">
                    Generating your AOP — this takes 30–60 seconds…
                  </span>
                </div>
                {[60, 40, 75, 35, 55, 45, 70, 30].map((w, i) => (
                  <div
                    key={i}
                    className="shimmer h-4 rounded"
                    style={{ width: `${w}%`, animationDelay: `${i * 0.1}s` }}
                  />
                ))}
                <div className="shimmer h-20 rounded mt-4" />
                <div className="grid grid-cols-3 gap-2 mt-4">
                  {[1,2,3].map(i => (
                    <div key={i} className="shimmer h-8 rounded" />
                  ))}
                </div>
              </div>
            ) : hasOutput ? (
              /* Markdown preview */
              <div className="p-6 sm:p-8 aop-preview">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    // Custom table wrapper for horizontal scroll on small screens
                    table: ({ ...props }) => (
                      <div className="overflow-x-auto my-3">
                        <table className="min-w-full" {...props} />
                      </div>
                    ),
                    // Checkboxes in task lists
                    input: ({ ...props }) => (
                      <input className="mr-2 cursor-default" {...props} />
                    ),
                  }}
                >
                  {markdown}
                </ReactMarkdown>
              </div>
            ) : (
              /* Empty state */
              <div className="h-full min-h-[500px] flex flex-col items-center justify-center text-center p-8">
                <div className="w-16 h-16 rounded-2xl bg-brand-50 border border-brand-100 flex items-center justify-center mb-4">
                  <svg className="w-8 h-8 text-brand-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h2 className="text-lg font-semibold text-slate-700 mb-2">
                  Your AOP will appear here
                </h2>
                <p className="text-sm text-slate-400 max-w-sm">
                  Fill in the form on the left and click{' '}
                  <span className="font-semibold text-brand-600">Generate AOP</span>.
                  Or load the example to see a demo.
                </p>
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-500 max-w-md">
                  {[
                    { icon: '📋', label: '12-section structured AOP' },
                    { icon: '📊', label: 'KPI scorecard & quarterly roadmap' },
                    { icon: '🖨️', label: 'Print-ready PDF export' },
                  ].map(({ icon, label }) => (
                    <div key={label} className="flex items-center gap-2 bg-slate-50 rounded-lg p-3 border border-slate-100">
                      <span className="text-base">{icon}</span>
                      <span>{label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* ── Footer ── */}
      <footer className="py-3 text-center text-xs text-slate-400 border-t border-slate-200">
        AOP Builder — Built with Next.js &amp; Anthropic Claude · For internal strategy use only
      </footer>
    </div>
  );
}
