import pandas as pd
import numpy as np
import joblib
import ast
from sklearn.metrics import classification_report

def flatten_state(alloc, maxm, avail):
    flat = []
    for row in alloc:
        flat.extend(row)
    for row in maxm:
        flat.extend(row)
    flat.extend(avail)
    return flat

def main():
    print("Loading model...")
    clf = joblib.load("models/rf_model.joblib")

    print("Loading test data...")
    df = pd.read_csv("data/labeled_states.csv")  # Or use a separate test file if you have one

    X, y = [], []
    for _, row in df.iterrows():
        alloc = ast.literal_eval(row["allocation"])
        maxm = ast.literal_eval(row["maximum"])
        avail = ast.literal_eval(row["available"])
        flat = flatten_state(alloc, maxm, avail)
        X.append(flat)
        y.append(0 if row["label"] == "Safe" else 1)

    X = np.array(X)
    y = np.array(y)

    print("Making predictions...")
    y_pred = clf.predict(X)

    print(classification_report(y, y_pred, zero_division=0))

if __name__ == "__main__":
    main()
