import { NextRequest, NextResponse } from "next/server";
import {
  GoogleGenerativeAI,
  /*HarmCategory,
  HarmBlockThreshold,*/
} from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const image = formData.get("image") as Blob;

  if (!image) {
    console.error("No image provided");
    return NextResponse.json({ error: "No image provided" }, { status: 400 });
  }

  try {
    console.log("Initializing Google Generative AI model...");
    const model = genAI.getGenerativeModel({ model: "gemini-3.5-flash-lite" });

    const prompt =
      "Identify this plant and provide its name, scientific name, family, brief description, where it's native to, sunlight needs, watering needs, and soil type. Reply in plain text only, without Markdown formatting. Use these exact labels: Name:, Scientific Name:, Family:, Description:, Native to:, Sunlight needs:, Watering needs:, Soil type:.";

    console.log("Generating content...");
    const result = await model.generateContent(
      [
        prompt,
        {
          inlineData: {
            mimeType: image.type,
            data: Buffer.from(await image.arrayBuffer()).toString("base64"),
          },
        },
      ],
      {},
    );

    const response = await result.response;
    const text = response.text();

    console.log("Generated text:", text);

    if (!text) {
      throw new Error("No text generated from the model");
    }

    // Parse the generated text to extract structured information
    const plantInfo = {
      name: extractInfo(text, "Name:") || "Unknown",
      scientificName: extractInfo(text, "Scientific Name:") || "Unknown",
      family: extractInfo(text, "Family:") || "Unknown",
      description:
        extractInfo(text, "Description:") || "No description available.",
      nativeTo: extractInfo(text, "Native to:")
        .split(",")
        .map((region: string) => stripMarkdown(region))
        .filter(Boolean),
      sunlight: extractInfo(text, "Sunlight needs:") || undefined,
      watering: extractInfo(text, "Watering needs:") || undefined,
      soil: extractInfo(text, "Soil type:") || undefined,
    };

    console.log("Parsed plant info:", plantInfo);

    return NextResponse.json(plantInfo);
  } catch (error) {
    console.error("Error identifying plant:", error);
    return NextResponse.json(
      {
        error: "Failed to identify plant",
        details: (error as Error).message,
        stack: (error as Error).stack,
      },
      { status: 500 },
    );
  }
}

function stripMarkdown(value: string): string {
  return value
    .replace(/\*\*/g, "")
    .replace(/__/g, "")
    .replace(/`/g, "")
    .replace(/^\s*[-*]\s+/, "")
    .trim();
}

function extractInfo(text: string, key: string): string {
  const cleanedText = stripMarkdown(text.replace(/\*\*/g, "").replace(/__/g, ""));
  const regex = new RegExp(`${key}\\s*(.+)`, "i");
  const match = cleanedText.match(regex);
  return match ? stripMarkdown(match[1]) : "";
}
