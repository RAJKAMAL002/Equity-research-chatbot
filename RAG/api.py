from flask import Flask, request, jsonify
from flask_cors import CORS

from Query import ask_question

app = Flask(__name__)
CORS(app)

CORS(
    app,
    resources={
        r"/*": {
            "origins": [
                "http://localhost:5173"
            ]
        }
    }
)

@app.route("/ask", methods=["POST"])
def ask():

    data = request.get_json()

    if not data:
        return jsonify({
            "error": "Request body missing"
        }), 400

    question = data.get("question")

    if not question:
        return jsonify({
            "error": "question is required"
        }), 400

    try:

        result = ask_question(question)

        return jsonify(result)

    except Exception as e:

        return jsonify({
            "error": str(e)
        }), 500


@app.route("/health")
def health():
    return jsonify({
        "status": "UP"
    })

if __name__ == "__main__":
    app.run(
        host="127.0.0.1",   # no longer exposed externally
        port=5000,
        debug=True
    )