import copy
from banker import check_state

def recover_deadlock(allocation, maximum, available, priorities):
    n_processes = len(allocation)
    n_resources = len(available)

    alloc = copy.deepcopy(allocation)
    maxm = copy.deepcopy(maximum)
    avail = copy.deepcopy(available)

    terminated_or_preempted = []

    print("\n🔍 Starting deadlock recovery process...\n")

    # Step 1: Initial safety check
    state_label = check_state(alloc, maxm, avail)
    if state_label == "Safe":
        print("✅ Recovery successful. No termination needed — system is now safe.")
        return True, terminated_or_preempted

    # Step 2: Start recovery loop
    while True:
        # Identify deadlocked processes — those still holding resources
        deadlocked = [i for i in range(n_processes) if sum(alloc[i]) > 0]

        if deadlocked:
            deadlocked_str = ", ".join([f"P{p}" for p in deadlocked])
            print(f"🚨 Deadlock detected involving processes: {deadlocked_str}")
        else:
            print("⚠️ No specific deadlocked process found, but system unsafe.")
            return False, terminated_or_preempted

        # Sort processes by priority (lowest first)
        sorted_procs = sorted(deadlocked, key=lambda p: priorities[p])

        # Select victim (lowest priority)
        victim = sorted_procs[0]
        print(f"⚙️ Preempting resources from Process P{victim} (Priority={priorities[victim]})")

        # Release victim's resources
        for r in range(n_resources):
            avail[r] += alloc[victim][r]
            alloc[victim][r] = 0
            maxm[victim][r] = 0

        terminated_or_preempted.append(victim)
        print(f"✅ Process P{victim} released its resources successfully.\n")

        # Recheck safety
        state_label = check_state(alloc, maxm, avail)
        if state_label == "Safe":
            print(f"✅ Recovery successful. Terminated/Preempted processes: {terminated_or_preempted}")
            return True, terminated_or_preempted

        # If still unsafe, continue loop
        if len(terminated_or_preempted) == n_processes:
            print("❌ Recovery failed. All processes terminated but system still unsafe.")
            return False, terminated_or_preempted
