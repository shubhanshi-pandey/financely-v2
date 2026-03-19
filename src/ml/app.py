from flask import Flask, request, jsonify
from model import AnomalyDetector

app = Flask(__name__)

detector = AnomalyDetector()

# Dummy historical data for training
historical_data = [
    {"amount": 500, "day": 1, "month": 10},
    {"amount": 700, "day": 5, "month": 10},
    {"amount": 600, "day": 8, "month": 10},
    {"amount": 800, "day": 12, "month": 10},
    {"amount": 550, "day": 18, "month": 10}
]

detector.train(historical_data)

@app.route("/detect", methods=["POST"])
def detect():
    data = request.json

    result = detector.predict({
        "amount": data["amount"],
        "day": data["day"],
        "month": data["month"]
    })

    return jsonify(result)

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8080)