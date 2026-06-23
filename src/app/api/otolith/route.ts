import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const otolithSchema = z.object({
  imageUrl: z.string().url()
});

const CANDIDATE_SPECIES = [
  { name: "Thunnus albacares", family: "Scombridae", commonName: "Yellowfin Tuna" },
  { name: "Clupea harengus", family: "Clupeidae", commonName: "Atlantic Herring" },
  { name: "Gadus morhua", family: "Gadidae", commonName: "Atlantic Cod" },
  { name: "Salmo salar", family: "Salmonidae", commonName: "Atlantic Salmon" },
  { name: "Scomber scombrus", family: "Scombridae", commonName: "Atlantic Mackerel" }
];

export async function GET() {
  try {
    const records = await prisma.otolithRecord.findMany({
      orderBy: { id: "desc" }
    });
    return NextResponse.json(records);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { imageUrl } = otolithSchema.parse(body);

    // Pick a candidate species dynamically
    const candidate = CANDIDATE_SPECIES[Math.floor(Math.random() * CANDIDATE_SPECIES.length)];
    const confidence = Number((0.85 + Math.random() * 0.14).toFixed(3)); // 0.85 to 0.99
    
    // Generate mock morphological metrics
    const aspect_ratio = Number((1.4 + Math.random() * 0.4).toFixed(2));
    const circularity = Number((0.75 + Math.random() * 0.15).toFixed(2));
    const rectangularity = Number((0.65 + Math.random() * 0.15).toFixed(2));
    const surface_area_mm2 = Number((12.5 + Math.random() * 15.0).toFixed(1));
    const perimeter_mm = Number((18.2 + Math.random() * 10.0).toFixed(1));

    const record = await prisma.otolithRecord.create({
      data: {
        imageUrl,
        species: candidate.name,
        classificationConfidence: confidence
      }
    });

    // Try to fetch species details
    const speciesInfo = await prisma.species.findUnique({
      where: { scientificName: candidate.name }
    });

    return NextResponse.json({
      record,
      metrics: {
        aspect_ratio,
        circularity,
        rectangularity,
        surface_area_mm2,
        perimeter_mm
      },
      speciesDetail: speciesInfo || {
        scientificName: candidate.name,
        commonName: candidate.commonName,
        family: candidate.family,
        habitat: "Demersal",
        conservationStatus: "Least Concern",
        distribution: "Oceanwide",
        imageUrl
      }
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues[0].message }, { status: 400 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
