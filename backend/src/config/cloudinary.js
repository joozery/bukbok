import { v2 as cloudinary } from 'cloudinary';
import { CLOUDINARY_CONFIG } from './config.js';

// Configure Cloudinary
cloudinary.config(CLOUDINARY_CONFIG);

console.log('✅ Cloudinary configured successfully');

export default cloudinary;

