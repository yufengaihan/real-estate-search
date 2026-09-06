// backend/services/naturalSearch.js
//
// Talks to the Anthropic Claude API to turn a plain-English property query
// into a structured filters object, then validates that output before it is
// ever allowed near the database.

const Anthropic = require('@anthropic-ai/sdk');

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const MODEL = 'claude-sonnet-4-20250514';

// The system prompt is the core of this feature. It tells Claude EXACTLY which
// fields to extract, the output format (raw JSON only), and what to do when the
// query is vague or missing information.
const SYSTEM_PROMPT = `You are a filter-extraction service for a real-estate listings search.
Convert the user's plain-English property query into a JSON object of filters.

Return ONLY a raw JSON object. No prose, no explanation, no markdown code fences.

Schema (every key is OPTIONAL — include a key ONLY when the query clearly implies it):
{
  "city": string,          // city name, e.g. "Portland"
  "zipcode": string,       // 5-digit ZIP, e.g. "97201"
  "minPrice": number,      // minimum price in dollars
  "maxPrice": number,      // maximum price in dollars ("under $500k" -> 500000)
  "beds": number,          // MINIMUM bedrooms ("3 bed" or "3+ beds" -> 3)
  "baths": number,         // MINIMUM bathrooms
  "minYearBuilt": number,  // "built after 2000" -> 2000
  "maxYearBuilt": number   // "built before 1990" -> 1990
}

Rules:
- Use null for any field the query does not specify. Never guess a value.
- Expand shorthand: "500k" -> 500000, "1.2m" -> 1200000, "$800k" -> 800000.
- Vague words like "cheap", "affordable", "big", "spacious", "lots of space"
  do NOT map to a number. Leave those fields null.
- "under X" / "below X" -> maxPrice. "over X" / "at least X" -> minPrice.
- All numeric fields must be plain numbers, not strings.
- A bare 5-digit number is a zipcode (e.g. "90210").
- If the query contains no usable filter at all, return {} (an empty object).`;

// Remove ```json ... ``` fences if the model adds them despite instructions.
function stripFences(text) {
  return text
    .replace(/^\s*```(?:json)?\s*/i, '')
    .replace(/\s*```\s*$/i, '')
    .trim();
}

// Calls Claude and returns the RAW parsed object (still untrusted).
// Throws SyntaxError if the response is not valid JSON; throws an Anthropic
// API error object (with .status) on rate limit / bad key / timeout / network.
async function extractFilters(query) {
  const message = await client.messages.create({
    model: MODEL,
    max_tokens: 1024,
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: query }],
  });

  const raw = (message.content && message.content[0] && message.content[0].text) || '';
  return JSON.parse(stripFences(raw));
}

// Validate/normalize Claude's output before it can reach SQL.
// Debug challenge #2: Claude can return null / undefined / strings / junk.
// We keep ONLY fields that pass a type/range check and drop everything else.
function validateFilters(extracted) {
  const clean = {};
  if (!extracted || typeof extracted !== 'object' || Array.isArray(extracted)) {
    return clean;
  }

  const asString = (v) =>
    typeof v === 'string' && v.trim() !== '' ? v.trim() : undefined;

  const asPositiveNumber = (v) => {
    if (v === null || v === undefined || v === '') return undefined;
    const n = Number(v);
    return Number.isFinite(n) && n >= 0 ? n : undefined;
  };

  const asPositiveInt = (v) => {
    const n = asPositiveNumber(v);
    return n !== undefined ? Math.floor(n) : undefined;
  };

  const city = asString(extracted.city);
  if (city) clean.city = city;

  const zipcode = asString(extracted.zipcode);
  if (zipcode && /^\d{5}$/.test(zipcode)) clean.zipcode = zipcode;

  const minPrice = asPositiveNumber(extracted.minPrice);
  if (minPrice !== undefined) clean.minPrice = minPrice;

  const maxPrice = asPositiveNumber(extracted.maxPrice);
  if (maxPrice !== undefined) clean.maxPrice = maxPrice;

  const beds = asPositiveInt(extracted.beds);
  if (beds !== undefined) clean.beds = beds;

  const baths = asPositiveInt(extracted.baths);
  if (baths !== undefined) clean.baths = baths;

  const minYearBuilt = asPositiveInt(extracted.minYearBuilt);
  if (minYearBuilt !== undefined) clean.minYearBuilt = minYearBuilt;

  const maxYearBuilt = asPositiveInt(extracted.maxYearBuilt);
  if (maxYearBuilt !== undefined) clean.maxYearBuilt = maxYearBuilt;

  // Drop nonsensical inverted ranges rather than passing them to SQL.
  if (clean.minPrice !== undefined && clean.maxPrice !== undefined && clean.minPrice > clean.maxPrice) {
    delete clean.minPrice;
    delete clean.maxPrice;
  }
  if (clean.minYearBuilt !== undefined && clean.maxYearBuilt !== undefined && clean.minYearBuilt > clean.maxYearBuilt) {
    delete clean.minYearBuilt;
    delete clean.maxYearBuilt;
  }

  return clean;
}

module.exports = { extractFilters, validateFilters, MODEL, SYSTEM_PROMPT };
