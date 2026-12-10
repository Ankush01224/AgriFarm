import { NextRequest, NextResponse } from "next/server";
import { getData, saveData } from "@/lib/data";
import { getRequestSession } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const listingId = searchParams.get("listingId");
    const session = getRequestSession(request);
    if (!session) return NextResponse.json({ error: "Sign in to view offers." }, { status: 401 });

    const data = getData();
    const ownedListingIds = session.role === "farmer"
      ? new Set(data.cropListings.filter((listing) => listing.farmer_id === session.userId).map((listing) => listing.id))
      : null;
    const offers = data.purchaseOffers.filter((offer) => {
      const visibleToUser = session.role === "buyer"
        ? offer.buyer_id === session.userId
        : session.role === "farmer" && ownedListingIds?.has(offer.listing_id);
      return visibleToUser && (!listingId || offer.listing_id === listingId);
    });
    return NextResponse.json(offers);
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const session = getRequestSession(request);
    if (!session) return NextResponse.json({ error: "Sign in to make an offer." }, { status: 401 });
    if (session.role !== "buyer") return NextResponse.json({ error: "Only buyer accounts can make offers." }, { status: 403 });
    if (!body.listing_id) return NextResponse.json({ error: "Choose a crop listing." }, { status: 400 });
    const data = getData();
    const listing = data.cropListings.find((item) => item.id === body.listing_id && item.status === "active");
    if (!listing) return NextResponse.json({ error: "This harvest is no longer available." }, { status: 404 });
    const offer = {
      id: `OFF-${Date.now()}`,
      buyer_id: session.userId,
      listing_id: listing.id,
      crop: listing.crop,
      quantity: listing.quantity,
      price: listing.price,
      status: "pending",
      created_at: new Date().toISOString(),
    };
    data.purchaseOffers.push(offer);
    saveData(data);
    return NextResponse.json(offer, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create offer" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { offerId, status } = body;
    const session = getRequestSession(request);
    if (!session) return NextResponse.json({ error: "Sign in to update offers." }, { status: 401 });
    if (session.role !== "farmer") return NextResponse.json({ error: "Only farmers can respond to crop offers." }, { status: 403 });
    if (!["accepted", "rejected"].includes(status)) return NextResponse.json({ error: "Choose accept or reject." }, { status: 400 });
    const data = getData();
    const ownListingIds = new Set(data.cropListings.filter((listing) => listing.farmer_id === session.userId).map((listing) => listing.id));
    const offer = data.purchaseOffers.find((item) => item.id === offerId && ownListingIds.has(item.listing_id));
    if (offer) {
      offer.status = status;
      saveData(data);
      return NextResponse.json(offer);
    }
    return NextResponse.json({ error: "Offer not found" }, { status: 404 });
  } catch {
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
