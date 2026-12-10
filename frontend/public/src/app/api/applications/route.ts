import { NextRequest, NextResponse } from "next/server";
import { getData, saveData } from "@/lib/data";
import { getRequestSession } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const session = getRequestSession(request);
  if (!session) return NextResponse.json({ error: "Sign in to view applications." }, { status: 401 });
  const data = getData();
  if (session.role === "buyer") return NextResponse.json({ error: "Buyer accounts do not have work applications." }, { status: 403 });
  const applications = session.role === "worker"
    ? data.workApplications.filter((application) => application.worker_id === session.userId)
    : data.workApplications.filter((application) => data.workRequests.some((work) => work.id === application.work_id && work.farmer_id === session.userId));
  return NextResponse.json(applications);
}

export async function POST(request: NextRequest) {
  try {
    const { work_id } = await request.json();
    const session = getRequestSession(request);
    if (!session) return NextResponse.json({ error: "Sign in to apply for a job." }, { status: 401 });
    if (session.role !== "worker") return NextResponse.json({ error: "Only worker accounts can apply for work." }, { status: 403 });
    if (!work_id) return NextResponse.json({ error: "Choose a work request." }, { status: 400 });
    const data = getData();
    const work = data.workRequests.find((item) => item.id === work_id && item.status === "pending");
    if (!work) {
      return NextResponse.json({ error: "Work request not found" }, { status: 404 });
    }
    const existing = data.workApplications.find((application) => application.worker_id === session.userId && application.work_id === work_id);
    if (existing) return NextResponse.json(existing);
    const application = {
      id: `APP-${Date.now()}`,
      worker_id: session.userId,
      worker_name: String(data.users[session.userId]?.name || "AgriFarm worker"),
      work_id: String(work_id),
      status: "pending",
      created_at: new Date().toISOString(),
    };
    data.workApplications.unshift(application);
    saveData(data);
    return NextResponse.json(application, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not submit application" }, { status: 500 });
  }
}
