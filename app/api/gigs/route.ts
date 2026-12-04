import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { recordActivity } from "@/lib/activity";
import { slugify, validateGigInput } from "@/lib/validation";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const mine = searchParams.get("mine") === "true";
    const q = searchParams.get("q")?.trim() ?? "";
    const categorySlug = searchParams.get("category")?.trim() ?? "";
    const statusFilter = searchParams.get("status")?.trim().toUpperCase() ?? "";

    if (mine) {
      const user = await getCurrentUser();
      if (!user) {
        return NextResponse.json(
          { error: "Anda harus login untuk melihat daftar jasa Anda." },
          { status: 401 }
        );
      }

      const myGigs = await prisma.gig.findMany({
        where: {
          sellerId: user.id,
          ...(statusFilter ? { status: statusFilter } : {})
        },
        orderBy: { createdAt: "desc" },
        include: {
          category: { select: { id: true, name: true, slug: true } },
          _count: { select: { orders: true, reviews: true } }
        }
      });

      return NextResponse.json({ gigs: myGigs }, { status: 200 });
    }

    const gigs = await prisma.gig.findMany({
      where: {
        status: "PUBLISHED",
        isActive: true,
        ...(categorySlug ? { category: { slug: categorySlug } } : {}),
        ...(q
          ? {
              OR: [
                { title: { contains: q } },
                { description: { contains: q } }
              ]
            }
          : {})
      },
      orderBy: { createdAt: "desc" },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        seller: {
          select: {
            id: true,
            name: true,
            faculty: true,
            major: true,
            university: true
          }
        },
        _count: { select: { reviews: true, orders: true } }
      }
    });

    return NextResponse.json({ gigs }, { status: 200 });
  } catch (error) {
    console.error("Gigs GET error:", error);
    return NextResponse.json(
      { error: "Gagal memuat data jasa." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Silakan login terlebih dahulu untuk membuat jasa." },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => null);
    const validated = validateGigInput(body);
    if (!validated.ok) {
      return NextResponse.json({ error: validated.error }, { status: 400 });
    }

    const {
      title,
      description,
      additionalInfo,
      price,
      deliveryDays,
      revisions,
      categoryId,
      thumbnailUrl,
      status,
      isActive
    } = validated.data;

    const category = await prisma.category.findUnique({
      where: { id: categoryId },
      select: { id: true }
    });

    if (!category) {
      return NextResponse.json(
        { error: "Kategori yang dipilih tidak ditemukan." },
        { status: 400 }
      );
    }

    const suffix = crypto.randomBytes(3).toString("hex");
    const slug = `${slugify(title)}-${suffix}`;

    const gig = await prisma.$transaction(async (tx) => {
      const created = await tx.gig.create({
        data: {
          title,
          slug,
          description,
          additionalInfo,
          price,
          deliveryDays,
          revisions,
          thumbnailUrl,
          status,
          isActive,
          sellerId: user.id,
          categoryId: category.id
        },
        include: {
          category: { select: { id: true, name: true, slug: true } },
          _count: { select: { orders: true, reviews: true } }
        }
      });

      await recordActivity(tx, {
        userId: user.id,
        type: "GIG_CREATED",
        description: `Membuat jasa "${title}" (${status}).`,
        link: "/dashboard/gigs"
      });

      return created;
    });

    return NextResponse.json({ gig }, { status: 201 });
  } catch (error) {
    console.error("Gig POST error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan jasa baru." },
      { status: 500 }
    );
  }
}
