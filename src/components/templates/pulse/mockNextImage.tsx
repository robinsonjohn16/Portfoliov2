import React from 'react';
export default function Image(props: any) {
  const { unoptimized, src, alt, width, height, fill, style, className, ...rest } = props;
  return <img src={src} alt={alt || ''} width={width} height={height} className={className} style={{ ...style, ...(fill ? { position: 'absolute', height: '100%', width: '100%', inset: 0, color: 'transparent' } : {}) }} {...rest} />;
}
