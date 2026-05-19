"""
NLP Analysis Engine for Exam Question Prediction.
Uses TF-IDF, clustering, frequency analysis, and cosine similarity.
"""
import re
import string
import nltk
import numpy as np
import pandas as pd
from collections import Counter, defaultdict
from typing import List, Dict, Any, Tuple
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.cluster import KMeans
from sklearn.metrics.pairwise import cosine_similarity

# Download required NLTK data
try:
    nltk.data.find("tokenizers/punkt")
except LookupError:
    nltk.download("punkt", quiet=True)

try:
    nltk.data.find("corpora/stopwords")
except LookupError:
    nltk.download("stopwords", quiet=True)

try:
    nltk.data.find("taggers/averaged_perceptron_tagger")
except LookupError:
    nltk.download("averaged_perceptron_tagger", quiet=True)

try:
    nltk.data.find("corpora/wordnet")
except LookupError:
    nltk.download("wordnet", quiet=True)

from nltk.corpus import stopwords
from nltk.tokenize import word_tokenize, sent_tokenize
from nltk.stem import WordNetLemmatizer


class TextPreprocessor:
    """Clean and preprocess text for NLP analysis."""

    def __init__(self):
        self.lemmatizer = WordNetLemmatizer()
        self.stop_words = set(stopwords.words("english"))
        # Add custom stopwords for academic text
        self.stop_words.update([
            "question", "answer", "marks", "total", "section", "paper", "exam",
            "instructions", "time", "hours", "minutes", "candidate", "candidates",
            "attempt", "choose", "select", "write", "draw", "diagram", "figure",
            "table", "note", "notes", "reference", "references", "bibliography",
            "introduction", "conclusion", "abstract", "acknowledgement", "acknowledgements"
        ])

    def clean(self, text: str) -> str:
        """Basic text cleaning."""
        # Lowercase
        text = text.lower()
        # Remove extra whitespace
        text = re.sub(r"\s+", " ", text)
        # Remove special characters but keep alphanumeric and spaces
        text = re.sub(r"[^a-zA-Z0-9\s]", " ", text)
        return text.strip()

    def tokenize_and_filter(self, text: str) -> List[str]:
        """Tokenize, remove stopwords, and lemmatize."""
        tokens = word_tokenize(text)
        filtered = []
        for token in tokens:
            if (token not in self.stop_words 
                and len(token) > 2 
                and not token.isdigit()
                and token not in string.punctuation):
                lemma = self.lemmatizer.lemmatize(token)
                filtered.append(lemma)
        return filtered

    def preprocess(self, text: str) -> Tuple[str, List[str]]:
        """Full preprocessing pipeline."""
        cleaned = self.clean(text)
        tokens = self.tokenize_and_filter(cleaned)
        return cleaned, tokens

    def extract_sentences(self, text: str) -> List[str]:
        """Extract sentences from text."""
        return sent_tokenize(text)


class TopicAnalyzer:
    """Analyze topics using TF-IDF, clustering, and frequency analysis."""

    def __init__(self, max_features: int = 1000, n_clusters: int = 8):
        self.preprocessor = TextPreprocessor()
        self.max_features = max_features
        self.n_clusters = n_clusters
        self.vectorizer = TfidfVectorizer(
            max_features=max_features,
            stop_words="english",
            ngram_range=(1, 2),
            min_df=1,
            max_df=0.95
        )
        self.tfidf_matrix = None
        self.feature_names = None
        self.kmeans = None
        self.documents = []
        self.raw_texts = []
        self.all_tokens = []
        self.word_freq = Counter()
        self.topic_data = {}

    def add_document(self, raw_text: str, doc_id: str = None):
        """Add a document to the analyzer."""
        self.raw_texts.append(raw_text)
        cleaned, tokens = self.preprocessor.preprocess(raw_text)
        self.documents.append(cleaned)
        self.all_tokens.extend(tokens)
        self.word_freq.update(tokens)

        if doc_id is None:
            doc_id = f"doc_{len(self.documents)}"

        return {
            "doc_id": doc_id,
            "word_count": len(tokens),
            "sentence_count": len(self.preprocessor.extract_sentences(raw_text))
        }

    def fit(self):
        """Fit TF-IDF and clustering models."""
        if not self.documents:
            return

        # Fit TF-IDF
        self.tfidf_matrix = self.vectorizer.fit_transform(self.documents)
        self.feature_names = self.vectorizer.get_feature_names_out()

        # Cluster topics
        n_clusters = min(self.n_clusters, len(self.documents))
        if n_clusters >= 2:
            self.kmeans = KMeans(n_clusters=n_clusters, random_state=42, n_init=10)
            self.kmeans.fit(self.tfidf_matrix)

        # Build topic data
        self._build_topic_data()

    def _build_topic_data(self):
        """Build comprehensive topic data structure."""
        if self.tfidf_matrix is None:
            return

        # Get top keywords per document
        doc_topics = []
        for i in range(len(self.documents)):
            scores = self.tfidf_matrix[i].toarray()[0]
            top_indices = scores.argsort()[-20:][::-1]
            top_keywords = [
                {"word": self.feature_names[idx], "score": float(scores[idx])}
                for idx in top_indices if scores[idx] > 0
            ]
            doc_topics.append({
                "doc_id": i,
                "keywords": top_keywords[:10]
            })

        # Aggregate topic frequencies
        topic_counter = Counter()
        keyword_scores = defaultdict(float)

        for doc in doc_topics:
            for kw in doc["keywords"]:
                word = kw["word"]
                score = kw["score"]
                topic_counter[word] += 1
                keyword_scores[word] += score

        # Calculate probabilities
        total_docs = len(self.documents)
        max_freq = max(topic_counter.values()) if topic_counter else 1

        topics = []
        for word, freq in topic_counter.most_common(50):
            # Probability based on frequency across docs + TF-IDF score
            freq_prob = (freq / total_docs) * 100
            tfidf_avg = keyword_scores[word] / freq
            # Combined score weighted
            probability = min(99, (freq_prob * 0.6 + tfidf_avg * 40))

            topics.append({
                "topic": word,
                "frequency": freq,
                "probability": round(probability, 1),
                "tfidf_score": round(tfidf_avg, 4),
                "documents_appeared": freq
            })

        # Sort by probability
        topics.sort(key=lambda x: x["probability"], reverse=True)

        self.topic_data = {
            "topics": topics,
            "total_documents": total_docs,
            "total_words": len(self.all_tokens),
            "unique_words": len(self.word_freq),
            "top_keywords": topics[:20]
        }

    def get_topics(self, limit: int = 20) -> List[Dict[str, Any]]:
        """Get predicted topics ranked by probability."""
        if not self.topic_data:
            return []
        return self.topic_data.get("topics", [])[:limit]

    def get_statistics(self) -> Dict[str, Any]:
        """Get analysis statistics."""
        if not self.topic_data:
            return {}

        # Word frequency distribution
        most_common = self.word_freq.most_common(30)
        freq_distribution = [
            {"word": word, "count": count}
            for word, count in most_common
        ]

        # Topic probability distribution for charts
        topic_probs = [
            {"name": t["topic"], "probability": t["probability"], "frequency": t["frequency"]}
            for t in self.topic_data.get("topics", [])[:15]
        ]

        return {
            "total_documents": self.topic_data.get("total_documents", 0),
            "total_words": self.topic_data.get("total_words", 0),
            "unique_words": self.topic_data.get("unique_words", 0),
            "word_frequency": freq_distribution,
            "topic_probabilities": topic_probs,
            "average_words_per_doc": round(
                self.topic_data.get("total_words", 0) / max(1, self.topic_data.get("total_documents", 1)), 1
            )
        }

    def get_similarity_matrix(self) -> List[List[float]]:
        """Get cosine similarity between documents."""
        if self.tfidf_matrix is None or len(self.documents) < 2:
            return []

        sim_matrix = cosine_similarity(self.tfidf_matrix)
        return sim_matrix.tolist()

    def get_document_keywords(self, doc_index: int, top_n: int = 10) -> List[Dict[str, Any]]:
        """Get top keywords for a specific document."""
        if self.tfidf_matrix is None or doc_index >= len(self.documents):
            return []

        scores = self.tfidf_matrix[doc_index].toarray()[0]
        top_indices = scores.argsort()[-top_n:][::-1]

        return [
            {"word": self.feature_names[idx], "score": float(scores[idx])}
            for idx in top_indices if scores[idx] > 0
        ]

    def detect_question_patterns(self) -> Dict[str, Any]:
        """Detect common question patterns in the text."""
        patterns = {
            "explain": 0,
            "describe": 0,
            "compare": 0,
            "contrast": 0,
            "differentiate": 0,
            "discuss": 0,
            "define": 0,
            "list": 0,
            "what_is": 0,
            "how": 0,
            "why": 0,
            "analyze": 0,
            "evaluate": 0,
            "implement": 0,
            "solve": 0,
            "prove": 0,
            "draw": 0,
            "illustrate": 0
        }

        question_words = ["what", "how", "why", "when", "where", "which", "who", "whose", "whom"]

        for text in self.raw_texts:
            text_lower = text.lower()
            for pattern in patterns:
                if pattern == "what_is":
                    patterns[pattern] += len(re.findall(r"what is", text_lower))
                else:
                    patterns[pattern] += len(re.findall(rf"\b{pattern}\b", text_lower))

        # Convert to list format
        pattern_list = [
            {"pattern": k.replace("_", " ").title(), "count": v}
            for k, v in sorted(patterns.items(), key=lambda x: x[1], reverse=True)
            if v > 0
        ]

        return {
            "patterns": pattern_list,
            "total_pattern_occurrences": sum(patterns.values())
        }


class ExamAnalyzer:
    """Main analyzer class that orchestrates document analysis."""

    def __init__(self):
        self.analyzer = TopicAnalyzer()
        self.uploaded_files = []

    def add_paper(self, filename: str, text: str):
        """Add an exam paper for analysis."""
        doc_info = self.analyzer.add_document(text, filename)
        self.uploaded_files.append({
            "filename": filename,
            "word_count": doc_info["word_count"],
            "sentence_count": doc_info["sentence_count"]
        })

    def analyze(self):
        """Run full analysis."""
        self.analyzer.fit()

    def get_topics(self, limit: int = 20):
        """Get predicted topics."""
        return self.analyzer.get_topics(limit)

    def get_statistics(self):
        """Get full statistics."""
        return self.analyzer.get_statistics()

    def get_patterns(self):
        """Get question patterns."""
        return self.analyzer.detect_question_patterns()

    def get_uploaded_files(self):
        """Get list of uploaded files."""
        return self.uploaded_files
