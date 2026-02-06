# Installation & Setup Guide

Complete step-by-step guide to get the Secure PDF Viewer application running.

## Prerequisites

Before starting, ensure you have:

1. **Node.js 18+** installed ([Download here](https://nodejs.org/))
2. **MongoDB** installed locally OR a MongoDB Atlas account
3. **npm** or **yarn** package manager
4. **Cloudinary account** with PDF files uploaded (or use test URLs)

## Installation Steps

### 1. Install Dependencies

From the project root directory:

```bash
npm install
```

This will install:
- Next.js 14+
- TypeScript
- Mongoose (MongoDB ODM)
- pdfjs-dist (PDF rendering)
- Tailwind CSS
- Lucide React (icons)
- date-fns (date formatting)
- All other required packages

### 2. Set Up MongoDB

#### Option A: Local MongoDB

**macOS (Homebrew):**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Ubuntu/Debian:**
```bash
sudo apt-get install mongodb
sudo systemctl start mongodb
```

**Windows:**
Download from [MongoDB Download Center](https://www.mongodb.com/try/download/community)

#### Option B: MongoDB Atlas (Cloud)

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free account
3. Create a new cluster
4. Get your connection string (looks like `mongodb+srv://...`)
5. Whitelist your IP address
6. Create a database user

### 3. Configure Environment Variables

Create a `.env.local` file in the project root:

```env
# For local MongoDB
MONGODB_URI=mongodb://localhost:27017/pdf-viewer

# For MongoDB Atlas
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/pdf-viewer

# Base URL for API calls
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

**Important**: Never commit `.env.local` to version control!

### 4. Prepare PDF Documents

You need PDF files hosted on Cloudinary (or any accessible URL).

#### Option 1: Use Cloudinary

1. Sign up at [Cloudinary](https://cloudinary.com/)
2. Upload PDF files to your media library
3. Get the raw delivery URL (format: `https://res.cloudinary.com/<cloud-name>/image/upload/v<version>/<path>/<filename>.pdf`)
4. Ensure the URL is publicly accessible

#### Option 2: Use Test URLs

For testing, you can use public PDF URLs:
- `https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf`
- `https://pdfobject.com/pdf/sample.pdf`

### 5. Seed the Database

Run the seeding script to populate your database with sample documents:

```bash
npm run seed
```

This will:
- Connect to your MongoDB instance
- Clear existing test data
- Insert 4 sample documents
- Display confirmation

**Expected output:**
```
🔌 Connecting to MongoDB...
✅ Connected to MongoDB
🗑️  Clearing existing documents...
🌱 Seeding database with sample documents...
✅ Successfully inserted 4 documents

📄 Sample documents:
   1. Q1 2025 Financial Report (Order: ORD-20250123)
   2. Customer Service Agreement (Order: ORD-20250124)
   3. Product Catalog 2025 (Order: ORD-20250125)
   4. Annual Compliance Report (Order: ORD-20250126)
```

**Important**: Edit `scripts/seed-database.js` to replace the dummy PDF URLs with your actual Cloudinary URLs before running.

### 6. Start the Development Server

```bash
npm run dev
```

The application will start on [http://localhost:3000](http://localhost:3000)

### 7. Test the Application

1. **Navigate to the Documents Page**
   - Open your browser to `http://localhost:3000`
   - You'll be redirected to `/documents`
   - You should see a list of your seeded documents

2. **View a PDF**
   - Click on any document row or "View Document" button
   - The PDF viewer will load at `/preview/{documentId}`
   - You should see the PDF with a diagonal watermark

3. **Test Features**
   - Navigation: Use Previous/Next buttons to change pages
   - Persistence: Refresh the page - it should remember your current page
   - Print Protection: Try printing (Ctrl+P / Cmd+P) - should show blocker message
   - Responsive: Resize the window - PDF should adapt

## Verifying Your Setup

### Check MongoDB Connection

```bash
# Open MongoDB shell
mongosh

# Switch to the database
use pdf-viewer

# List documents
db.protecteddocuments.find().pretty()
```

You should see your seeded documents.

### Check Application Logs

In your terminal where `npm run dev` is running, you should see:
```
✓ Compiled successfully
✓ Ready on http://localhost:3000
```

If you see errors, check:
- MongoDB is running
- `.env.local` has correct connection string
- Port 3000 is not already in use

## Common Issues & Solutions

### Issue: "Failed to fetch documents"

**Cause**: MongoDB is not running or connection string is incorrect

**Solution**:
```bash
# Check if MongoDB is running
# macOS/Linux:
ps aux | grep mongo

# Start MongoDB if not running
brew services start mongodb-community  # macOS
sudo systemctl start mongodb           # Linux
```

### Issue: "Cannot connect to MongoDB"

**Cause**: Wrong connection string in `.env.local`

**Solution**:
- Verify `MONGODB_URI` is correct
- For local MongoDB: `mongodb://localhost:27017/pdf-viewer`
- For Atlas: Get connection string from Atlas dashboard

### Issue: "No documents found"

**Cause**: Database is empty

**Solution**:
```bash
npm run seed
```

### Issue: "PDF not loading" or "Failed to load PDF"

**Cause**: Invalid or inaccessible Cloudinary URL

**Solution**:
- Verify the PDF URL is accessible in your browser
- Check CORS settings on Cloudinary
- Ensure URL ends with `.pdf`
- Update `cloudinaryUrl` in database with valid URLs

### Issue: "Network error occurred"

**Cause**: API routes not accessible

**Solution**:
- Ensure development server is running (`npm run dev`)
- Check `NEXT_PUBLIC_BASE_URL` in `.env.local`
- Verify port 3000 is not blocked by firewall

### Issue: Build errors with TypeScript

**Cause**: Type checking failures

**Solution**:
```bash
# Check for TypeScript errors
npm run typecheck

# If errors persist, try clearing cache
rm -rf .next
npm run build
```

## Production Deployment

### Netlify Deployment

1. **Push to Git repository** (GitHub, GitLab, or Bitbucket)

2. **Connect to Netlify**
   - Go to [Netlify](https://app.netlify.com)
   - Click "New site from Git"
   - Select your repository

3. **Configure Build Settings**
   - Build command: `npm run build`
   - Publish directory: `.next`

4. **Set Environment Variables**
   - Go to Site Settings → Environment Variables
   - Add `MONGODB_URI` with your Atlas connection string
   - Add `NEXT_PUBLIC_BASE_URL` with your Netlify URL

5. **Deploy**
   - Click "Deploy site"
   - Wait for build to complete

### Vercel Deployment

```bash
npm install -g vercel
vercel

# Follow prompts
# Add environment variables when prompted
```

### Important for Production

1. **Use MongoDB Atlas** (not local MongoDB)
2. **Secure your connection string** (use environment variables)
3. **Enable Cloudinary security**:
   - Use signed URLs
   - Set access controls
   - Implement URL expiration
4. **Implement proper authentication** (replace hardcoded userId)
5. **Enable HTTPS** (handled automatically by Netlify/Vercel)
6. **Set up monitoring** and error tracking

## Next Steps

After successful installation:

1. **Replace dummy PDFs**: Update your database with real Cloudinary URLs
2. **Customize watermark**: Edit `components/PdfViewer.tsx` to change text or styling
3. **Add authentication**: Implement proper user auth to replace hardcoded userId
4. **Configure Cloudinary**: Set up signed URLs for enhanced security
5. **Test thoroughly**: Try different PDF files and browsers

## Getting Help

If you encounter issues:

1. Check the browser console (F12) for detailed error messages
2. Check the terminal logs where `npm run dev` is running
3. Verify all prerequisites are met
4. Review the main `README_PDF_VIEWER.md` for detailed documentation
5. Check MongoDB logs for connection issues

## Development Tips

- Use `npm run typecheck` to catch TypeScript errors before building
- Use `npm run lint` to check for code quality issues
- Clear browser cache if PDF viewer behaves unexpectedly
- Check localStorage for persistent page data
- Monitor MongoDB queries for performance issues

## Useful Commands

```bash
# Development
npm run dev              # Start dev server
npm run build           # Build for production
npm run start           # Start production server
npm run lint            # Run ESLint
npm run typecheck       # Check TypeScript types
npm run seed            # Seed database

# MongoDB
mongosh                 # Open MongoDB shell
mongosh --eval "db.dropDatabase()" pdf-viewer  # Reset database

# Testing
curl http://localhost:3000/api/documents  # Test API
```

Happy coding!
