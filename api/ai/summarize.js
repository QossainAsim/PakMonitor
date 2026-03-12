// /api/ai/summarize.js — Daily brief generator using LLM fallback chain
// Groq → OpenRouter → null (T5 WASM handled client-side)

import { withSecurity } from '../_security.js';
import { callLLM, hashContent, PAKISTAN_CONTEXT } from '../_llm.js';

const MODE_PROMPTS = {
    pakistan: `Generate a comprehensive daily intelligence brief about Pakistan covering today's most important events across security, politics, economy, and social issues. Write 2-3 flowing paragraphs — NOT bullet points. Focus on actionable intelligence and key developments.`,
    security: `Generate a security-focused intelligence brief about Pakistan. Cover ongoing conflicts, terrorist incidents, military operations, border security, and law enforcement operations. Write 2-3 paragraphs of narrative analysis — NOT bullet points.`,
    economy: `Generate an economic intelligence brief about Pakistan. Cover PKR exchange rate movements, stock market performance, IMF program updates, trade data, fuel prices, and inflation. Write 2-3 paragraphs of analysis — NOT bullet points.`,
    climate: `Generate a climate and disaster intelligence brief about Pakistan. Cover current weather conditions, flood risks, drought areas, heatwave warnings, earthquake activity, and ongoing relief operations. Write 2-3 paragraphs — NOT bullet points.`,
};

function deduplicateHeadlines(headlines) {
    const unique = [];
    for (const headline of headlines) {
        const words = headline.toLowerCase().split(/\s+/);
        const isDuplicate = unique.some(existing => {
            const existingWords = existing.toLowerCase().split(/\s+/);
            const overlap = words.filter(w => existingWords.includes(w)).length;
            const similarity = overlap / Math.max(words.length, existingWords.length);
            return similarity > 0.6;
        });
        if (!isDuplicate) unique.push(headline);
    }
    return unique;
}

async function handler(req) {
    const url = new URL(req.url, 'http://localhost');
    const mode = url.searchParams.get('mode') || 'pakistan';
    const lang = url.searchParams.get('lang') || 'en';

    let headlines = [];
    try {
        const body = req.method === 'POST' ? await req.json() : {};
        headlines = body.headlines || [];
    } catch { /* no body */ }

    const uniqueHeadlines = deduplicateHeadlines(headlines);
    const headlineBlock = uniqueHeadlines.length > 0
        ? `\n\nCurrent headlines to analyze:\n${uniqueHeadlines.slice(0, 30).map((h, i) => `${i + 1}. ${h}`).join('\n')}`
        : '';

    const modePrompt = MODE_PROMPTS[mode] || MODE_PROMPTS.pakistan;
    const langInstruction = lang === 'ur'
        ? '\n\nIMPORTANT: Write the entire response in Urdu (اردو). Use proper Urdu terminology.'
        : '';

    const fullPrompt = `${modePrompt}${headlineBlock}${langInstruction}\n\nToday's date: ${new Date().toISOString().split('T')[0]}`;
    const contentHash = hashContent(`${mode}:${lang}:${uniqueHeadlines.join('|')}`);
    const cacheKey = `summary:v1:${mode}:${lang}:${contentHash}`;

    const result = await callLLM(fullPrompt, {
        systemPrompt: PAKISTAN_CONTEXT,
        cacheKey,
        cacheTTL: 86400,
    });

    return new Response(JSON.stringify({
        summary: result.text,
        provider: result.provider,
        cached: result.cached,
        mode,
        lang,
        headlinesUsed: uniqueHeadlines.length,
    }), {
        status: result.text ? 200 : 503,
        headers: { 'Content-Type': 'application/json' },
    });
}

export default withSecurity(handler, { category: 'llm', methods: ['GET', 'POST'], validateParams: ['mode', 'lang'] });
