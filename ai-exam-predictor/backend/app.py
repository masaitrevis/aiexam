"""
AI Exam Question Predictor - Flask Backend
==========================================
Main Flask application serving the AI-powered exam prediction API.
"""
import os
import io
import uuid
from datetime import datetime
from flask import Flask, request, jsonify
from flask_cors import CORS
from werkzeug.utils import secure_filename

from analyzer import ExamAnalyzer
from predictor import QuestionPredictor, TrendAnalyzer
from utils.file_parser import parse_file

# Configuration
UPLOAD_FOLDER = "uploads"
ALLOWED_EXTENSIONS = {"pdf", "docx", "txt"}
MAX_CONTENT_LENGTH = 50 * 1024 * 1024  # 50MB max file size

app = Flask(__name__)
app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER
app.config["MAX_CONTENT_LENGTH"] = MAX_CONTENT_LENGTH
CORS(app, resources={
    r"/api/*": {
        "origins": ["http://localhost:5173", "http://localhost:3000", "http://127.0.0.1:5173"],
        "methods": ["GET", "POST", "OPTIONS"],
        "allow_headers": ["Content-Type", "Authorization"]
    }
})

# Global analyzer instance
exam_analyzer = ExamAnalyzer()
question_predictor = None
trend_analyzer = TrendAnalyzer()


def allowed_file(filename):
    """Check if file extension is allowed."""
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS


@app.route("/api/health", methods=["GET"])
def health_check():
    """Health check endpoint."""
    return jsonify({
        "status": "healthy",
        "service": "AI Exam Question Predictor",
        "version": "1.0.0",
        "timestamp": datetime.now().isoformat(),
        "documents_loaded": len(exam_analyzer.get_uploaded_files()),
        "analyzed": exam_analyzer.analyzer.topic_data != {}
    })


@app.route("/api/upload", methods=["POST"])
def upload_files():
    """Upload exam papers endpoint."""
    if "files" not in request.files:
        return jsonify({"error": "No files provided"}), 400

    files = request.files.getlist("files")
    if not files or all(f.filename == "" for f in files):
        return jsonify({"error": "No files selected"}), 400

    uploaded = []
    errors = []

    for file in files:
        if file.filename == "":
            continue

        if not allowed_file(file.filename):
            errors.append(f"{file.filename}: Unsupported file type. Use PDF, DOCX, or TXT.")
            continue

        try:
            # Read file into memory
            file_stream = io.BytesIO(file.read())
            filename = secure_filename(file.filename)

            # Parse file
            text = parse_file(file_stream, filename)

            if not text or len(text.strip()) < 10:
                errors.append(f"{filename}: File appears to be empty or unreadable.")
                continue

            # Add to analyzer
            exam_analyzer.add_paper(filename, text)

            uploaded.append({
                "filename": filename,
                "status": "success",
                "word_count": len(text.split()),
                "character_count": len(text)
            })

        except Exception as e:
            errors.append(f"{file.filename}: {str(e)}")

    return jsonify({
        "uploaded": uploaded,
        "errors": errors,
        "total_uploaded": len(uploaded),
        "total_errors": len(errors),
        "message": f"Successfully uploaded {len(uploaded)} file(s)" if uploaded else "No files were uploaded"
    })


@app.route("/api/analyze", methods=["POST"])
def analyze_papers():
    """Run analysis on all uploaded papers."""
    global question_predictor

    if not exam_analyzer.get_uploaded_files():
        return jsonify({"error": "No documents uploaded. Please upload exam papers first."}), 400

    try:
        # Run analysis
        exam_analyzer.analyze()

        # Initialize question predictor
        question_predictor = QuestionPredictor(exam_analyzer.analyzer)

        # Get topics
        topics = exam_analyzer.get_topics(30)

        # Get statistics
        stats = exam_analyzer.get_statistics()

        # Get patterns
        patterns = exam_analyzer.get_patterns()

        return jsonify({
            "status": "success",
            "message": "Analysis complete",
            "documents_analyzed": len(exam_analyzer.get_uploaded_files()),
            "topics_detected": len(topics),
            "top_topics": topics[:10],
            "statistics": stats,
            "patterns": patterns
        })

    except Exception as e:
        return jsonify({"error": f"Analysis failed: {str(e)}"}), 500


@app.route("/api/topics", methods=["GET"])
def get_topics():
    """Get predicted topics."""
    limit = request.args.get("limit", 20, type=int)
    topics = exam_analyzer.get_topics(limit)

    if not topics:
        return jsonify({"error": "No topics available. Run analysis first."}), 400

    return jsonify({
        "topics": topics,
        "total": len(topics),
        "generated_at": datetime.now().isoformat()
    })


@app.route("/api/questions", methods=["GET"])
def get_questions():
    """Get generated likely exam questions."""
    global question_predictor

    num_questions = request.args.get("limit", 15, type=int)

    if question_predictor is None:
        # Try to initialize if analysis was done
        topics = exam_analyzer.get_topics(30)
        if not topics:
            return jsonify({"error": "No analysis data. Please upload and analyze papers first."}), 400
        question_predictor = QuestionPredictor(exam_analyzer.analyzer)

    topics = exam_analyzer.get_topics(30)
    questions = question_predictor.generate_questions(topics, num_questions)

    return jsonify({
        "questions": questions,
        "total": len(questions),
        "generated_at": datetime.now().isoformat()
    })


@app.route("/api/statistics", methods=["GET"])
def get_statistics():
    """Get full analysis statistics."""
    stats = exam_analyzer.get_statistics()

    if not stats:
        return jsonify({"error": "No statistics available. Run analysis first."}), 400

    # Add uploaded files info
    files = exam_analyzer.get_uploaded_files()

    return jsonify({
        "statistics": stats,
        "uploaded_files": files,
        "generated_at": datetime.now().isoformat()
    })


@app.route("/api/patterns", methods=["GET"])
def get_patterns():
    """Get detected question patterns."""
    patterns = exam_analyzer.get_patterns()

    return jsonify({
        "patterns": patterns,
        "generated_at": datetime.now().isoformat()
    })


@app.route("/api/recommendations", methods=["GET"])
def get_recommendations():
    """Get revision recommendations."""
    global question_predictor

    topics = exam_analyzer.get_topics(30)
    if not topics:
        return jsonify({"error": "No topics available. Run analysis first."}), 400

    if question_predictor is None:
        question_predictor = QuestionPredictor(exam_analyzer.analyzer)

    recommendations = question_predictor.get_revision_recommendations(topics)

    return jsonify({
        "recommendations": recommendations,
        "generated_at": datetime.now().isoformat()
    })


@app.route("/api/files", methods=["GET"])
def get_files():
    """Get list of uploaded files."""
    files = exam_analyzer.get_uploaded_files()
    return jsonify({
        "files": files,
        "total": len(files)
    })


@app.route("/api/reset", methods=["POST"])
def reset_analysis():
    """Reset all analysis data."""
    global exam_analyzer, question_predictor

    exam_analyzer = ExamAnalyzer()
    question_predictor = None

    return jsonify({
        "status": "success",
        "message": "All analysis data has been reset"
    })


@app.errorhandler(413)
def too_large(e):
    """Handle file too large error."""
    return jsonify({"error": "File too large. Maximum size is 50MB."}), 413


@app.errorhandler(500)
def server_error(e):
    """Handle server errors."""
    return jsonify({"error": "Internal server error"}), 500


if __name__ == "__main__":
    # Ensure upload directory exists
    os.makedirs(UPLOAD_FOLDER, exist_ok=True)

    print("=" * 60)
    print("  AI Exam Question Predictor - Backend Server")
    print("=" * 60)
    print("  API Endpoints:")
    print("  - GET  /api/health          -> Health check")
    print("  - POST /api/upload          -> Upload files")
    print("  - POST /api/analyze         -> Run analysis")
    print("  - GET  /api/topics          -> Get predicted topics")
    print("  - GET  /api/questions       -> Get likely questions")
    print("  - GET  /api/statistics      -> Get analytics")
    print("  - GET  /api/patterns        -> Get question patterns")
    print("  - GET  /api/recommendations -> Get revision tips")
    print("  - GET  /api/files           -> List uploaded files")
    print("  - POST /api/reset           -> Reset all data")
    print("=" * 60)
    print("  Server running at: http://localhost:5000")
    print("=" * 60)

    app.run(host="0.0.0.0", port=5000, debug=True)
