// /api/_security.js — Combined security wrapper for PakMonitor
// Wraps any API handler with: CORS + Rate Limiting + Security Headers + Input Validation
// Usage: export default withSecurity(handler, { category: 'news' })

import { corsHeaders, handleCors } from './_cors.js';
import { checkRateLimit, rateLimitHeaders } from './_ratelimit.js';

// ─── Security Headers (applied to ALL responses) ───
const SECURITY_HEADERS = {
    'X-Frame-Options': 'DENY',
    'X-Content-Type-Options': 'nosniff',
    'X-XSS-Protection': '1; mode=block',
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
    'Referrer-Policy': 'no-referrer',
};

// ─── Input Validation Whitelists ───
const WHITELISTS = {
    city: [
        'islamabad', 'lahore', 'karachi', 'peshawar',
        'quetta', 'multan', 'faisalabad', 'gwadar', 'pattoki',
    ],
    mode: ['pakistan', 'security', 'economy', 'climate'],
    lang: ['en', 'ur'],
};

/**
 * Validate a parameter against its whitelist
 * @param {string} param - Parameter name (city, mode, lang)
 * @param {string} value - Parameter value to validate
 * @returns {{ valid: boolean, error?: string }}
 */
export function validateParam(param, value) {
    if (!value) return { valid: true }; // Optional params are OK if missing
    const whitelist = WHITELISTS[param];
    if (!whitelist) return { valid: true }; // Unknown param, no validation needed
    const normalized = value.toLowerCase().trim();
    if (whitelist.includes(normalized)) {
        return { valid: true };
    }
    return {
        valid: false,
        error: `Invalid ${param}: "${value}". Allowed: ${whitelist.join(', ')}`,
    };
}

/**
 * Build combined headers (CORS + Security + Rate Limit)
 * @param {Request} req
 * @param {Object} rlResult - Rate limit result
 * @returns {Object} Combined headers
 */
function buildHeaders(req, rlResult) {
    return {
        ...corsHeaders(req),
        ...SECURITY_HEADERS,
        ...(rlResult ? rateLimitHeaders(rlResult) : {}),
        'Content-Type': 'application/json',
    };
}

/**
 * Create a JSON error response
 * @param {string} message
 * @param {number} status
 * @param {Object} headers
 * @returns {Response}
 */
function errorResponse(message, status, headers) {
    return new Response(
        JSON.stringify({ error: message, timestamp: new Date().toISOString() }),
        { status, headers }
    );
}

/**
 * Wrap an API handler with full security stack
 * @param {Function} handler - async (req) => Response
 * @param {Object} options
 * @param {string} options.category - Rate limit category (news, llm, weather, economy, security, border)
 * @param {string[]} [options.validateParams] - Parameter names to validate (city, mode, lang)
 * @param {string[]} [options.methods] - Allowed HTTP methods (default: ['GET'])
 * @returns {Function} Wrapped handler
 */
export function withSecurity(handler, options = {}) {
    const {
        category = 'news',
        validateParams = [],
        methods = ['GET'],
    } = options;

    return async function securedHandler(req) {
        try {
            // 1. Handle CORS preflight
            const corsResponse = handleCors(req);
            if (corsResponse) return corsResponse;

            // 2. Check HTTP method
            if (!methods.includes(req.method)) {
                return errorResponse(
                    `Method ${req.method} not allowed`,
                    405,
                    buildHeaders(req, null)
                );
            }

            // 3. Rate limiting
            const rlResult = await checkRateLimit(req, category);
            const headers = buildHeaders(req, rlResult);

            if (!rlResult.success) {
                return errorResponse('Rate limit exceeded. Try again later.', 429, headers);
            }

            // 4. Input validation
            const url = new URL(req.url, 'http://localhost');
            for (const param of validateParams) {
                const value = url.searchParams.get(param);
                const validation = validateParam(param, value);
                if (!validation.valid) {
                    return errorResponse(validation.error, 400, headers);
                }
            }

            // 5. Execute handler
            const response = await handler(req);

            // 6. Add security headers to response
            const newHeaders = new Headers(response.headers);
            for (const [key, value] of Object.entries(headers)) {
                newHeaders.set(key, value);
            }

            return new Response(response.body, {
                status: response.status,
                statusText: response.statusText,
                headers: newHeaders,
            });
        } catch (err) {
            console.error(`[security] Handler error:`, err);
            return errorResponse(
                'Internal server error',
                500,
                buildHeaders(req, null)
            );
        }
    };
}
