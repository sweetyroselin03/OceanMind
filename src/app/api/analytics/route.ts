import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const reportSchema = z.object({
  title: z.string().min(3),
  summary: z.string().min(10)
});

export async function GET() {
  try {
    const reports = await prisma.analyticsReport.findMany({
      orderBy: { createdAt: "desc" }
    });
    return NextResponse.json(reports);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsedData = reportSchema.parse(body);

    const report = await prisma.analyticsReport.create({
      data: parsedData
    });

    return NextResponse.json(report, { status: 201 });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues[0].message }, { status: 400 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
