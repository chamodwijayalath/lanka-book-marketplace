"use client";

import { useState } from "react";

export default function MediaGallery({
  images,
  videoUrl,
  title,
}: {
  images: string[];
  videoUrl: string;
  title: string;
}) {
  const [selected, setSelected] = useState(0);

  return (
    <div className="space-y-4">
      <div className="relative flex min-h-[360px] items-center justify-center overflow-hidden rounded-2xl bg-[#eceee7]">
        {images.length > 0 ? (
          <img
            src={images[selected]}
            alt={`${title} photo ${selected + 1}`}
            className="max-h-[500px] w-full object-contain p-4"
          />
        ) : (
          <div className="flex min-h-[360px] items-center justify-center text-8xl">
            📖
          </div>
        )}
      </div>

      {images.length > 0 && (
        <div className="grid grid-cols-5 gap-2">
          {images.map((url, index) => (
            <button
              key={url}
              type="button"
              onClick={() => setSelected(index)}
              className={`overflow-hidden rounded-lg border-2 ${
                selected === index
                  ? "border-[#47765c]"
                  : "border-transparent"
              }`}
            >
              <img
                src={url}
                alt={`Thumbnail ${index + 1}`}
                className="h-20 w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {videoUrl && (
        <div className="space-y-2">
          <h2 className="font-bold">Book Video</h2>
          <video
            src={videoUrl}
            controls
            playsInline
            preload="metadata"
            className="max-h-[400px] w-full rounded-xl bg-black"
          >
            Your browser does not support video playback.
          </video>
        </div>
      )}
    </div>
  );
}
