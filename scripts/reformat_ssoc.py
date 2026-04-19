import os
import re

config_py_content = """import re
import os

def get_gas_url():
    # SSOC: Read from config.js which is the single source of truth for the project
    config_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'js', 'config.js')
    if os.path.exists(config_path):
        with open(config_path, 'r', encoding='utf-8') as f:
            content = f.read()
            match = re.search(r"API_URL:\s*'([^']+)'", content)
            if match:
                return match.group(1)
    raise Exception("Could not find API_URL in config.js")
"""

scripts_dir = r"c:\Projects\VuiHoc_Pro\scripts"

with open(os.path.join(scripts_dir, "config.py"), "w", encoding="utf-8") as f:
    f.write(config_py_content)

for filename in os.listdir(scripts_dir):
    if filename.endswith(".py") and filename != "config.py" and filename != "reformat_ssoc.py":
        filepath = os.path.join(scripts_dir, filename)
        with open(filepath, "r", encoding="utf-8") as f:
            content = f.read()
        
        original_content = content
        
        # Replace occurrences of GAS_URL = "https://script.../exec"
        content = re.sub(
            r'GAS_URL\s*=\s*[\'"]https://script\.google\.com/[^\'"]+[\'"]',
            'GAS_URL = get_gas_url()',
            content
        )
        
        # Replace occurrences of app_url = 'https://script.../exec'
        content = re.sub(
            r'app_url\s*=\s*[\'"]https://script\.google\.com/[^\'"]+[\'"]',
            'app_url = get_gas_url()',
            content
        )
        
        if content != original_content:
            # We need to inject the import statement
            if "from config import get_gas_url" not in content:
                # Add after other imports
                if "import json" in content or "import requests" in content or "import pandas" in content:
                    lines = content.split('\n')
                    last_import_idx = 0
                    for i, line in enumerate(lines):
                        if line.startswith("import ") or line.startswith("from "):
                            last_import_idx = i
                    lines.insert(last_import_idx + 1, "from config import get_gas_url")
                    content = '\n'.join(lines)
                else:
                    content = "from config import get_gas_url\n" + content
            
            with open(filepath, "w", encoding="utf-8") as f:
                f.write(content)
            print(f"Updated {filename} to use SSOC (config.py).")
