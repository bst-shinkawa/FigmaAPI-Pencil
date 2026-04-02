/**
 * 指定時間待機するヘルパー
 */
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Figma API 実行（429 リトライ機能付き）
 */
export async function fetchWithRetry(url: string, token: string, retryCount = 0): Promise<any> {
  const res = await fetch(url, {
    headers: { "X-Figma-Token": token.trim() },
  });

  if (res.status === 429) {
    if (retryCount < 5) {
      // 指数バックオフ（3秒, 6秒, 12秒, 24秒, 48秒 と待機時間を増やす）
      const waitTime = Math.pow(2, retryCount) * 3000;
      console.warn(`[Rate Limit] 429 Hit. Retrying in ${waitTime / 1000}s... (Attempt ${retryCount + 1}/5)`);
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
  // 重複や空を除去
  const uniqueIds = Array.from(new Set(imageRefs.filter((id) => !!id)));
  if (uniqueIds.length === 0) {
    return {};
  }

  // 1回あたりのリクエスト数上限に合わせて分割
  const chunkSize = 80;
  const result: Record<string, string> = {};

  for (let i = 0; i < uniqueIds.length; i += chunkSize) {
    const batch = uniqueIds.slice(i, i + chunkSize);
    const idsParam = encodeURIComponent(batch.join(","));
    const url = `https://api.figma.com/v1/images/${fileId}?ids=${idsParam}`;

    const json = await fetchWithRetry(url, token);
    Object.assign(result, json.images || {});

    // 次のチャンクまでちょっと待つ
    if (i + chunkSize < uniqueIds.length) {
      await sleep(200);
    }
  }

  return result;
}

