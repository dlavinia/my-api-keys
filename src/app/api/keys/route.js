import { NextResponse } from 'next/server';
import { supabase } from '../../../../lib/supabase';

// GET - Retrieve all API keys
export async function GET() {
  try {
    const { data, error } = await supabase
      .from('api_keys')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Supabase error:', error);
      return NextResponse.json(
        { error: 'Failed to fetch API keys' },
        { status: 500 }
      );
    }

    // Transform the data to match frontend expectations
    const apiKeys = data.map(key => ({
      id: key.id,
      name: key.name,
      key: key.key,
      description: key.description || '',
      type: key.type,
      usage: key.usage || 0,
      createdAt: key.created_at,
    }));

    return NextResponse.json({ apiKeys });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}

// POST - Create a new API key
export async function POST(request) {
  try {
    const body = await request.json();
    const { name, description, type } = body;

    if (!name) {
      return NextResponse.json(
        { error: 'Name is required' },
        { status: 400 }
      );
    }

    const keyType = type || 'prod';
    const prefix = keyType === 'dev' ? 'tvly-dev' : keyType === 'test' ? 'tvly-test' : 'tvly-prod';

    // Generate a unique API key
    const generatedKey = `${prefix}-${Math.random().toString(36).substring(2, 15)}${Math.random().toString(36).substring(2, 15)}`;

    // Insert into Supabase
    const { data, error } = await supabase
      .from('api_keys')
      .insert([
        {
          name,
          key: generatedKey,
          description: description || '',
          type: keyType,
          usage: 0,
        }
      ])
      .select()
      .single();

    if (error) {
      console.error('Supabase error:', error);
      return NextResponse.json(
        { error: 'Failed to create API key' },
        { status: 500 }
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

    return NextResponse.json({ apiKey }, { status: 201 });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { error: 'Invalid request body' },
      { status: 400 }
    );
  }
}
