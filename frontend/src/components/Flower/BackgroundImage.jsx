import React from 'react';
import useImageDimensions from './hooks/useImageDimensions';

// Пелюстка вирізає центр зображення. Щоб будь-яке завантажене фото виглядало прийнятно:
// менша сторона зводиться до діапазону [MIN_SIDE, MAX_SIDE] (наявні фони ~480-600 px лишаються як є).
const MIN_SIDE = 300; // менше не покриє пелюстку, тому збільшуємо
const MAX_SIDE = 700; // фото 1600 px показало б лише крихітний центр, тому зменшуємо

export const fitSize = (width, height) => {
  const side = Math.min(width, height);
  const k = side < MIN_SIDE ? MIN_SIDE / side : side > MAX_SIDE ? MAX_SIDE / side : 1;
  return { width: width * k, height: height * k };
};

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
  
  // Центр зображення збігається з центром пелюстки, offsets лише підсувають його
  const size = fitSize(width, height);
  return (
    <image 
      href={src}
      x={petalCenterX - (size.width / 2) + offsetX}
      y={petalCenterY - (size.height / 2) + offsetY}
      width={size.width}
      height={size.height}
      preserveAspectRatio="xMidYMid slice"
      clipPath={`url(#${clipPathId})`}
      className={className}
    />
  );
};

export default BackgroundImage;