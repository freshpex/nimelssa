import sharp from 'sharp';
import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SOURCE_LOGO = path.join(__dirname, '..', 'src', 'assets', 'images', 'nimelssa.png');
const OUTPUT_DIR = path.join(__dirname, '..', 'public', 'icons');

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

// Icon sizes to generate
const iconSizes = [
  16, 32, 48, 72, 96, 120, 128, 144, 152, 180, 192, 384, 512
];

// Function to generate icons
async function generateIcons() {
  await ensureDir(OUTPUT_DIR);
  
  // Read the source image
  const sourceImage = sharp(SOURCE_LOGO);
  
  // Generate icons of different sizes
  const iconPromises = iconSizes.map(async (size) => {
    const fileName = `icon-${size}x${size}.png`;
    const outputPath = path.join(OUTPUT_DIR, fileName);
    
    await sourceImage
      .clone()
      .resize(size, size)
      .png()
      .toFile(outputPath);
      
    console.log(`Generated: ${fileName}`);
    
    return {
      src: `/icons/${fileName}`,
      sizes: `${size}x${size}`,
      type: 'image/png',
      purpose: 'any'
    };
  });
  
  // Generate Apple touch icons
  const appleTouchSizes = [120, 152, 167, 180];
  
  const appleTouchPromises = appleTouchSizes.map(async (size) => {
    const fileName = `apple-touch-icon-${size}x${size}.png`;
    const outputPath = path.join(OUTPUT_DIR, fileName);
    
    await sourceImage
      .clone()
      .resize(size, size)
      .png()
      .toFile(outputPath);
      
    console.log(`Generated: ${fileName}`);
  });
  
  // Generate favicon.ico (multiple sizes combined)
  const faviconSizes = [16, 32, 48];
  const faviconBuffers = [];
  
  for (const size of faviconSizes) {
    const buffer = await sourceImage
      .clone()
      .resize(size, size)
      .png()
      .toBuffer();
      
    faviconBuffers.push(buffer);
  }
  
  // Using 32x32 for favicon.ico
  await sourceImage
    .clone()
    .resize(32, 32)
    .png()
    .toFile(path.join(OUTPUT_DIR, '..', 'favicon.ico'));
  
  console.log('Generated: favicon.ico');
  
  // Wait for all icon generation to complete
  const iconDefinitions = await Promise.all(iconPromises);
  await Promise.all(appleTouchPromises);
  
  // Create a special maskable icon for PWA
  await sourceImage
    .clone()
    .resize(512, 512)
    .png()
    .toFile(path.join(OUTPUT_DIR, 'maskable-icon.png'));
    
  console.log('Generated: maskable-icon.png');
  
  // Add the maskable icon to the definitions
  iconDefinitions.push({
    src: '/icons/maskable-icon.png',
    sizes: '512x512',
    type: 'image/png',
    purpose: 'maskable'
  });
  
  return iconDefinitions;
}

// Generate icons and update manifest.json
async function main() {
  try {
    console.log('Generating PWA icons...');
    const iconDefinitions = await generateIcons();
    
    // Read the current manifest.json
    const manifestPath = path.join(__dirname, '..', 'public', 'manifest.json');
    const manifestContent = await fs.readFile(manifestPath, 'utf-8');
    const manifest = JSON.parse(manifestContent);
    
    // Update the manifest with new icons
    manifest.icons = iconDefinitions;
    
    // Write the updated manifest back
    await fs.writeFile(
      manifestPath,
      JSON.stringify(manifest, null, 2),
      'utf-8'
    );
    
    console.log('Updated manifest.json with new icon definitions');
    console.log('PWA icon generation complete!');
  } catch (error) {
    console.error('Error generating icons:', error);
    process.exit(1);
  }
}

main();
