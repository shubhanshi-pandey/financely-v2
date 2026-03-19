import numpy as np
from sklearn.ensemble import IsolationForest

class AnomalyDetector:
    def __init__(self):
        self.model = IsolationForest(
            n_estimators=100,
            contamination=0.1,
            random_state=42
        )
        self.trained = False

    def train(self, transactions):
        """
        transactions: list of dicts
        """
        X = []
        for t in transactions:
            X.append([
                t["amount"],
                t["day"],
                t["month"]
            ])

        X = np.array(X)
        self.model.fit(X)
        self.trained = True

    def predict(self, transaction):
        """
        transaction: single dict
        """
        X = np.array([[ 
            transaction["amount"],
            transaction["day"],
            transaction["month"]
        ]])

        prediction = self.model.predict(X)
        score = self.model.decision_function(X)

        return {
            "is_anomaly": prediction[0] == -1,
            "anomaly_score": float(score[0])
        }