import { NextResponse } from 'next/server';
import { supabase } from '../../../../../lib/supabase';

// GET - Retrieve a specific API key
export async function GET(request, { params }) {
  try {
    const { id } = await params;

    const { data, error } = await supabase
      .from('api_keys')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      console.error('Supabase error:', error);
      return NextResponse.json(
        { error: 'API key not found' },
        { status: 404 }
      );
    }

    // Transform the data to match frontend expectations
    const apiKey = {
      id: data.id,
      name: data.name,
      key: data.key,
      description: data.description || '',
      type: data.type,
      usage: data.usage || 0,
      createdAt: data.created_at,
    };

    return NextResponse.json({ apiKey });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}

// PUT - Update an API key
export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { name, description, type } = body;

    if (!name) {
      return NextResponse.json(
        { error: 'Name is required' },
        { status: 400 }
      );
    }

    // Update in Supabase
    const { data, error } = await supabase
      .from('api_keys')
      .update({
        name,
        description: description || '',
        type: type || 'prod',
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Supabase error:', error);
      return NextResponse.json(
        { error: 'API key not found or failed to update' },
        { status: 404 }
      );
    }

    // Transform the data to match frontend expectations
    const apiKey = {
      id: data.id,
      name: data.name,
      key: data.key,
      description: data.description || '',
      type: data.type,
      usage: data.usage || 0,
      createdAt: data.created_at,
    };

    return NextResponse.json({ apiKey });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { error: 'Invalid request body' },
      { status: 400 }
    );
  }
}

// DELETE - Remove an API key
export async function DELETE(request, { params }) {
  try {
    const { id } = await params;

    const { data, error } = await supabase
      .from('api_keys')
      .delete()
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Supabase error:', error);
      return NextResponse.json(
        { error: 'API key not found or failed to delete' },
        { status: 404 }
      );
    }

    // Transform the data to match frontend expectations
    const apiKey = {
      id: data.id,
      name: data.name,
      key: data.key,
      description: data.description || '',
      type: data.type,
      usage: data.usage || 0,
      createdAt: data.created_at,
    };

    return NextResponse.json({ apiKey });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}
