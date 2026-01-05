"use client";

export default function QRModal({ show, svg, title, onClose }) {
  if (!show) return null;

  return (
    <div 
      className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-50"
      onClick={onClose}
    >
      
      {/* Modal Box */}
      <div 
        className="bg-white rounded-xl shadow-2xl p-6 w-[90%] max-w-lg relative animate-fadeIn"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-500 hover:text-black"
        >
          ✕
        </button>

        {/* Title */}
        <h2 className="text-center text-xl font-bold mb-4">{title}</h2>

        {/* QR Code */}
        <div className="flex justify-center items-center">
         <div className="w-full max-w-xs mx-auto">
            <div
              dangerouslySetInnerHTML={{ __html: svg }}
              className="qr-wrapper"
            />
         </div>
        </div>


        {/* Buttons */}
        <div className="flex justify-center gap-4 mt-6">
          <button
            onClick={() => downloadImage(svg, "png")}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg"
          >
            PNG
          </button>

          <button
            onClick={() => downloadImage(svg, "jpg")}
            className="px-4 py-2 bg-green-600 text-white rounded-lg"
          >
            JPG
          </button>
        </div>
      </div>
    </div>
  );
}

function downloadImage(svg, type) {
  const svgBlob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(svgBlob);

  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0);

    const link = document.createElement("a");
    link.download = `qrcode.${type}`;
    link.href = canvas.toDataURL(`image/${type}`);
    link.click();
    URL.revokeObjectURL(url);
  };
  img.src = url;
}
