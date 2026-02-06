'use client';

import React from 'react';
import Link from 'next/link';
import { formatDistance } from 'date-fns';
import { useRouter } from 'next/navigation';

interface Document {
  _id: string;
  title: string;
  orderId: string;
  createdAt: string;
}

interface DocumentsResponse {
  success: boolean;
  data?: Document[];
  error?: string;
  usingMockData?: boolean;
}

async function getDocuments(): Promise<DocumentsResponse> {
  try {
    // Use relative URL to work on any port
    const res = await fetch('/api/documents', {
      cache: 'no-store',
    });
    // console.log('Fetch response status:', res.body);

    if (!res.ok) {
      return { success: false, error: 'Failed to fetch documents' };
    }

    return await res.json();
  } catch (error) {
    console.error('Error:', error);
    return { success: false, error: 'Network error occurred' };
  }
}

function DocumentTable({ documents, router }: { documents: Document[]; router: ReturnType<typeof useRouter> }) {
  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden border border-[#5c4033]/10">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-[#5c4033]/10">
          <thead className="bg-[#5c4033] text-white">
            <tr>
              <th
                scope="col"
                className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider"
              >
                Title
              </th>
              <th
                scope="col"
                className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider"
              >
                Order ID
              </th>
              <th
                scope="col"
                className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider"
              >
                Created Date
              </th>
              <th
                scope="col"
                className="px-6 py-4 text-right text-sm font-semibold uppercase tracking-wider"
              >
                Action
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-[#5c4033]/10">
            {documents.map((doc) => (
              <tr
                key={doc._id}
                className="hover:bg-[#f8f1e9] transition-colors cursor-pointer"
                onClick={() => router.push(`/preview/${doc._id}`)}
              >
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-[#5c4033]">
                    {doc.title}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-[#8b5a2b] font-mono">
                    {doc.orderId}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-[#8b5a2b]">
                    {formatDistance(new Date(doc.createdAt), new Date(), {
                      addSuffix: true,
                    })}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                  <Link
                    href={`/preview/${doc._id}`}
                    className="inline-flex items-center px-4 py-2 bg-[#5c4033] text-white rounded-md hover:bg-[#8b5a2b] transition-colors font-medium"
                    onClick={(e) => e.stopPropagation()}
                  >
                    View Document
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function DocumentsPage() {
  const router = useRouter();
  const [response, setResponse] = React.useState<DocumentsResponse>({ success: false });
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    getDocuments().then((data) => {
      setResponse(data);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8f1e9] flex items-center justify-center">
        <p className="text-[#5c4033]">Loading documents...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8f1e9]">
      <header className="bg-[#5c4033] text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-3xl font-bold">Protected Documents</h1>
          <p className="text-sm mt-1 text-[#f8f1e9]/80">
            View and manage your secure documents
          </p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!response.success ? (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <p className="text-red-800 font-medium">
              {response.error || 'Failed to load documents'}
            </p>
            <p className="text-red-600 text-sm mt-2">
              Please refresh the page or try again later.
            </p>
          </div>
        ) : response.data && response.data.length === 0 ? (
          <div className="bg-white border border-[#5c4033]/20 rounded-lg p-12 text-center">
            <p className="text-[#5c4033] text-lg font-medium">
              No documents found
            </p>
            <p className="text-[#8b5a2b] text-sm mt-2">
              You don't have any protected documents yet.
            </p>
          </div>
        ) : (
          <>
            {response.usingMockData && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                <p className="text-blue-800 text-sm">
                  📝 Using sample data for demonstration. Connect to MongoDB to see real documents.
                </p>
              </div>
            )}
            <DocumentTable documents={response.data || []} router={router} />
          </>
        )}
      </main>
    </div>
  );
}
