"""Fetch public official Porsche model pages for verified specification text."""
import re
import urllib.request

URLS = {
    "gt3rs": "https://www.porsche.com/international/models/911/911-gt3-rs/911-gt3-rs",
    "turbo_s": "https://www.porsche.com/international/models/911/911-turbo-models/911-turbo-s",
    "taycan": "https://www.porsche.com/international/models/taycan/taycan-models/taycan-turbo-s",
    "gt4rs": "https://www.porsche.com/international/models/718/718-cayman-gt4-rs/718-cayman-gt4-rs",
    "panamera": "https://www.porsche.com/international/models/panamera/panamera-models/panamera-turbo-e-hybrid",
    "macan": "https://www.porsche.com/international/models/macan/macan-electric-models/macan-turbo",
}
for name, url in URLS.items():
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        html = urllib.request.urlopen(req, timeout=25).read().decode("utf-8", "ignore")
        text = re.sub(r"<script[\s\S]*?</script>|<style[\s\S]*?</style>", " ", html)
        text = re.sub(r"<[^>]+>", " ", text)
        text = re.sub(r"\s+", " ", text)
        print("=====", name, len(text))
        for pat in [r"Acceleration 0 - 100 km/h.{0,100}", r"Power \(kW\).{0,160}", r"Top speed.{0,60}", r"Overboost Power.{0,160}"]:
            for m in re.findall(pat, text)[:3]:
                print("  ", m[:200])
    except Exception as e:
        print("ERR", name, e)
