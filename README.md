# Manigopal Kakkireni Portfolio

A responsive portfolio with a black and beige palette, flat lists, animated dot matrix lettering, light and dark themes, and Normal and Spectate views.

## Run locally

Use Node.js 18 or newer.

```sh
npm start
```

Open http://localhost:3000. Set `PORT` to change the port.

## Configure profiles

GitHub defaults to `Manigopal2006`. Set `GITHUB_USERNAME` to change it. Spectate shows public repository statistics, recent repositories and commits sampled from the default branches of up to eight recently updated repositories.

Set `LEETCODE_USERNAME` to display the owner's public LeetCode statistics by default. Visitors can also enter a username in the LeetCode section. That choice is saved in their browser.

```sh
GITHUB_USERNAME=Manigopal2006 LEETCODE_USERNAME=your_username npm start
```

The server retrieves public data from GitHub and LeetCode and caches successful responses for ten minutes. Availability depends on the upstream services and their rate limits. The API routes require the Node server.

## Edit content

Edit `public/app.js` for the bio, projects, credentials, startup ideas and location. The startup ideas are illustrative and project deployment status remains unconfirmed. The location section includes a local schematic of Hyderabad and an optional interactive OpenStreetMap view.

Styles live in `public/styles.css`. The name animation respects reduced motion preferences and the theme is saved in the browser.

## Repository solar model

The GitHub view shows up to twelve recently updated public repositories. Distance from the centre is based on the age of each repository's last push, using a logarithmic scale so older updates remain visible.

An eclipse appears when two repositories share a sampled commit, have commits in the same UTC minute, or are explicitly linked. Each repository uses up to eight recent commits by the configured GitHub user. GitHub rate limits can leave the sample incomplete.

To publish links for all visitors, add repository name pairs to `repo-links.json`, for example `[["repo-one", "repo-two"]]`. The link editor in the solar model also supports links saved in the current browser.

The default LeetCode profile is `manigopal_Kakkireni`. Set `LEETCODE_USERNAME` to override it.

The color picker adjusts the light and dark palettes together. Theme and color selections are stored in the browser.

## Pages and navigation

The home page is at `/` and the Spectate overview is at `/spectate`.

Normal pages include `/normal/about`, `/normal/projects`, `/normal/credentials` and `/normal/location`. Project and certificate details have their own URLs beneath their index pages.

Spectate pages include `/spectate/github`, `/spectate/solar`, `/spectate/commits`, `/spectate/repositories`, `/spectate/leetcode`, `/spectate/startups` and `/spectate/workbench`. Startup and workbench entries also have individual pages.

Route definitions live in `public/routes.js`. The Node server serves each registered page directly, including on refresh. Older section links such as `/#projects` redirect to their corresponding pages.

The interface uses the native macOS system font stack. The dot matrix name randomly chooses a wave or sequential animation and direction every cycle. Visitors can pause it, and reduced motion preferences are respected by default.
