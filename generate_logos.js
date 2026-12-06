const { createCanvas } = require('canvas');
const fs = require('fs');
const path = require('path');

// If canvas module isn't available, create simple colored PNGs with a raw approach
// Instead, let's create proper data as base64 PNGs

const dir = path.join(__dirname, 'public', 'images');

const logos = [
  { name: 'autocad', color: '#B61F24', text: 'A', bg: '#1a1a2e' },
  { name: 'corona', color: '#F18E1C', text: 'C', bg: '#1a1a2e' },
  { name: 'sketchup', color: '#005F9E', text: 'S', bg: '#1a1a2e' },
  { name: '3dsmax', color: '#0F8299', text: '3D', bg: '#1a1a2e' },
  { name: 'lumion', color: '#00A9E0', text: 'L', bg: '#1a1a2e' },
  { name: 'enscape', color: '#FF4C00', text: 'E', bg: '#1a1a2e' },
  { name: 'vray', color: '#00AEEF', text: 'V', bg: '#1a1a2e' },
  { name: 'photoshop', color: '#31A8FF', text: 'Ps', bg: '#001E36' },
];

console.log('Logo info ready. Will generate textures in-component instead.');
console.log('Directory:', dir);
process.exit(0);
