import { NextRequest, NextResponse } from 'next/server';
import { gofoodUrlSchema } from '@/lib/scraper/gofood/validators';
import { scrapeGofoodMenu, parseRawHtmlMenu } from '@/lib/scraper/gofood/parser';
import { pruneHtmlContent } from '@/lib/scraper/gofood/cleaner';
import { checkRateLimit } from '@/lib/rate-limit';

export async function POST(req: NextRequest) {
  try {
    const clientIp = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'client_ip';
    
    // Check Rate Limiting (10 requests per minute)
    const rateLimit = checkRateLimit(clientIp, 10, 60000);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: `Rate limit exceeded. Please wait ${Math.ceil(rateLimit.resetMs / 1000)} seconds before trying again.`,
        },
        { status: 429 }
      );
    }

    const body = await req.json();
    const { url, html, useMock } = body;

    // Handle Manual Raw HTML parsing
    if (html && typeof html === 'string') {
      const pruned = pruneHtmlContent(html);
      const result = parseRawHtmlMenu(pruned || html);
      return NextResponse.json(result);
    }

    // Validate URL
    if (!url || typeof url !== 'string') {
      return NextResponse.json(
        { success: false, error: 'A valid GoFood URL is required.' },
        { status: 400 }
      );
    }

    const urlValidation = gofoodUrlSchema.safeParse(url);
    if (!urlValidation.success) {
      return NextResponse.json(
        {
          success: false,
          error: urlValidation.error.issues[0]?.message || 'Invalid or unsupported GoFood URL.',
        },
        { status: 400 }
      );
    }

    const result = await scrapeGofoodMenu(url, { useMock });
    
    if (!result.success) {
      return NextResponse.json(result, { status: 422 });
    }

    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json(
      {
        success: false,
        error: err.message || 'An internal server error occurred while processing your request.',
      },
      { status: 500 }
    );
  }
}
