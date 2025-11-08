import numpy as np
import pandas as pd
import argparse
from banker import check_state

def generate_state(n_processes=3, n_resources=3):
    allocation = np.random.randint(0, 5, size=(n_processes, n_resources))
    maximum = allocation + np.random.randint(0, 3, size=(n_processes, n_resources))
    available = np.random.randint(1, 5, size=(n_resources,))
    return allocation.tolist(), maximum.tolist(), available.tolist()

def main(n=1000, out="data/labeled_states.csv", unsafe_ratio=0.5):
    records = []
    unsafe_count = int(n * unsafe_ratio)
    safe_count = n - unsafe_count

    print(f"Generating {safe_count} safe states and {unsafe_count} unsafe states...")

    # Generate safe states
    while len([r for r in records if r["label"] == "Safe"]) < safe_count:
        alloc, maxm, avail = generate_state()
        label = check_state(alloc, maxm, avail)
        if label == "Safe":
            records.append({
                "allocation": str(alloc),
                "maximum": str(maxm),
                "available": str(avail),
                "label": label
            })

    # Generate unsafe states
    while len([r for r in records if r["label"] == "Unsafe"]) < unsafe_count:
        alloc, maxm, avail = generate_state()
        label = check_state(alloc, maxm, avail)
        if label == "Unsafe":
            records.append({
                "allocation": str(alloc),
                "maximum": str(maxm),
                "available": str(avail),
                "label": label
            })

    df = pd.DataFrame(records)
    df.to_csv(out, index=False)
    print(f"Saved {len(df)} records to {out}")

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--n", type=int, default=1000)
    parser.add_argument("--out", type=str, default="data/labeled_states.csv")
    parser.add_argument("--unsafe_ratio", type=float, default=0.5, help="Fraction of unsafe states to generate (0 to 1)")
    args = parser.parse_args()

    main(args.n, args.out, args.unsafe_ratio)
