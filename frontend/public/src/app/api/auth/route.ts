function backendUrl(endpoint: string) {
  const baseUrl = process.env.EXPRESS_API_URL?.trim().replace(/\/+$/, "");
  if (!baseUrl) return null;
  return `${baseUrl}/api/auth${endpoint}`;
}

async function forwardAuth(request: Request, endpoint: string, body?: string) {
  const url = backendUrl(endpoint);
  if (!url) {
    return Response.json(
      { error: "Authentication backend is not configured. Set EXPRESS_API_URL." },
      { status: 503 },
    );
  }

  const headers = new Headers();
  const cookie = request.headers.get("cookie");
  if (cookie) headers.set("cookie", cookie);
  if (body !== undefined) headers.set("content-type", "application/json");

  try {
    const upstream = await fetch(url, {
      method: request.method,
      headers,
      body,
      cache: "no-store",
    });
    const responseHeaders = new Headers({ "cache-control": "no-store" });
    const contentType = upstream.headers.get("content-type");
    const setCookie = upstream.headers.get("set-cookie");
    if (contentType) responseHeaders.set("content-type", contentType);
    if (setCookie) responseHeaders.set("set-cookie", setCookie);

    return new Response(upstream.body, {
      status: upstream.status,
      headers: responseHeaders,
    });
  } catch (error) {
    console.error("Authentication backend request failed", error);
    return Response.json(
      { error: "Authentication service is unavailable. Please try again." },
      { status: 502 },
    );
  }
}

export async function GET(request: Request) {
  return forwardAuth(request, "/me");
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return Response.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const action = (body as Record<string, unknown>).action;
  if (action !== "login" && action !== "register" && action !== "logout") {
    return Response.json({ error: "Choose sign in or create account." }, { status: 400 });
  }

  return forwardAuth(
    request,
    `/${action}`,
    action === "logout" ? undefined : JSON.stringify(body),
  );
}
