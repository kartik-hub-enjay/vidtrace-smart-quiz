/**
 * YouTube Video Fetcher — extracts video metadata and description.
 * Uses oEmbed API for metadata + page scraping for description.
 * Creates description-based transcript segments for the quiz pipeline.
 */

/**
 * Extract a JSON object from HTML by finding a pattern and brace-counting.
 */
function extractJsonAfter(html, marker) {
  const idx = html.indexOf(marker);
  if (idx === -1) return null;
  const start = html.indexOf('{', idx + marker.length);
  if (start === -1) return null;
  let depth = 0;
  for (let i = start; i < html.length; i++) {
    if (html[i] === '{') depth++;
    else if (html[i] === '}') depth--;
    if (depth === 0) {
      try { return JSON.parse(html.slice(start, i + 1)); } catch { return null; }
    }
  }
  return null;
}

/**
 * Fetch video info for a YouTube video.
 * Returns transcript-like segments from the description so the rest of
 * the pipeline (chunker → concepts → questions) works unchanged.
 * @param {string} videoId - 11-character YouTube video ID
 * @returns {Promise<{transcript: Array<{start: number, end: number, text: string}>, title: string, duration: number, description: string}>}
 */
async function fetchTranscript(videoId) {
  const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;

  // Step 1: Fetch YouTube page to extract metadata + description
  const pageResponse = await fetch(watchUrl, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Accept-Language': 'en-US,en;q=0.9',
      'Cookie': 'CONSENT=YES+cb.20210328-17-p0.en+FX+999; SOCS=CAISNQgDEitib3FfaWRlbnRpdHlmcm9udGVuZHVpc2VydmVyXzIwMjMwODI5LjA3X3AxGgJlbiACGgYIgJnPpwY'
    }
  });

  if (!pageResponse.ok) {
    throw new Error('CAPTION_FETCH_FAILED');
  }

  const pageHtml = await pageResponse.text();

  // Step 2: Extract video metadata from player response
  const pr = extractJsonAfter(pageHtml, 'var ytInitialPlayerResponse');
  let title = 'Untitled Video';
  let duration = 0;
  let description = '';
  let keywords = [];
  let channelName = '';

  if (pr) {
    title = pr?.videoDetails?.title || title;
    duration = parseInt(pr?.videoDetails?.lengthSeconds || '0', 10);
    description = pr?.videoDetails?.shortDescription || '';
    keywords = pr?.videoDetails?.keywords || [];
    channelName = pr?.videoDetails?.author || '';
  }

  // Step 3: Fallback — try oEmbed if page parse failed
  if (!title || title === 'Untitled Video') {
    try {
      const oembedUrl = `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}&format=json`;
      const oembedRes = await fetch(oembedUrl);
      if (oembedRes.ok) {
        const oembed = await oembedRes.json();
        title = oembed.title || title;
        channelName = oembed.author_name || channelName;
      }
    } catch (e) {
      // Ignore oEmbed errors
    }
  }

  // Step 4: Build content for the quiz pipeline
  // Combine title, description, keywords, and channel info into rich text
  const contentParts = [];
  contentParts.push(`Video title: ${title}.`);
  if (channelName) contentParts.push(`Created by ${channelName}.`);
  if (description) contentParts.push(description);
  if (keywords.length > 0) contentParts.push(`Topics covered: ${keywords.slice(0, 15).join(', ')}.`);

  const fullContent = contentParts.join('\n');

  if (fullContent.length < 30) {
    throw new Error('CAPTION_FETCH_FAILED');
  }

  // Step 5: Convert content into timestamp-like segments for the chunker
  const transcript = textToSegments(fullContent, duration);

  return { transcript, title, duration, description };
}

/**
 * Convert a block of text into timestamped segments.
 * Splits by sentences and distributes across the video duration.
 */
function textToSegments(text, durationSec) {
  // Split into sentences
  const sentences = text
    .split(/(?<=[.!?])\s+|\n+/)
    .map(s => s.trim())
    .filter(s => s.length > 5);

  if (sentences.length === 0) return [];

  const effectiveDuration = durationSec > 0 ? durationSec : sentences.length * 15;
  const segmentDuration = effectiveDuration / sentences.length;

  return sentences.map((text, i) => ({
    start: Math.round(i * segmentDuration * 100) / 100,
    end: Math.round((i + 1) * segmentDuration * 100) / 100,
    text
  }));
}

module.exports = { fetchTranscript };
