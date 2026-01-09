import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import crypto from 'crypto';

function canonicalizeUrl(url: string): string {
  try {
    const parsed = new URL(url);
    parsed.searchParams.delete('utm_source');
    parsed.searchParams.delete('utm_medium');
    parsed.searchParams.delete('utm_campaign');
    parsed.searchParams.delete('ref');
    parsed.searchParams.delete('affiliate');
    parsed.hash = '';
    return parsed.toString();
  } catch {
    return url;
  }
}

function detectSource(url: string): string {
  const hostname = new URL(url).hostname.toLowerCase();
  
  if (hostname.includes('ikea')) return 'ikea';
  if (hostname.includes('wayfair')) return 'wayfair';
  if (hostname.includes('amazon')) return 'amazon';
  if (hostname.includes('target')) return 'target';
  if (hostname.includes('coupang')) return 'coupang';
  if (hostname.includes('11st') || hostname.includes('11street')) return '11st';
  if (hostname.includes('gmarket')) return 'gmarket';
  
  return 'web';
}

function generateFingerprint(product: {
  name: string;
  brand?: string | null;
  widthCm?: number | null;
  heightCm?: number | null;
  depthCm?: number | null;
  category: string;
}): string {
  const normalized = [
    product.name.toLowerCase().trim(),
    product.brand?.toLowerCase().trim() || '',
    product.category.toLowerCase(),
    Math.round(product.widthCm || 0),
    Math.round(product.heightCm || 0),
    Math.round(product.depthCm || 0),
  ].join('|');

  return crypto.createHash('sha256').update(normalized).digest('hex').substring(0, 32);
}

async function fetchAndExtractMetadata(url: string): Promise<{
  title?: string;
  description?: string;
  image?: string;
  price?: string;
  brand?: string;
}> {
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
        'Accept': 'text/html,application/xhtml+xml',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch URL: ${response.status}`);
    }

    const html = await response.text();

    const extractMeta = (property: string): string | undefined => {
      const ogMatch = html.match(new RegExp(`<meta[^>]*property=["']og:${property}["'][^>]*content=["']([^"']+)["']`, 'i'));
      if (ogMatch) return ogMatch[1];

      const nameMatch = html.match(new RegExp(`<meta[^>]*name=["']${property}["'][^>]*content=["']([^"']+)["']`, 'i'));
      if (nameMatch) return nameMatch[1];

      return undefined;
    };

    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);

    return {
      title: extractMeta('title') || titleMatch?.[1]?.trim(),
      description: extractMeta('description'),
      image: extractMeta('image'),
      price: extractMeta('price:amount'),
      brand: extractMeta('brand'),
    };
  } catch (error) {
    console.error('Error fetching URL metadata:', error);
    return {};
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { url, category = 'seating', nameOverride, dimensionsOverride } = body;

    if (!url) {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 });
    }

    const canonicalUrl = canonicalizeUrl(url);

    const existingByUrl = await prisma.furnitureProduct.findUnique({
      where: { canonicalUrl },
      include: { images: true },
    });

    if (existingByUrl) {
      return NextResponse.json({
        product: existingByUrl,
        message: 'Product already exists in database',
        isExisting: true,
      });
    }

    const metadata = await fetchAndExtractMetadata(url);

    const name = nameOverride || metadata.title || 'Untitled Furniture';
    const source = detectSource(url);

    const productData = {
      name,
      nameKo: null,
      brand: metadata.brand || null,
      description: metadata.description || null,
      category,
      subcategory: null,
      tags: source,
      widthCm: dimensionsOverride?.widthCm || null,
      heightCm: dimensionsOverride?.heightCm || null,
      depthCm: dimensionsOverride?.depthCm || null,
      priceAmount: metadata.price ? parseFloat(metadata.price) : null,
      priceCurrency: 'KRW',
      thumbnailUrl: metadata.image || null,
      modelUrl: null,
      modelFormat: null,
      source,
      sourceProductId: null,
      canonicalUrl,
      fingerprint: generateFingerprint({
        name,
        brand: metadata.brand,
        widthCm: dimensionsOverride?.widthCm,
        heightCm: dimensionsOverride?.heightCm,
        depthCm: dimensionsOverride?.depthCm,
        category,
      }),
    };

    const product = await prisma.furnitureProduct.create({
      data: {
        ...productData,
        images: metadata.image
          ? {
              create: [
                {
                  imageUrl: metadata.image,
                  isPrimary: true,
                  position: 0,
                },
              ],
            }
          : undefined,
      },
      include: { images: true },
    });

    return NextResponse.json({
      product,
      message: 'Product created from URL',
      isExisting: false,
      extractedMetadata: metadata,
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating furniture from link:', error);
    return NextResponse.json({ error: 'Failed to create furniture from link' }, { status: 500 });
  }
}
