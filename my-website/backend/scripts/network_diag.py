import socket
import ssl
import sys
import os
import pymongo
import certifi
import urllib.request
from dotenv import load_dotenv

# Load env safely
current_dir = os.getcwd()
env_path = os.path.join(current_dir, ".env")
if not os.path.exists(env_path):
    env_path = os.path.join(current_dir, "backend", ".env")
load_dotenv(env_path)

print("="*50)
print("NETWORK DIAGNOSTIC TOOL")
print("="*50)

# 1. Check Python & SSL
print(f"\n[1] Environment:")
print(f"Python: {sys.version}")
print(f"OpenSSL: {ssl.OPENSSL_VERSION}")
print(f"Certifi: {certifi.where()}")

# 2. Check Public IP (The most likely culprit)
print(f"\n[2] Network:")
public_ip = "UNKNOWN"
try:
    public_ip = urllib.request.urlopen('https://api.ipify.org').read().decode('utf8')
    print(f"YOUR PUBLIC IP IS: {public_ip}")
    print("PLEASE CHECK THIS IP IS WHITELISTED IN ATLAS")
except Exception as e:
    print(f"could not determine public ip: {e}")

# 3. Connection Test
print(f"\n[3] Connectivity Test:")
uri = os.getenv("MONGODB_URL")
if not uri:
    # Try constructing from parts if full URI not found
    import urllib.parse
    user = os.getenv("MONGO_USER")
    password = os.getenv("MONGO_PASSWORD")
    host = os.getenv("MONGO_HOST")
    db = os.getenv("MONGO_DB", "vishnav_db")
    if user and password and host:
        encoded_user = urllib.parse.quote_plus(user)
        encoded_password = urllib.parse.quote_plus(password)
        uri = f"mongodb+srv://{encoded_user}:{encoded_password}@{host}/{db}?appName=Cluster0"
    else:
        print("Could not find MONGODB_URL or parts in .env")
        sys.exit(1)

masked_uri = uri.split("@")[-1] if "@" in uri else "HIDDEN"
print(f"Target: ...@{masked_uri}")

try:
    # Use standard timeout, but connect=True to force immediate check
    client = pymongo.MongoClient(uri, 
                                 tlsCAFile=certifi.where(),
                                 serverSelectionTimeoutMS=5000,
                                 connectTimeoutMS=5000,
                                 socketTimeoutMS=5000)
    print("Attempting ping...")
    client.admin.command('ping')
    print("SUCCESS: Connection Established!")
except Exception as e:
    print(f"FAIL: {e}")
    
    # Analyze Error
    err_str = str(e).lower()
    if "ssl handshake failed" in err_str and "alert internal error" in err_str:
        print("\nDIAGNOSIS:")
        print("The server (Atlas) rejected the SSL Handshake with 'Internal Error'.")
        print("This is almost 100% caused by the Firewall/IP Whitelist.")
        print("Even if you added your IP before, it might have changed.")
        print(f"Ensure '{public_ip}' is in proper 'IP Access List' in Atlas.")
    elif "bad auth" in err_str:
         print("\nDIAGNOSIS:")
         print("Authentication failed. Check username/password.")

print("="*50)
