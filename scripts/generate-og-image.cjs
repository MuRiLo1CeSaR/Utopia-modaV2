const fs = require('fs');
const { createCanvas, loadImage } = require('canvas');

const canvas = createCanvas(1200, 630);
const ctx = canvas.getContext('2d');

// Background
ctx.fillStyle = '#f7f6f6';
ctx.fillRect(0, 0, 1200, 630);

// Accent line
ctx.fillStyle = '#f63e81';
ctx.fillRect(0, 0, 1200, 8);

loadImage('src/assets/brand/laco.png').then(img => {
  // Center logo
  const logoSize = 200;
  const x = (1200 - logoSize) / 2;
  const y = 150;
  ctx.drawImage(img, x, y, logoSize, logoSize * 0.97);
  
  // Text
  ctx.fillStyle = '#272728';
  ctx.font = 'bold 64px "Archivo", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Utopia Uniformes', 600, 400);
  
  ctx.font = '32px "Open Sans", Arial, sans-serif';
  ctx.fillStyle = '#6a6a6c';
  ctx.fillText('Fábrica de uniformes personalizados', 600, 460);
  ctx.fillText('Produção própria há mais de 20 anos', 600, 510);
  
  // Save
  const buffer = canvas.toBuffer('image/png');
  fs.writeFileSync('public/og-image.png', buffer);
  console.log('og-image.png created');
}).catch(err => {
  console.error('Error loading logo:', err);
  // Fallback
  ctx.fillStyle = '#272728';
  ctx.font = 'bold 64px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Utopia Uniformes', 600, 300);
  ctx.font = '32px Arial, sans-serif';
  ctx.fillStyle = '#6a6a6c';
  ctx.fillText('Fábrica de uniformes personalizados', 600, 370);
  ctx.fillText('Produção própria há mais de 20 anos', 600, 420);
  const buffer = canvas.toBuffer('image/png');
  fs.writeFileSync('public/og-image.png', buffer);
  console.log('og-image.png created (fallback)');
});