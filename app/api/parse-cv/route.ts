import { NextRequest, NextResponse } from "next/server";
import { extractText } from "unpdf";
import { parseResumeText } from "@/lib/cvParser";
import { saveStoredProfile } from "@/lib/store";

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get("content-type") || "";
    let rawText = "";
    let source: "pdf" | "text" | "json" = "text";

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("file");
      const pastedText = formData.get("text");

      if (file instanceof File && file.size > 0) {
        const lowerName = file.name.toLowerCase();
        const arrayBuffer = await file.arrayBuffer();

        if (lowerName.endsWith(".pdf") || file.type === "application/pdf") {
          source = "pdf";
          const result = await extractText(new Uint8Array(arrayBuffer), {
            mergePages: true,
          });
          rawText = result.text;
        } else {
          rawText = new TextDecoder("utf-8").decode(arrayBuffer);
          source = lowerName.endsWith(".json") ? "json" : "text";
        }
      } else if (typeof pastedText === "string" && pastedText.trim()) {
        rawText = pastedText;
      }
    } else {
      const body = (await request.json()) as { text?: string; save?: boolean };
      if (typeof body.text === "string") {
        rawText = body.text;
        source = body.text.trim().startsWith("{") ? "json" : "text";
      }
    }

    if (!rawText.trim()) {
      return NextResponse.json(
        { error: "No readable text found in the uploaded file or text input." },
        { status: 400 }
      );
    }

    const profile = parseResumeText(rawText);
    await saveStoredProfile(profile);

    return NextResponse.json({
      profile,
      source,
      extracted_chars: rawText.length,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to parse resume.";
    return NextResponse.json(
      { error: `CV parsing error: ${message}` },
      { status: 500 }
    );
  }
}
