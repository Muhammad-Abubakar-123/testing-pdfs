# Secure PDF Viewer Application

A Next.js 14+ application with MongoDB that implements a secure PDF viewer with watermarking, print protection, and access control.

## Features

- **Secure PDF Viewing**: Load and display PDFs from Cloudinary URLs
- **User-Based Access Control**: Documents filtered by userId
- **Dynamic Watermarking**: Each page displays user info, order ID, date, and "Do Not Share" message
- **Print Protection**: CSS-based blocking of print functionality
- **Page Navigation**: Navigate through PDF pages with persistent state (localStorage)
- **High-DPI Rendering**: Uses devicePixelRatio for crisp rendering on modern displays
- **Responsive Design**: Adapts to different screen sizes with warm, elegant theme

## Technology Stack

- **Next.js 14+** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **MongoDB + Mongoose**
- **PDF.js** (pdfjs-dist)
- **Lucide React** (icons)

## Installation

### Prerequisites

- Node.js 18+ installed
- MongoDB installed locally or MongoDB Atlas account
- npm or yarn package manager

### Steps

1. **Clone and navigate to the project directory**

2. **Install dependencies**

```bash
npm install
```

3. **Set up environment variables**

Create a `.env.local` file in the root directory:

```env
MONGODB_URI=mongodb://localhost:27017/pdf-viewer
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

For MongoDB Atlas:
```env
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/pdf-viewer
```

4. **Start MongoDB** (if running locally)

```bash
mongod
```

5. **Seed the database** (optional - see Database Setup section)

6. **Run the development server**

```bash
npm run dev
```

7. **Open your browser**

Navigate to [http://localhost:3000](http://localhost:3000)

## Database Setup

### MongoDB Schema

The application uses a `ProtectedDocument` model with the following structure:

```typescript
{
  _id: ObjectId,
  title: String,              // e.g., "Protected Order Document"
  cloudinaryUrl: String,      // Raw Cloudinary PDF URL
  userId: String,             // User identifier (hardcoded: "67a1b2c3d4e5f67890123457")
  orderId: String,            // e.g., "ORD-20250123"
  createdAt: Date            // Auto-generated timestamp
}
```

### Sample Data

To test the application, insert sample documents into MongoDB:

```javascript
// Using MongoDB Shell or Compass
use pdf-viewer

db.protecteddocuments.insertMany([
  {
    title: "Order Document - January 2025",
    cloudinaryUrl: "https://res.cloudinary.com/demo/image/upload/sample.pdf",
    userId: "67a1b2c3d4e5f67890123457",
    orderId: "ORD-20250123",
    createdAt: new Date()
  },
  {
    title: "Customer Agreement Form",
    cloudinaryUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
    userId: "67a1b2c3d4e5f67890123457",
    orderId: "ORD-20250124",
    createdAt: new Date()
  }
])
```

**Important**: Replace the `cloudinaryUrl` values with actual Cloudinary PDF URLs from your account.

## Cloudinary Setup

### Using Existing PDFs

This application expects PDF URLs stored in MongoDB. The URLs should:

1. Point directly to PDF files (must end with `.pdf` or serve `application/pdf` MIME type)
2. Be publicly accessible or use signed URLs
3. Come from Cloudinary or any CDN

Example Cloudinary URL format:
```
https://res.cloudinary.com/<cloud-name>/image/upload/v<version>/<folder>/<filename>.pdf
```

### For Stronger Security (Future Enhancement)

Consider implementing short-lived signed URLs using Cloudinary's SDK:

```typescript
// Example - not implemented in current version
import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const signedUrl = cloudinary.url('folder/document.pdf', {
  resource_type: 'raw',
  type: 'authenticated',
  sign_url: true,
  expires_at: Math.floor(Date.now() / 1000) + 3600 // 1 hour
});
```

## Project Structure

```
app/
├── api/
│   └── documents/
│       ├── route.ts           # GET /api/documents - List documents
│       └── [id]/
│           └── route.ts       # GET /api/documents/[id] - Get single document
├── documents/
│   └── page.tsx              # Document list page
├── preview/
│   └── [id]/
│       └── page.tsx          # PDF viewer page
├── layout.tsx                # Root layout
└── page.tsx                  # Home page (redirects to /documents)

components/
└── PdfViewer.tsx             # Client-side PDF viewer component

lib/
└── mongodb.ts                # MongoDB connection utility

models/
└── ProtectedDocument.ts      # Mongoose model
```

## Key Features Explained

### PDF Rendering

- **PDF.js Integration**: Uses `pdfjs-dist` to render PDFs directly in the browser
- **Worker Setup**: Configures PDF.js worker from CDN for performance
- **Canvas Rendering**: Renders each page on HTML5 canvas with high DPI support
- **Scale Calculation**: Computes optimal scale based on container dimensions (capped at 1.8x)
- **Persistent Scale**: Maintains same scale across all pages for consistent viewing

### Watermarking

Each PDF page displays a diagonal watermark with:
- User name (hardcoded: "Muhammad")
- Order ID from database
- "Do Not Share" text
- Current date (YYYY-MM-DD format)
- Semi-transparent red color (rgba(200, 50, 50, 0.18))
- 35-degree rotation
- Bold Georgia serif font at 60px

### Print Protection

Uses CSS `@media print` to hide all content and display a blocker message:
```css
@media print {
  body * {
    visibility: hidden !important;
  }
  body::before {
    content: 'Printing is disabled...';
    /* Full-screen centered message */
  }
}
```

### Access Control

- **User Filtering**: All documents filtered by `userId`
- **Authorization Check**: API validates userId matches before returning document data
- **Error Handling**: Returns 403 Forbidden if user doesn't own the document

### Page Persistence

- Stores current page number in `localStorage` per document
- Key format: `pdf-viewer-page-{documentId}`
- Restores page position when returning to document

## API Endpoints

### GET /api/documents

Returns list of documents for current user.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "title": "Order Document",
      "orderId": "ORD-20250123",
      "createdAt": "2025-01-23T10:30:00Z"
    }
  ]
}
```

### GET /api/documents/[id]

Returns single document with full details.

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "title": "Order Document",
    "cloudinaryUrl": "https://res.cloudinary.com/.../doc.pdf",
    "orderId": "ORD-20250123",
    "userId": "67a1b2c3d4e5f67890123457",
    "createdAt": "2025-01-23T10:30:00Z"
  }
}
```

**Error Responses:**
- `400`: Invalid document ID
- `403`: Unauthorized access
- `404`: Document not found
- `500`: Server error

## Styling

The application uses a warm, elegant color scheme:

- **Background**: `#f8f1e9` (cream/beige)
- **Header/Buttons**: `#5c4033` (dark brown)
- **Hover State**: `#8b5a2b` (medium brown)
- **Accent**: Various brown tones

## Testing

1. **Without MongoDB running**: Should see database connection errors
2. **With empty database**: Should see "No documents found" message
3. **With sample data**: Should display document list
4. **Click document**: Should navigate to viewer and render PDF
5. **Print attempt**: Should block with message
6. **Refresh page**: Should restore last viewed page

## Known Limitations

- No authentication system (userId is hardcoded)
- No PDF upload functionality
- No text layer or search functionality
- No zoom controls (fixed scale)
- No PDF download button
- No mobile-optimized controls

## Future Enhancements

- Implement proper authentication (JWT, sessions, etc.)
- Add PDF upload with Cloudinary integration
- Implement signed URLs for enhanced security
- Add zoom controls and text selection
- Mobile-responsive viewer controls
- Document sharing with time-limited access
- Audit log for document views
- Email notifications on document access

## Troubleshooting

### MongoDB Connection Error

```
Error: Failed to fetch documents
```

**Solution**: Ensure MongoDB is running and `MONGODB_URI` is correct.

### PDF Not Loading

```
Failed to load PDF
```

**Solutions**:
- Check that Cloudinary URL is valid and accessible
- Ensure URL ends with `.pdf` extension
- Verify CORS headers allow cross-origin requests
- Check browser console for detailed errors

### Watermark Not Appearing

- Check that `orderId` is present in database
- Verify canvas rendering is not blocked
- Ensure watermark color is visible (not too transparent)

### Page Not Persisting

- Check browser localStorage is enabled
- Verify document ID is valid
- Clear localStorage and try again: `localStorage.clear()`

## License

This project is for demonstration purposes.

## Support

For issues or questions, check the browser console for detailed error messages.
