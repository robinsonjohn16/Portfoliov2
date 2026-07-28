import React from 'react';

export default function Image({ src, alt, className, width, height, unoptimized, ...props }) {
  // Safe default src in case of null
  const imageSrc = src || "";
  return (
    <img 
      src={imageSrc} 
      alt={alt || ""} 
      className={className} 
      width={width} 
      height={height} 
      referrerPolicy="no-referrer"
      {...props} 
    />
  );
}
