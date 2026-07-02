import { NextResponse } from "next/server";

const FALLBACK_MIRRORS = [
  "https://translate.argosopentech.com",
  "https://lt.vern.cc",
  "https://translate.terraprint.co",
  "https://translate.fedilab.app"
];

export async function POST(request: Request) {
  try {
    const { headers } = request;
    const customUrl = headers.get("x-custom-api-url");
    const customKey = headers.get("x-custom-api-key");

    const urlsToTry = customUrl 
      ? [customUrl] 
      : (process.env.LIBRETRANSLATE_API_URL 
          ? [process.env.LIBRETRANSLATE_API_URL] 
          : FALLBACK_MIRRORS);
          
    const apiKey = customKey || process.env.LIBRETRANSLATE_API_KEY || "";

    const { q, source, target } = await request.json();

    if (!q || !target) {
      return NextResponse.json(
        { error: "Query text and target language are required" },
        { status: 400 }
      );
    }

    let lastError = null;

    // Loop through mirror list
    for (const baseUrl of urlsToTry) {
      try {
        let detectedLangCode = "";
        let detectionConfidence = 0;
        let actualSource = source;

        // Handle source language auto-detection
        if (source === "auto") {
          const detectBody: any = { q };
          if (apiKey) detectBody.api_key = apiKey;

          const detectRes = await fetch(`${baseUrl}/detect`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(detectBody),
          });

          if (detectRes.ok) {
            const detections = await detectRes.json();
            if (detections && detections.length > 0) {
              detectedLangCode = detections[0].language;
              detectionConfidence = detections[0].confidence;
              actualSource = detectedLangCode;
            }
          } else {
            throw new Error(`Detection failed with status: ${detectRes.status}`);
          }
        }

        // Call translation endpoint
        const translateBody: any = {
          q,
          source: actualSource,
          target,
          format: "text",
          alternatives: 3,
        };

        if (apiKey) {
          translateBody.api_key = apiKey;
        }

        const translateRes = await fetch(`${baseUrl}/translate`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(translateBody),
        });

        if (!translateRes.ok) {
          const errorData = await translateRes.json().catch(() => ({}));
          throw new Error(errorData.error || `Translation failed with status: ${translateRes.status}`);
        }

        const translateData = await translateRes.json();

        // Successful translation! Return the response
        return NextResponse.json({
          translatedText: translateData.translatedText,
          detectedLanguage: detectedLangCode || undefined,
          confidence: detectionConfidence || undefined,
          alternatives: translateData.alternatives || [],
        });

      } catch (err: any) {
        console.warn(`Translation failed using mirror: ${baseUrl}. Trying next fallback. Error:`, err.message);
        lastError = err;
      }
    }

    // If all mirrors fail
    throw new Error(lastError?.message || "Failed to translate using all available server mirrors");

  } catch (error: any) {
    console.error("Error in /api/translate proxy:", error);
    return NextResponse.json(
      { error: error.message || "Failed to translate text" },
      { status: 500 }
    );
  }
}
