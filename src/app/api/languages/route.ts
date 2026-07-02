import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const FALLBACK_MIRRORS = [
  "https://translate.argosopentech.com",
  "https://lt.vern.cc",
  "https://translate.terraprint.co",
  "https://translate.fedilab.app"
];

export async function GET(request: Request) {
  const { headers } = request;
  const customUrl = headers.get("x-custom-api-url");
  
  // Create list of URLs to try
  const urlsToTry = customUrl 
    ? [customUrl] 
    : (process.env.LIBRETRANSLATE_API_URL 
        ? [process.env.LIBRETRANSLATE_API_URL] 
        : FALLBACK_MIRRORS);
  
  let lastError = null;

  for (const baseUrl of urlsToTry) {
    try {
      const response = await fetch(`${baseUrl}/languages`, {
        method: "GET",
        headers: {
          "Accept": "application/json",
        },
        next: { revalidate: 3600 } // Cache for 1 hour
      });

      if (response.ok) {
        const data = await response.json();
        return NextResponse.json(data);
      }
      
      lastError = new Error(`LibreTranslate mirror ${baseUrl} returned status: ${response.status}`);
    } catch (error: any) {
      console.warn(`Failed to fetch languages from mirror: ${baseUrl}`, error);
      lastError = error;
    }
  }

  return NextResponse.json(
    { error: lastError?.message || "Failed to fetch languages from all mirrors" },
    { status: 500 }
  );
}
