import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import crypto from 'crypto';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get('query') || '';
  const category = searchParams.get('category');
  const source = searchParams.get('source');
  const limit = parseInt(searchParams.get('limit') || '50');
  const cursor = searchParams.get('cursor');

  try {
    const where: any = {
      status: 'active',
    };

    if (query) {
      where.OR = [
        { name: { contains: query } },
        { nameKo: { contains: query } },
        { brand: { contains: query } },
        { tags: { contains: query } },
      ];
    }

    if (category) {
      where.category = category;
    }

    if (source) {
      where.source = source;
    }

    const products = await prisma.furnitureProduct.findMany({
      where,
      take: limit,
      skip: cursor ? 1 : 0,
      cursor: cursor ? { id: cursor } : undefined,
      orderBy: { createdAt: 'desc' },
      include: {
        images: {
          where: { isPrimary: true },
          take: 1,
        },
      },
    });

    const nextCursor = products.length === limit ? products[products.length - 1]?.id : null;

    return NextResponse.json({
      products,
      nextCursor,
      total: await prisma.furnitureProduct.count({ where }),
    });
  } catch (error) {
    console.error('Error fetching furniture:', error);
    return NextResponse.json({ error: 'Failed to fetch furniture' }, { status: 500 });
  }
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

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const {
      name,
      nameKo,
      brand,
      description,
      category,
      subcategory,
      tags,
      widthCm,
      heightCm,
      depthCm,
      priceAmount,
      priceCurrency,
      thumbnailUrl,
      modelUrl,
      modelFormat,
      source = 'manual',
      sourceProductId,
      canonicalUrl,
      images = [],
    } = body;

    if (!name || !category) {
      return NextResponse.json(
        { error: 'Name and category are required' },
        { status: 400 }
      );
    }

    const fingerprint = generateFingerprint({
      name,
      brand,
      widthCm,
      heightCm,
      depthCm,
      category,
    });

    const existingByFingerprint = await prisma.furnitureProduct.findFirst({
      where: { fingerprint },
    });

    if (existingByFingerprint) {
      return NextResponse.json(
        { 
          error: 'Similar product already exists',
          existingProduct: existingByFingerprint,
          isDuplicate: true,
        },
        { status: 409 }
      );
    }

    if (canonicalUrl) {
      const existingByUrl = await prisma.furnitureProduct.findUnique({
        where: { canonicalUrl },
      });

      if (existingByUrl) {
        return NextResponse.json(
          { 
            error: 'Product with this URL already exists',
            existingProduct: existingByUrl,
            isDuplicate: true,
          },
          { status: 409 }
        );
      }
    }

    const product = await prisma.furnitureProduct.create({
      data: {
        name,
        nameKo,
        brand,
        description,
        category,
        subcategory,
        tags: Array.isArray(tags) ? tags.join(',') : tags,
        widthCm,
        heightCm,
        depthCm,
        priceAmount,
        priceCurrency,
        thumbnailUrl,
        modelUrl,
        modelFormat,
        source,
        sourceProductId,
        canonicalUrl,
        fingerprint,
        images: {
          create: images.map((img: { url: string; isPrimary?: boolean }, index: number) => ({
            imageUrl: img.url,
            isPrimary: img.isPrimary || index === 0,
            position: index,
          })),
        },
      },
      include: {
        images: true,
      },
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    console.error('Error creating furniture:', error);
    return NextResponse.json({ error: 'Failed to create furniture' }, { status: 500 });
  }
}
