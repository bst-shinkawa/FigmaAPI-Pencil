import { NextRequest } from "next/server";

import { fetchFigmaFile, fetchFigmaImages } from "@/lib/figma/fetchFigma";
import { fetchFigmaComments } from "@/lib/figma/comments";

import { normalizeFigmaNode, componentDefinitions } from "@/lib/normalize/normalizeNode";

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

    // 4. コンポーネント定義マップをクリア（リクエストごとにリセット）
    componentDefinitions.clear();

    // 5. normalized 生成（document の子（ページ）を直接正規化）
    // Figma のドキュメント構造: document.children = [pages/artboards]
    // Pencil format では pages を直接 root-level children として配置する
    const normalizedPages = (rawFigma.document.children ?? []).map((pageNode: any) =>
      normalizeFigmaNode(pageNode, commentsMap)
    );

    // 6. imageRef を収集して画像 URL を取得（必要なら）
    const imageRefs: string[] = [];
    for (const page of normalizedPages) {
      collectImageRefs(page, imageRefs);
    }
    const imageMap = await fetchFigmaImages(fileId, token, imageRefs);

    // 7. 取得した URL を実際の base64 データに変換してページに適用
    await embedImages(imageMap);
    for (const page of normalizedPages) {
      applyImageUrls(page, imageMap);
    }

    // 8. reusable コンポーネント定義を root children に追加
    // （ページ正規化中に componentDefinitions に収集されたもの）
    for (const [, compNode] of componentDefinitions) {
      normalizedPages.push(compNode);
    }

    // 9. .pen 生成（Pencil 仕様に合わせた出力）
    // ページを直接 root-level children として配置
    const pen = buildPen(rawFigma, normalizedPages, fileId);

    // 10. ダウンロードとして返す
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
 * imageMap 中のすべての URL をフェッチして
 * data:image/png;base64,... 形式に置き換える
 */
async function embedImages(imageMap: Record<string, string>) {
  const entries = Object.entries(imageMap);
  await Promise.all(
    entries.map(async ([id, url]) => {
      try {
        const res = await fetch(url);
        const arrayBuf = await res.arrayBuffer();
        const base64 = Buffer.from(arrayBuf).toString("base64");
        imageMap[id] = `data:image/png;base64,${base64}`;
      } catch (e) {
        console.warn("failed to fetch image", url, e);
        // leave the original url if fetch fails
      }
    })
  );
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