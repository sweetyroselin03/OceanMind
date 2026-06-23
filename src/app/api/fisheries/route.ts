import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const fishRecordSchema = z.object({
  speciesId: z.string().uuid(),
  region: z.string().min(2),
  abundance: z.number().int().nonnegative(),
  date: z.string().optional().transform(val => val ? new Date(val) : new Date())
});

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const region = searchParams.get("region") || "";
    const speciesId = searchParams.get("speciesId") || "";

    const where: any = {};

    if (region) where.region = region;
    if (speciesId) where.speciesId = speciesId;

    const records = await prisma.fishRecord.findMany({
      where,
      include: {
        species: true
      },
      orderBy: { date: "desc" }
    });

    return NextResponse.json(records);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsedData = fishRecordSchema.parse(body);

    // Verify species exists
    const speciesExists = await prisma.species.findUnique({
      where: { id: parsedData.speciesId }
    });

    if (!speciesExists) {
      return NextResponse.json({ error: "Associated species ID not found." }, { status: 404 });
    }

    const record = await prisma.fishRecord.create({
      data: parsedData,
      include: { species: true }
    });

    return NextResponse.json(record, { status: 201 });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, ...data } = body;
    if (!id) {
      return NextResponse.json({ error: "Missing ID for update." }, { status: 400 });
    }

    const updated = await prisma.fishRecord.update({
      where: { id },
      data,
      include: { species: true }
    });

    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Missing ID parameter" }, { status: 400 });
    }

    await prisma.fishRecord.delete({
      where: { id }
    });

    return NextResponse.json({ success: true, message: "Record deleted successfully" });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
