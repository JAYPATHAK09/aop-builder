import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { aopFormSchema } from '@/lib/schema';
import { buildPrompt } from '@/lib/prompt';
import type { GenerateResponse, GenerateErrorResponse } from '@/lib/schema';

// ─── Rate limiting (simple in-memory, per-process) ───────────────────────────
const rateMap = new Map<string, { count: number; reset: number }>();
const RATE_LIMIT = 5;           // max requests
const RATE_WINDOW_MS = 60_000;  // per minute

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateMap.get(ip);
  if (!entry || now > entry.reset) {
    rateMap.set(ip, { count: 1, reset: now + RATE_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_LIMIT) return false;
  entry.count++;
  return true;
}

// ─── Route handler ────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  // 1. Rate limit
  const ip = req.headers.get('x-forwarded-for') ?? req.headers.get('x-real-ip') ?? 'unknown';
  if (!checkRateLimit(ip)) {
    return NextResponse.json<GenerateErrorResponse>(
      { error: 'Rate limit exceeded. Please wait a minute and try again.' },
      { status: 429 }
    );
  }

  // 2. Parse body
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json<GenerateErrorResponse>(
      { error: 'Invalid JSON in request body.' },
      { status: 400 }
    );
  }

  // 3. Validate with Zod
  const parsed = aopFormSchema.safeParse(
    (body as Record<string, unknown>)?.formData ?? body
  );
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((i) => `${i.path.join('.')}: ${i.message}`)
      .join('; ');
    return NextResponse.json<GenerateErrorResponse>(
      { error: 'Validation failed', details },
      { status: 422 }
    );
  }

  const formData = parsed.data;

  // 4. Build prompt
  let prompt: string;
  try {
    prompt = buildPrompt(formData);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json<GenerateErrorResponse>(
      { error: 'Failed to build prompt', details: msg },
      { status: 500 }
    );
  }

  // 5. Check API key
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json<GenerateErrorResponse>(
      { error: 'ANTHROPIC_API_KEY is not configured on the server.' },
      { status: 500 }
    );
  }

  // 6. Call Anthropic
  const client = new Anthropic({ apiKey });

  // Choose model and token budget based on length preference
  const maxTokens = formData.length === 'concise' ? 6000 : 8192;

  try {
    const message = await client.messages.create({
      model: 'claude-opus-4-5-20251101',
      max_tokens: maxTokens,
      system: [
        'You are a senior strategy and finance consultant.',
        'You produce Markdown output only — no preamble, no explanation, no code fences.',
        'Start your output directly with the document heading.',
      ].join(' '),
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    });

    // Extract text content
    const markdown = message.content
      .filter((block) => block.type === 'text')
      .map((block) => (block as { type: 'text'; text: string }).text)
      .join('\n');

    if (!markdown.trim()) {
      return NextResponse.json<GenerateErrorResponse>(
        { error: 'The model returned an empty response. Please try again.' },
        { status: 500 }
      );
    }

    return NextResponse.json<GenerateResponse>({
      markdown,
      tokensUsed: message.usage?.output_tokens,
    });

  } catch (err) {
    // Handle Anthropic SDK errors gracefully
    if (err instanceof Anthropic.APIError) {
      const status = err.status ?? 500;
      return NextResponse.json<GenerateErrorResponse>(
        {
          error: `Anthropic API error (${status}): ${err.message}`,
          details: err.name,
        },
        { status }
      );
    }

    const msg = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json<GenerateErrorResponse>(
      { error: 'Unexpected server error', details: msg },
      { status: 500 }
    );
  }
}

// Only POST is supported
export function GET() {
  return NextResponse.json({ message: 'AOP Generator API. Use POST.' }, { status: 405 });
}
