import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const speciesSchema = z.object({
  scientificName: z.string().min(2),
  commonName: z.string().min(2),
  family: z.string().min(2),
  habitat: z.string().min(2),
  conservationStatus: z.string().min(2),
  distribution: z.string().min(2),
  imageUrl: z.string().url(),
});

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const family = searchParams.get("family") || "";
    const habitat = searchParams.get("habitat") || "";
    const status = searchParams.get("status") || "";

    const where: any = {};

    if (search) {
      where.OR = [
        { scientificName: { contains: search } },
        { commonName: { contains: search } }
      ];
    }
    if (family) where.family = family;
    if (habitat) where.habitat = habitat;
    if (status) where.conservationStatus = status;

    const species = await prisma.species.findMany({
      where,
      orderBy: { commonName: "asc" }
    });

    return NextResponse.json(species);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsedData = speciesSchema.parse(body);

    const exists = await prisma.species.findUnique({
      where: { scientificName: parsedData.scientificName }
    });

    if (exists) {
      return NextResponse.json({ error: "Species record already exists." }, { status: 400 });
    }

    const species = await prisma.species.create({
      data: parsedData
    });

    return NextResponse.json(species, { status: 201 });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
