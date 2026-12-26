import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyAdminToken } from "../../../../lib/auth";

async function githubPublish(filePath: string, content: string) {
  const token = process.env.GITHUB_TOKEN;
  const owner = process.env.GITHUB_OWNER;
  const repo = process.env.GITHUB_REPO;
  const branch = process.env.GITHUB_BRANCH || "main";

  if (!token || !owner || !repo) {
    throw new Error("GitHub publishing is not configured.");
  }

  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "Content-Type": "application/json",
  };

  const url = `https://api.github.com/repos/${owner}/${repo}/contents/${filePath}`;
  const current = await fetch(`${url}?ref=${branch}`, { headers });
  let sha: string | undefined;

  if (current.ok) {
    sha = (await current.json()).sha;
  } else if (current.status !== 404) {
    throw new Error(`GitHub lookup failed (${current.status})`);
  }

  const payload = {
    message: `Publish Touch Clinic content: ${filePath}`,
    content: Buffer.from(content).toString("base64"),
    branch,
    ...(sha ? { sha } : {}),
  };

  const result = await fetch(url, {
    method: "PUT",
    headers,
    body: JSON.stringify(payload),
  });

  if (!result.ok) {
    const detail = await result.text();
    throw new Error(`GitHub publish failed (${result.status}): ${detail}`);
  }
  return { remote: true };
}

export async function POST(req: Request) {
  if (!verifyAdminToken(cookies().get("admin_session")?.value))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: { services?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 },
    );
  }

  if (!Array.isArray(body?.services)) {
    return NextResponse.json(
      { error: "services must be an array" },
      { status: 400 },
    );
  }

  const draft = { services: body.services };
  let content: string;
  try {
    content = JSON.stringify(draft, null, 2);
    JSON.parse(content);
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON content" },
      { status: 400 },
    );
  }

  let remote = false;
  try {
    remote = (await githubPublish("data/services.json", content)).remote;
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Remote publish failed",
      },
      { status: 502 },
    );
  }
  return NextResponse.json({
    ok: true,
    remote,
    message: remote
      ? "Published to GitHub."
      : "Published locally. Add GitHub environment variables for remote publishing.",
  });
}
