import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const oceanParameterSchema = z.object({
  location: z.string().min(2),
  temperature: z.number().min(-5).max(45),
  salinity: z.number().min(0).max(100),
  oxygen: z.number().min(0).max(20),
  chlorophyll: z.number().min(0).max(50),
  currentSpeed: z.number().min(0).max(10),
  timestamp: z.string().optional().transform(val => val ? new Date(val) : new Date())
});

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const location = searchParams.get("location") || "";
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");

    const where: any = {};

    if (location) {
      where.location = { contains: location };
    }

    if (startDate || endDate) {
      where.timestamp = {};
      if (startDate) where.timestamp.gte = new Date(startDate);
      if (endDate) where.timestamp.lte = new Date(endDate);
    }

    const data = await prisma.oceanParameter.findMany({
      where,
      orderBy: { timestamp: "desc" }
    });

    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsedData = oceanParameterSchema.parse(body);

    const record = await prisma.oceanParameter.create({
      data: parsedData
    });

    return NextResponse.json(record, { status: 201 });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
