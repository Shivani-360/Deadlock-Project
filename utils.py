def is_safe_state(allocation, maximum, available):
    """Check if the current state is safe."""
    n_processes = len(allocation)
    n_resources = len(available)

    work = available.copy()
    finish = [False] * n_processes
    need = [[maximum[i][j] - allocation[i][j] for j in range(n_resources)]
            for i in range(n_processes)]

    while True:
        found = False
        for i in range(n_processes):
            if not finish[i] and all(need[i][j] <= work[j] for j in range(n_resources)):
                for j in range(n_resources):
                    work[j] += allocation[i][j]
                finish[i] = True
                found = True
        if not found:
            break

    return all(finish)


def find_safe_sequence(allocation, maximum, available):
    """
    Suggest a safe sequence of process execution.
    Returns a list of process indices if safe sequence exists, else None.
    """
    import copy
    n_processes = len(allocation)
    n_resources = len(available)

    work = available.copy()
    finish = [False] * n_processes
    need = [[maximum[i][j] - allocation[i][j] for j in range(n_resources)]
            for i in range(n_processes)]
    sequence = []

    # Try to find a safe sequence
    while len(sequence) < n_processes:
        found = False
        for i in range(n_processes):
            if not finish[i] and all(need[i][j] <= work[j] for j in range(n_resources)):
                # simulate execution of process i
                for j in range(n_resources):
                    work[j] += allocation[i][j]
                finish[i] = True
                sequence.append(i)
                found = True
        if not found:
            break

    if len(sequence) == n_processes:
        return sequence
    else:
        # Could not find safe sequence
        return None
