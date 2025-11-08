import joblib
import ast
from recovery import recover_deadlock
from utils import is_safe_state, find_safe_sequence


def flatten_state(alloc, maxm, avail):
    flat = []
    for row in alloc:
        flat.extend(row)
    for row in maxm:
        flat.extend(row)
    flat.extend(avail)
    return flat


def main():
    print("Loading trained model...")
    clf = joblib.load("models/rf_model.joblib")
    print("Model loaded!\n")

    print("Enter the system state details:\n")

    try:
        alloc_str = input("Enter allocation matrix (e.g. [[1,0],[0,1]]): ")
        maxm_str = input("Enter maximum matrix (e.g. [[2,1],[1,2]]): ")
        avail_str = input("Enter available vector (e.g. [1,0]): ")
        priority_str = input("Enter process priority list (e.g. [3,1,2]) where higher = more priority: ")

        allocation = ast.literal_eval(alloc_str)
        maximum = ast.literal_eval(maxm_str)
        available = ast.literal_eval(avail_str)
        priorities = ast.literal_eval(priority_str)

        flat_state = flatten_state(allocation, maximum, available)
        prediction = clf.predict([flat_state])[0]

        if hasattr(clf, "predict_proba"):
            probs = clf.predict_proba([flat_state])[0]
            safe_conf, unsafe_conf = probs[0] * 100, probs[1] * 100
        else:
            safe_conf, unsafe_conf = 0, 0

        print()  # spacing for clean output

        if prediction == 0:
            print(f"🤖 AI Prediction: SAFE | Confidence: Safe={safe_conf:.2f}% Unsafe={unsafe_conf:.2f}% ✅")
            seq = find_safe_sequence(allocation, maximum, available)
            if seq:
                seq_str = " → ".join([f"P{p}" for p in seq])
                print(f"💡 Recommended safe execution sequence: {seq_str}")
        else:
            print(f"🤖 AI Prediction: UNSAFE | Confidence: Safe={safe_conf:.2f}% Unsafe={unsafe_conf:.2f}% ⚠️")

            seq = find_safe_sequence(allocation, maximum, available)
            if seq:
                seq_str = " → ".join([f"P{p}" for p in seq])
                print(f"💡 Suggested safe allocation sequence to prevent deadlock: {seq_str}")

            print("⚠️ Deadlock detected! Attempting priority-based recovery...\n")

            success, terminated_processes = recover_deadlock(allocation, maximum, available, priorities)
            if success:
                if terminated_processes:
                    print(f"✅ Recovery successful. Terminated/Preempted processes: {terminated_processes}")
                else:
                    print("✅ Recovery successful. No termination needed — system is now safe.")
            else:
                print("❌ Recovery failed. System remains in deadlock.")

    except Exception as e:
        print("Error in input or prediction:", e)


if __name__ == "__main__":
    main()
