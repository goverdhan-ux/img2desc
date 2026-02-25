"use client";

import { useState } from "react";

export default function Home() {
  const [image, setImage] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string>("");
  const [mode, setMode] = useState("all");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      setFile(selected);
      const reader = new FileReader();
      reader.onload = () => setImage(reader.result as string);
      reader.readAsDataURL(selected);
    }
  };

  const handleSubmit = async () => {
    if (!file) return;
    setLoading(true);
    setResult("");

    const formData = new FormData();
    formData.append("image", file);
    formData.append("mode", mode);

    try {
      const res = await fetch("/api/describe", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      setResult(data.result || "No result");
    } catch (err) {
      setResult("Error processing image");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 text-white p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-4xl font-bold text-center mb-2">🖼️ Img2Desc</h1>
        <p className="text-slate-400 text-center mb-8">AI-Powered Image Descriptions</p>

        <div className="bg-slate-800/50 rounded-2xl p-6 backdrop-blur">
          <div className="mb-6">
            <label className="block text-sm font-medium mb-2">Upload Image</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="w-full p-4 border-2 border-dashed border-slate-600 rounded-xl bg-slate-900/50 focus:border-cyan-400 outline-none transition"
            />
          </div>

          {image && (
            <div className="mb-6">
              <img src={image} alt="Preview" className="max-h-64 mx-auto rounded-xl" />
            </div>
          )}

          <div className="mb-6">
            <label className="block text-sm font-medium mb-2">Mode</label>
            <div className="flex gap-2 flex-wrap">
              {["all", "alt", "description", "seo"].map((m) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={`px-4 py-2 rounded-lg font-medium transition ${
                    mode === m
                      ? "bg-cyan-500 text-slate-900"
                      : "bg-slate-700 hover:bg-slate-600"
                  }`}
                >
                  {m === "all" ? "All" : m === "alt" ? "Alt Text" : m === "description" ? "Description" : "SEO Tags"}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleSubmit}
            disabled={!file || loading}
            className="w-full py-4 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-xl font-bold text-lg disabled:opacity-50 disabled:cursor-not-allowed hover:from-cyan-400 hover:to-blue-400 transition"
          >
            {loading ? "Processing..." : "Generate →"}
          </button>

          {result && (
            <div className="mt-6 p-4 bg-slate-900/50 rounded-xl">
              <pre className="whitespace-pre-wrap text-sm text-slate-300 font-mono">{result}</pre>
            </div>
          )}
        </div>

        <p className="text-center text-slate-500 mt-8 text-sm">
          Powered by Gemini 2.0 • Free to use
        </p>
      </div>
    </div>
  );
}
