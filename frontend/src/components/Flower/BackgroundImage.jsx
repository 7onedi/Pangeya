import React from 'react';
import useImageDimensions from './hooks/useImageDimensions';

const BackgroundImage = ({ 
  src, 
  petalCenterX, 
  petalCenterY, 
  clipPathId, 
  offsetX = 0, 
  offsetY = 0,
  className 
}) => {
  // Get actual dimensions of the image
  const { width, height, loading } = useImageDimensions(src);
  
  if (loading || !width || !height) {
    // Return a placeholder while loading or if dimensions couldn't be determined
    return null;
  }
  
  // Use the actual dimensions with offsets for positioning
  return (
    <image 
      href={src}
      x={petalCenterX - (width / 2) + offsetX}
      y={petalCenterY - (height / 2) + offsetY}
      width={width}
      height={height}
      preserveAspectRatio="xMidYMid slice"
      clipPath={`url(#${clipPathId})`}
      className={className}
    />
  );
};

export default BackgroundImage;