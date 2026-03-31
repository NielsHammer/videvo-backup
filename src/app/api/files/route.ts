import { NextRequest, NextResponse } from "next/server";

const FILE_SERVER = process.env.FILE_SERVER_URL || "http://157.180.124.232:3001";

/**
 * Proxy file requests through HTTPS to avoid mixed-content blocking.
 * Usage: /api/files?path=output/order-xxx/final.mp4
 */
export async function GET(req: NextRequest) {
  const filePath = req.nextUrl.searchParams.get("path");
  if (!filePath) return NextResponse.json({ error: "Missing path" }, { status: 400 });

  // Security: only allow output/ paths, no traversal
  if (!filePath.startsWith("output/") || filePath.includes("..")) {
    return NextResponse.json({ error: "Invalid path" }, { status: 403 });
  }

  try {
    const upstream = await fetch(`${FILE_SERVER}/${filePath}`, {
      headers: { "Accept": "*/*" },
    });

    if (!upstream.ok) {
      return NextResponse.json({ error: "File not found" }, { status: upstream.status });
    }

    const contentType = upstream.headers.get("content-type") || "application/octet-stream";
    const body = upstream.body;

    return new NextResponse(body, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=3600, immutable",
        "Content-Disposition": filePath.endsWith(".mp4") ? "inline" : "inline",
      },
    });
  } catch {
    return NextResponse.json({ error: "Upstream error" }, { status: 502 });
  }
}
