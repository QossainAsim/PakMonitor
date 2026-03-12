// /api/_llm.js — LLM fallback chain factory for PakMonitor
// Chain: Groq (primary) → OpenRouter (fallback 1) → returns null (frontend uses T5 WASM)
// Model name is a single constant for easy swap when Groq Next becomes available

import { cacheGet, cacheSet } from './_cache.js';

// ─── Model Configuration ───
// Change this single constant when Groq Next is available
export const GROQ_MODEL = 'llama-3.1-8b-instant';

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

// Timeout per provider (ms)
const PROVIDER_TIMEOUT = 5000;

// ─── Pakistan-Specific System Context ───
export const PAKISTAN_CONTEXT = `You are PakMonitor AI, an intelligence analyst assistant specialized in Pakistan.

Geographic context: FATA, Balochistan, LoC (Line of Control), Durand Line, CPEC (China-Pakistan Economic Corridor), Gwadar, Khyber Pass, Torkham, Chaman, Karachi Port.

Military/Security actors: TTP (Tehrik-i-Taliban Pakistan), BLA (Balochistan Liberation Army), PAF (Pakistan Air Force), Pakistan Army, FC (Frontier Corps), Rangers, Jaish ul-Adl, LeT (Lashkar-e-Taiba), NACTA (National Counter Terrorism Authority), ISPR (Inter-Services Public Relations).

Political parties: PTI (Pakistan Tehreek-e-Insaf), PML-N (Pakistan Muslim League-Nawaz), PPP (Pakistan Peoples Party), MQM (Muttahida Qaumi Movement), JUI-F (Jamiat Ulema-e-Islam).

Economic context: IMF program, PKR devaluation, circular debt, remittances, CPEC debt.

All timestamps should be in PKT (Pakistan Standard Time, UTC+5).`;

/**
 * Call a single LLM provider with timeout
 * @param {string} url - Provider API URL
 * @param {string} apiKey - API key
 * @param {string} model - Model name
 * @param {Array} messages - Chat messages array
 * @param {Object} extraHeaders - Additional headers
 * @returns {Promise<string|null>} - Response text or null on failure
 */
async function callProvider(url, apiKey, model, messages, extraHeaders = {}) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), PROVIDER_TIMEOUT);

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`,
                ...extraHeaders,
            },
            body: JSON.stringify({
                model,
                messages,
                temperature: 0,
                max_tokens: 2048,
            }),
            signal: controller.signal,
        });

        clearTimeout(timeout);

        if (!response.ok) {
            const errorText = await response.text().catch(() => 'Unknown error');
            console.error(`[llm] ${url} returned ${response.status}: ${errorText}`);
            return null;
        }

        const data = await response.json();
        return data.choices?.[0]?.message?.content || null;
    } catch (err) {
        clearTimeout(timeout);
        if (err.name === 'AbortError') {
            console.warn(`[llm] ${url} timed out after ${PROVIDER_TIMEOUT}ms`);
        } else {
            console.error(`[llm] ${url} error:`, err.message);
        }
        return null;
    }
}

/**
 * Call LLM with fallback chain: Groq → OpenRouter → null
 * If both fail, returns null (frontend can fall back to T5 WASM)
 *
 * @param {string} userPrompt - The user/task prompt
 * @param {Object} options
 * @param {string} [options.systemPrompt] - Custom system prompt (defaults to PAKISTAN_CONTEXT)
 * @param {string} [options.cacheKey] - Optional Redis cache key for the response
 * @param {number} [options.cacheTTL] - Cache TTL in seconds (default: 86400 = 24h)
 * @param {string} [options.model] - Override model name
 * @returns {Promise<{text: string|null, provider: string|null, cached: boolean}>}
 */
export async function callLLM(userPrompt, options = {}) {
    const {
        systemPrompt = PAKISTAN_CONTEXT,
        cacheKey = null,
        cacheTTL = 86400,
        model = GROQ_MODEL,
    } = options;

    // Check cache first
    if (cacheKey) {
        const cached = await cacheGet(cacheKey);
        if (cached) {
            return { text: cached, provider: 'cache', cached: true };
        }
    }

    const messages = [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
    ];

    // Try Groq (primary)
    const groqKey = process.env.GROQ_API_KEY;
    if (groqKey) {
        const result = await callProvider(GROQ_API_URL, groqKey, model, messages);
        if (result) {
            if (cacheKey) await cacheSet(cacheKey, result, cacheTTL);
            return { text: result, provider: 'groq', cached: false };
        }
    }

    // Try OpenRouter (fallback 1)
    const openrouterKey = process.env.OPENROUTER_API_KEY;
    if (openrouterKey) {
        const result = await callProvider(
            OPENROUTER_API_URL,
            openrouterKey,
            `meta-llama/llama-3.1-8b-instruct`,
            messages,
            {
                'HTTP-Referer': 'https://pakmonitor.vercel.app',
                'X-Title': 'PakMonitor',
            }
        );
        if (result) {
            if (cacheKey) await cacheSet(cacheKey, result, cacheTTL);
            return { text: result, provider: 'openrouter', cached: false };
        }
    }

    // Both failed — frontend should fall back to T5 WASM
    console.warn('[llm] All providers failed — returning null');
    return { text: null, provider: null, cached: false };
}

/**
 * Generate a cache key hash from content
 * @param {string} content
 * @returns {string} Simple hash string
 */
export function hashContent(content) {
    let hash = 0;
    for (let i = 0; i < content.length; i++) {
        const char = content.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash |= 0; // Convert to 32-bit integer
    }
    return Math.abs(hash).toString(36);
}
