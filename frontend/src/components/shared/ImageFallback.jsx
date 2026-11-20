import React, { useState } from 'react';

/**
 * ImageFallback component
 * Handles image loading with multiple fallback options:
 * 1. Primary image source
 * 2. Optional fallback image source
 * 3. Generated colored placeholder based on alt text
 * 
 * @param {string} src - Primary image source URL
 * @param {string} fallbackSrc - Optional fallback image source URL
 * @param {string} alt - Alt text for the image
 * @param {object} props - Additional props to pass to the img element
 */
const ImageFallback = ({ src, fallbackSrc, alt, ...props }) => {
  const [primaryError, setPrimaryError] = useState(false);
  const [fallbackError, setFallbackError] = useState(false);

  // Create a simple colored placeholder based on the alt text
  const generatePlaceholder = (text) => {
    // Generate a simple hash from the text to get a deterministic color
    const hash = text.split('').reduce((acc, char) => {
      return char.charCodeAt(0) + ((acc << 5) - acc);
    }, 0);
    
    const color = `hsl(${Math.abs(hash % 360)}, 70%, 80%)`;
    
    // Extract initials from text
    const initials = text
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .substring(0, 2)
      .toUpperCase();
    
    return (
      <div 
        style={{
          backgroundColor: color,
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#333',
          fontWeight: 'bold',
          fontSize: '1.5rem',
          textAlign: 'center',
          padding: '10px'
        }}
        {...props}
      >
        {initials || '?'}
      </div>
    );
  };

  // If both primary and fallback images failed, show placeholder
  if (primaryError && (fallbackError || !fallbackSrc)) {
    return generatePlaceholder(alt || '');
  }

  // If primary image failed but we have a fallback, try that
  if (primaryError && fallbackSrc) {
    return (
      <img 
        src={fallbackSrc} 
        alt={alt} 
        onError={() => setFallbackError(true)}
        {...props}
      />
    );
  }

  // Try primary image first
  return (
    <img 
      src={src} 
      alt={alt} 
      onError={() => setPrimaryError(true)}
      {...props}
    />
  );
};

export default ImageFallback;