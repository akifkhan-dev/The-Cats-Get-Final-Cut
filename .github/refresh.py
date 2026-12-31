"""Refresh the public Eden's Purr snapshot. Run from repository root."""
import hashlib
import json
import os
import re
import time
from datetime import datetime
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import Request, urlopen
from zoneinfo import ZoneInfo

CHANNEL = 'UCsUFWuPbA8p0LBQ5e5OeArA'
IST = ZoneInfo('Asia/Kolkata')
# Owner-approved exclusion: confirmed unavailable on 2026-12-31.
# Keep all other previously published Shorts subject to the completeness guard.
EXCLUDED_SHORTS = frozenset({'1vLS2pQ6Y5A'})


def fetch(url, api=False):
    headers = {}
    if api:
        key = os.getenv('YOUTUBE_API_KEY', '').strip()
        if not key:
            raise SystemExit('Missing YOUTUBE_API_KEY repository secret')
        headers['X-Goog-Api-Key'] = key
    for attempt in range(3):
        try:
            with urlopen(Request(url, headers=headers), timeout=20) as res:
                return res.read()
        except HTTPError as err:
            if err.code == 404 and not api:
                return None
            if err.code < 500 and err.code != 429:
                reason = 'image unavailable'
                if api:
                    reason = json.load(err)['error']['errors'][0]['reason']
                raise SystemExit(f'HTTP {err.code}: {reason}') from None
        except (URLError, TimeoutError):
            pass
        time.sleep(2 ** attempt)
    raise SystemExit('YouTube unavailable after retries')


def youtube(resource, **args):
    return json.loads(fetch('https://www.googleapis.com/youtube/v3/' +
                            resource + '?' + urlencode(args), True))


def uploads(playlist):
    ids = []
    page = {}
    while True:
        data = youtube('playlistItems', part='contentDetails', maxResults=50,
                       playlistId=playlist, **page)
        ids.extend(i['contentDetails']['videoId'] for i in data['items'])
        if not data.get('nextPageToken'):
            break
        page = dict(pageToken=data['nextPageToken'])
    if len(ids) != len(set(ids)) or not all(re.fullmatch(r'[\w-]{11}', i, re.ASCII) for i in ids):
        raise ValueError('Invalid upload list')
    return ids


def refresh():
    now = datetime.now(IST)
    file = Path('clips.js')
    prev = file.read_text()
    old = json.loads(prev.split('const clips=', 1)[1].strip().rstrip(';'))
    known = {c[0] for c in old} - EXCLUDED_SHORTS
    channel, = youtube('channels', part='statistics,contentDetails', id=CHANNEL)['items']
    stats = channel['statistics']
    total, subs = int(stats['videoCount']), int(stats['subscriberCount'])
    ids = uploads(channel['contentDetails']['relatedPlaylists']['uploads'])
    if total != len(ids):
        raise ValueError(f'Channel count mismatch: {total} public videos, {len(ids)} uploads listed')
    if subs <= 0:
        raise ValueError('Nonpositive subscriber count')
    missing = known - set(ids)
    if missing:
        raise ValueError('Previously published Shorts missing from uploads: ' + ', '.join(sorted(missing)))
    videos = {}
    for i in range(0, len(ids), 50):
        batch = youtube('videos', part='snippet,statistics,contentDetails',
                        id=','.join(ids[i:i+50]), maxResults=50)
        videos.update({v['id']: v for v in batch['items']})
    if set(ids) != videos.keys():
        raise ValueError('Incomplete video response')
    clips = []
    count = 0
    for vid in ids:
        v = videos[vid]
        info = v['snippet']
        when = datetime.fromisoformat(info['publishedAt'].replace('Z', '+00:00')).astimezone(IST)
        if when.year > 2026:
            continue
        count += 1
        if vid in EXCLUDED_SHORTS:
            continue
        dest = Path('thumbs', vid+'.jpg')
        if vid not in known:
            # Public video metadata has no isShort field. Keep the existing
            # curated selection, then check new uploads for Shorts artwork.
            if when.date().isoformat() < '2026-12-12' or info['liveBroadcastContent'] != 'none':
                continue
            duration = re.fullmatch(r'PT(?:(\d+)M)?(?:(\d+)S)?', v['contentDetails']['duration'])
            if not duration or not 0 < sum(int(n or 0)*m for n,m in zip(duration.groups(),(60,1))) <= 180:
                continue
            base = f'https://i.ytimg.com/vi/{vid}/'
            image = fetch(base+'oardefault.jpg')
            if not image and '#shorts' not in (info['title']+' '+info.get('description','')).lower():
                continue
            image = image or fetch(base+'hqdefault.jpg')
            if not image or not image.startswith(b'\xff\xd8') or len(image)<1000:
                raise ValueError('Missing thumbnail for '+vid)
            dest.write_bytes(image)
        views = int(v['statistics']['viewCount'])
        clips.append([vid, info['title'], f'{views:,} view'+('s' if views!=1 else '')])
    if not known.issubset(c[0] for c in clips):
        raise ValueError('Shorts missing from snapshot')
    summary = dict(uploads=count, subscribers=subs, date=now.strftime('%B %-d, %Y'))
    content = 'const stats='+json.dumps(summary)+';\nconst clips='+json.dumps(clips)+';\n'
    version = hashlib.sha256(content.encode()).hexdigest()[:12]
    index = Path('index.html')
    html, changes = re.subn(r'clips\.js\?v=[a-z0-9]+', 'clips.js?v='+version, index.read_text())
    if changes != 1:
        raise ValueError('Check script references')
    file.write_text(content)
    index.write_text(html)


if __name__ == '__main__':
    refresh()
