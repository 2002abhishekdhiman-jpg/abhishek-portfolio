import { getApiBaseUrl } from "@/lib/api-client";

const VERSION_ID_PATTERN = /^[a-f0-9]{16}$/;

/**
 * Serves a resume PDF from the backend with same-origin PDF headers.
 * Use `?download=1` to send the file as an attachment.
 */
export async function GET(
  request: Request,
  context: RouteContext<"/resume-file/[versionId]">,
) {
  const { versionId } = await context.params;
  if (!VERSION_ID_PATTERN.test(versionId)) {
    return new Response("Resume not found.", { status: 404 });
  }

  const download = new URL(request.url).searchParams.get("download") === "1";

  let upstream: Response;
  try {
    upstream = await fetch(`${getApiBaseUrl()}/resume/file/${versionId}`, {
      headers: { Accept: "application/pdf" },
    });
  } catch {
    return new Response("Resume could not be loaded.", { status: 502 });
  }

  if (!upstream.ok) {
    // Pass the API's clear reason (for example, a Cloudinary delivery block).
    let message = "This resume file is not available. Upload the resume again.";
    try {
      const body = (await upstream.json()) as { error?: { message?: string } };
      if (body?.error?.message) {
        message = body.error.message;
      }
    } catch {
      // Keep the default message when the API body is not JSON.
    }
    return new Response(message, {
      status: upstream.status === 404 ? 404 : 502,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  const buffer = Buffer.from(await upstream.arrayBuffer());
  if (
    buffer.length === 0 ||
    buffer.subarray(0, 5).toString("latin1") !== "%PDF-"
  ) {
    return new Response("This resume file is not a valid PDF.", { status: 502 });
  }

  const disposition =
    upstream.headers.get("content-disposition") ?? 'inline; filename="resume.pdf"';
  const fileName = /filename="([^"]+)"/.exec(disposition)?.[1] || "resume.pdf";

  return new Response(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Length": String(buffer.length),
      "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${fileName}"`,
      "Cache-Control": "no-store",
    },
  });
}
