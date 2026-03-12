/**
 * Question Generator — calls Gemini 2.0 Flash (primary) + Groq llama3-8b (fallback)
 * Implements the exact prompt from Section H and the fallback chain from Section K.
 */

const GEMINI_PROMPT_SYSTEM = `You are an expert educational assessment designer specializing in accessibility.
You generate quiz questions for neurodivergent and low-resource learners.`;

function buildUserPrompt(concept) {
  return `Video chunk (timestamp: ${concept.startTime}s - ${concept.endTime}s):
---
${concept.chunkText}
---
Key concept: ${concept.keyword}

Generate exactly 2 MCQ and 1 short-answer question about '${concept.keyword}'.

Rules:
(1) Each MCQ has exactly 4 options labeled A-D with one correct answer.
(2) Include a 'simplifiedText' version in max 12 words, active voice, no jargon, for dyslexic readers.
(3) Include a 1-sentence explanation of the correct answer.
(4) Return ONLY valid JSON. No markdown. No code fences. No extra text whatsoever.

JSON SCHEMA:
{
  "questions": [
    {
      "type": "MCQ",
      "questionText": "string",
      "simplifiedText": "string",
      "options": ["A. ...", "B. ...", "C. ...", "D. ..."],
      "correctAnswer": "A. ...",
      "explanation": "string"
    },
    { "type": "MCQ", "questionText": "string", "simplifiedText": "string", "options": ["A. ...", "B. ...", "C. ...", "D. ..."], "correctAnswer": "string", "explanation": "string" },
    {
      "type": "SAQ",
      "questionText": "string",
      "simplifiedText": "string",
      "options": null,
      "correctAnswer": "string",
      "explanation": "string"
    }
  ]
}`;
}

function stripCodeFences(text) {
  let cleaned = text.trim();
  // Remove ```json ... ``` or ``` ... ```
  cleaned = cleaned.replace(/^```(?:json)?\s*/i, '');
  cleaned = cleaned.replace(/\s*```$/i, '');
  return cleaned.trim();
}

function validateQuestions(questions) {
  if (!Array.isArray(questions)) return false;
  for (const q of questions) {
    if (!q.type || !q.questionText || !q.simplifiedText || !q.explanation) return false;
    if (!q.correctAnswer) return false;
    if (q.type === 'MCQ') {
      if (!Array.isArray(q.options) || q.options.length !== 4) return false;
    }
    // Validate simplifiedText is max ~15 words (allowing slight overflow)
    const wordCount = q.simplifiedText.split(/\s+/).length;
    if (wordCount > 15) {
      q.simplifiedText = q.simplifiedText.split(/\s+/).slice(0, 12).join(' ');
    }
  }
  return true;
}

// Track Gemini rate-limit to avoid repeated 429s on every concept
let geminiBlockedUntil = 0;

async function callGemini(concept, temperature = 0.7) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('MISSING_CONFIG: GEMINI_API_KEY not set');

  // Skip if recently rate-limited (5 min cooldown)
  if (Date.now() < geminiBlockedUntil) {
    throw new Error('RATE_LIMITED');
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;

  const body = {
    contents: [
      {
        parts: [
          { text: GEMINI_PROMPT_SYSTEM + '\n\n' + buildUserPrompt(concept) }
        ]
      }
    ],
    generationConfig: {
      temperature: temperature,
      maxOutputTokens: 2048
    }
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });

  if (response.status === 429) {
    geminiBlockedUntil = Date.now() + 5 * 60 * 1000; // 5 min cooldown
    throw new Error('RATE_LIMITED');
  }

  if (!response.ok) {
    throw new Error(`Gemini API error: ${response.status}`);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!text) throw new Error('Gemini returned empty response');

  const cleaned = stripCodeFences(text);
  const parsed = JSON.parse(cleaned);
  return parsed.questions || parsed;
}

async function callGroq(concept) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error('MISSING_CONFIG: GROQ_API_KEY not set');

  const url = 'https://api.groq.com/openai/v1/chat/completions';

  const body = {
    model: 'llama-3.3-70b-versatile',
    messages: [
      { role: 'system', content: GEMINI_PROMPT_SYSTEM },
      { role: 'user', content: buildUserPrompt(concept) }
    ],
    temperature: 0.7,
    max_tokens: 2048
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    throw new Error(`Groq API error: ${response.status}`);
  }

  const data = await response.json();
  const text = data?.choices?.[0]?.message?.content;

  if (!text) throw new Error('Groq returned empty response');

  const cleaned = stripCodeFences(text);
  const parsed = JSON.parse(cleaned);
  return parsed.questions || parsed;
}

function templateFallback(concept) {
  return [
    {
      type: 'SAQ',
      questionText: `Explain the concept of "${concept.keyword}" as discussed in the video.`,
      simplifiedText: `What is ${concept.keyword}?`,
      options: null,
      correctAnswer: `${concept.keyword} is discussed in the video segment starting at ${concept.startTime} seconds.`,
      explanation: `This concept appears in the video around the ${Math.floor(concept.startTime / 60)}:${String(Math.floor(concept.startTime % 60)).padStart(2, '0')} mark.`
    }
  ];
}

async function generateQuestions(concept) {
  // Step 1: Try Gemini
  try {
    const questions = await callGemini(concept, 0.7);
    if (validateQuestions(questions)) return questions;
    throw new Error('Gemini output validation failed');
  } catch (geminiError1) {
    // Step 2: Retry Gemini with temperature 0
    try {
      const questions = await callGemini(concept, 0);
      if (validateQuestions(questions)) return questions;
      throw new Error('Gemini retry validation failed');
    } catch (geminiError2) {
      // Step 3: Try Groq
      try {
        const questions = await callGroq(concept);
        if (validateQuestions(questions)) return questions;
        throw new Error('Groq output validation failed');
      } catch (groqError) {
        // Step 4: Template fallback
        return templateFallback(concept);
      }
    }
  }
}

module.exports = { generateQuestions };
