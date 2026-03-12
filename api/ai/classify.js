// /api/ai/classify.js — Hybrid threat classification
// Step 1: Keyword classifier (instant, synchronous)
// Step 2: LLM re-classification (async, higher accuracy)

import { withSecurity } from '../_security.js';
import { callLLM, hashContent, PAKISTAN_CONTEXT } from '../_llm.js';
import { cacheGet, cacheSet } from '../_cache.js';

// ─── Keyword-based threat classifier ───
const THREAT_KEYWORDS = {
    critical: ['bomb', 'blast', 'explosion', 'attack', 'killed', 'massacre', 'terror', 'suicide bomber', 'IED', 'ambush', 'assassination'],
    high: ['militant', 'insurgent', 'TTP', 'BLA', 'clash', 'gunfire', 'hostage', 'kidnap', 'airstrike', 'drone strike', 'ceasefire violation'],
    medium: ['protest', 'rally', 'demonstration', 'unrest', 'strike', 'blockade', 'tension', 'crackdown', 'arrests', 'raid'],
    low: ['election', 'political', 'diplomatic', 'trade', 'economic', 'weather', 'sports', 'development', 'infrastructure'],
};

function keywordClassify(headline) {
    const lower = headline.toLowerCase();
    for (const [level, keywords] of Object.entries(THREAT_KEYWORDS)) {
        for (const kw of keywords) {
            if (lower.includes(kw)) {
                return { level, confidence: 0.6, keyword: kw, method: 'keyword' };
            }
        }
    }
    return { level: 'low', confidence: 0.3, keyword: null, method: 'keyword' };
}

async function handler(req) {
    let headlines = [];
    try {
        const body = req.method === 'POST' ? await req.json() : {};
        headlines = body.headlines || [];
    } catch { /* no body */ }

    const url = new URL(req.url, 'http://localhost');
    const headlineParam = url.searchParams.get('headline');
    if (headlineParam) headlines = [headlineParam];

    if (headlines.length === 0) {
        return new Response(JSON.stringify({ error: 'No headlines provided' }), {
            status: 400, headers: { 'Content-Type': 'application/json' },
        });
    }

    const results = await Promise.all(headlines.slice(0, 20).map(async (headline) => {
        const hash = hashContent(headline);
        const cacheKey = `classify:${hash}`;

        // Check cache
        const cached = await cacheGet(cacheKey);
        if (cached) return { headline, ...cached, cached: true };

        // Step 1: Keyword classification (instant)
        const keywordResult = keywordClassify(headline);

        // Step 2: LLM re-classification (async)
        const llmPrompt = `Classify the threat level of this Pakistan-related headline.

Headline: "${headline}"

Respond with ONLY a JSON object (no markdown, no explanation):
{"level": "critical|high|medium|low", "confidence": 0.0-1.0, "category": "security|political|economic|natural_disaster|social"}`;

        const llmResult = await callLLM(llmPrompt, {
            systemPrompt: `${PAKISTAN_CONTEXT}\n\nYou are a threat classification system. Respond ONLY with valid JSON.`,
        });

        let finalResult = keywordResult;

        if (llmResult.text) {
            try {
                const jsonMatch = llmResult.text.match(/\{[\s\S]*\}/);
                if (jsonMatch) {
                    const parsed = JSON.parse(jsonMatch[0]);
                    // LLM overrides keyword ONLY if confidence is strictly higher
                    if (parsed.confidence > keywordResult.confidence) {
                        finalResult = {
                            level: parsed.level,
                            confidence: parsed.confidence,
                            category: parsed.category,
                            method: 'llm',
                            provider: llmResult.provider,
                        };
                    }
                }
            } catch { /* parse error, keep keyword result */ }
        }

        // Cache result
        await cacheSet(cacheKey, finalResult, 86400);

        return { headline, ...finalResult, cached: false };
    }));

    // Calculate overall threat level
    const levels = { critical: 4, high: 3, medium: 2, low: 1 };
    const maxThreat = results.reduce((max, r) => {
        const score = levels[r.level] || 1;
        return score > max.score ? { level: r.level, score } : max;
    }, { level: 'low', score: 1 });

    return new Response(JSON.stringify({
        classifications: results,
        overallThreat: maxThreat.level,
        count: results.length,
    }), {
        status: 200, headers: { 'Content-Type': 'application/json' },
    });
}

export default withSecurity(handler, { category: 'llm', methods: ['GET', 'POST'] });
