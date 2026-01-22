import urllib.request
import sys

try:
    ip = urllib.request.urlopen('https://api.ipify.org').read().decode('utf8')
    with open('public_ip.txt', 'w', encoding='utf-8') as f:
        f.write(ip)
    print(f"IP written to public_ip.txt: {ip}")
except Exception as e:
    print(f"Error: {e}")
