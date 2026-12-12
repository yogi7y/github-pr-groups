# GitHub PR Groups

Group pull requests by repository on [GitHub's pull request dashboard](https://github.com/pulls/authored). The Chrome extension keeps GitHub's filters, links and sort order within each group.

![Five sample pull requests grouped by repository, then collapsed and expanded](docs/demo.gif)

<details>
<summary>Compare the same sample list before and after grouping</summary>

**Before**

![Five pull requests in their original order](docs/before.png)

**After**

![The same five pull requests grouped under three repository headings](docs/after.png)

</details>

## Install in Chrome

1. [Download the extension ZIP](https://github.com/yogi7y/github-pr-groups/releases/download/v1.2.0/github-pr-groups-1.2.0.zip) and unzip it somewhere you can keep it.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select the folder that contains `manifest.json`.
4. Refresh your [pull request list](https://github.com/pulls/authored) or a saved view.

If you cloned this repository, load the `extension` folder directly. There is no build step.

## Use it

- Click a repository heading to collapse or expand its pull requests. You can also focus the heading and press Enter or Space.
- Use **Collapse all** or **Expand all** when the page has multiple groups.
- Clear **Group by repository** to restore GitHub's original list. Chrome remembers this setting. A full refresh reopens collapsed groups.

GitHub loads one page at a time. Counts cover only that page, so a repository can appear on several pages. The extension leaves the Inbox unchanged. Keyboard navigation can follow GitHub's original row order.

## Privacy

The extension reads the rows GitHub has already loaded. It saves only the grouping preference in Chrome's local storage. It makes no network requests and needs no access token or background process.

[Privacy policy](PRIVACY.md) · [MIT license](LICENSE)
