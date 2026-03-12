/**
 * Timestamp Mapper — binds questions to video timestamps
 * microclipStart = max(0, startTime - 2)
 * microclipEnd = startTime + 8
 * timestampLabel = "M:SS"
 */

function formatTimestamp(seconds) {
  const s = Math.floor(seconds);
  const minutes = Math.floor(s / 60);
  const secs = s % 60;
  return `${minutes}:${String(secs).padStart(2, '0')}`;
}

function mapTimestamps(questions, concepts) {
  // Build a lookup of concept by chunkId
  const conceptMap = {};
  for (const concept of concepts) {
    conceptMap[concept.conceptId] = concept;
  }

  return questions.map((question) => {
    const startTime = question.startTime || 0;
    return {
      ...question,
      microclipStart: Math.max(0, startTime - 2),
      microclipEnd: startTime + 8,
      timestampLabel: formatTimestamp(startTime)
    };
  });
}

module.exports = { mapTimestamps, formatTimestamp };
