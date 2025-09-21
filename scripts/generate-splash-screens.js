import sharp from 'sharp';
import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SOURCE_LOGO = path.join(__dirname, '..', 'src', 'assets', 'images', 'nimelssa.png');
const OUTPUT_DIR = path.join(__dirname, '..', 'public', 'splash');

// Define splash screen dimensions for different iOS devices
const splashScreenSizes = [
  { width: 2048, height: 2732, name: 'ipad_splash.png' }, // iPad Pro 12.9"
  { width: 1668, height: 2224, name: 'ipad_pro_10_5.png' }, // iPad Pro 10.5"
  { width: 1536, height: 2048, name: 'ipad_pro_9_7.png' }, // iPad Pro 9.7"
  { width: 1242, height: 2688, name: 'iphone_xs_max.png' }, // iPhone XS Max
  { width: 1125, height: 2436, name: 'iphone_x.png' }, // iPhone X/XS
  { width: 828, height: 1792, name: 'iphone_xr.png' }, // iPhone XR
  { width: 750, height: 1334, name: 'iphone_8.png' }, // iPhone 8/7/6s/6
  { width: 1242, height: 2208, name: 'iphone_8_plus.png' }, // iPhone 8/7/6s/6 Plus
];

// Ensure the output directory exists
async function ensureDir(dirPath) {
  try {
    await fs.mkdir(dirPath, { recursive: true });
  } catch (err) {
    if (err.code !== 'EEXIST') {
      throw err;
    }
  }
}

// Function to generate splash screens
async function generateSplashScreens() {
  await ensureDir(OUTPUT_DIR);
  
  // Read the source image
  const logoImage = sharp(SOURCE_LOGO);
  const logoMetadata = await logoImage.metadata();
  
  // Create a background with the theme color
  const themeColor = '#007749';
  
  for (const size of splashScreenSizes) {
    // Create a blank canvas with the theme color
    const canvas = Buffer.from(
      `<svg width="${size.width}" height="${size.height}" viewBox="0 0 ${size.width} ${size.height}" xmlns="http://www.w3.org/2000/svg">
        <rect width="${size.width}" height="${size.height}" fill="${themeColor}"/>
      </svg>`
    );
    
    // Determine logo size (30% of the smallest dimension)
    const logoSize = Math.min(size.width, size.height) * 0.3;
    const resizedLogo = await logoImage
      .clone()
      .resize(Math.round(logoSize), Math.round(logoSize), {
        fit: 'contain',
        background: { r: 0, g: 0, b: 0, alpha: 0 }
      })
      .toBuffer();
    
    // Calculate position to center the logo
    const left = Math.round((size.width - logoSize) / 2);
    const top = Math.round((size.height - logoSize) / 2);
    
    // Composite the logo onto the background
    await sharp(canvas)
      .composite([
        {
          input: resizedLogo,
          top,
          left
        }
      ])
      .toFile(path.join(OUTPUT_DIR, size.name));
      
    console.log(`Generated splash screen: ${size.name} (${size.width}x${size.height})`);
  }
  
  console.log('All splash screens generated successfully!');
  
  // Generate CSS for splash screens
  let splashCss = `
/* iOS splash screens */
`;
  
  for (const size of splashScreenSizes) {
    if (size.name === 'ipad_splash.png') {
      splashCss += `
/* iPad Pro 12.9" */
@media only screen and (min-device-width: 1024px) and (max-device-width: 1366px) and (-webkit-min-device-pixel-ratio: 2) and (orientation: portrait) {
  .splash-screen {
    background-image: url('/splash/ipad_splash.png');
  }
}
`;
    } else if (size.name === 'ipad_pro_10_5.png') {
      splashCss += `
/* iPad Pro 10.5" */
@media only screen and (min-device-width: 834px) and (max-device-width: 834px) and (-webkit-min-device-pixel-ratio: 2) and (orientation: portrait) {
  .splash-screen {
    background-image: url('/splash/ipad_pro_10_5.png');
  }
}
`;
    } else if (size.name === 'ipad_pro_9_7.png') {
      splashCss += `
/* iPad Pro 9.7" */
@media only screen and (min-device-width: 768px) and (max-device-width: 1024px) and (-webkit-min-device-pixel-ratio: 2) and (orientation: portrait) {
  .splash-screen {
    background-image: url('/splash/ipad_pro_9_7.png');
  }
}
`;
    } else if (size.name === 'iphone_xs_max.png') {
      splashCss += `
/* iPhone XS Max */
@media only screen and (device-width: 414px) and (device-height: 896px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait) {
  .splash-screen {
    background-image: url('/splash/iphone_xs_max.png');
  }
}
`;
    } else if (size.name === 'iphone_x.png') {
      splashCss += `
/* iPhone X/XS */
@media only screen and (device-width: 375px) and (device-height: 812px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait) {
  .splash-screen {
    background-image: url('/splash/iphone_x.png');
  }
}
`;
    } else if (size.name === 'iphone_xr.png') {
      splashCss += `
/* iPhone XR */
@media only screen and (device-width: 414px) and (device-height: 896px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait) {
  .splash-screen {
    background-image: url('/splash/iphone_xr.png');
  }
}
`;
    } else if (size.name === 'iphone_8.png') {
      splashCss += `
/* iPhone 8/7/6s/6 */
@media only screen and (device-width: 375px) and (device-height: 667px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait) {
  .splash-screen {
    background-image: url('/splash/iphone_8.png');
  }
}
`;
    } else if (size.name === 'iphone_8_plus.png') {
      splashCss += `
/* iPhone 8/7/6s/6 Plus */
@media only screen and (device-width: 414px) and (device-height: 736px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait) {
  .splash-screen {
    background-image: url('/splash/iphone_8_plus.png');
  }
}
`;
    }
  }
  
  // Write the CSS file
  await fs.writeFile(path.join(OUTPUT_DIR, 'splash.css'), splashCss, 'utf-8');
  console.log('Generated splash screen CSS');
  
  // Update index.html to include splash screen CSS
  try {
    const indexPath = path.join(__dirname, '..', 'index.html');
    let indexContent = await fs.readFile(indexPath, 'utf-8');
    
    // Check if splash.css is already linked
    if (!indexContent.includes('/splash/splash.css')) {
      // Add splash.css link after other stylesheets
      indexContent = indexContent.replace(
        '</head>',
        '    <link rel="stylesheet" href="/splash/splash.css">\n</head>'
      );
      
      await fs.writeFile(indexPath, indexContent, 'utf-8');
      console.log('Updated index.html with splash screen CSS link');
    }
  } catch (err) {
    console.error('Error updating index.html:', err);
  }
}

// Generate splash screens
generateSplashScreens().catch(err => {
  console.error('Error generating splash screens:', err);
  process.exit(1);
});
