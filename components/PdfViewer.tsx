'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import type { PDFDocumentProxy, PDFPageProxy, RenderTask } from 'pdfjs-dist/types/src/pdf';

interface PdfViewerProps {
  cloudinaryUrl: string;
  orderId: string;
  userName?: string;
  documentId: string;
}

export default function PdfViewer({
  cloudinaryUrl,
  orderId,
  userName = 'Muhammad',
  documentId,
}: PdfViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [pdfDoc, setPdfDoc] = useState<PDFDocumentProxy | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [scale, setScale] = useState(1);

  const baseScaleRef = useRef(1);
  const renderTaskRef = useRef<RenderTask | null>(null);
  const pdfjsRef = useRef<any>(null);

  const STORAGE_KEY = `pdf-viewer-page-${documentId}`;

  useEffect(() => {
    const savedPage = localStorage.getItem(STORAGE_KEY);
    if (savedPage) {
      const pageNum = parseInt(savedPage, 10);
      if (pageNum > 0) {
        setCurrentPage(pageNum);
      }
    }
  }, [STORAGE_KEY]);

  useEffect(() => {
    if (currentPage > 0 && totalPages > 0) {
      localStorage.setItem(STORAGE_KEY, currentPage.toString());
    }
  }, [currentPage, totalPages, STORAGE_KEY]);
console.log('PdfViewer rendered with URL:', cloudinaryUrl);
  useEffect(() => {
    let isMounted = true;

    async function loadPdf() {
      try {
        setLoading(true);
        setError(null);
        if (!pdfjsRef.current) {
          const pdfjsModule = await import(
            /* webpackIgnore: true */ 'https://cdn.jsdelivr.net/npm/pdfjs-dist@5.4.624/legacy/build/pdf.min.mjs' as any
          );
          const pdfjsLib = (pdfjsModule as any).default ?? pdfjsModule;
          pdfjsLib.GlobalWorkerOptions.workerSrc =
            'https://cdn.jsdelivr.net/npm/pdfjs-dist@5.4.624/legacy/build/pdf.worker.min.mjs';
          pdfjsRef.current = pdfjsLib;
        }

        const loadingTask = pdfjsRef.current.getDocument(cloudinaryUrl);
        const pdf = await loadingTask.promise;
        console.log('PDF loaded with', pdf);

        if (!isMounted) return;

        setPdfDoc(pdf);
        setTotalPages(pdf.numPages);
        setLoading(false);
      } catch (err) {
        console.error('Error loading PDF:', err);
        if (isMounted) {
          setError('Failed to load PDF. Please check the document URL or try again later.');
          setLoading(false);
        }
      }
    }

    loadPdf();

    return () => {
      isMounted = false;
      if (renderTaskRef.current) {
        renderTaskRef.current.cancel();
      }
    };
  }, [cloudinaryUrl]);

  const calculateBaseScale = (page: PDFPageProxy) => {
    if (!containerRef.current) return 1;

    const viewport = page.getViewport({ scale: 1 });
    const containerWidth = containerRef.current.clientWidth;
    const containerHeight = Math.min(window.innerHeight * 0.85, 800);

    const scaleWidth = (containerWidth - 40) / viewport.width;
    const scaleHeight = (containerHeight - 40) / viewport.height;

    const calculatedScale = Math.min(scaleWidth, scaleHeight, 1.8);

    return calculatedScale;
  };

  const renderPage = async (pageNumber: number) => {
    if (!pdfDoc || !canvasRef.current) return;

    if (renderTaskRef.current) {
      renderTaskRef.current.cancel();
      renderTaskRef.current = null;
    }

    try {
      const page = await pdfDoc.getPage(pageNumber);

      if (baseScaleRef.current === 1 && pageNumber === 1) {
        const calculatedScale = calculateBaseScale(page);
        baseScaleRef.current = calculatedScale;
        setScale(calculatedScale);
      }

      const currentScale = baseScaleRef.current;
      const viewport = page.getViewport({ scale: currentScale });

      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');
      if (!context) return;

      const dpr = window.devicePixelRatio || 1;
      const scaleFactor = dpr * 1.75;

      canvas.width = viewport.width * scaleFactor;
      canvas.height = viewport.height * scaleFactor;
      canvas.style.width = `${viewport.width}px`;
      canvas.style.height = `${viewport.height}px`;

      context.scale(scaleFactor, scaleFactor);

      const renderContext = {
        canvasContext: context,
        viewport: viewport,
      } as any;

      renderTaskRef.current = page.render(renderContext);
      await renderTaskRef.current.promise;
      renderTaskRef.current = null;

      drawWatermark(context, viewport, orderId, userName);
    } catch (err: any) {
      if (err?.name !== 'RenderingCancelledException') {
        console.error('Error rendering page:', err);
      }
    }
  };

  const drawWatermark = (
    context: CanvasRenderingContext2D,
    viewport: any,
    orderId: string,
    userName: string
  ) => {
    const today = new Date();
    const dateStr = today.toISOString().split('T')[0];
    const watermarkText = `${userName} • Order #${orderId} • Do Not Share • ${dateStr}`;

    context.save();

    context.translate(viewport.width / 2, viewport.height / 2);
    context.rotate((-35 * Math.PI) / 180);

    context.font = 'bold 60px Georgia, serif';
    context.fillStyle = 'rgba(200, 50, 50, 0.18)';
    context.textAlign = 'center';
    context.textBaseline = 'middle';

    context.fillText(watermarkText, 0, 0);

    context.restore();
  };

  useEffect(() => {
    if (pdfDoc && currentPage > 0 && currentPage <= totalPages) {
      renderPage(currentPage);
    }
  }, [pdfDoc, currentPage, totalPages]);

  useEffect(() => {
    const handleResize = () => {
      if (pdfDoc && currentPage > 0) {
        pdfDoc.getPage(1).then((page) => {
          const newScale = calculateBaseScale(page);
          baseScaleRef.current = newScale;
          setScale(newScale);
          renderPage(currentPage);
        });
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [pdfDoc, currentPage]);

  const goToPreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const goToNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[600px] bg-white rounded-lg border border-[#5c4033]/20">
        <Loader2 className="w-12 h-12 text-[#5c4033] animate-spin" />
        <p className="mt-4 text-[#8b5a2b] font-medium">Loading document...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-[600px] bg-red-50 rounded-lg border border-red-200">
        <p className="text-red-800 font-medium text-center px-4">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 px-6 py-2 bg-[#5c4033] text-white rounded-md hover:bg-[#8b5a2b] transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div
        ref={containerRef}
        className="bg-white rounded-lg shadow-lg border border-[#5c4033]/20 p-4 flex flex-col items-center"
      >
        <div className="w-full mb-4 flex items-center justify-between bg-[#f8f1e9] rounded-md p-3">
          <button
            onClick={goToPreviousPage}
            disabled={currentPage <= 1}
            className="flex items-center gap-2 px-4 py-2 bg-[#5c4033] text-white rounded-md hover:bg-[#8b5a2b] transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-[#5c4033]"
          >
            <ChevronLeft className="w-5 h-5" />
            Previous
          </button>

          <div className="text-[#5c4033] font-semibold">
            Page {currentPage} / {totalPages}
          </div>

          <button
            onClick={goToNextPage}
            disabled={currentPage >= totalPages}
            className="flex items-center gap-2 px-4 py-2 bg-[#5c4033] text-white rounded-md hover:bg-[#8b5a2b] transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-[#5c4033]"
          >
            Next
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        <div className="w-full flex justify-center overflow-auto">
          <canvas
            ref={canvasRef}
            className="max-w-full shadow-md border border-[#5c4033]/10"
          />
        </div>
      </div>

      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          body::before {
            content: 'Printing is disabled for this content. Please read online only.' !important;
            position: fixed !important;
            top: 50% !important;
            left: 50% !important;
            transform: translate(-50%, -50%) !important;
            font-size: 24px !important;
            font-weight: bold !important;
            color: #5c4033 !important;
            text-align: center !important;
            visibility: visible !important;
            z-index: 9999 !important;
            width: 100% !important;
            padding: 40px !important;
          }
        }
      `}</style>
    </div>
  );
}
