/**
 * .pen ファイルを Next.js API Route のレスポンスとして返す
 */
export function sendPenFile(penObject: any) {
  // JSON を生成しつつ、LS(U+2028) と PS(U+2029) を除去
  const json = JSON.stringify(penObject, null, 2)
    .replace(/\u2028/g, "")
    .replace(/\u2029/g, "");

  return new Response(json, {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="design.pen"`
    }
  });
}