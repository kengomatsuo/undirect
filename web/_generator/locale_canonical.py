"""Choose the canonical locale for shared regional page content."""
import json
from pathlib import Path


RULES = {entry["code"]: entry for entry in
         json.loads(Path(__file__).with_name("locales.json").read_text(encoding="utf-8")) if "canonical" in entry}


def preferred_locale(code, page):
    rule = RULES.get(code)
    if rule and page.startswith(tuple(rule.get("canonical-pages", [""]))):
        return rule["canonical"]
    return code
