# Channel Explorer

Short-video channels by style and topic: https://tagirz500.github.io/channel-explorer/

## AI assistants: how to add a channel

When the user says something like "add this channel and analyse its style", do all of this yourself, up to the published
result. You need git, Python 3 and a GitHub account with write access to this repository. No API keys.

1. Get the repository, or update it if you already have it:

   ```
   git clone --depth 1 https://github.com/tagirz500/channel-explorer.git
   git -C channel-explorer pull --ff-only
   ```

2. Analyse the channel by its MOST VIEWED videos, not the newest. Open at least 3 of them (sort by Popular). Look at the
   picture, the first two seconds, how the story is built, the voice, the captions, the music and the pace. Say what makes
   the videos work and how to repeat them. Write only what you saw; if you could not watch the videos, tell the user.

3. Write `channel.json` in UTF-8:

   ```json
   {
     "url": "https://www.youtube.com/@name",
     "visual_substyle": "2D",
     "content_topics": ["Science", "History"],
     "style_label": "The look in one short line",
     "notes": "The breakdown: what the videos look like, why they get views, how to repeat them. Up to 2000 characters.",
     "tags": ["no voice", "dark humor"],
     "language": "EN",
     "top_videos": [
       {"title": "Video title", "views": 1100000, "url": "https://www.youtube.com/shorts/VIDEO_ID"}
     ]
   }
   ```

   - `visual_substyle` and `content_topics` (1 or 2): only from the lists in `.github/ISSUE_TEMPLATE/add-channel.yml`.
     Take the closest one, never invent a new one.
   - `language`: `EN`, `RU` or `Other`. `top_videos`: 3 most viewed, they also give the pictures on the card.
   - YouTube: subscribers, views, number of videos, creation date and avatar are filled in by the script.
   - TikTok and Instagram: add `name`, `subscribers`, `total_views`, `videos_count` (whole numbers) and `created_date`
     (`YYYY-MM-DD`) yourself. Leave out what you do not know.

4. Publish:

   ```
   python add_channel.py channel.json
   ```

   The script checks everything, commits and pushes to `main`. `Published` at the end means the channel will be on the site
   in 1-2 minutes. `Not added` or `Not published` says what is wrong: fix it and run again. `--check` tries it without
   saving. Then open the site and make sure that the channel is there.

The owner's computer refreshes the YouTube numbers and adds an English translation of the notes once a day.

### Without git

Fill in the form: https://github.com/tagirz500/channel-explorer/issues/new?template=add-channel.yml. The request is picked
up once a day and closes itself with a comment. People without write access cannot add channels.

## For AI assistants: how to read the base

All channels are in one file, `data/channels.js` (channels added today can still be in `data/added.js`, same format, prefix
`window.ADDED_CHANNELS = `). It is JSON after the prefix `window.CHANNELS_DATA = ` and before the
final `;`:

```python
import json, urllib.request
raw = urllib.request.urlopen("https://tagirz500.github.io/channel-explorer/data/channels.js").read().decode("utf-8")
channels = json.loads(raw[raw.index("{"):raw.rindex("}") + 1])["channels"]
```

Main fields of a channel:

| Field | Meaning |
|---|---|
| `id` | `platform:handle` in lower case, unique. Check it before adding: duplicates are refused |
| `name`, `handle`, `platform`, `url` | who it is |
| `visual_substyle` | the style, one of the list in the form |
| `content_topics` | 1 or 2 topics from the list in the form |
| `style_label`, `notes`, `tags` | short breakdown: how the videos look and why they work (often in Russian, English in `data/en.js`) |
| `subscribers`, `total_views`, `videos_count`, `created_date` | numbers; `null` = not known |
| `shorts_90d_views`, `views_28d` | recent views |
| `ypp_status` | our estimate of YouTube monetization: `yes`, `maybe`, `no` |
| `top_videos` | best videos with links, where known |
| `frames`, `avatar` | pictures, paths from the repository root or full links |

## Rules

Add channels only with `add_channel.py`. Do not edit other files by hand: they are generated, and the next update replaces them.
