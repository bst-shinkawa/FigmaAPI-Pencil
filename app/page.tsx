"use client";

import { useState } from "react";

export default function HomePage() {
  const [figmaUrl, setFigmaUrl] = useState("");
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleConvert() {
    if (!figmaUrl || !token) {
      alert("Figma URL と Token を入力してください");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/convert", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ figmaUrl, token })
      });

      if (!res.ok) {
        alert("変換に失敗しました");
        setLoading(false);
        return;
      }

      // .pen ファイルを Blob として受け取る
      const blob = await res.blob();

      // ダウンロード
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "design.pen";
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert("エラーが発生しました");
    }

    setLoading(false);
  }

  return (
    <main style={styles.container}>
      <h1 style={styles.title}>Figma → Pencil (.pen) 変換ツール</h1>

      <div style={styles.form}>
        <label style={styles.label}>Figma File URL</label>
        <input
          type="text"
          value={figmaUrl}
          onChange={(e) => setFigmaUrl(e.target.value)}
          placeholder="https://www.figma.com/file/xxxxxx/YourDesign"
          style={styles.input}
        />

        <label style={styles.label}>Figma Personal Access Token</label>
        <input
          type="password"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          placeholder="Figma Token"
          style={styles.input}
        />

        <button
          onClick={handleConvert}
          disabled={loading}
          style={styles.button}
        >
          {loading ? "変換中..." : ".pen を生成する"}
        </button>
      </div>
    </main>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    maxWidth: 600,
    margin: "0 auto",
    padding: "40px 20px",
    fontFamily: "sans-serif"
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 30,
    textAlign: "center"
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: 20
  },
  label: {
    fontSize: 14,
    fontWeight: "bold"
  },
  input: {
    padding: "10px 12px",
    fontSize: 14,
    borderRadius: 6,
    border: "1px solid #ccc"
  },
  button: {
    marginTop: 20,
    padding: "12px 16px",
    fontSize: 16,
    backgroundColor: "#0070f3",
    color: "#fff",
    border: "none",
    borderRadius: 6,
    cursor: "pointer"
  }
};