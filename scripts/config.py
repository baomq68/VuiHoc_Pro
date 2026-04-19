import re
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
