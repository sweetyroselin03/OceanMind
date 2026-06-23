import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const bulkImportSchema = z.object({
  title: z.string().min(2),
  description: z.string().min(2),
  type: z.enum(["csv", "json"]),
  dataType: z.enum(["species", "ocean", "fisheries"]),
  fileUrl: z.string().url().optional().default("https://example.com/dataset.csv"),
  uploadedBy: z.string().email(),
  data: z.array(z.any())
});

export async function GET() {
  try {
    const datasets = await prisma.dataset.findMany({
      orderBy: { createdAt: "desc" }
    });
    return NextResponse.json(datasets);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = bulkImportSchema.parse(body);

    // Create the Dataset record
    const dataset = await prisma.dataset.create({
      data: {
        title: parsed.title,
        description: parsed.description,
        type: parsed.type,
        fileUrl: parsed.fileUrl,
        uploadedBy: parsed.uploadedBy
      }
    });

    let importedCount = 0;

    // Perform transaction to bulk insert the data
    await prisma.$transaction(async (tx) => {
      if (parsed.dataType === "species") {
        for (const item of parsed.data) {
          const scientificName = item.scientificName || item.ScientificName;
          const commonName = item.commonName || item.CommonName;
          const family = item.family || item.Family;
          const habitat = item.habitat || item.Habitat || "Pelagic";
          const conservationStatus = item.conservationStatus || item.ConservationStatus || "Least Concern";
          const distribution = item.distribution || item.Distribution || "Worldwide";
          const imageUrl = item.imageUrl || item.ImageUrl || "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=600&q=80";

          if (scientificName && commonName && family) {
            await tx.species.upsert({
              where: { scientificName },
              update: { commonName, family, habitat, conservationStatus, distribution, imageUrl },
              create: { scientificName, commonName, family, habitat, conservationStatus, distribution, imageUrl }
            });
            importedCount++;
          }
        }
      } else if (parsed.dataType === "ocean") {
        for (const item of parsed.data) {
          const location = item.location || item.Location;
          const temperature = parseFloat(item.temperature || item.Temperature || "25.0");
          const salinity = parseFloat(item.salinity || item.Salinity || "35.0");
          const oxygen = parseFloat(item.oxygen || item.Oxygen || "4.5");
          const chlorophyll = parseFloat(item.chlorophyll || item.Chlorophyll || "0.5");
          const currentSpeed = parseFloat(item.currentSpeed || item.CurrentSpeed || "0.2");

          if (location && !isNaN(temperature)) {
            await tx.oceanParameter.create({
              data: {
                location,
                temperature,
                salinity,
                oxygen,
                chlorophyll,
                currentSpeed,
                timestamp: item.timestamp ? new Date(item.timestamp) : new Date()
              }
            });
            importedCount++;
          }
        }
      } else if (parsed.dataType === "fisheries") {
        for (const item of parsed.data) {
          const scientificName = item.speciesName || item.scientificName || item.Species;
          const region = item.region || item.Region;
          const abundance = parseInt(item.abundance || item.Abundance || "0");

          if (scientificName && region && !isNaN(abundance)) {
            // Find the species
            const spec = await tx.species.findFirst({
              where: {
                OR: [
                  { scientificName: { equals: scientificName } },
                  { commonName: { equals: scientificName } }
                ]
              }
            });

            if (spec) {
              await tx.fishRecord.create({
                data: {
                  speciesId: spec.id,
                  region,
                  abundance,
                  date: item.date ? new Date(item.date) : new Date()
                }
              });
              importedCount++;
            }
          }
        }
      }
    });

    return NextResponse.json({
      success: true,
      dataset,
      importedCount,
      message: `Successfully processed ${parsed.type.toUpperCase()} and imported ${importedCount} records.`
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Missing dataset ID" }, { status: 400 });
    }

    await prisma.dataset.delete({
      where: { id }
    });

    return NextResponse.json({ success: true, message: "Dataset record deleted" });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
