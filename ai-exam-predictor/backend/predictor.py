"""
Question Prediction Engine.
Generates likely exam questions based on topic analysis and pattern detection.
"""
import random
from typing import List, Dict, Any
from collections import defaultdict


class QuestionTemplates:
    """Templates for generating exam questions."""

    TEMPLATES = {
        "explain": [
            "Explain the concept of {topic} with relevant examples.",
            "Describe how {topic} works in detail.",
            "Provide a comprehensive explanation of {topic}.",
            "Elucidate the principles underlying {topic}.",
            "Explain the significance and application of {topic}.",
            "With the aid of a diagram, explain {topic}.",
            "Explain the role of {topic} in the broader context of the subject.",
            "Describe the process of {topic} step by step."
        ],
        "compare": [
            "Compare and contrast {topic_a} and {topic_b}.",
            "Differentiate between {topic_a} and {topic_b} highlighting key differences.",
            "Discuss the similarities and differences between {topic_a} and {topic_b}.",
            "In what ways do {topic_a} and {topic_b} differ? Explain with examples.",
            "Compare {topic_a} versus {topic_b} in terms of efficiency and application."
        ],
        "define": [
            "Define the term {topic} and explain its importance.",
            "What is {topic}? Provide a formal definition and example.",
            "Define {topic} and discuss its key characteristics.",
            "State and explain what is meant by {topic}.",
            "Give a precise definition of {topic} and illustrate with an example."
        ],
        "discuss": [
            "Discuss the advantages and disadvantages of {topic}.",
            "Critically discuss the impact of {topic} on modern systems.",
            "Discuss the various types/applications of {topic}.",
            "Evaluate the importance of {topic} in current practice.",
            "Discuss the challenges associated with implementing {topic}.",
            "Analyze the role of {topic} and its implications."
        ],
        "implement": [
            "Implement {topic} and explain your approach.",
            "Write a program/algorithm to demonstrate {topic}.",
            "Show how you would implement {topic} in a practical scenario.",
            "Design a solution for {topic} and justify your design choices.",
            "Write pseudocode or actual code to solve {topic}."
        ],
        "analyze": [
            "Analyze the performance/complexity of {topic}.",
            "Perform an analysis of {topic} under different conditions.",
            "Analyze the strengths and weaknesses of {topic}.",
            "Critically analyze the effectiveness of {topic}.",
            "Analyze how {topic} compares to alternative approaches."
        ],
        "apply": [
            "Apply {topic} to solve the following problem: [scenario].",
            "Demonstrate how {topic} can be used in a real-world application.",
            "Show a practical application of {topic} with justification.",
            "How would you apply {topic} in an enterprise environment?"
        ],
        "list": [
            "List and briefly explain the key features of {topic}.",
            "Enumerate the main components of {topic}.",
            "List the advantages and limitations of {topic}.",
            "Identify and describe the types of {topic}."
        ],
        "how": [
            "How does {topic} function? Explain with examples.",
            "How would you optimize/improve {topic}?",
            "How is {topic} implemented in practice?",
            "How do you handle {topic} in a distributed system?"
        ],
        "why": [
            "Why is {topic} important in modern computing/systems?",
            "Justify why {topic} is preferred over alternatives.",
            "Why does {topic} fail under certain conditions? Explain.",
            "Explain why {topic} is essential for [relevant domain]."
        ]
    }

    @classmethod
    def get_template(cls, question_type: str, **kwargs) -> str:
        """Get a random template for a question type."""
        templates = cls.TEMPLATES.get(question_type, cls.TEMPLATES["explain"])
        template = random.choice(templates)
        return template.format(**kwargs)


class QuestionPredictor:
    """Predict and generate likely exam questions."""

    def __init__(self, analyzer):
        self.analyzer = analyzer
        self.generated_questions = []

    def generate_questions(self, topics: List[Dict[str, Any]], num_questions: int = 15) -> List[Dict[str, Any]]:
        """Generate likely exam questions based on topics."""
        questions = []

        if not topics:
            return questions

        # Question type distribution based on detected patterns
        patterns = self.analyzer.get_patterns()
        pattern_counts = {p["pattern"].lower().replace(" ", "_"): p["count"] for p in patterns.get("patterns", [])}

        # Default distribution if no patterns detected
        type_weights = {
            "explain": pattern_counts.get("explain", 5),
            "discuss": pattern_counts.get("discuss", 4),
            "define": pattern_counts.get("define", 3),
            "compare": pattern_counts.get("compare", 3),
            "analyze": pattern_counts.get("analyze", 2),
            "implement": pattern_counts.get("implement", 2),
            "apply": pattern_counts.get("apply", 2),
            "how": pattern_counts.get("how", 2),
            "why": pattern_counts.get("why", 2),
            "list": pattern_counts.get("list", 1)
        }

        # Normalize weights
        total_weight = sum(type_weights.values())
        if total_weight == 0:
            total_weight = 1

        type_probs = {k: v / total_weight for k, v in type_weights.items()}

        question_types = list(type_probs.keys())
        weights = list(type_probs.values())

        used_combinations = set()

        for i in range(min(num_questions, len(topics) * 3)):
            # Select topic based on probability (higher prob = more likely)
            topic = random.choices(
                topics[:15], 
                weights=[t["probability"] for t in topics[:15]],
                k=1
            )[0]

            topic_name = topic["topic"]
            topic_prob = topic["probability"]

            # Select question type
            q_type = random.choices(question_types, weights=weights, k=1)[0]

            # For compare questions, need two topics
            if q_type == "compare":
                other_topics = [t for t in topics[:15] if t["topic"] != topic_name]
                if len(other_topics) >= 1:
                    topic_b = random.choice(other_topics)["topic"]
                    combo_key = (topic_name, topic_b, q_type)
                    if combo_key not in used_combinations:
                        used_combinations.add(combo_key)
                        question_text = QuestionTemplates.get_template(
                            q_type, topic_a=topic_name.replace("_", " ").title(), 
                            topic_b=topic_b.replace("_", " ").title()
                        )
                        questions.append(self._build_question(question_text, q_type, topic_name, topic_prob, topic_b))
                continue

            combo_key = (topic_name, q_type)
            if combo_key not in used_combinations:
                used_combinations.add(combo_key)
                question_text = QuestionTemplates.get_template(
                    q_type, topic=topic_name.replace("_", " ").title()
                )
                questions.append(self._build_question(question_text, q_type, topic_name, topic_prob))

            if len(questions) >= num_questions:
                break

        # Sort by probability (highest first)
        questions.sort(key=lambda x: x["probability"], reverse=True)
        self.generated_questions = questions
        return questions

    def _build_question(self, text: str, q_type: str, topic: str, probability: float, topic_b: str = None) -> Dict[str, Any]:
        """Build a question object."""
        # Adjust probability based on question type popularity
        type_boost = {
            "explain": 1.0,
            "discuss": 0.95,
            "define": 0.9,
            "compare": 0.92,
            "analyze": 0.88,
            "implement": 0.85,
            "apply": 0.87,
            "how": 0.9,
            "why": 0.88,
            "list": 0.82
        }

        adjusted_prob = min(99, probability * type_boost.get(q_type, 0.85))

        question = {
            "id": f"q_{random.randint(1000, 9999)}",
            "question": text,
            "type": q_type.replace("_", " ").title(),
            "topic": topic.replace("_", " ").title(),
            "probability": round(adjusted_prob, 1),
            "confidence": self._get_confidence_level(adjusted_prob),
            "marks_estimate": self._estimate_marks(q_type),
            "revision_priority": self._get_priority(adjusted_prob)
        }

        if topic_b:
            question["secondary_topic"] = topic_b.replace("_", " ").title()

        return question

    def _get_confidence_level(self, probability: float) -> str:
        """Get confidence level string."""
        if probability >= 80:
            return "Very High"
        elif probability >= 60:
            return "High"
        elif probability >= 40:
            return "Moderate"
        elif probability >= 20:
            return "Low"
        return "Very Low"

    def _estimate_marks(self, q_type: str) -> int:
        """Estimate marks for a question type."""
        marks_map = {
            "explain": 5,
            "discuss": 10,
            "define": 2,
            "compare": 5,
            "analyze": 10,
            "implement": 10,
            "apply": 8,
            "how": 5,
            "why": 5,
            "list": 3
        }
        return marks_map.get(q_type, 5)

    def _get_priority(self, probability: float) -> str:
        """Get revision priority."""
        if probability >= 75:
            return "🔥 Critical - Must Revise"
        elif probability >= 50:
            return "⚡ High Priority - Strongly Recommended"
        elif probability >= 30:
            return "📌 Moderate - Good to Know"
        return "💡 Low - Supplementary Reading"

    def get_revision_recommendations(self, topics: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Generate revision recommendations based on topics."""
        recommendations = []

        # High probability topics - critical
        high_prob = [t for t in topics if t["probability"] >= 70]
        if high_prob:
            recommendations.append({
                "priority": "Critical",
                "title": "Focus on High-Probability Topics",
                "description": f"The following topics have appeared frequently across {len(high_prob)} document(s) and are very likely to appear: {', '.join([t['topic'] for t in high_prob[:5]])}.",
                "action": "Spend 60% of revision time on these topics. Practice past questions related to these areas.",
                "topics": [t["topic"] for t in high_prob[:8]]
            })

        # Medium probability topics
        med_prob = [t for t in topics if 40 <= t["probability"] < 70]
        if med_prob:
            recommendations.append({
                "priority": "Important",
                "title": "Strengthen Medium-Probability Areas",
                "description": f"These topics show moderate recurrence: {', '.join([t['topic'] for t in med_prob[:5]])}.",
                "action": "Allocate 30% of revision time. Focus on understanding concepts rather than memorization.",
                "topics": [t["topic"] for t in med_prob[:8]]
            })

        # Pattern-based recommendations
        patterns = self.analyzer.get_patterns()
        top_patterns = patterns.get("patterns", [])[:3]
        if top_patterns:
            pattern_names = [p["pattern"] for p in top_patterns]
            recommendations.append({
                "priority": "Strategy",
                "title": "Question Pattern Strategy",
                "description": f"The most common question types are: {', '.join(pattern_names)}.",
                "action": "Practice answering questions in these formats. Prepare structured responses for each type.",
                "topics": pattern_names
            })

        # General recommendations
        recommendations.append({
            "priority": "General",
            "title": "General Exam Strategy",
            "description": "Based on the analysis of uploaded materials.",
            "action": "Review all definitions first, then practice application questions. Time yourself when answering.",
            "topics": ["Time Management", "Definitions", "Application"]
        })

        return recommendations


class TrendAnalyzer:
    """Analyze trends across multiple exam periods."""

    def __init__(self):
        self.period_data = defaultdict(list)

    def add_period(self, period_name: str, topics: List[Dict[str, Any]]):
        """Add topic data for a specific period."""
        self.period_data[period_name] = topics

    def get_trends(self) -> List[Dict[str, Any]]:
        """Identify trending topics across periods."""
        if len(self.period_data) < 2:
            return []

        # Track topic presence across periods
        topic_periods = defaultdict(list)
        for period, topics in self.period_data.items():
            for t in topics:
                topic_periods[t["topic"]].append({
                    "period": period,
                    "probability": t["probability"]
                })

        trends = []
        for topic, periods in topic_periods.items():
            if len(periods) >= 2:
                avg_prob = sum(p["probability"] for p in periods) / len(periods)
                trend = "increasing" if periods[-1]["probability"] > periods[0]["probability"] else "stable"

                trends.append({
                    "topic": topic,
                    "periods_appeared": len(periods),
                    "average_probability": round(avg_prob, 1),
                    "trend": trend,
                    "latest_probability": periods[-1]["probability"]
                })

        trends.sort(key=lambda x: x["periods_appeared"], reverse=True)
        return trends[:15]
