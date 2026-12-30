# Manigopal Kakkireni Portfolio

A responsive portfolio with a profile photo, animated dot-matrix name, dark and light themes, and expandable section navigation.

## Run locally

Use Node.js 18 or newer.

```sh
npm start
```

Open http://localhost:3000. Set `PORT` to change the port. Run `npm test` for the test suite.

## Pages

The portfolio opens at `/`. About, Education, Projects, Credentials and Location have dedicated pages under `/normal`. GitHub and LeetCode are available from the same navigation. Education, projects, credentials and repositories have expandable navigation where applicable.

Old `/simple`, `/spectate` and `/spectate/solar` links redirect to the home page.

## Content and settings

Edit `public/app.js` for the bio, contact links, education, projects and credentials. The profile photo is `public/profile.jpeg`. Routes live in `public/routes.js` and styles in `public/styles.css`.

The server defaults to GitHub user `Manigopal2006` and LeetCode user `manigopal_Kakkireni`. Override them with `GITHUB_USERNAME` and `LEETCODE_USERNAME`.

GitHub and LeetCode data are cached for ten minutes. If GitHub is unavailable for the default account, the server uses the dated public repository snapshot in `github-snapshot.json`. Theme preferences are saved in the browser. Name animation respects reduced-motion preferences.

---

# Personal profile

![Manigopal Kakkireni](public/profile.jpeg)

## About me

I’m Manigopal Kakkireni, a Computer Science student at VIT-AP University based in Hyderabad, India. I’m interested in AI/ML, operating systems, Linux, embedded engineering and data science. I enjoy building software that turns ideas into working tools. Outside computing, I follow Formula 1 and motorsport engineering and enjoy photography.

## Education

| Stage | Institution | Location | Board or degree | Result | Year |
| --- | --- | --- | --- | --- | --- |
| Class X | Srujana School | Suryapet, Telangana | SSC Board, Telangana | 10 GPA | 2021 |
| Class XII | Narayana NGCO College | Hyderabad, Telangana | TSBIE | 93.3% | 2023 |
| Undergraduate | VIT-AP | — | B.Tech, Computer Science and Engineering | 8.07 CGPA | Expected 2027 |

## Projects

- **Custom OS Microkernel** — A custom microkernel exploring local thread execution, process snapshots and interrupt-driven I/O. C, C++, Linux and IPC.
- **[venom-alias-rattle](https://github.com/Manigopal2006/venom-alias-rattle)** — A Rust project.
- **[7:3 — ML autocorrection](https://github.com/Manigopal2006/7-3-pattern-for-ml-autocorrection)** — An exploration of the 7:3 pattern for machine learning autocorrection.

## Credentials

- AWS Certified Solutions Architect – Associate — Amazon Web Services
- MATLAB Onramp — MathWorks
- Cloud Architecting — AWS Academy Graduate
- Cloud Foundations — AWS Academy Graduate

## Contact and profiles

- [LinkedIn](https://www.linkedin.com/in/manigopal-kakkireni-8788743a8/)
- [GitHub](https://github.com/Manigopal2006)
- [LeetCode](https://leetcode.com/u/manigopal_Kakkireni/)
- [Unstop](https://unstop.com/u/kgop8998)
- [Instagram](https://www.instagram.com/mani.ism_/)
- [Gmail](mailto:manigopal871@gmail.com)
- [hirext](https://hirext.in/u/manigopal)

## Collections

- [Photography on Google Drive](https://drive.google.com/drive/folders/1BfT4KOwmd3pu-WSQamVkINPBarFaIVsd?usp=share_link)
- [Certificates on Google Drive](https://drive.google.com/drive/folders/1szoF0P-E1_urwL1bY6nvVYu29shk83we?usp=sharing)

## Deploy to Netlify

Connect this repository to Netlify and deploy the `main` branch. The included `netlify.toml` sets the publish directory to `public`, the functions directory to `netlify/functions`, and Node.js to 22. Leave the build command and base directory blank. Netlify Functions serve the GitHub and LeetCode API routes, and redirects support direct links to portfolio pages.

The optional environment variables are `GITHUB_USERNAME` and `LEETCODE_USERNAME`. The defaults work for this portfolio. Use `npm start` for local development.
