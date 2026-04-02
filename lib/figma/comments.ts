/**
 * Figma コメント API からコメント一覧を取得し、
 * ノード ID ごとに Map<string, string[]> へ変換する。
 *
 * normalized.notes に渡すための前処理。
 */

import { fetchWithRetry } from "./fetchFigma";

export async function fetchFigmaComments(
  fileId: string,
  token: string
): Promise<Map<string, string[]>> {
  const url = `https://api.figma.com/v1/files/${fileId}/comments`;

  const json = await fetchWithRetry(url, token);

  const map = new Map<string, string[]>();

  if (!json.comments) return map;

  for (const c of json.comments) {
    const nodeId = c.clientMeta?.nodeId;
    if (!nodeId) continue;

    const message = c.message ?? "";
    if (!map.has(nodeId)) {
      map.set(nodeId, []);
    }
    map.get(nodeId)!.push(message);
  }

  return map;
}