"""
VidTrace Concept Extractor
Reads JSON chunks from stdin, extracts key concepts using KeyBERT,
writes JSON concepts to stdout.
Exit 0 = success, Exit 1 = error (stderr).
"""

import sys
import json

def extract_concepts(chunks):
    try:
        from keybert import KeyBERT
    except ImportError:
        # Fallback: use simple frequency-based extraction if KeyBERT not installed
        return fallback_extraction(chunks)

    try:
        kw_model = KeyBERT(model='all-MiniLM-L6-v2')
    except Exception:
        return fallback_extraction(chunks)

    all_concepts = []

    for chunk in chunks:
        text = chunk.get('text', '')
        if not text.strip():
            continue

        # Skip chunks with only stop-words (very short text)
        words = [w for w in text.split() if len(w) > 2]
        if len(words) < 3:
            continue

        try:
            keywords = kw_model.extract_keywords(
                text,
                keyphrase_ngram_range=(1, 2),
                stop_words='english',
                top_n=3,
                use_mmr=True,
                diversity=0.5
            )
        except Exception:
            keywords = []

        for keyword, score in keywords:
            all_concepts.append({
                'conceptId': f"concept-{len(all_concepts)}",
                'keyword': keyword,
                'chunkId': chunk.get('chunkId', ''),
                'startTime': chunk.get('startTime', 0),
                'endTime': chunk.get('endTime', 0),
                'score': round(score, 4),
                'chunkText': text
            })

    # Sort by score descending and take top 6-8
    all_concepts.sort(key=lambda c: c['score'], reverse=True)

    # Deduplicate by keyword similarity (case-insensitive exact match)
    seen_keywords = set()
    unique_concepts = []
    for concept in all_concepts:
        kw_lower = concept['keyword'].lower()
        if kw_lower not in seen_keywords:
            seen_keywords.add(kw_lower)
            unique_concepts.append(concept)

    # Return top 6-8 concepts
    return unique_concepts[:8]


def fallback_extraction(chunks):
    """Fallback: extract first meaningful phrase from each chunk."""
    concepts = []
    for chunk in chunks:
        text = chunk.get('text', '').strip()
        if not text:
            continue

        # Take the first sentence or first 5 words as concept keyword
        sentences = text.split('.')
        keyword = sentences[0].strip() if sentences else text
        words = keyword.split()
        if len(words) > 5:
            keyword = ' '.join(words[:5])

        if keyword:
            concepts.append({
                'conceptId': f"concept-{len(concepts)}",
                'keyword': keyword,
                'chunkId': chunk.get('chunkId', ''),
                'startTime': chunk.get('startTime', 0),
                'endTime': chunk.get('endTime', 0),
                'score': 0.5,
                'chunkText': text
            })

    return concepts[:8]


if __name__ == '__main__':
    try:
        input_data = sys.stdin.read()
        chunks = json.loads(input_data)

        if not isinstance(chunks, list):
            print(json.dumps({"error": "Input must be a JSON array of chunks"}), file=sys.stderr)
            sys.exit(1)

        concepts = extract_concepts(chunks)
        print(json.dumps(concepts))
        sys.exit(0)

    except json.JSONDecodeError as e:
        print(json.dumps({"error": f"Invalid JSON input: {str(e)}"}), file=sys.stderr)
        sys.exit(1)
    except Exception as e:
        print(json.dumps({"error": f"Concept extraction failed: {str(e)}"}), file=sys.stderr)
        sys.exit(1)
