import { NextRequest, NextResponse } from "next/server";
import { getData, saveData } from "@/lib/data";
import { getRequestSession } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const role = searchParams.get("role");
    const lat = parseFloat(searchParams.get("lat") || "0");
    const lng = parseFloat(searchParams.get("lng") || "0");
    const farmerId = searchParams.get("farmerId");
    const session = getRequestSession(request);

    const data = getData();

    if (farmerId) {
      if (!session || session.role !== "farmer" || session.userId !== farmerId) {
        return NextResponse.json({ error: "You can only view your own crew requests." }, { status: 403 });
      }
      return NextResponse.json(data.workRequests.filter((work) => work.farmer_id === farmerId));
    }

    const nearby = data.workRequests.filter((wr) => {
      if (wr.status !== "pending") return false;
      if (role === "worker") {
        const dist = Math.sqrt((wr.lat - lat) ** 2 + (wr.lng - lng) ** 2);
        return dist < 25;
      }
      return true;
    });

    return NextResponse.json(nearby);
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const session = getRequestSession(request);
    if (!session) return NextResponse.json({ error: "Sign in to request a crew." }, { status: 401 });
    if (session.role !== "farmer") return NextResponse.json({ error: "Only farmer accounts can post crew requests." }, { status: 403 });
    const title = String(body.title || "").trim();
    const location = String(body.location || "").trim();
    const pay = String(body.pay || "").trim();
    const duration = String(body.duration || "").trim();
    if (!title || !location || !pay || !duration) {
      return NextResponse.json({ error: "Work, location, wage, and duration are required." }, { status: 400 });
    }
    const data = getData();
    const workReq = {
      id: `WR-${Date.now()}`,
      farmer_id: session.userId,
      title,
      location,
      lat: Number.isFinite(Number(body.lat)) ? Number(body.lat) : 0,
      lng: Number.isFinite(Number(body.lng)) ? Number(body.lng) : 0,
      pay,
      duration,
      status: "pending",
      created_at: new Date().toISOString(),
    };
    data.workRequests.push(workReq);
    saveData(data);
    return NextResponse.json(workReq);
  } catch {
    return NextResponse.json({ error: "Failed to create work request" }, { status: 500 });
  }
}
