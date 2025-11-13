export default function Contact() {
  return (
    <div className="pt-24 min-h-[80vh] flex items-center justify-center">
      <div className="w-full max-w-lg bg-white p-8 rounded-lg shadow">
        <h2 className="text-2xl font-bold mb-4">Contact Us</h2>
        <form className="space-y-4">
          <input className="w-full p-3 border rounded text-gray-800" placeholder="Your name" />
          <input className="w-full p-3 border rounded text-gray-800" placeholder="Email" />
          <textarea className="w-full p-3 border rounded text-gray-800" rows="5" placeholder="Message"></textarea>
          <button className="w-full bg-black text-white py-2 rounded">Send Message</button>
        </form>
      </div>
    </div>
  );
}
