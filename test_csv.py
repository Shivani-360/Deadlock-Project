import pandas as pd
import ast

def main():
    print("Loading CSV...")
    df = pd.read_csv("data/labeled_states.csv")
    print(f"Rows loaded: {len(df)}")

    print("Parsing first row...")
    row = df.iloc[0]
    print("Allocation:", ast.literal_eval(row["allocation"]))
    print("Maximum:", ast.literal_eval(row["maximum"]))
    print("Available:", ast.literal_eval(row["available"]))
    print("Label:", row["label"])

if __name__ == "__main__":
    main()
