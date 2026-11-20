# Pangeya Flower Menu

A React implementation of the Pangeya "Flower" navigation menu using SVG for custom petal shapes.

## Features

- SVG-based petal shapes positioned in a circular layout
- Interactive petals with hover and click effects
- Customizable colors, icons, and titles
- Responsive design
- Reusable React components

## Getting Started

### Prerequisites

- Node.js (v14 or later)
- npm or yarn

### Installation

1. Navigate to the project directory:
   ```
   cd pangeya-v2/frontend
   ```
 
2. Install dependencies:
   ```
   npm install
   ```

3. Start the development server:
   ```
   npm start
   ```

4. Open your browser to [http://localhost:3000](http://localhost:3000)

## Component Structure

- `FlowerMenu.jsx` - The main component that renders the entire flower menu
- `Petal.jsx` - A reusable component for each petal in the flower
- CSS files for styling

## Customization

You can customize the menu by modifying the `menuItems` array in `FlowerMenu.jsx`:

```jsx
const menuItems = [
  { title: 'TITLE', color: '#HEX-COLOR', iconPath: '/path/to/icon.svg' },
  // Add more menu items as needed
];
```

## How It Works

The component uses SVG transforms to position and rotate the petals in a circular pattern. Each petal is created from the same SVG path but positioned at different angles around the center.

The interactive behaviors are implemented with CSS transitions and React state management.

---

## Available Scripts

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

### `npm test`

Launches the test runner in the interactive watch mode.

### `npm run build`

Builds the app for production to the `build` folder.
