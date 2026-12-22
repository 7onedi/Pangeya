import React from 'react';
import './Petal.css';
import BackgroundImage from './BackgroundImage';
import { localized } from '../../utils/i18n/localized';

// Розбиває текст по словах на рядки до maxChars символів (максимум maxLines; зайве скорочується трикрапкою)
export const wrapText = (text, maxChars, maxLines) => {
  const lines = [];
  let line = '';
  for (const word of String(text || '').split(/\s+/).filter(Boolean)) {
    if (line && (line + ' ' + word).length > maxChars) {
      lines.push(line);
      line = word;
    } else {
      line = line ? `${line} ${word}` : word;
    }
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    kept[maxLines - 1] = kept[maxLines - 1].replace(/[\s.,;:]*$/, '') + '…';
    return kept;
  }
  return lines;
};

const Petal = ({ 
  index, 
  totalPetals, 
  text, // New structured prop with title, description, and offset
  color, 
  backgroundImage, // Added background image property
  icon, // Changed from iconPath to icon object
  isActive, 
  onClick,
  route, // URL for navigation
  className = '', // CSS class for animations
  'aria-label': ariaLabel, // Accessibility label
  'aria-selected': ariaSelected = 'false', // Selection state for accessibility
  tabIndex = '0', // Tab index for keyboard navigation
}) => {
  // Extract text properties
  const title = localized(text?.title, 'uk'); // зазвичай уже рядок потрібною мовою (FlowerSection)
  const description = localized(text?.description, 'uk'); // зазвичай уже рядок потрібною мовою (FlowerSection)
  const textOffsetX = text?.offset?.x || 0;
  const textOffsetY = text?.offset?.y || 0;
  // Calculate angle based on index and total petals (starting from top)
  const angle = ((index * (360 / totalPetals)) - 90) % 360;
  
  // Using the exact shield/droplet shape from t.svg
  // Appropriately scaled for our 800x800 viewBox
  const petalPath = `M 238.516 16.35 C 165.516 -5.45 93.8161 -5.45 20.7161 16.35 C 7.81613 20.25 0.81614 34.25 5.41614 46.95 L 82.0161 257.05 C 90.0161 279.05 110.016 290.05 129.616 290.05 C 149.216 290.05 169.216 279.05 177.316 257.05 L 253.816 46.95 C 258.416 34.25 251.416 20.25 238.516 16.35 Z`;

  // Scale factor for the original SVG to fit in our 800x800 viewBox
  const scaleFactor = 0.95;
  
  // Distance from center to position the petals
  const petalDistance = 230;
  
  // Calculate the petal position based on the angle
  const petalCenterX = 400 + petalDistance * Math.cos(angle * Math.PI / 180);
  const petalCenterY = 400 + petalDistance * Math.sin(angle * Math.PI / 180);
  
  // Calculate the actual tip/corner of the petal where the icon should be
  const petalLength = 230; // Length from center to petal apex

  const iconShift = 0.635;
  const textShift = 1.48;
  // Position icon right at the tip of the petal
  const iconX = 400 + petalLength * Math.cos(angle * Math.PI / 180) * iconShift;
  const iconY = 400 + petalLength * Math.sin(angle * Math.PI / 180) * iconShift;
  
  // Calculate the base position for text group (title and description)
  const textX = 400 + (195 * textShift) * Math.cos(angle * Math.PI / 180);
  const textY = 400 + (195 * textShift) * Math.sin(angle * Math.PI / 180);
  
  // Title will be positioned slightly above center, description slightly below
  const titleOffset = -10; // Pixels above center
  const descriptionOffset = 10; // Pixels below center

  // Опис переноситься на наступні рядки, якщо не вміщається в пелюстку (до 3 рядків, як на мобільних картках)
  const descriptionLines = wrapText(description, 20, 3);
  // Назва так само переноситься (до 2 рядків); росте вгору, тож останній рядок стоїть на місці однорядкової назви
  const titleLines = wrapText(title, 15, 2);
  const titleLineHeight = 17;

  const petalIcoClipId = `petalIcoClipId${index}`;
  
  // Extract icon path and scale from icon object
  // Use default scale of 1 if not provided
  const iconPath = icon?.path;
  const iconScale = icon?.scale || 1;
  
  // Calculate dimensions based on scale
  const baseIconSize = 36;
  const scaledIconSize = baseIconSize * iconScale;
  const iconOffset = scaledIconSize / 2; // Center the icon

  // Check if it's an external URL (starts with http:// or https://)
  const isExternalUrl = route && (route.startsWith('http://') || route.startsWith('https://'));
  
  // Create a wrapper component based on the link type
  const PetalWrapper = ({ children }) => {
    // Combine all classes: petal, active state, and animation class
    const combinedClassName = `petal ${isActive ? 'active' : ''} ${className}`;
    
    // Common accessibility attributes
    const accessibilityProps = {
      role: "button",
      'aria-label': ariaLabel || `${title}${description ? ` - ${description}` : ''}`,
      'aria-selected': ariaSelected,
      tabIndex: tabIndex,
    };
    
    // Common click handler with prevent default selection
    const handleClick = (e, callback) => {
      // Prevent default behavior that might cause selection rectangle
      e.preventDefault();
      e.stopPropagation();
      // Execute callback if provided
      callback && callback(e);
    };
    
    if (!route) {
      // No route provided, just use a clickable group
      return (
        <g 
          className={combinedClassName}
          onClick={(e) => handleClick(e, onClick)}
          onMouseDown={(e) => e.preventDefault()} // Prevent selection on mouse down
          {...accessibilityProps}
          style={{ pointerEvents: 'all' }} // Ensure the area remains clickable
        >
          {children}
        </g>
      );
    } else if (isExternalUrl) {
      // External URL - use an anchor tag behavior
      return (
        <g 
          className={combinedClassName}
          onClick={(e) => {
            handleClick(e, onClick);
            // Open the external URL in a new tab
            window.open(route, '_blank', 'noopener,noreferrer');
          }}
          onMouseDown={(e) => e.preventDefault()} // Prevent selection on mouse down
          {...accessibilityProps}
          aria-label={`${accessibilityProps['aria-label']} - Opens in a new tab`}
          style={{ pointerEvents: 'all' }} // Ensure the area remains clickable
        >
          {children}
        </g>
      );
    } else {
      // Internal route - use anchor tag for navigation
      return (
        <g 
          className={combinedClassName}
          onClick={(e) => {
            handleClick(e, onClick);
            // Navigate to internal route
            window.location.href = route;
          }}
          onMouseDown={(e) => e.preventDefault()} // Prevent selection on mouse down
          {...accessibilityProps}
          style={{ pointerEvents: 'all' }} // Ensure the area remains clickable
        >
          {children}
        </g>
      );
    }
  };
  
  return (
    <PetalWrapper>
      {/* Define the clip path for the background image - not rotated */}
      {backgroundImage && (
        <defs>
          <clipPath id={`petalClip${index}`}>
            <path 
              d={petalPath} 
              transform={`translate(${petalCenterX - 130 * scaleFactor} ${petalCenterY - 150 * scaleFactor}) scale(${scaleFactor}) rotate(${angle + 90} 130 150)`}
            />
          </clipPath>
        </defs>
      )}
      
      {/* Background image with auto-detected dimensions */}
      {backgroundImage && (
        <BackgroundImage 
          src={backgroundImage.src}
          petalCenterX={petalCenterX}
          petalCenterY={petalCenterY}
          clipPathId={`petalClip${index}`}
          offsetX={backgroundImage.offsetX || 0}
          offsetY={backgroundImage.offsetY || 0}
          className="petal-background-image"
        />
      )}
      
      {/* Transform and rotate the petal shape to point outward from the center */}
      <g transform={`translate(${petalCenterX - 130 * scaleFactor} ${petalCenterY - 150 * scaleFactor}) scale(${scaleFactor}) rotate(${angle + 90} 130 150)`}>
        {/* Colored petal shape */}
        <path 
          d={petalPath} 
          fill={color} 
          className="petal-shape"
          stroke="white"
          strokeWidth="2"
        />
      </g>
      
      {/* Text content group with custom offsets */}
      <g transform={`translate(${textOffsetX}, ${textOffsetY})`}>
        {/* Title text inside the petal */}
        <text 
          x={textX}
          y={textY + titleOffset - (titleLines.length - 1) * titleLineHeight}
          textAnchor="middle"
          dominantBaseline="middle"
          fill="white"
          fontFamily="Montserrat, sans-serif"
          fontWeight="800" /* Extra bold */
          fontSize="14"
          style={{ lineHeight: '16px' }}
          className="petal-title"
        >
          {titleLines.map((line, i) => (
            <tspan key={i} x={textX} dy={i === 0 ? 0 : titleLineHeight}>
              {line}
            </tspan>
          ))}
        </text>
        
        {/* Description text that shows on hover - positioned below title */}
        {description && (
          <text 
            x={textX}
            y={textY + descriptionOffset}
            textAnchor="middle"
            dominantBaseline="hanging"
            fill="white"
            fontFamily="Montserrat, sans-serif"
            fontSize="14"
            className="petal-description"
          >
            {descriptionLines.map((line, i) => (
              <tspan key={i} x={textX} dy={i === 0 ? 0 : 17}>
                {line}
              </tspan>
            ))}
          </text>
        )}
      </g>

      <defs>
        <circle id={petalIcoClipId} cx={iconX} cy={iconY} r="42" />
        <clipPath id="circleClip">
          <use href="#whiteCircle" />
        </clipPath>
      </defs>

      <use href={`#${petalIcoClipId}`} fill="white"/>
      
      {/* If we have an icon path, show it with scaling */}
      {iconPath && (
        <image 
          href={iconPath} 
          x={iconX - iconOffset}
          y={iconY - iconOffset}
          width={scaledIconSize} 
          height={scaledIconSize}
          className="petal-icon"
        />
      )}
    </PetalWrapper>
  );
};

export default Petal;