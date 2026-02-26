/**
 * 指定時間待機するヘルパー
 */
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Figma API 実行（429 リトライ機能付き）
 */
async function fetchWithRetry(url: string, token: string, retryCount = 0): Promise<any> {
  const res = await fetch(url, {
    headers: { "X-Figma-Token": token.trim() },
  });

  if (res.status === 429) {
    if (retryCount < 3) {
      // 指数バックオフ（1秒, 2秒, 4秒... と待機時間を増やす）
      const waitTime = Math.pow(2, retryCount) * 1000;
      console.warn(`[Rate Limit] 429 Hit. Retrying in ${waitTime}ms... (Attempt ${retryCount + 1})`);
      await sleep(waitTime);
      return fetchWithRetry(url, token, retryCount + 1);
    }
  }

  if (!res.ok) {
    const errorBody = await res.text();
    console.error(`[Figma API Error] Status: ${res.status}`, errorBody);
    throw new Error(`Status: ${res.status}, Body: ${errorBody}`);
  }

  return await res.json();
}

/**
 * Figma API から raw JSON を取得
 */
export async function fetchFigmaFile(fileId: string, token: string) {
  const url = `https://api.figma.com/v1/files/${fileId}`;
  return await fetchWithRetry(url, token);
}

/**
 * Figma の画像 URL を取得
 */
export async function fetchFigmaImages(
  fileId: string,
  token: string,
  imageRefs: string[]
) {
  // ① IDの重複排除と空チェック（429対策として極めて重要）
  const uniqueIds = Array.from(new Set(imageRefs.filter(id => !!id)));
  
  if (uniqueIds.length === 0) {
    return {};
  }

  // ② IDをカンマ区切りで結合（エンコード処理を追加）
  const idsParam = encodeURIComponent(uniqueIds.join(","));
  const url = `https://api.figma.com/v1/images/${fileId}?ids=${idsParam}`;

  const json = await fetchWithRetry(url, token);
  return json.images || {}; // { nodeId: imageUrl }
}