import type { NextRequest } from 'next/server';
import { forwardToBackend } from '@/lib/api/bff-proxy';

interface RouteContext {
  params: Promise<{ path: string[] }>;
}

async function handleRequest(request: NextRequest, context: RouteContext): Promise<Response> {
  const { path } = await context.params;
  return forwardToBackend(request, path);
}

export async function GET(request: NextRequest, context: RouteContext): Promise<Response> {
  return handleRequest(request, context);
}

export async function POST(request: NextRequest, context: RouteContext): Promise<Response> {
  return handleRequest(request, context);
}

export async function PUT(request: NextRequest, context: RouteContext): Promise<Response> {
  return handleRequest(request, context);
}

export async function PATCH(request: NextRequest, context: RouteContext): Promise<Response> {
  return handleRequest(request, context);
}

export async function DELETE(request: NextRequest, context: RouteContext): Promise<Response> {
  return handleRequest(request, context);
}
