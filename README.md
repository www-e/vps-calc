# VPS Calculator - Video Streaming Capacity Planner

A professional, modular web application for calculating VPS storage, bandwidth, and cost requirements for video streaming platforms.

## 🏗️ Architecture

This application follows **Separation of Concerns (SOC)** principles with a modular architecture:

```
/
├── index.html          # Main HTML structure
├── css/
│   └── styles.css      # All styling and animations
├── js/
│   ├── calculator.js   # Calculation engine module
│   ├── ui.js          # UI management module
│   └── main.js        # Main application controller
└── README.md          # This file
```

## 📁 Module Descriptions

### `js/calculator.js` - Calculation Engine
- **Purpose**: Handles all mathematical calculations
- **Features**:
  - Storage requirement calculations
  - Bandwidth analysis and predictions
  - Cost efficiency metrics
  - Input validation and error handling
  - Recommendation generation

### `js/ui.js` - UI Management
- **Purpose**: Manages DOM updates and visual feedback
- **Features**:
  - Real-time display updates
  - Visual status indicators (✅⚠️❌)
  - Progress bars and animations
  - Form validation feedback
  - Export functionality

### `js/main.js` - Application Controller
- **Purpose**: Coordinates between modules and handles initialization
- **Features**:
  - Module loading and initialization
  - Global error handling
  - Export/Reset functionality
  - Application lifecycle management

### `css/styles.css` - Styling
- **Purpose**: All visual styling and animations
- **Features**:
  - Tailwind CSS integration
  - Custom status colors and animations
  - Responsive design utilities
  - Form validation styles

## 🚀 Features

### Core Calculations
- **Storage Analysis**: Video content + overhead calculations
- **Bandwidth Planning**: Monthly traffic and peak usage predictions
- **Cost Efficiency**: Cost per GB/TB analysis
- **Performance Metrics**: Port utilization and throttling risk

### User Experience
- **Real-time Updates**: Calculations update as you type
- **Visual Feedback**: Color-coded status indicators
- **Responsive Design**: Works on desktop and mobile
- **Export Functionality**: Download results as JSON
- **Input Validation**: Prevents invalid inputs

### Professional Features
- **Error Handling**: Graceful error management
- **Modular Architecture**: Easy to extend and maintain
- **Clean Code**: Well-documented and organized
- **Performance Optimized**: Efficient calculations and updates

## 📊 Input Parameters

### Server Specifications
- **Storage (GB SSD)**: Available disk space
- **Monthly Bandwidth (TB)**: Available traffic quota
- **Port Speed (Mbit/s)**: Network interface speed
- **Throttling Threshold (Mbit/s)**: Speed reduction limit
- **Monthly Cost ($)**: Server cost per month

### Course Content
- **Number of Courses**: Total courses offered
- **Videos per Course**: Average videos per course
- **Avg Video Duration (hours)**: Average length per video
- **Video Quality**: Preset quality settings (480p to 4K)

### User Behavior
- **Number of Students**: Total active students
- **Courses per Student/Month**: Average courses watched
- **Avg Watch Time per Course (hours)**: Average viewing time
- **Peak Concurrent Users**: Maximum simultaneous viewers

## 🎯 Usage Examples

### Example Scenario
```javascript
// Your example: 50 videos, 100 students, 20 courses
const inputs = {
    storage: 300,           // GB
    bandwidth: 32,          // TB/month
    courses: 20,            // courses
    videosPerCourse: 50,    // videos
    students: 100,          // students
    videoQuality: 5         // GB/hour (1080p)
};

// Results:
// Storage: ~325GB required (warning - close to 300GB limit)
// Bandwidth: 5TB/month (good - well under 32TB limit)
// Performance: 5.8 Mbit/s avg (good - under 100 Mbit/s threshold)
```

## 🛠️ Development

### File Structure Benefits
1. **Maintainability**: Each module has a single responsibility
2. **Scalability**: Easy to add new calculation methods or UI features
3. **Testability**: Modules can be tested independently
4. **Reusability**: Calculation engine can be used in other contexts

### Adding New Features
1. **New Calculations**: Add methods to `calculator.js`
2. **New UI Elements**: Update `ui.js` display methods
3. **New Inputs**: Add to HTML and update all modules
4. **Styling**: Add CSS classes to `styles.css`

### Browser Compatibility
- Modern browsers with ES6 module support
- Fallback support for older browsers
- Progressive enhancement approach

## 📈 Performance Considerations

- **Efficient Calculations**: Minimal DOM queries and updates
- **Debounced Inputs**: Prevents excessive calculation calls
- **Lazy Loading**: Modules loaded only when needed
- **Memory Management**: Proper event listener cleanup

## 🔧 Customization

### Adding New Quality Presets
```javascript
// In calculator.js - addQualityPreset method
const presets = {
    '480p': 1,
    '720p': 2.5,
    '1080p': 5,
    '1440p': 8,
    '4K': 15,
    '8K': 30  // Add new preset
};
```

### Custom Calculation Formulas
```javascript
// In calculator.js - extend calculateStorage method
calculateStorage(inputs) {
    // Add custom logic here
    const customFactor = this.getCustomFactor(inputs);
    return baseCalculation * customFactor;
}
```

## 🚀 Deployment

### GitHub Pages
1. Upload all files to your repository
2. Enable GitHub Pages in repository settings
3. Access via `https://username.github.io/repository/`

### Local Development
1. Serve files through a local web server
2. Use Python: `python -m http.server 8000`
3. Use Node.js: `npx serve .`

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📞 Support

For questions or issues, please:
- Check the browser console for error messages
- Verify all inputs are valid numbers
- Ensure modern browser with JavaScript enabled
- Check network connectivity for external resources