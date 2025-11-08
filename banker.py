from utils import is_safe_state

def check_state(allocation, maximum, available):
    return "Safe" if is_safe_state(allocation, maximum, available) else "Unsafe"
