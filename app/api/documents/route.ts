import { NextResponse } from 'next/server';
import supabase from '@/lib/supabase';

export async function GET() {
  try {
    const { data, error } = await supabase
      .from('testing')
      .select('id, title, orderId, created_at')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching documents from Supabase:', error);
      return NextResponse.json(
        {
          success: false,
          error: 'Failed to fetch documents. Please try again later.',
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: (data || []).map((doc) => ({
        _id: doc.id,
        title: doc.title,
        orderId: doc.orderId,
        createdAt: doc.created_at,
      })),
    });
  } catch (error) {
    console.error('Error fetching documents:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch documents. Please try again later.',
      },
      { status: 500 }
    );
  }
}
