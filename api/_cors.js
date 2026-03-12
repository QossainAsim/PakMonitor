// /api/_cors.js — CORS headers helper for PakMonitor
// Restricts API access to the PakMonitor domain only
// Allows localhost in development

const ALLOWED_ORIGINS = [
    'https://pakmonitor.vercel.app',
    'https://www.pakmonitor.vercel.app',
];

// In development, also allow localhost
const DEV_ORIGINS = [
    'http://localhost:5173',
    'http://localhost:3000',
    'http://127.0.0.1:5173',
];

/**
 * Check if an origin is allowed
 * @param {string} origin
 * @returns {boolean}
 */
function isAllowedOrigin(origin) {
    if (!origin) return false;
    if (ALLOWED_ORIGINS.includes(origin)) return true;
    if (process.env.NODE_ENV !== 'production' || process.env.VERCEL_ENV === 'development') {
        return DEV_ORIGINS.includes(origin);
    }
    return false;
}

/**
 * Get CORS headers for a request
 * @param {Request} req - Incoming request (to read Origin header)
 * @returns {Object} CORS headers object
 */
export function corsHeaders(req) {
    const origin = req?.headers?.get?.('origin')
        || req?.headers?.origin
        || '';

    const allowedOrigin = isAllowedOrigin(origin) ? origin : ALLOWED_ORIGINS[0];

    return {
        'Access-Control-Allow-Origin': allowedOrigin,
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
        'Access-Control-Max-Age': '86400',
    };
}

/**
 * Handle CORS preflight (OPTIONS) request
 * Returns a 204 response with CORS headers if OPTIONS request
 * @param {Request} req
 * @returns {Response|null} Response for OPTIONS, or null to continue
 */
export function handleCors(req) {
    const method = req.method || req?.headers?.method;
    if (method === 'OPTIONS') {
        return new Response(null, {
            status: 204,
            headers: corsHeaders(req),
        });
    }
    return null;
}
