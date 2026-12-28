"use client";

import { useState } from "react";
import Image from "next/image";
import { Bottle } from "@/components/product/bottle";
import {
  cloudinaryDeliveryUrl,
  type ImageDeliveryVariant,
} from "@/lib/cloudinary-url";
import { mediaUrl } from "@/lib/media";

export function ProductMedia({
  src,
  alt,
  accent,
  mark,
  category,
  fallbackSize = 132,
  sizes = "(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw",
  fit = "contain",
  priority = false,
  paddingClassName = "p-3",
  variant = "card",
  className = "",
}: {
  src?: string | null;
  alt: string;
  accent: string;
  mark: string;
  category?: string;
  fallbackSize?: number;
  sizes?: string;
  fit?: "contain" | "cover";
  priority?: boolean;
  paddingClassName?: string;
  variant?: ImageDeliveryVariant;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const resolved = src ? cloudinaryDeliveryUrl(mediaUrl(src), variant) : "";

  if (!resolved || failed) {
    return (
      <div className="grid h-full w-full place-items-center p-2">
        <Bottle
          accent={accent}
          mark={mark}
          size={fallbackSize}
          title={alt}
          category={category}
        />
      </div>
    );
  }

  return (
    <div className={`relative h-full w-full ${className}`}>
      {!loaded ? (
        <div
          aria-hidden="true"
          className="absolute inset-0 animate-pulse bg-surface-container/60"
        />
      ) : null}
      <Image
        src={resolved}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        unoptimized={
          resolved.startsWith("http://localhost") ||
          resolved.startsWith("http://127.0.0.1") ||
          resolved.startsWith("https://res.cloudinary.com/")
        }
        className={`${fit === "cover" ? "object-cover" : `object-contain ${paddingClassName}`} transition duration-500 ease-out ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
      />
    </div>
  );
}
