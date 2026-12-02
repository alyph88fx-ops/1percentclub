"""Build news.json for the member desk's Fundamentals tab from Investing.com's public RSS feeds.

Keeps only stories about oil, gold, war, the US dollar, interest rates, the US Fed and inflation.
Only headlines, times, sources and links are stored (each story links to Investing.com for the full
article). Each feed holds just its latest 10 stories, so new stories are merged into the list already
published on the site, keeping the last 7 days (at most 80 stories).

Run: python3 tools/fetch-news.py   (writes news.json; the hourly deploy runs it)
"""
import json, re, sys, urllib.request
from datetime import datetime, timedelta, timezone
from html import unescape

FEEDS = {  # Investing.com RSS categories
    'news_1': 'Forex', 'news_11': 'Commodities', 'news_14': 'Economy',
    'news_95': 'Economic indicators', 'news_287': 'World', 'news_285': 'Most popular',
}
TOPICS = {  # topic: pattern matched against the headline
    'Gold': r'\b(gold|bullion|xau|precious metals?)\b',
    'Oil': r'\b(oil|crude|brent|wti|opec\+?|petroleum|gasoline)\b',
    'War': r'\b(wars?|military|missiles?|airstrikes?|invasion|ceasefire|cease-fire|troops|armed conflict|hormuz|drones?|attacks?|geopolitic\w*|nato)\b',
    'USD': r'\b(dollar|usd|greenback|dxy|treasury yields?|treasuries)\b',
    'Rates': r'\b(interest rates?|rate[- ]cuts?|rate[- ]hikes?|rate decision|rate path|yields?|10-year|basis points?|bps)\b',
    'Fed': r'\b(fed|fed\'s|fomc|federal reserve|powell)\b',
    'Inflation': r'\b(inflation|inflationary|cpi|pce|ppi|consumer prices?|price pressures?|disinflation)\b',
}
PREVIOUS = 'https://1-percentclub.com/news.json'
UA = 'Mozilla/5.0 (compatible; 1PC-news/1.0; +https://1-percentclub.com)'
KEEP_DAYS, KEEP_MAX = 7, 80


def get(url):
    req = urllib.request.Request(url, headers={'User-Agent': UA, 'Accept': '*/*'})
    with urllib.request.urlopen(req, timeout=25) as r:
        return r.read().decode('utf-8', 'replace')


def tag(text):
    return [t for t, p in TOPICS.items() if re.search(p, text, re.I)]


def parse(xml, feed):
    out = []
    for item in re.findall(r'<item>(.*?)</item>', xml, re.S):
        def f(k):
            m = re.search(rf'<{k}>(.*?)</{k}>', item, re.S)
            return unescape(re.sub(r'<!\[CDATA\[(.*?)\]\]>', r'\1', m.group(1), flags=re.S).strip()) if m else ''
        title, link, when, src = f('title'), f('link'), f('pubDate'), f('author')
        if not title or not link.startswith('https://www.investing.com/'):
            continue
        try:  # Investing.com feeds give "YYYY-MM-DD HH:MM:SS" in UTC
            at = datetime.strptime(when, '%Y-%m-%d %H:%M:%S').replace(tzinfo=timezone.utc)
        except ValueError:
            continue
        topics = tag(title)
        if topics:
            out.append({'title': title, 'link': link, 'at': at.isoformat().replace('+00:00', 'Z'), 'source': src or 'Investing.com', 'feed': feed, 'topics': topics})
    return out


def main():
    fresh, ok = [], 0
    for key, name in FEEDS.items():
        try:
            fresh += parse(get(f'https://www.investing.com/rss/{key}.rss'), name); ok += 1
        except Exception as e:  # one feed failing should not stop the rest
            print(f'feed {key} failed: {e}', file=sys.stderr)
    try:
        old = json.loads(get(PREVIOUS)).get('items', [])
    except Exception:
        old = []
    if not ok and not old:
        sys.exit('no feeds reachable and no previous list')
    cutoff = datetime.now(timezone.utc) - timedelta(days=KEEP_DAYS)
    by_link = {}
    for it in old + fresh:  # fresh last, so re-tagging updates old entries
        if datetime.fromisoformat(it['at'].replace('Z', '+00:00')) >= cutoff:
            it['topics'] = tag(it['title']) or it.get('topics', [])
            by_link[it['link']] = it
    items = sorted(by_link.values(), key=lambda x: x['at'], reverse=True)[:KEEP_MAX]
    json.dump({'updated': datetime.now(timezone.utc).isoformat().replace('+00:00', 'Z'), 'source': 'Investing.com', 'items': items},
              open('news.json', 'w'), ensure_ascii=False, indent=1)
    print(f'news.json: {len(items)} stories ({len(fresh)} matched now from {ok} feeds)')


if __name__ == '__main__':
    main()
