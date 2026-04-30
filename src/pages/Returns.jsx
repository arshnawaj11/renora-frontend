import { useEffect, useState } from "react";

export default function Returns() {
  const [content, setContent] = useState("");

  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/pages")
      .then((res) => res.json())
      .then((data) => {
        setContent(data.returns || "");
      })
      .catch((err) => console.error("Returns error:", err));
  }, []);

  return (
    <div className="min-h-screen bg-white pt-28 px-4">
      <div className="max-w-[900px] mx-auto">
        <h1 className="text-3xl font-bold mb-6">Returns & Exchanges</h1>

        <div className="text-gray-700 whitespace-pre-line leading-relaxed">
          {content || "Loading..."}
        </div>
      </div>
    </div>
  );
}