# Testing Flower Menu with Playwright MCP

This document provides examples of how to test the Pangeya flower menu using the Microsoft Playwright MCP server.

## Prerequisites

1. Start the Pangeya development environment:
   ```bash
   docker compose up -d
   ```

2. Ensure your MCP client (Claude Desktop, VS Code, etc.) is configured with the Playwright MCP server.

## Basic Navigation Test

Use these commands in your MCP-enabled AI assistant:

### 1. Navigate to Homepage
```
Navigate to http://localhost:3000 and take a screenshot
```

### 2. Test Flower Menu Interaction
```
Click on the flower petal labeled "Tour" and take a screenshot after the click
```

### 3. Test Responsive Behavior
```
Resize the browser window to mobile size (375px width) and take a screenshot to see the card layout
```

### 4. Test Menu Navigation
```
Click on the hamburger menu icon in the header and take a screenshot of the opened menu
```

## Detailed Test Scenarios

### Scenario 1: Complete Flower Menu Navigation

1. **Initial Load**
   ```
   Navigate to http://localhost:3000
   Wait for the page to fully load
   Take a screenshot labeled "homepage-initial"
   ```

2. **Test Each Petal**
   ```
   Click on the "Tour" petal
   Wait 2 seconds
   Take a screenshot labeled "tour-petal-clicked"
   
   Click on the "NGO" petal  
   Wait 2 seconds
   Take a screenshot labeled "ngo-petal-clicked"
   
   Click on the "Studio" petal
   Wait 2 seconds
   Take a screenshot labeled "studio-petal-clicked"
   ```

3. **Test External Links**
   ```
   Click on the "Youth Future UA" petal
   Wait for navigation or new tab
   Take a screenshot labeled "external-link-test"
   ```

### Scenario 2: Responsive Design Testing

1. **Desktop View**
   ```
   Set viewport to 1920x1080
   Navigate to http://localhost:3000
   Take a screenshot labeled "desktop-view"
   ```

2. **Tablet View**
   ```
   Set viewport to 768x1024
   Refresh the page
   Take a screenshot labeled "tablet-view"
   ```

3. **Mobile View**
   ```
   Set viewport to 375x667
   Refresh the page
   Take a screenshot labeled "mobile-view"
   Verify that cards are displayed instead of flower menu
   ```

### Scenario 3: Header and Menu Testing

1. **Header Components**
   ```
   Navigate to http://localhost:3000
   Take a screenshot of the header area
   Click on the language switcher
   Take a screenshot after language change
   ```

2. **Hamburger Menu (Mobile)**
   ```
   Set viewport to 375x667
   Navigate to http://localhost:3000
   Click on the hamburger menu icon
   Take a screenshot of the opened menu
   Click on a menu item
   Take a screenshot after navigation
   ```

## Advanced Testing

### Form Interaction Testing

If testing the "Join Us" functionality:

```
Navigate to http://localhost:3000
Scroll to the "Join Us" section
Click on one of the "Join Us" cards
Fill out any forms that appear
Take screenshots at each step
```

### Performance Testing

```
Navigate to http://localhost:3000
Measure page load time
Check for any console errors
Take a screenshot of the developer tools console
```

### Accessibility Testing

```
Navigate to http://localhost:3000
Check for keyboard navigation support
Test tab order through the flower petals
Verify ARIA labels and roles
Take screenshots showing focus states
```

## Expected Results

### Visual Verification Points

1. **Flower Menu Layout**: All 9 petals should be visible and properly positioned
2. **Hover Effects**: Petals should have visual feedback on hover
3. **Mobile Cards**: On small screens, cards should replace the flower menu
4. **Header Elements**: Logo, title, language switcher, and menu should be visible
5. **Background**: Flower background image should be properly displayed

### Functional Verification Points

1. **Internal Links**: Should navigate to page sections
2. **External Links**: Should open in new tabs/windows
3. **Responsive Breakpoints**: Layout should change at appropriate screen sizes
4. **Menu Functionality**: Hamburger menu should work on mobile
5. **Language Switching**: Should toggle between English and Ukrainian

## Troubleshooting

### Common Issues

1. **Elements Not Found**: Ensure the page is fully loaded before interaction
2. **Screenshots Empty**: Check that the viewport is set correctly
3. **Navigation Failures**: Verify the frontend service is running on port 3000
4. **Click Failures**: Use accessibility selectors or wait for elements to be clickable

### Debug Commands

```
Get the page title
Get the current URL
List all clickable elements on the page
Get the page source HTML
Check for JavaScript errors in console
```

## Integration with Development Workflow

### Pre-deployment Testing

1. Run the complete test suite before commits
2. Compare screenshots for visual regression
3. Verify all interactive elements work correctly
4. Test across different viewport sizes

### Continuous Integration

The MCP server can be integrated into CI/CD pipelines for:
- Automated visual testing
- Functionality verification
- Cross-browser compatibility checks
- Performance monitoring

This testing approach ensures the Pangeya flower menu works correctly across all supported devices and browsers.