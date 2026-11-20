import { useState, useEffect } from 'react';

/**
 * Custom hook to get the natural dimensions of an image
 * @param {string} src - The image source URL
 * @returns {Object} - Object containing width, height, and loading state
 */
const useImageDimensions = (src) => {
  const [dimensions, setDimensions] = useState({
    width: null,
    height: null,
    loading: true
  });

  useEffect(() => {
    if (!src) {
      setDimensions({ width: null, height: null, loading: false });
      return;
    }

    const img = new Image();
    img.onload = () => {
      setDimensions({
        width: img.naturalWidth,
        height: img.naturalHeight,
        loading: false
      });
    };
    img.onerror = () => {
      setDimensions({ width: null, height: null, loading: false });
    };
    img.src = src;

    return () => {
      img.onload = null;
      img.onerror = null;
    };
  }, [src]);

  return dimensions;
};

export default useImageDimensions;