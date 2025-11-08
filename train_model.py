import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report
import joblib
import ast
import time

def flatten_state(alloc, maxm, avail):
    flat = []
    for row in alloc:
        flat.extend(row)
    for row in maxm:
        flat.extend(row)
    flat.extend(avail)
    return flat

def main():
    print("Training started...")
    start_time = time.time()
    print("Loading dataset...")
    df = pd.read_csv("data/labeled_states.csv")
    print(f"Dataset loaded with {len(df)} rows. Time elapsed: {time.time() - start_time:.2f}s")

    X, y = [], []
    for i, row in df.iterrows():
        if i % 100 == 0:
            print(f"Processing row {i}...")
        alloc = ast.literal_eval(row["allocation"])
        maxm = ast.literal_eval(row["maximum"])
        avail = ast.literal_eval(row["available"])
        flat = flatten_state(alloc, maxm, avail)
        X.append(flat)
        # Map label to 0 for Safe, 1 for Unsafe
        y.append(0 if row["label"] == "Safe" else 1)

    X = np.array(X)
    y = np.array(y)

    print("Data preprocessing done. Time elapsed: {:.2f}s".format(time.time() - start_time))

    print("Splitting dataset into train/test...")
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    print(f"Split done. Train size: {len(X_train)}, Test size: {len(X_test)}. Time elapsed: {time.time() - start_time:.2f}s")

    print("Training Random Forest model...")
    clf = RandomForestClassifier(n_estimators=100, random_state=42, class_weight='balanced', n_jobs=-1)
    clf.fit(X_train, y_train)
    print(f"Model training completed. Time elapsed: {time.time() - start_time:.2f}s")

    print("Making predictions on test set...")
    y_pred = clf.predict(X_test)

    print(classification_report(y_test, y_pred, zero_division=0))

    print("Saving model...")
    joblib.dump(clf, "models/rf_model.joblib")
    print("Model saved to models/rf_model.joblib")

if __name__ == "__main__":
    main()
