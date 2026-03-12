/**
 * POST /api/generate — Main orchestrator
 * Implements all 7 pipeline steps from Section G.
 * Pure Node.js — no yt-dlp or Python dependencies required.
 */

const { randomUUID } = require('crypto');
const { chunkTranscript } = require('./lib/chunker.js');
const { generateQuestions } = require('./lib/questionGenerator.js');
const { mapTimestamps } = require('./lib/timestampMapper.js');
const { fetchTranscript } = require('./lib/transcriptFetcher.js');
const { extractConcepts } = require('./lib/conceptExtractorJS.js');

// Rate limiter: 10 requests per IP per hour (in-memory)
const rateLimitMap = new Map();
const RATE_LIMIT_MAX = 10;
const RATE_LIMIT_WINDOW = 60 * 60 * 1000; // 1 hour

function checkRateLimit(ip) {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry) {
    rateLimitMap.set(ip, { count: 1, windowStart: now });
    return true;
  }
  if (now - entry.windowStart > RATE_LIMIT_WINDOW) {
    rateLimitMap.set(ip, { count: 1, windowStart: now });
    return true;
  }
  if (entry.count >= RATE_LIMIT_MAX) {
    return false;
  }
  entry.count++;
  return true;
}

// Input sanitization: strip HTML tags and prompt injection patterns
function sanitizeInput(str) {
  if (typeof str !== 'string') return '';
  return str
    .replace(/<[^>]*>/g, '')
    .replace(/(?:ignore|disregard|forget)\s+(?:previous|above|all)\s+(?:instructions|prompts|rules)/gi, '')
    .trim();
}

// Basic profanity filter for content safety
const PROFANITY_LIST = ['fuck', 'shit', 'ass', 'damn', 'bitch', 'bastard', 'dick', 'crap'];
function contentSafetyCheck(text) {
  const lower = (text || '').toLowerCase();
  return !PROFANITY_LIST.some(word => lower.includes(word));
}

const YOUTUBE_REGEX = /^(https?:\/\/)?(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/)[a-zA-Z0-9_-]{11}/;

function extractVideoId(url) {
  const patterns = [
    /youtube\.com\/watch\?v=([a-zA-Z0-9_-]{11})/,
    /youtu\.be\/([a-zA-Z0-9_-]{11})/
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
}

module.exports = async function handler(req, res) {
  // Only allow POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', errorCode: 'VALIDATION_ERROR', step: 'validation' });
  }

  // API key guard
  if (!process.env.GEMINI_API_KEY && !process.env.GROQ_API_KEY) {
    return res.status(500).json({ error: 'Server configuration error. API keys not set.', errorCode: 'MISSING_CONFIG', step: 'config' });
  }

  // Rate limiting
  const ip = req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown';
  if (!checkRateLimit(ip)) {
    return res.status(429).json({ error: 'Too many requests. Please try again in an hour.', errorCode: 'RATE_LIMITED', step: 'rate_limit' });
  }

  try {
    const { url, transcript: rawTranscript } = req.body || {};

    // STEP 1: VALIDATE
    let videoUrl = null;
    let plainTranscript = null;

    if (url) {
      const sanitizedUrl = sanitizeInput(url);
      if (!YOUTUBE_REGEX.test(sanitizedUrl)) {
        return res.status(400).json({ error: 'Invalid URL. Please check and try again.', errorCode: 'VALIDATION_ERROR', step: 'validation' });
      }
      videoUrl = sanitizedUrl;
    } else if (rawTranscript) {
      plainTranscript = sanitizeInput(rawTranscript);
      if (!plainTranscript || plainTranscript.length < 50) {
        return res.status(400).json({ error: 'Transcript too short. Please provide at least 50 characters.', errorCode: 'VALIDATION_ERROR', step: 'validation' });
      }
    } else {
      return res.status(400).json({ error: 'Please provide a YouTube URL or transcript.', errorCode: 'VALIDATION_ERROR', step: 'validation' });
    }

    // STEP 2: FETCH TRANSCRIPT
    let transcript = null;

    if (plainTranscript) {
      // Manual transcript: split into approximate segments
      const sentences = plainTranscript.match(/[^.!?]+[.!?]+/g) || [plainTranscript];
      transcript = sentences.map((text, i) => ({
        start: i * 10,
        end: (i + 1) * 10,
        text: text.trim()
      }));
    }

    // Get video metadata + transcript via JS fetcher
    let videoMeta = { title: 'Pasted Transcript', duration: 0, sourceUrl: '' };
    if (videoUrl) {
      const videoId = extractVideoId(videoUrl);
      if (!videoId) {
        return res.status(400).json({ error: 'Invalid URL.', errorCode: 'VALIDATION_ERROR', step: 'validation' });
      }

      try {
        const result = await fetchTranscript(videoId);
        videoMeta = {
          title: result.title || 'Untitled Video',
          duration: result.duration || 0,
          sourceUrl: videoUrl
        };

        // Check duration constraints
        if (videoMeta.duration > 0 && videoMeta.duration < 30) {
          return res.status(400).json({ error: 'Video must be at least 30 seconds long.', errorCode: 'VIDEO_TOO_SHORT', step: 'validation' });
        }
        if (videoMeta.duration > 3600) {
          return res.status(400).json({ error: 'Video must be under 60 minutes for the free tier.', errorCode: 'VIDEO_TOO_LONG', step: 'validation' });
        }

        transcript = result.transcript;
      } catch (fetchError) {
        console.error('[VidTrace] Transcript fetch failed:', fetchError.message);
        return res.status(500).json({
          error: 'Could not fetch captions. Try pasting the transcript manually.',
          errorCode: 'CAPTION_FETCH_FAILED',
          step: 'caption_fetch'
        });
      }
    }

    if (!transcript || transcript.length === 0) {
      return res.status(500).json({
        error: 'Could not fetch captions. Try pasting the transcript manually.',
        errorCode: 'CAPTION_FETCH_FAILED',
        step: 'caption_fetch'
      });
    }

    // STEP 3: CHUNK TRANSCRIPT
    let chunks;
    try {
      chunks = chunkTranscript(transcript);
    } catch (chunkError) {
      return res.status(500).json({
        error: 'Question generation failed. Please try again in a moment.',
        errorCode: 'QG_FAILED',
        step: 'chunking'
      });
    }

    if (chunks.length < 1) {
      return res.status(500).json({
        error: 'Question generation failed. Please try again in a moment.',
        errorCode: 'QG_FAILED',
        step: 'chunking'
      });
    }

    // STEP 4: CONCEPT EXTRACTION (JS-based TF-IDF)
    let concepts;
    try {
      concepts = extractConcepts(chunks);
    } catch (conceptError) {
      console.error('[VidTrace] Concept extraction failed:', conceptError.message);
      // Fallback: use first sentence of each chunk as concept
      concepts = chunks.slice(0, 8).map((chunk, i) => ({
        conceptId: `concept-${i}`,
        keyword: chunk.text.split('.')[0].split(/\s+/).slice(0, 5).join(' '),
        chunkId: chunk.chunkId,
        startTime: chunk.startTime,
        endTime: chunk.endTime,
        score: 0.5,
        chunkText: chunk.text
      }));
    }

    if (!concepts || concepts.length === 0) {
      return res.status(500).json({
        error: 'Question generation failed. Please try again in a moment.',
        errorCode: 'QG_FAILED',
        step: 'concept_extraction'
      });
    }

    // STEP 5: QUESTION GENERATION
    let allQuestions = [];
    let usedFallback = false;

    for (const concept of concepts) {
      try {
        const questions = await generateQuestions(concept);
        for (const q of questions) {
          q.chunkId = concept.chunkId;
          q.startTime = concept.startTime;
          q.conceptKeyword = concept.keyword;
        }
        allQuestions.push(...questions);

        // Check if we got template fallback (single SAQ for a concept)
        if (questions.length === 1 && questions[0].type === 'SAQ') {
          usedFallback = true;
        }
      } catch (qgError) {
        usedFallback = true;
        // Continue with other concepts
      }
    }

    if (allQuestions.length === 0) {
      return res.status(500).json({
        error: 'Question generation failed. Please try again in a moment.',
        errorCode: 'QG_FAILED',
        step: 'question_generation'
      });
    }

    // STEP 6: TIMESTAMP MAPPING
    allQuestions = mapTimestamps(allQuestions, concepts);

    // STEP 7: POST-PROCESS & VALIDATE
    const validatedQuestions = [];
    for (const q of allQuestions) {
      // Validate structure
      if (!q.questionText || !q.correctAnswer) continue;
      if (q.type === 'MCQ' && (!Array.isArray(q.options) || q.options.length !== 4)) continue;

      // Content safety check
      const allText = `${q.questionText} ${q.correctAnswer} ${q.explanation || ''} ${(q.options || []).join(' ')}`;
      if (!contentSafetyCheck(allText)) continue;

      // Check for duplicate questions
      const isDuplicate = validatedQuestions.some(
        existing => existing.questionText === q.questionText
      );
      if (isDuplicate) continue;

      // Assign final questionId
      q.questionId = randomUUID();

      validatedQuestions.push(q);
    }

    // Build response
    const response = {
      quizId: randomUUID(),
      videoMeta: videoMeta,
      questions: validatedQuestions
    };

    if (usedFallback) {
      response.lowQualityFallback = true;
    }

    return res.status(200).json(response);

  } catch (error) {
    console.error('[VidTrace] Unhandled error:', error);
    return res.status(500).json({
      error: 'Question generation failed. Please try again in a moment.',
      errorCode: 'QG_FAILED',
      step: 'unknown'
    });
  }
};
