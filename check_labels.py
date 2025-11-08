import pandas as pd

def main():
    df = pd.read_csv("data/labeled_states.csv")
    print("Label counts:")
    print(df['label'].value_counts())

if __name__ == "__main__":
    main()
