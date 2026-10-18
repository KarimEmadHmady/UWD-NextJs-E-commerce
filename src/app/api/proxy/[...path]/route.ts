// src/app/api/proxy/[...path]/route.ts
import { NextRequest, NextResponse } from 'next/server';

const BACKEND_BASE = (process.env.NEXT_PUBLIC_API_URL || 'https://backend.roxy-shawerma.com/wp-json/api/v1').replace(/\/+$/, '');

async function handleProxy(req: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  try {
    const params = await context.params;
    const subPath = Array.isArray(params.path) ? params.path.join('/') : params.path;
    const search = req.nextUrl.search || '';
    const targetUrl = `${BACKEND_BASE}/${subPath}${search}`;

    const headers: Record<string, string> = {};
    req.headers.forEach((val, key) => {
      const lower = key.toLowerCase();
      // Skip host and connection headers so fetch can set them
      if (lower !== 'host' && lower !== 'connection' && lower !== 'content-length') {
        headers[key] = val;
      }
    });

    const isGetOrHead = req.method === 'GET' || req.method === 'HEAD';
    const body = isGetOrHead ? undefined : await req.text();

    console.log(`🔀 [Proxy] ${req.method} -> ${targetUrl}`);

    const backendRes = await fetch(targetUrl, {
      method: req.method,
      headers,
      body,
      // Keep credentials so Node forwards cookies
      credentials: 'include',
    });

    const resBody = await backendRes.text();
    if (subPath.includes('orders') || subPath.includes('order')) {
      console.log(`📦 [Proxy Orders Response]: status=${backendRes.status}`, resBody);
    }
    const responseHeaders = new Headers();

    // Copy backend response headers (content-type, etc.)
    backendRes.headers.forEach((val, key) => {
      const lower = key.toLowerCase();
      if (lower !== 'content-encoding' && lower !== 'content-length' && lower !== 'set-cookie') {
        responseHeaders.set(key, val);
      }
    });

    const res = new NextResponse(resBody, {
      status: backendRes.status,
      headers: responseHeaders,
    });

    // Forward Set-Cookie headers properly to the browser as first-party cookies
    const setCookieHeaders = (backendRes.headers as any).getSetCookie
      ? (backendRes.headers as any).getSetCookie()
      : [backendRes.headers.get('set-cookie')].filter(Boolean);

    if (Array.isArray(setCookieHeaders)) {
      setCookieHeaders.forEach((cookieStr: string) => {
        // Strip Domain attribute so cookie applies to current origin (e.g. localhost)
        const sanitized = cookieStr.replace(/;\s*Domain=[^;]+/gi, '');
        res.headers.append('Set-Cookie', sanitized);
      });
    }

    return res;
  } catch (error: any) {
    console.error('❌ [Proxy] Error:', error);
    return NextResponse.json(
      { success: false, message: error?.message || 'Proxy Error' },
      { status: 500 }
    );
  }
}

export const GET = handleProxy;
export const POST = handleProxy;
export const PUT = handleProxy;
export const DELETE = handleProxy;
export const PATCH = handleProxy;
