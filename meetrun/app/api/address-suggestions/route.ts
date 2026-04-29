import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q");

    if (!query || query.length < 2) {
      return NextResponse.json({ suggestions: [] });
    }

    // Using Nominatim (OpenStreetMap) - no API key required
    // Limited to France for more relevant results
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&countrycodes=fr&limit=5&addressdetails=1`,
      {
        headers: {
          "User-Agent": "MeetRun", // Nominatim requires a user-agent
        },
      },
    );

    if (!response.ok) {
      return NextResponse.json({ suggestions: [] });
    }

    const results = (await response.json()) as Array<{
      name?: string;
      display_name: string;
      lat: string;
      lon: string;
      address?: {
        city?: string;
        town?: string;
        region?: string;
      };
    }>;

    const suggestions = results
      .slice(0, 5)
      .map((result) => {
        // Extract city/region from display_name
        const parts = result.display_name.split(",").map((p) => p.trim());
        const city =
          result.address?.city ||
          result.address?.town ||
          (parts.length > 1 ? parts[0] : result.display_name);

        return {
          name: city,
          displayName: result.display_name,
          lat: parseFloat(result.lat),
          lng: parseFloat(result.lon),
        };
      })
      .filter(
        (s, i, arr) => arr.findIndex((x) => x.name === s.name) === i, // Remove duplicates
      );

    return NextResponse.json({ suggestions });
  } catch (error) {
    console.error("Address suggestions error:", error);
    return NextResponse.json({ suggestions: [] });
  }
}
