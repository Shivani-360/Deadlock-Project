import pandas as pd
import ast

def main():
    print("Loading CSV...")
    df = pd.read_csv("data/labeled_states.csv")
    print(f"Number of rows: {len(df)}")
    print("Parsing first row:")

    row = df.iloc[0]
    alloc = ast.literal_eval(row["allocation"])
    maxm = ast.literal_eval(row["maximum"])
    avail = ast.literal_eval(row["available"])
    label = row["label"]

    print("Allocation:", alloc)
    print("Maximum:", maxm)
    print("Available:", avail)
    print("Label:", label)

if __name__ == "__main__":
    main()
