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
