import { NextRequest, NextResponse } from "next/server";
import { getData, saveData } from "@/lib/data";
import { getRequestSession } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type");
    const farmerId = searchParams.get("farmerId");
    const session = getRequestSession(request);

    const data = getData();

    if (type === "listings") {
      return NextResponse.json(data.cropListings.filter((crop) => crop.status === "active"));
    }
    if (farmerId) {
      if (!session || session.role !== "farmer" || session.userId !== farmerId) {
        return NextResponse.json({ error: "You can only view your own farm records." }, { status: 403 });
      }
      return NextResponse.json(data.crops.filter((crop) => crop.farmer_id === farmerId));
    }
    return NextResponse.json(data.crops);
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const session = getRequestSession(request);
    if (!session) return NextResponse.json({ error: "Sign in to list a harvest." }, { status: 401 });
    if (session.role !== "farmer") return NextResponse.json({ error: "Only farmer accounts can list crops." }, { status: 403 });
    const { name, grade, quantity, price, location } = body;
    const cropNameInput = name || body.crop;
    if (!cropNameInput || !quantity || !price || !location) {
      return NextResponse.json({ error: "Crop, quantity, price, and location are required." }, { status: 400 });
    }
    const data = getData();
    const cropName = String(cropNameInput).trim();
    const listing = {
      id: `LOT-${Date.now()}`,
      farmer_id: session.userId,
      crop: cropName,
      grade: String(grade || "Grade A"),
      quantity: String(quantity),
      price: String(price),
      location: String(location),
      bids: 0,
      status: "active",
      created_at: new Date().toISOString(),
    };
    const crop = {
      id: `CRP-${Date.now()}`,
      farmer_id: session.userId, name: cropName, grade: listing.grade,
      quantity: listing.quantity, price: listing.price, location: listing.location,
      status: "ready", created_at: listing.created_at,
    };
    data.crops.push(crop);
    data.cropListings.unshift(listing);
    saveData(data);
    return NextResponse.json({ crop, listing }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create crop listing" }, { status: 500 });
  }
}
