import json
import os

log_path = r'C:\Users\user\.gemini\antigravity\brain\5f3f5d4b-9bce-450c-8331-908dab151f55\.system_generated\logs\overview.txt'
workspace = r'c:\Users\user\Desktop\manisha\Crime_Project'

with open(log_path, 'r', encoding='utf-8') as f:
    lines = f.readlines()

def get_content(idx):
    try:
        data = json.loads(lines[idx])
        tc = data.get('tool_calls', [])
        if not tc: return None
        args = tc[0].get('args', {})
        content = args.get('CodeContent') or args.get('ReplacementContent')
        if content:
            # The logs seem to store strings with literal escaped sequences
            # Let's try to evaluate it as a python string literal or just use json.loads
            # If it's wrapped in quotes, it's a JSON string.
            if content.startswith('"'):
                return json.loads(content)
            return content
    except Exception as e:
        print(f"Error at index {idx}: {e}")
    return None

files = {
    'app.py': 50,
    'index.html': 51,
    'style.css': 52,
    'script.js': 75
}

for filename, idx in files.items():
    content = get_content(idx)
    if content:
        with open(os.path.join(workspace, filename), 'w', encoding='utf-8', newline='') as f:
            f.write(content)
        print(f'Restored {filename}')
    else:
        print(f'Failed to get content for {filename}')

# Also restore server.ps1 if possible. 
# Looking at the logs, it might have been created earlier.
# But I can just create it.
with open(os.path.join(workspace, 'server.ps1'), 'w', encoding='utf-8') as f:
    f.write('py app.py')
