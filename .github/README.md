# Channel Explorer

Short-video channels by style and topic: https://tagirz500.github.io/channel-explorer/

## Add a channel

1. Open the form: https://github.com/tagirz500/channel-explorer/issues/new?template=add-channel.yml
2. Paste the channel link, choose a style and 1 or 2 topics, submit.

The request is picked up once a day (or sooner, when the owner updates the base). Numbers and frames of YouTube
channels are filled in automatically. The request closes itself with a comment when the channel is online, or with
the reason if it was not added. Only people with write access to this repository can add channels.

### From an AI assistant or the terminal

```
gh issue create -R tagirz500/channel-explorer --title "Add channel: NAME" --body-file request.md
```

`request.md` must have exactly these headings. Allowed styles and topics are listed in
`.github/ISSUE_TEMPLATE/add-channel.yml`.

```
### Channel link

https://www.youtube.com/@name

### Style

2D

### Topics

Science, History

### Notes

Why it works
```

## For AI assistants: how to read the base

All channels are in one file, `data/channels.js`. It is JSON after the prefix `window.CHANNELS_DATA = ` and before the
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

If the user asks you to add a channel: read the lists of styles and topics, look at the channel's MOST VIEWED videos
(not the newest), choose the closest existing style, then create the request as shown above. Never invent a new style.

## Rules

Do not edit the files in this repository by hand: they are generated, and the next update replaces them.
