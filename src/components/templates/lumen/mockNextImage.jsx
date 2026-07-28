import React from 'react';
export default function Image({ src, alt, className, unoptimized, width, height, fill, ...props }) {
  return <img src={src} alt={alt} className={className} width={width} height={height} {...props} />;
}
