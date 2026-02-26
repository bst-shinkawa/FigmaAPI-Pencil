import { NextRequest } from "next/server";

import { fetchFigmaFile, fetchFigmaImages } from "@/lib/figma/fetchFigma";
import { fetchFigmaComments } from "@/lib/figma/comments";

import { normalizeFigmaNode } from "@/lib/normalize/normalizeNode";

import { buildPen } from "@/lib/pencil/buildPen";
import { sendPenFile } from "@/utils/file";

/**
 * Figma URL から fileId を抽出
 */
function extractFileId(url: string): string | null {
  try {
    const match = url.match(/file\/([a-zA-Z0-9]+)\//);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

/**
 * POST /api/convert
 * body: { figmaUrl: string, token: string }
 */
export async function POST(req: NextRequest) {
  try {
    const { figmaUrl, token } = await req.json();

    if (!figmaUrl || !token) {
      return new Response("Missing figmaUrl or token", { status: 400 });
    }

    // 1. fileId 抽出
    const fileId = extractFileId(figmaUrl);
    if (!fileId) {
      return new Response("Invalid Figma URL", { status: 400 });
    }

    // 2. rawFigma 取得
    const rawFigma = await fetchFigmaFile(fileId, token);

    // 3. コメント取得 → Map<string, string[]>
    const commentsMap = await fetchFigmaComments(fileId, token);

    // 4. normalized 生成（document.root を正規化）
    const normalized = normalizeFigmaNode(rawFigma.document, commentsMap);

    // 5. imageRef を収集して画像 URL を取得（必要なら）
    const imageRefs = collectImageRefs(normalized);
    const imageMap = await fetchFigmaImages(fileId, token, imageRefs);

    // 6. normalized.style.imageRef を image URL に差し替え
    applyImageUrls(normalized, imageMap);

    // 7. .pen 生成
    const pen = buildPen(rawFigma, normalized, fileId);

    // 8. ダウンロードとして返す
    return sendPenFile(pen);
  } catch (err: any) {
    console.error(err);
    return new Response("Internal Server Error", { status: 500 });
  }
}

/**
 * normalized から imageRef を再帰的に収集
 */
function collectImageRefs(node: any, refs: string[] = []): string[] {
  if (node.style?.imageRef) {
    refs.push(node.style.imageRef);
  }
  for (const child of node.children ?? []) {
    collectImageRefs(child, refs);
  }
  return refs;
}

/**
 * imageRef → image URL を再帰的に適用
 */
function applyImageUrls(node: any, imageMap: Record<string, string>) {
  if (node.style?.imageRef && imageMap[node.style.imageRef]) {
    node.style.imageRef = imageMap[node.style.imageRef];
  }
  for (const child of node.children ?? []) {
    applyImageUrls(child, imageMap);
  }
}