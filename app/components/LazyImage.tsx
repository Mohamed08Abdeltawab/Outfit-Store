"use client";

import { useState } from "react";

interface LazyImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackSrc?: string;
  wrapperClassName?: string;
  blurColor?: string;
  priority?: boolean;
}

/**
 * Clean, reliable responsive image wrapper using native browser lazy loading
 * with graceful fallback on error and zero hydration opacity traps.
 */
export default function LazyImage({
  src,
  alt = "",
  className = "",
  wrapperClassName = "",
  fallbackSrc = "/img/placeholder.png",
  blurColor = "bg-[#F3F2EE]",
  priority = false,
  ...props
}: LazyImageProps) {
  const [hasError, setHasError] = useState(false);

  const imageSrc = hasError || !src ? fallbackSrc : src;

  return (
    <div className={`relative overflow-hidden ${blurColor} ${wrapperClassName}`}>
      <img
        src={imageSrc}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        decoding={priority ? "sync" : "async"}
        fetchPriority={priority ? "high" : "auto"}
        onError={() => setHasError(true)}
        className={className}
        {...props}
      />
    </div>
  );
}
