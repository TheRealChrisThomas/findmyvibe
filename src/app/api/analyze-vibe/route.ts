import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

interface Location {
  name: string;
  type: string;
  description: string;
  latitude: number;
  longitude: number;
  address?: string;
}

interface VibeAnalysis {
  vibe: string;
  description: string;
  locations: Location[];
}

export async function POST(request: NextRequest) {
  try {
    const { input, location } = await request.json();

    if (!input || typeof input !== "string") {
      return NextResponse.json({ error: "Input is required" }, { status: 400 });
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({ error: "OpenAI API key is not configured" }, { status: 500 });
    }

    const locationContext = location
      ? `The user is looking for locations in or near: ${location}. Use coordinates appropriate for this location.`
      : "Use realistic coordinates for a major city (e.g., Austin, TX: lat 30.2672, lng -97.7431; San Francisco, CA: lat 37.7749, lng -122.4194).";

    const prompt = `You are a vibe analyzer. Based on the following user input, determine:
1. What kind of vibe they're looking for (e.g., "cozy coffee shop", "energetic nightlife", "peaceful nature")
2. A brief description of that vibe
3. Suggest 3-5 specific location types that would match this vibe

${locationContext}

For each location type, provide:
- A specific name (can be a type like "Artisan Coffee Shop" or a specific place if you know one)
- The location type category
- A brief description of why it matches the vibe
- REQUIRED: Valid latitude and longitude coordinates as numbers (latitude between -90 and 90, longitude between -180 and 180)
  - If a location was specified, use coordinates appropriate for that area
  - Spread locations around the area with slight variations (e.g., ±0.1 degrees)
- An optional address

CRITICAL: Each location MUST have valid numeric latitude and longitude coordinates. These will be used to display markers on a map.

Format your response as a JSON object with this structure:
{
  "vibe": "the vibe name",
  "description": "description of the vibe",
  "locations": [
    {
      "name": "Location name",
      "type": "Location type",
      "description": "Why it matches",
      "latitude": 30.2672,
      "longitude": -97.7431,
      "address": "Optional address"
    }
  ]
}

User input: "${input}"

Respond ONLY with valid JSON, no other text.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content:
            "You are a helpful assistant that analyzes vibes and suggests matching locations. Always respond with valid JSON only."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.7,
      response_format: { type: "json_object" }
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      return NextResponse.json({ error: "No response from OpenAI" }, { status: 500 });
    }

    const analysis: VibeAnalysis = JSON.parse(content);

    // Validate the response structure
    if (!analysis.vibe || !analysis.locations || !Array.isArray(analysis.locations)) {
      return NextResponse.json({ error: "Invalid response format from OpenAI" }, { status: 500 });
    }

    // Validate and filter locations with valid coordinates
    const validLocations = analysis.locations.filter((location) => {
      const lat = Number(location.latitude);
      const lng = Number(location.longitude);
      return !isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
    });

    if (validLocations.length === 0) {
      return NextResponse.json({ error: "No valid locations with coordinates were returned" }, { status: 500 });
    }

    // Ensure coordinates are numbers
    const normalizedLocations = validLocations.map((location) => ({
      ...location,
      latitude: Number(location.latitude),
      longitude: Number(location.longitude)
    }));

    return NextResponse.json({
      ...analysis,
      locations: normalizedLocations
    });
  } catch (error) {
    console.error("Error analyzing vibe:", error);
    return NextResponse.json(
      { error: "Failed to analyze vibe", details: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
