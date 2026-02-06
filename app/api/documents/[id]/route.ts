import { NextResponse } from 'next/server';
import supabase from '@/lib/supabase';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    const { data: document, error } = await supabase
      .from('testing')
      .select('id, title, cloudinary_url, orderId, userId, created_at')
      .eq('id', id)
      .single();

    if (error) {
      console.error('Error fetching document from Supabase:', error);
      return NextResponse.json(
        {
          success: false,
          error: 'Failed to fetch document. Please try again later.',
        },
        { status: 500 }
      );
    }

    if (!document) {
      return NextResponse.json(
        {
          success: false,
          error: 'Document not found.',
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        _id: document.id,
        title: document.title,
        cloudinaryUrl: document.cloudinary_url,
        orderId: document.orderId,
        userId: document.userId,
        createdAt: document.created_at,
      },
    });
  } catch (error) {
    console.error('Error fetching document:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch document. Please try again later.',
      },
      { status: 500 }
    );
  }
}
