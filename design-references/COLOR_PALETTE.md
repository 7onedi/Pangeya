# Pangeya v2 Color Palette

This document defines the color palette for the Pangeya v2 website based on the design in HP.png/HP.pdf.

## Primary Colors

These colors are used for the Flower Menu petals and other primary UI elements:

```css
:root {
  /* Flower petal colors (clockwise from top) */
  --color-petal-brown: #8B5328;      /* CRAFT petal */
  --color-petal-pink: #E56963;       /* СТІЛ petal */
  --color-petal-rose: #CD73A9;       /* ФЕСТ petal */
  --color-petal-purple: #8253A0;     /* УТОПІЯ petal */
  --color-petal-blue: #5979B3;       /* МЕДІА petal */
  --color-petal-light-blue: #55C1DE; /* ЕКО-ЦЕНТР СТІНА petal */
  --color-petal-light-green: #96D019;/* ЕКСПЕРИМЕНТАРІУМ petal */
  --color-petal-green: #5AB174;      /* ІНКЛЮЗИВНІСТЬ petal */
  --color-petal-yellow: #EAC033;     /* ДОСЛІДЖЕННЯ petal */
  
  /* Center circle */
  --color-circle-center: #4197B4;
}
```

## Background Colors

```css
:root {
  /* Page section backgrounds */
  --color-bg-primary: #FFFFFF;      /* Main background color */
  --color-bg-mission: #F9F9F7;      /* Mission section background */
  --color-bg-tags: #E8F1E5;         /* Tags section light green background */
  --color-bg-footer: #1A1A1A;       /* Footer dark background */
  
  /* Overlay colors */
  --color-overlay-light: rgba(255, 255, 255, 0.85);
}
```

## Text Colors

```css
:root {
  /* Text colors */
  --color-text-primary: #1A1A1A;    /* Primary text color (nearly black) */
  --color-text-secondary: #4F4F4F;  /* Secondary text color (dark gray) */
  --color-text-light: #FFFFFF;      /* Light text color for dark backgrounds */
  --color-text-accent: #4197B4;     /* Accent text color (matches center circle) */
}
```

## UI Element Colors

```css
:root {
  /* Button colors */
  --color-button-primary: #55C1DE;  /* Primary button background (light blue) */
  --color-button-hover: #4197B4;    /* Button hover state */
  --color-button-text: #FFFFFF;     /* Button text color */
  
  /* Border colors */
  --color-border-light: #E5E5E5;    /* Light border color */
  --color-border-accent: #4197B4;   /* Accent border color */
  
  /* Icon colors */
  --color-icon-primary: #FFFFFF;    /* Primary icon color (white) */
  --color-icon-dark: #1A1A1A;       /* Dark icon color */
}
```

## Usage Guidelines

1. **Section Backgrounds**
   - Use `--color-bg-primary` for most sections
   - Use `--color-bg-mission` for the mission statement section
   - Use `--color-bg-tags` for the tags/keywords section
   - Use `--color-bg-footer` for the footer

2. **Text Colors**
   - Use `--color-text-primary` for headings and important text
   - Use `--color-text-secondary` for body text and descriptions
   - Use `--color-text-light` for text on dark backgrounds
   - Use `--color-text-accent` sparingly for emphasis

3. **Buttons**
   - Use `--color-button-primary` for primary action buttons
   - Apply `--color-button-hover` for hover states
   - Use `--color-button-text` for button text

4. **Flower Menu**
   - Each petal should use its corresponding color variable
   - Center circle should use `--color-circle-center`

This color palette should be implemented as CSS variables to ensure consistency throughout the application.