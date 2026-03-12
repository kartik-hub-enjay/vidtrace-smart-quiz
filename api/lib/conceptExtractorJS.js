/**
 * Concept Extractor — Pure JavaScript TF-IDF keyword extraction.
 * No Python or external ML libraries required.
 * Extracts top concepts from transcript chunks for question generation.
 */

// Common English stop words
const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of',
  'with', 'by', 'from', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should',
  'may', 'might', 'can', 'shall', 'not', 'no', 'nor', 'so', 'if', 'then',
  'than', 'that', 'this', 'these', 'those', 'it', 'its', 'he', 'she', 'they',
  'we', 'you', 'i', 'me', 'my', 'your', 'his', 'her', 'our', 'their', 'us',
  'him', 'them', 'who', 'what', 'which', 'when', 'where', 'how', 'why',
  'all', 'each', 'every', 'both', 'few', 'more', 'most', 'other', 'some',
  'such', 'only', 'same', 'just', 'also', 'very', 'much', 'many', 'about',
  'up', 'out', 'into', 'over', 'after', 'before', 'between', 'under', 'again',
  'further', 'here', 'there', 'once', 'during', 'while', 'because', 'through',
  'um', 'uh', 'like', 'okay', 'well', 'right', 'yeah', 'yes', 'know', 'thing',
  'things', 'really', 'actually', 'basically', 'gonna', 'got', 'get', 'go',
  'going', 'come', 'want', 'think', 'say', 'said', 'see', 'look', 'make',
  'take', 'way', 'even', 'still', 'now', 'something', 'anything', 'nothing',
  'let', 'new', 'one', 'two', 'three', 'first', 'back', 'dont', 'didnt',
  'doesnt', 'wont', 'cant', 'ive', 'youre', 'theyre', 'hes', 'shes', 'were',
  'thats', 'whats', 'kind', 'sort', 'lot', 'little', 'big', 'good', 'great',
  'called', 'able', 'different', 'another', 'need', 'part', 'point', 'put',
  'use', 'used', 'using', 'work', 'number', 'people', 'time', 'long'
]);

/**
 * Tokenize text into cleaned words.
 */
function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length > 2 && !STOP_WORDS.has(w));
}

/**
 * Extract bigrams from token array.
 */
function getBigrams(tokens) {
  const bigrams = [];
  for (let i = 0; i < tokens.length - 1; i++) {
    bigrams.push(`${tokens[i]} ${tokens[i + 1]}`);
  }
  return bigrams;
}

/**
 * Calculate TF-IDF scores for terms across chunks.
 * @param {Array} chunks - Array of {chunkId, text, startTime, endTime}
 * @returns {Array} Top concepts sorted by score
 */
function extractConcepts(chunks) {
  if (!chunks || chunks.length === 0) return [];

  const numDocs = chunks.length;
  const chunkTokens = chunks.map(chunk => tokenize(chunk.text));

  // Document frequency: how many chunks contain each term
  const df = {};
  // Per-chunk term frequency
  const chunkTF = [];

  for (let i = 0; i < chunkTokens.length; i++) {
    const tokens = chunkTokens[i];
    const bigrams = getBigrams(tokens);
    const allTerms = [...tokens, ...bigrams];

    const tf = {};
    for (const term of allTerms) {
      tf[term] = (tf[term] || 0) + 1;
    }
    chunkTF.push(tf);

    // Count unique terms for DF
    const seen = new Set();
    for (const term of allTerms) {
      if (!seen.has(term)) {
        df[term] = (df[term] || 0) + 1;
        seen.add(term);
      }
    }
  }

  // Calculate TF-IDF for each chunk and find best keyword per chunk
  const concepts = [];

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];
    const tf = chunkTF[i];

    // Score all terms in this chunk
    const termScores = [];
    for (const [term, count] of Object.entries(tf)) {
      const idf = Math.log(numDocs / (df[term] || 1));
      const tfNorm = count / Object.keys(tf).length;
      const tfidf = tfNorm * idf;

      // Boost bigrams slightly (more specific concepts)
      const boost = term.includes(' ') ? 1.3 : 1.0;

      termScores.push({ term, score: tfidf * boost });
    }

    // Sort by score and take top keyword for this chunk
    termScores.sort((a, b) => b.score - a.score);

    if (termScores.length > 0) {
      const best = termScores[0];
      // Avoid duplicate concepts (same keyword in different chunks)
      const alreadyExists = concepts.some(c => c.keyword === best.term);
      if (!alreadyExists) {
        concepts.push({
          conceptId: `concept-${concepts.length}`,
          keyword: best.term,
          chunkId: chunk.chunkId,
          startTime: chunk.startTime,
          endTime: chunk.endTime,
          score: Math.round(best.score * 10000) / 10000,
          chunkText: chunk.text
        });
      } else if (termScores.length > 1) {
        // Use second-best keyword
        const second = termScores[1];
        const secondExists = concepts.some(c => c.keyword === second.term);
        if (!secondExists) {
          concepts.push({
            conceptId: `concept-${concepts.length}`,
            keyword: second.term,
            chunkId: chunk.chunkId,
            startTime: chunk.startTime,
            endTime: chunk.endTime,
            score: Math.round(second.score * 10000) / 10000,
            chunkText: chunk.text
          });
        }
      }
    }
  }

  // Sort by score descending and take top 6-8
  concepts.sort((a, b) => b.score - a.score);

  // Deduplicate overlapping concepts (substring matches)
  const deduped = [];
  for (const c of concepts) {
    const isSubstring = deduped.some(
      d => d.keyword.includes(c.keyword) || c.keyword.includes(d.keyword)
    );
    if (!isSubstring) {
      deduped.push(c);
    }
    if (deduped.length >= 8) break;
  }

  // Ensure minimum 3 concepts if possible
  if (deduped.length < 3 && concepts.length > deduped.length) {
    for (const c of concepts) {
      if (!deduped.includes(c)) {
        deduped.push(c);
      }
      if (deduped.length >= 6) break;
    }
  }

  return deduped;
}

module.exports = { extractConcepts };
