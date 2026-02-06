# Project Structure & File Guide

Quick reference for understanding the codebase organization and key file purposes.

## Directory Structure

```
├── app/                          # Next.js App Router directory
│   ├── api/                      # API routes
│   │   └── documents/
│   │       ├── route.ts          # GET /api/documents - List all user documents
│   │       └── [id]/
│   │           └── route.ts      # GET /api/documents/[id] - Get single document
│   ├── documents/
│   │   └── page.tsx              # Document list page (server component)
│   ├── preview/
│   │   └── [id]/
│   │       └── page.tsx          # PDF viewer page (server component)
│   ├── layout.tsx                # Root layout with metadata
│   ├── page.tsx                  # Home page (redirects to /documents)
│   └── globals.css               # Global styles and Tailwind directives
│
├── components/
│   ├── PdfViewer.tsx             # Client-side PDF viewer with watermarking
│   └── ui/                       # shadcn/ui components (pre-installed)
│
├── lib/
│   ├── mongodb.ts                # MongoDB connection utility with caching
│   └── utils.ts                  # Utility functions (cn helper)
│
├── models/
│   └── ProtectedDocument.ts     # Mongoose schema and model
│
├── scripts/
│   └── seed-database.js          # Database seeding script
│
├── .env.local                    # Environment variables (local development)
├── .env.example                  # Environment variables template
├── next.config.js                # Next.js configuration
├── tailwind.config.ts            # Tailwind CSS configuration
├── tsconfig.json                 # TypeScript configuration
├── package.json                  # Dependencies and scripts
├── README_PDF_VIEWER.md          # Main documentation
├── INSTALLATION.md               # Installation guide
└── PROJECT_STRUCTURE.md          # This file
```

## Key Files Explained

### Core Application Files

#### `app/documents/page.tsx`
**Purpose**: Server-rendered document list page

**Features**:
- Fetches documents from `/api/documents`
- Displays table with title, order ID, and creation date
- Handles loading and error states
- Clickable rows navigate to PDF viewer
- Uses warm brown color scheme

**Key Code**:
```typescript
async function getDocuments(): Promise<DocumentsResponse> {
  const res = await fetch(`${baseUrl}/api/documents`, { cache: 'no-store' });
  return await res.json();
}
```

#### `app/preview/[id]/page.tsx`
**Purpose**: Server-rendered PDF preview page

**Features**:
- Fetches single document by ID
- Validates user access (userId check)
- Passes data to PdfViewer component
- Shows error messages for 404/403
- Back button to document list

**Key Code**:
```typescript
async function getDocument(id: string): Promise<DocumentResponse> {
  const res = await fetch(`${baseUrl}/api/documents/${id}`, { cache: 'no-store' });
  return await res.json();
}
```

#### `components/PdfViewer.tsx`
**Purpose**: Client-side PDF rendering component with all viewer logic

**Features**:
- PDF.js integration for rendering
- Canvas-based page rendering
- High-DPI support (devicePixelRatio)
- Dynamic watermarking on each page
- Previous/Next navigation
- Page persistence in localStorage
- Window resize handling
- Print protection CSS
- Loading and error states

**Key Functions**:
```typescript
// Main rendering function
const renderPage = async (pageNumber: number) => { ... }

// Watermark drawing
const drawWatermark = (context, viewport, orderId, userName) => { ... }

// Scale calculation for responsive layout
const calculateBaseScale = (page) => { ... }
```

**Important Props**:
- `cloudinaryUrl`: PDF file URL from Cloudinary
- `orderId`: For watermark display
- `userName`: For watermark (default: "Muhammad")
- `documentId`: For localStorage key

#### `lib/mongodb.ts`
**Purpose**: MongoDB connection manager with caching

**Features**:
- Singleton pattern for connection reuse
- Global caching to prevent multiple connections
- Error handling
- Works with both local MongoDB and Atlas

**Key Code**:
```typescript
let cached = global.mongoose || { conn: null, promise: null };

async function connectDB(): Promise<typeof mongoose> {
  if (cached.conn) return cached.conn;
  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI, opts);
  }
  cached.conn = await cached.promise;
  return cached.conn;
}
```

#### `models/ProtectedDocument.ts`
**Purpose**: Mongoose schema and model definition

**Schema Fields**:
- `title` (String, required): Document title
- `cloudinaryUrl` (String, required): PDF file URL
- `userId` (String, required, indexed): Owner user ID
- `orderId` (String, required): Order reference
- `createdAt` (Date, auto): Timestamp

**Indexes**:
- `userId`: For fast user-based queries
- `userId + createdAt`: Compound index for sorted lists

### API Routes

#### `app/api/documents/route.ts`
**Endpoint**: `GET /api/documents`

**Purpose**: Return all documents for current user

**Logic**:
1. Connect to MongoDB
2. Query documents by userId (hardcoded)
3. Sort by createdAt descending
4. Return filtered fields (_id, title, orderId, createdAt)

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f...",
      "title": "Document Title",
      "orderId": "ORD-12345",
      "createdAt": "2025-01-23T10:30:00Z"
    }
  ]
}
```

#### `app/api/documents/[id]/route.ts`
**Endpoint**: `GET /api/documents/[id]`

**Purpose**: Return single document with access control

**Logic**:
1. Validate ObjectId format
2. Connect to MongoDB
3. Find document by _id
4. Check userId matches (403 if not)
5. Return full document including cloudinaryUrl

**Security**:
- Validates document exists (404)
- Checks ownership (403)
- Returns 500 on errors

### Configuration Files

#### `next.config.js`
- Disables ESLint during builds
- Unoptimized images for static export
- Configured for Netlify plugin

#### `tailwind.config.ts`
- Custom color scheme variables
- Animation configurations
- Responsive breakpoints
- shadcn/ui integration

#### `tsconfig.json`
- TypeScript compiler options
- Path aliases (`@/*`)
- Strict mode enabled
- Next.js plugin integration

### Utility Files

#### `scripts/seed-database.js`
**Purpose**: Populate database with sample documents

**Usage**: `npm run seed`

**What it does**:
1. Connects to MongoDB
2. Deletes existing test documents
3. Inserts 4 sample documents
4. Displays confirmation

**Customization**: Edit the `sampleDocuments` array to add your own test data.

## Data Flow

### Document List Flow

```
User visits /documents
    ↓
page.tsx (Server Component)
    ↓
getDocuments() - fetch API
    ↓
GET /api/documents
    ↓
connectDB() + ProtectedDocument.find()
    ↓
Filter by userId, sort by date
    ↓
Return document list
    ↓
Render table with clickable rows
```

### PDF Viewer Flow

```
User clicks document
    ↓
Navigate to /preview/[id]
    ↓
page.tsx (Server Component)
    ↓
getDocument(id) - fetch API
    ↓
GET /api/documents/[id]
    ↓
connectDB() + ProtectedDocument.findById()
    ↓
Validate userId matches
    ↓
Return document with cloudinaryUrl
    ↓
Pass to PdfViewer component
    ↓
PdfViewer loads PDF from cloudinaryUrl
    ↓
Render page-by-page with watermark
    ↓
User navigates with Previous/Next
    ↓
Page number saved to localStorage
```

## Important Constants

### Hardcoded Values

```typescript
// User ID for filtering (prototype only)
const HARDCODED_USER_ID = '67a1b2c3d4e5f67890123457';

// Watermark user name
const userName = 'Muhammad';

// PDF.js worker URL
pdfjsLib.GlobalWorkerOptions.workerSrc =
  `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

// Max scale for PDF rendering
const MAX_SCALE = 1.8;

// High-DPI scaling factor
const scaleFactor = dpr * 1.75;
```

### Environment Variables

```env
# MongoDB connection string
MONGODB_URI=mongodb://localhost:27017/pdf-viewer

# API base URL
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

## Color Scheme

```typescript
// Tailwind custom colors used throughout
{
  background: '#f8f1e9',      // Warm cream/beige
  header: '#5c4033',          // Dark brown
  hover: '#8b5a2b',           // Medium brown
  accent: '#a0724f',          // Light brown
}
```

## localStorage Keys

```typescript
// Page persistence per document
`pdf-viewer-page-${documentId}`  // Value: "3" (current page number)
```

## Database Collections

```
pdf-viewer
  └── protecteddocuments
        ├── _id: ObjectId
        ├── title: String
        ├── cloudinaryUrl: String
        ├── userId: String (indexed)
        ├── orderId: String
        ├── createdAt: Date
        └── updatedAt: Date
```

## NPM Scripts

```json
{
  "dev": "next dev",           // Start development server
  "build": "next build",       // Build for production
  "start": "next start",       // Start production server
  "lint": "next lint",         // Run ESLint
  "typecheck": "tsc --noEmit", // Check TypeScript types
  "seed": "node scripts/seed-database.js"  // Populate database
}
```

## Key Dependencies

```json
{
  "next": "13.5.1",              // React framework
  "react": "18.2.0",             // UI library
  "mongoose": "^9.1.5",          // MongoDB ODM
  "pdfjs-dist": "^5.4.624",      // PDF rendering
  "tailwindcss": "3.3.3",        // Utility-first CSS
  "typescript": "5.2.2",         // Type checking
  "lucide-react": "^0.446.0",    // Icons
  "date-fns": "^3.6.0"           // Date formatting
}
```

## Development Workflow

1. **Start MongoDB**: `mongod` or Atlas connection
2. **Seed data**: `npm run seed`
3. **Start dev server**: `npm run dev`
4. **Make changes**: Edit files, hot reload active
5. **Type check**: `npm run typecheck`
6. **Build**: `npm run build`
7. **Deploy**: Push to Git, auto-deploy via Netlify

## Testing Checklist

- [ ] Documents page loads and displays list
- [ ] Clicking document navigates to viewer
- [ ] PDF renders with visible watermark
- [ ] Previous/Next buttons work
- [ ] Page number persists after refresh
- [ ] Print protection blocks printing
- [ ] Responsive design works on mobile
- [ ] Error messages display properly
- [ ] 404/403 errors handled correctly
- [ ] MongoDB connection is stable

## Security Considerations

### Current Implementation
- Hardcoded userId (prototype only)
- Public Cloudinary URLs
- Client-side rendering (PDF data exposed)
- Basic access control in API

### Production Recommendations
1. Implement proper authentication (JWT, NextAuth.js, etc.)
2. Use Cloudinary signed URLs with expiration
3. Add rate limiting on API routes
4. Implement audit logging
5. Add CSRF protection
6. Validate all inputs
7. Use environment-specific configs
8. Enable HTTPS only
9. Add security headers
10. Implement proper error handling without exposing internals

## Extension Points

Want to extend the application? Here are the key areas:

1. **Authentication**: Replace hardcoded userId in API routes
2. **Upload**: Add file upload to Cloudinary in document creation flow
3. **Permissions**: Add role-based access control
4. **Sharing**: Implement document sharing with time-limited tokens
5. **Search**: Add full-text search across documents
6. **Audit**: Log all document access attempts
7. **Notifications**: Email alerts on document access
8. **Mobile**: Create mobile-optimized viewer
9. **Annotations**: Add PDF annotation capabilities
10. **Download**: Controlled download with watermarked PDFs

## Quick Reference

### Adding a New Document
```javascript
// In MongoDB shell or via API
db.protecteddocuments.insertOne({
  title: "New Document",
  cloudinaryUrl: "https://res.cloudinary.com/.../file.pdf",
  userId: "67a1b2c3d4e5f67890123457",
  orderId: "ORD-12345",
  createdAt: new Date()
});
```

### Customizing Watermark
Edit `components/PdfViewer.tsx`, function `drawWatermark()`:
```typescript
const watermarkText = `${userName} • Order #${orderId} • Custom Text • ${dateStr}`;
context.font = 'bold 60px Georgia, serif';
context.fillStyle = 'rgba(200, 50, 50, 0.18)';
context.rotate((-35 * Math.PI) / 180);
```

### Changing Colors
Edit `tailwind.config.ts` or use inline Tailwind classes:
```typescript
className="bg-[#custom-color] hover:bg-[#hover-color]"
```

---

This structure provides a scalable foundation for building a production-ready PDF viewer application. All components are modular and can be extended or replaced as needed.
