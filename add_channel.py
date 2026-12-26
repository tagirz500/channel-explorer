#!/usr/bin/env python3
"""
add_channel.py - add one channel to the base and publish it. Needs only Python 3 and git, no keys.

  python add_channel.py channel.json           # check, fill in the YouTube numbers, commit, push
  python add_channel.py channel.json --check   # the same without saving and pushing
  python add_channel.py --test                 # self-check, no network

What to write in channel.json: see .github/README.md.
"""
import json
import re
import subprocess
import sys
import urllib.request
from datetime import date, datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent
ADDED = ROOT / "data" / "added.js"
SITE_URL = "https://tagirz500.github.io/channel-explorer/"
PREFIX = "window.ADDED_CHANNELS = "
LINKS = {
    "YouTube": r"https?://(?:www\.|m\.)?youtube\.com/@([\w.%·-]+)(?:[/?#]\S*)?",
    "TikTok": r"https?://(?:www\.)?tiktok\.com/@([\w.-]+)(?:[/?#]\S*)?",
    "Instagram": r"https?://(?:www\.)?instagram\.com/(?!(?:p|reel|reels|explore|stories)(?:[/?#]|$))([\w.]+)(?:[/?#]\S*)?",
}
URLS = {"YouTube": "https://www.youtube.com/@", "TikTok": "https://www.tiktok.com/@", "Instagram": "https://www.instagram.com/"}
VIDEO = r"https://(?:www\.)?(?:youtube\.com|youtu\.be|tiktok\.com|instagram\.com)/\S+"
PRIVATE_TEXT = (r"AIza[\w-]{20}", r"(?i)\b[a-z]:[\\/]+users", r"(?i)тагир|tagir", r"images/batch", r"[\w.+-]+@[\w-]+\.(com|ru|net|org)\b", r"localhost|127\.0\.0\.1")


def split_link(link):
    for platform, rx in LINKS.items():
        m = re.fullmatch(rx, str(link or "").strip())
        if m:
            return platform, m.group(1)
    raise ValueError("url must be a channel page: youtube.com/@name, tiktok.com/@name or instagram.com/name")


def number(raw, key):
    v = raw.get(key)
    if v is None:
        return None
    if isinstance(v, bool) or not isinstance(v, int) or v < 0:
        raise ValueError(f"{key} must be a whole number such as 1200000, or null")
    return v


def clean(raw, styles, topics):
    """Checks one record and returns only the known fields. ValueError says what to fix."""
    if not isinstance(raw, dict):
        raise ValueError("a channel must be a JSON object")
    platform, handle = split_link(raw.get("url"))
    if raw.get("visual_substyle") not in styles:
        raise ValueError("visual_substyle must be one of: " + ", ".join(styles))
    tt = raw.get("content_topics")
    if not isinstance(tt, list) or not 1 <= len(tt) <= 2 or any(t not in topics for t in tt):
        raise ValueError("content_topics must be 1 or 2 of: " + ", ".join(topics))
    rec = {"id": f"{platform}:{handle}".lower(), "platform": platform, "handle": "@" + handle, "url": URLS[platform] + handle,
           "visual_substyle": raw["visual_substyle"], "content_topics": tt}
    for key, size in (("name", 100), ("style_label", 120), ("notes", 2000)):
        rec[key] = str(raw.get(key) or "").strip()[:size]
    rec["language"] = raw.get("language") if raw.get("language") in ("EN", "RU") else "Other"
    rec["tags"] = [str(t).strip().lower()[:40] for t in raw.get("tags") or []][:8]
    for key in ("subscribers", "total_views", "videos_count"):
        rec[key] = number(raw, key)
    rec["created_date"] = raw.get("created_date") or None
    if rec["created_date"]:
        datetime.strptime(rec["created_date"], "%Y-%m-%d")
    rec["top_videos"] = []
    for v in (raw.get("top_videos") or [])[:5]:
        if not isinstance(v, dict) or not re.fullmatch(VIDEO, str(v.get("url") or "")):
            raise ValueError('top_videos must look like [{"title": "...", "views": 1200000, "url": "https://www.youtube.com/shorts/ID"}]')
        rec["top_videos"].append({"title": str(v.get("title") or "")[:200], "views": number(v, "views"), "url": v["url"]})
    text = json.dumps(rec, ensure_ascii=False)
    if any(re.search(p, text) for p in PRIVATE_TEXT):
        raise ValueError("the text contains an e-mail, a local path or other private data")
    return rec


def read_js(path):
    s = path.read_text("utf8")
    return json.loads(s[s.index("=") + 1:].strip().rstrip(";"))


def write_added(records):
    rows = ",\n".join(json.dumps(r, ensure_ascii=False) for r in records)
    ADDED.write_text(f"{PREFIX}[\n{rows}\n];\n", "utf8", newline="\n")


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130 Safari/537.36",
                                               "Cookie": "SOCS=CAI", "Accept-Language": "en"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode("utf8", "replace")


def short_number(s):
    m = re.fullmatch(r"([\d.,]+)([KMB]?)", s)
    return round(float(m.group(1).replace(",", "")) * {"": 1, "K": 1e3, "M": 1e6, "B": 1e9}[m.group(2)])


def youtube_numbers(page):
    """Numbers from the public "About" box of a channel page."""
    out = {}
    for key, rx in (("subscribers", r'"subscriberCountText":"([\d.,]+[KMB]?) subscriber'), ("total_views", r'"viewCountText":"([\d,]+) view'),
                    ("videos_count", r'"videoCountText":"([\d.,]+[KMB]?) video')):
        m = re.search(rx, page)
        if m:
            out[key] = short_number(m.group(1))
    m = re.search(r'"joinedDateText":\{"content":"Joined (\w{3} \d{1,2}, \d{4})"', page)
    if m:
        out["created_date"] = datetime.strptime(m.group(1), "%b %d, %Y").strftime("%Y-%m-%d")
    for key, prop in (("name", "title"), ("avatar", "image")):
        m = re.search(rf'<meta property="og:{prop}" content="([^"]+)"', page)
        if m:
            import html
            out[key] = html.unescape(m.group(1)).replace("=s900-", "=s160-")
    return out


def frames(videos):
    out = []
    for v in videos:
        m = re.search(r"(?:shorts/|v=|youtu\.be/)([\w-]{11})", v["url"])
        for name in ("oar2", "hq2") if m else ():  # oar2 exists only for vertical videos
            link = f"https://i.ytimg.com/vi/{m.group(1)}/{name}.jpg"
            try:
                urllib.request.urlopen(urllib.request.Request(link, method="HEAD"), timeout=10).close()
            except OSError:
                continue
            out.append(link)
            break
    return out[:3]


def complete(rec):
    """YouTube numbers and pictures, then the values the site calculates from them."""
    if rec["platform"] == "YouTube":
        try:
            rec.update(youtube_numbers(fetch(rec["url"] + "/about?hl=en&gl=US")))
        except OSError as e:
            if getattr(e, "code", None) == 404:
                raise ValueError("YouTube has no channel at this link")
            print(f"YouTube page not read ({e}); using the numbers from the file")
        rec["frames"] = frames(rec["top_videos"])
    rec["name"] = rec["name"] or rec["handle"][1:]
    best = max(rec["top_videos"], key=lambda v: v["views"] or 0, default=None)
    if best:
        rec.update(top_video_views=best["views"], top_video_title=best["title"], top_video_url=best["url"])
    if rec["created_date"]:
        rec["age_days"] = max(0, (date.today() - date.fromisoformat(rec["created_date"])).days)
    if rec["total_views"]:
        rec["views_per_sub"] = round(rec["total_views"] / rec["subscribers"], 1) if rec["subscribers"] else None
        rec["views_per_video"] = round(rec["total_views"] / rec["videos_count"]) if rec["videos_count"] else None
    return rec


def git(*args, check=True):
    r = subprocess.run(["git", "-C", str(ROOT), *args], capture_output=True, text=True, encoding="utf-8")
    if check and r.returncode:
        raise SystemExit(f"git {args[0]} failed: {r.stderr.strip()}")
    return r


def main(path, save):
    form = json.loads((ROOT / ".github/ISSUE_TEMPLATE/add-channel.yml").read_text("utf8"))
    lists = {f["id"]: f["attributes"].get("options") for f in form["body"]}
    if save:
        git("pull", "--ff-only")
    rec = complete(clean(json.loads(Path(path).read_text("utf-8-sig")), lists["style"], lists["topics"]))
    print(json.dumps(rec, ensure_ascii=False, indent=1))
    for _ in range(4):
        added = read_js(ADDED)
        if rec["id"] in {c["id"] for c in read_js(ROOT / "data/channels.js")["channels"] + added}:
            raise ValueError(f"{rec['id']} is already in the base")
        if not save:
            return print("OK, nothing saved")
        write_added(added + [rec])
        git("commit", "-m", f"Add channel: {rec['name']}", "--", "data/added.js")
        push = git("push", "origin", "HEAD:main", check=False)
        if not push.returncode:
            return print(f"Published: {SITE_URL} (online in 1-2 minutes)")
        # somebody pushed first: take back only our own commit, update, add again
        git("reset", "--soft", "HEAD~1")
        git("restore", "--staged", "--worktree", "data/added.js")
        if "rejected" not in push.stderr or "fetch first" not in push.stderr and "non-fast-forward" not in push.stderr:
            raise SystemExit(f"Not published, git push failed: {push.stderr.strip()}")
        git("pull", "--ff-only")
    raise SystemExit("Not published: the repository keeps changing, try again")


def test():
    ok = {"url": "https://www.youtube.com/@Some.Name/shorts", "visual_substyle": "3D", "content_topics": ["Science"], "notes": "x",
          "top_videos": [{"title": "t", "views": 5, "url": "https://www.youtube.com/shorts/abcdefghijk"}], "evil": 1}
    rec = clean(ok, ["3D"], ["Science", "History"])
    assert rec["id"] == "youtube:some.name" and rec["url"] == "https://www.youtube.com/@Some.Name" and "evil" not in rec
    assert clean(rec, ["3D"], ["Science"]) == rec
    for bad in ({"url": "https://evil.com/@x"}, {"url": "https://www.instagram.com/reel/abc/"}, {"visual_substyle": "4D"}, {"content_topics": []},
                {"content_topics": ["Cats"]}, {"subscribers": "1.2M"}, {"notes": "a@b.com"}, {"created_date": "yesterday"},
                {"top_videos": [{"url": "javascript:alert(1)"}]}):
        try:
            clean({**ok, **bad}, ["3D"], ["Science", "History"])
        except ValueError:
            continue
        raise AssertionError(f"accepted: {bad}")
    page = ('"subscriberCountText":"2.08K subscribers","viewCountText":"4,565,768 views","joinedDateText":{"content":"Joined Oct 25, 2026"},'
            '"videoCountText":"41 videos"<meta property="og:title" content="A &amp; B">')
    assert youtube_numbers(page) == {"subscribers": 2080, "total_views": 4565768, "videos_count": 41, "created_date": "2026-10-25", "name": "A & B"}
    print("Self-check passed")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if "--test" in sys.argv:
        test()
    elif len(args) != 1:
        sys.exit(__doc__)
    else:
        try:
            main(args[0], "--check" not in sys.argv)
        except ValueError as e:
            sys.exit(f"Not added: {e}")
