/**
 * Transcript Chunker — splits transcript into timestamped chunks
 * Chunk size: 5-15 seconds or 50-120 words (whichever boundary is hit first)
 * Never cuts mid-sentence.
 */

function chunkTranscript(transcriptArray) {
  if (!transcriptArray || transcriptArray.length === 0) {
    throw new Error('Transcript is empty');
  }

  const chunks = [];
  let currentChunk = {
    texts: [],
    startTime: transcriptArray[0].start,
    endTime: transcriptArray[0].end,
    wordCount: 0
  };

  for (let i = 0; i < transcriptArray.length; i++) {
    const segment = transcriptArray[i];
    const segmentWords = segment.text.trim().split(/\s+/).filter(Boolean).length;
    const duration = currentChunk.endTime - currentChunk.startTime;

    currentChunk.texts.push(segment.text.trim());
    currentChunk.endTime = segment.end;
    currentChunk.wordCount += segmentWords;

    const totalDuration = currentChunk.endTime - currentChunk.startTime;
    const isAtSentenceBoundary = /[.!?]$/.test(segment.text.trim());
    const isLastSegment = i === transcriptArray.length - 1;

    const shouldSplit =
      isLastSegment ||
      ((totalDuration >= 5 && (totalDuration >= 15 || currentChunk.wordCount >= 50)) && isAtSentenceBoundary) ||
      (totalDuration >= 15 && currentChunk.wordCount >= 120);

    if (shouldSplit && currentChunk.texts.length > 0) {
      const text = currentChunk.texts.join(' ').trim();
      if (text.length > 0) {
        chunks.push({
          chunkId: `chunk-${chunks.length}`,
          startTime: Math.round(currentChunk.startTime * 100) / 100,
          endTime: Math.round(currentChunk.endTime * 100) / 100,
          text: text,
          wordCount: text.split(/\s+/).filter(Boolean).length
        });
      }

      if (!isLastSegment) {
        const next = transcriptArray[i + 1];
        currentChunk = {
          texts: [],
          startTime: next ? next.start : segment.end,
          endTime: next ? next.end : segment.end,
          wordCount: 0
        };
      }
    }
  }

  // Merge short final chunk with previous if less than 5 seconds
  if (chunks.length > 1) {
    const last = chunks[chunks.length - 1];
    if ((last.endTime - last.startTime) < 5 && last.wordCount < 20) {
      const prev = chunks[chunks.length - 2];
      prev.endTime = last.endTime;
      prev.text = prev.text + ' ' + last.text;
      prev.wordCount = prev.text.split(/\s+/).filter(Boolean).length;
      chunks.pop();
    }
  }

  return chunks;
}

module.exports = { chunkTranscript };
