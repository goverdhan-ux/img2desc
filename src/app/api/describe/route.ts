import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextRequest, NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const image = formData.get("image") as File;
    const mode = formData.get("mode") as string || "all";

    if (!image) {
      return NextResponse.json({ error: "No image provided" }, { status: 400 });
    }

    const bytes = await image.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64 = buffer.toString("base64");
    const mimeType = image.type;

    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    let prompt = "";
    switch (mode) {
      case "alt":
        prompt = "Generate 5 creative and descriptive alt text options for this image. Return as a numbered list.";
        break;
      case "description":
        prompt = "Write a detailed professional description of this image. Include visual details, mood, and context.";
        break;
      case "seo":
        prompt = "Generate 10 SEO-friendly keywords and tags for this image, separated by commas.";
        break;
      default:
        prompt = `Analyze this image and provide:
1. A short title (max 10 words)
2. A detailed description (2-3 sentences)
3. 5 alt text options for accessibility
4. 10 SEO keywords
Format your response clearly with headings.`;
    }

    const result = await model.generateContent([
      {
        inlineData: {
          data: base64,
          mimeType
        }
      },
      prompt
    ]);

    const response = result.response.text();

    return NextResponse.json({ 
      result: response,
      mode,
      filename: image.name
    });

  } catch (error) {
    console.error("Error:", error);
    return NextResponse.json({ error: "Failed to process image" }, { status: 500 });
  }
}
