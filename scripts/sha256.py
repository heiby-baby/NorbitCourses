import hashlib
import sys

def main():
    if len(sys.argv) != 2:
        print(f"Usage: {sys.argv[0]} <password>")
        sys.exit(1)
    
    password = sys.argv[1].encode('utf-8')
    hash_result = hashlib.sha256(password).hexdigest()
    print(hash_result)

if __name__ == "__main__":
    main()