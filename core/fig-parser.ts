import JSZip from 'jszip';

export async function parseDesignFile(file: File): Promise<any> {
  // .json の場合はそのままパース
  if (file.name.endsWith('.json')) {
    const text = await file.text();
    return JSON.parse(text);
  }

  // .fig の場合
  const zip = await JSZip.loadAsync(file);
  const dataFile = zip.file("canvas.json") || zip.file("data");

  if (!dataFile) {
    throw new Error("デザインデータが見つかりませんでした。");
  }

  // バイナリとして取得
  const buffer = await dataFile.async("uint8array");

  // 判定：先頭が '{' (123) なら JSON
  if (buffer[0] === 123) {
    const text = new TextDecoder().decode(buffer);
    return JSON.parse(text);
  }

  // バイナリ（Kiwi形式）の場合の処理
  // ここで本来はデコードが必要ですが、
  // 実は .fig の中には「.fig」とは別に「サムネイル」や「JSONキャッシュ」が含まれている場合があります。
  
  throw new Error(
    "この .fig ファイルは最新のバイナリ形式（Kiwi）です。ブラウザ上で動作する軽量デコーダーを実装するか、Figma上で一度『JSON書き出し』を行う必要があります。"
  );
}