# 🔥 AI Exam Question Predictor

A complete full-stack AI-powered web application that analyzes past exam papers, CATs, and revision materials to predict likely exam topics and generate possible questions using NLP and Machine Learning.

---

## 📁 Project Structure

```
ai-exam-predictor/
├── backend/
│   ├── app.py                 # Flask API server
│   ├── analyzer.py            # NLP analysis engine (TF-IDF, clustering, frequency)
│   ├── predictor.py           # Question generation & prediction logic
│   ├── requirements.txt       # Python dependencies
│   ├── utils/
│   │   ├── __init__.py
│   │   └── file_parser.py     # PDF/DOCX/TXT text extraction
│   └── uploads/               # Uploaded files storage
├── frontend/
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── index.css          # Global styles
│       ├── services/
│       │   └── api.js         # API communication layer
│       ├── components/
│       │   ├── Navbar.jsx
│       │   ├── FileUploader.jsx
│       │   ├── TopicList.jsx
│       │   ├── TopicChart.jsx
│       │   ├── QuestionCard.jsx
│       │   ├── StatsCard.jsx
│       │   ├── PatternChart.jsx
│       │   ├── RecommendationCard.jsx
│       │   └── LoadingScreen.jsx
│       └── pages/
│           ├── Home.jsx
│           ├── Upload.jsx
│           ├── Dashboard.jsx
│           └── Questions.jsx
├── example_paper_1.txt        # Sample exam paper (Computer Science)
├── example_paper_2.txt        # Sample exam paper (Data Structures)
└── example_paper_3.txt        # Sample exam paper (Software Engineering)
```

---

## ⚙️ Setup Instructions

### Prerequisites
- Python 3.10 or 3.11
- Node.js 18+ and npm
- Windows, macOS, or Linux

---

### 1️⃣ Backend Setup

Open a terminal and navigate to the backend folder:

```bash
cd ai-exam-predictor/backend
```

Create a Python virtual environment:

```bash
# Windows
python -m venv venv
venv\Scripts\activate

# macOS/Linux
python3 -m venv venv
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Download NLTK data (first run only):

```bash
python -c "import nltk; nltk.download('punkt'); nltk.download('stopwords'); nltk.download('averaged_perceptron_tagger'); nltk.download('wordnet')"
```

Run the Flask server:

```bash
python app.py
```

The backend will start at: **http://localhost:5000**

---

### 2️⃣ Frontend Setup

Open a **new** terminal and navigate to the frontend folder:

```bash
cd ai-exam-predictor/frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

The frontend will start at: **http://localhost:5173**

---

## 🚀 How to Use

1. **Start both servers** (backend on port 5000, frontend on port 5173)
2. Open your browser and go to **http://localhost:5173**
3. Navigate to **Upload** page
4. Drag & drop or select your exam papers (PDF, DOCX, or TXT)
5. Click **Run AI Analysis**
6. Go to **Dashboard** to see:
   - Topic probability charts
   - Keyword frequency graphs
   - Pattern detection
   - Revision recommendations
7. Go to **Questions** page to see AI-generated likely exam questions
8. Filter, search, and export questions for your revision

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Backend health check |
| POST | `/api/upload` | Upload exam papers |
| POST | `/api/analyze` | Run NLP analysis |
| GET | `/api/topics` | Get predicted topics |
| GET | `/api/questions` | Get generated questions |
| GET | `/api/statistics` | Get analytics data |
| GET | `/api/patterns` | Get question patterns |
| GET | `/api/recommendations` | Get revision tips |
| GET | `/api/files` | List uploaded files |
| POST | `/api/reset` | Reset all data |

---

## 🧠 AI / ML Technologies Used

- **TF-IDF Vectorization** — For topic importance scoring
- **K-Means Clustering** — For topic grouping
- **Cosine Similarity** — For document comparison
- **NLTK** — Tokenization, stopword removal, lemmatization
- **scikit-learn** — Machine learning pipeline
- **Frequency Analysis** — Pattern detection across documents

---

## 🎨 Frontend Technologies

- React 18 + Vite
- React Router DOM
- Recharts (charts & visualizations)
- Framer Motion (animations)
- Lucide React (icons)
- Axios (API calls)

---

## 📄 Example Test Files

Three example exam papers are included:
- `example_paper_1.txt` — Computer Science Final Exam
- `example_paper_2.txt` — Data Structures Mid-Term
- `example_paper_3.txt` — Software Engineering Revision

Upload these to test the system immediately!

---

## 🔧 Troubleshooting

### NLTK Data Not Found
```bash
python -c "import nltk; nltk.download('all')"
```

### CORS Issues
The backend already has CORS configured for `localhost:5173`. If using a different port, update `app.py` CORS settings.

### Port Already in Use
- Backend: Change port in `app.py` (line with `app.run(port=...)`)
- Frontend: Change port in `vite.config.js`

### PDF Text Extraction Issues
Some PDFs may have scanned images. The app uses PyPDF2 which extracts text layers. For image-based PDFs, OCR would be needed (not included in this version).

---

## 📊 Sample Output

### Predicted Topics
```json
{
  "topics": [
    { "topic": "recursion", "probability": 92.5, "frequency": 5 },
    { "topic": "sql joins", "probability": 87.3, "frequency": 4 },
    { "topic": "binary trees", "probability": 79.1, "frequency": 4 }
  ]
}
```

### Generated Questions
```json
{
  "questions": [
    {
      "id": "q_1234",
      "question": "Explain the concept of Recursion with relevant examples.",
      "type": "Explain",
      "topic": "Recursion",
      "probability": 92.5,
      "marks_estimate": 5
    }
  ]
}
```

---

## 📝 License

This project is for educational and portfolio purposes.

---

**Built with ❤️ for university students who want to revise smarter.**
