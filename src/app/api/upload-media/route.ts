
import { NextResponse } from 'next/server';
import { v2 as cloudinary } from 'cloudinary';

// --- SECURITY WARNING ---
// These credentials have been temporarily hardcoded to bypass a local environment
// configuration issue. For production, you MUST move these to environment
// variables (e.g., in a .env.local file or your hosting provider's settings)
// and read them using process.env.
// Exposing these keys in your code is a major security risk.
const CLOUDINARY_CLOUD_NAME = 'dian1nfyk';
const CLOUDINARY_API_KEY = '251596819849642';
const CLOUDINARY_API_SECRET = 'rBIkC6K-cpsQLQyYkj0nwX28luY';


// Configure Cloudinary with the credentials
cloudinary.config({
  cloud_name: CLOUDINARY_CLOUD_NAME,
  api_key: CLOUDINARY_API_KEY,
  api_secret: CLOUDINARY_API_SECRET,
  secure: true,
});

async function uploadToCloudinary(file: File) {
    // Convert file to a buffer and then to a base64 data URI
    const fileBuffer = await file.arrayBuffer();
    const mime = file.type;
    const encoding = 'base64';
    const base64Data = Buffer.from(fileBuffer).toString('base64');
    const fileUri = 'data:' + mime + ';' + encoding + ',' + base64Data;
    
    try {
        // Upload to Cloudinary
        const result = await cloudinary.uploader.upload(fileUri, {
            resource_type: 'auto', // Automatically detect if it's an image, video, or raw file (like .apk)
            invalidate: true,
        });
        return result;
    } catch(error) {
        console.error("Cloudinary upload error:", error);
        throw new Error("Failed to upload to Cloudinary");
    }
}

export async function POST(request: Request) {
  // Check if Cloudinary credentials are configured
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    return NextResponse.json({ message: 'Cloudinary credentials are not configured in the API route.' }, { status: 500 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ message: 'No file found in request' }, { status: 400 });
    }

    // Limit file size (e.g., 10MB for images, 100MB for videos and raw files/APKs)
    const isLargeFile = file.type.startsWith('video/') || file.name.endsWith('.apk') || file.type === 'application/vnd.android.package-archive';
    const maxSize = isLargeFile ? 100 * 1024 * 1024 : 10 * 1024 * 1024;
    
    if (file.size > maxSize) {
        return NextResponse.json({ message: `File size exceeds the limit of ${maxSize / (1024 * 1024)}MB.` }, { status: 400 });
    }

    const uploadResult = await uploadToCloudinary(file);

    return NextResponse.json({
      secure_url: uploadResult.secure_url,
      resource_type: uploadResult.resource_type,
    });
  } catch (error: any) {
    return NextResponse.json({ message: 'Upload failed', error: error.message }, { status: 500 });
  }
}
