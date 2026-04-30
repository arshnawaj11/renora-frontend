import { useEffect, useState } from "react";

export default function Shipping() {
  const [content, setContent] = useState("");

  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/pages")
      .then((res) => res.json())
      .then((data) => {
        setContent(data.shipping || "");
      })
      .catch((err) => console.error("Shipping error:", err));
  }, []);

  return (
    <div className="min-h-screen bg-white pt-28 px-4">
      <div className="max-w-[900px] mx-auto">
        <h1 className="text-3xl font-bold mb-6">Shipping Information</h1>

        <div className="text-gray-700 whitespace-pre-line leading-relaxed">
          {content || "Loading..."}
        </div>
      </div>
    </div>
  );
}