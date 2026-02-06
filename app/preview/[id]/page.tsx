import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import dynamic from 'next/dynamic';
import { headers } from 'next/headers';

const PdfViewer = dynamic(() => import('@/components/PdfViewer'), { ssr: false });

interface DocumentData {
  _id: string;
  title: string;
  cloudinaryUrl: string;
  orderId: string;
  userId: string;
  createdAt: string;
}

interface DocumentResponse {
  success: boolean;
  data?: DocumentData;
  error?: string;
}

async function getDocument(id: string): Promise<DocumentResponse> {
  try {
    const headersList = headers();
    const host = headersList.get('host') || 'localhost:3000';
    const protocol = headersList.get('x-forwarded-proto') || 'http';
    const baseUrl = `${protocol}://${host}`;

    const res = await fetch(`${baseUrl}/api/documents/${id}`, {
      cache: 'no-store',
    });
    console.log('Fetch response status:', res);

    if (!res.ok) {
      const errorData = await res.json();
      return { success: false, error: errorData.error || 'Failed to fetch document' };
    }

    return await res.json();
  } catch (error) {
    console.error('Error:', error);
    return { success: false, error: 'Network error occurred' };
  }
}

export default async function PreviewPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const response = await getDocument(id);
  

  return (
    <div className="min-h-screen bg-[#f8f1e9]">
      <header className="bg-[#5c4033] text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-4">
            <Link
              href="/documents"
              className="flex items-center gap-2 px-4 py-2 bg-[#8b5a2b] hover:bg-[#a0724f] rounded-md transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              Back to Documents
            </Link>
            <div className="flex-1">
              <h1 className="text-3xl font-bold">
                {response.success && response.data ? response.data.title : 'Document Preview'}
              </h1>
              {response.success && response.data && (
                <p className="text-sm mt-1 text-[#f8f1e9]/80">
                  Order ID: {response.data.orderId}
                </p>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!response.success ? (
          <div className="bg-red-50 border border-red-200 rounded-lg p-8 text-center">
            <h2 className="text-2xl font-bold text-red-800 mb-2">
              {response.error?.includes('not found')
                ? 'Document Not Found'
                : response.error?.includes('access')
                ? 'Access Denied'
                : 'Error Loading Document'}
            </h2>
            <p className="text-red-600 mb-6">{response.error}</p>
            <Link
              href="/documents"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#5c4033] text-white rounded-md hover:bg-[#8b5a2b] transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              Return to Documents
            </Link>
          </div>
        ) : response.data ? (
          <div className="space-y-6">
            <PdfViewer
              cloudinaryUrl={response.data.cloudinaryUrl}
              orderId={response.data.orderId}
              userName="Muhammad"
              documentId={response.data._id}
            />
          </div>
        ) : null}
      </main>
    </div>
  );
}
