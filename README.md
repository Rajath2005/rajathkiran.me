<div align="center">

# Rajath Kiran A

**[Portfolio](https://rajathkiran.me/) · [Projects](https://rajathkiran.me/#projects) · [Résumé](https://rajathkiran.me/#resume) · [Blog](https://rajathkiran.me/#blog) · [Contact](https://rajathkiran.me/#contact)**

[![Watch Inside the Notebook, a tour of Rajath’s portfolio featuring an illustrated lavender computer on ruled paper](docs/media/portfolio-preview.gif)](https://rajathkiran.me/docs/media/portfolio-film.mp4)

**[▶ Watch Inside the Notebook](https://rajathkiran.me/docs/media/portfolio-film.mp4)** · 1 min 26 sec · Full HD · [Download MP4 (9 MB)](https://github.com/Rajath2005/rajathkiran.me/raw/refs/heads/main/docs/media/portfolio-film.mp4)

</div>

I’m a computer science student at VCET in Puttur, Karnataka. I build speech interfaces, healthcare research tools and cloud systems. This portfolio is my engineering notebook. The little printer on the desk picks out a project, and the case studies let you try the ideas behind it.

The film pairs notebook animation with recordings of the site and project demos. It has an original instrumental score and sound effects. You can follow the whole tour with the sound off.

## Try the notebook

- **Print a project.** On the [About page](https://rajathkiran.me/), choose **Print a project** and open the case study from the printed slip.
- **Find a project by name.** Press `Ctrl K` or `⌘ K`, type “Shramik” and press Enter. On a phone, open a featured project from the Polaroid stack.
- **See where I used a skill.** Pick WebSockets in the Skill Pile to see where I used live audio streaming. The [résumé](https://rajathkiran.me/#resume) has the full skills map, timeline and searchable certifications.
- **Try a memory experiment.** The [interactive blog note](https://rajathkiran.me/#blog) lets you investigate why adding memory can sometimes cause more page faults.

## Selected projects

| Project | What to look for |
| --- | --- |
| [Shramik-Nyay](https://rajathkiran.me/#projects/shramik-nyay) | Follow a wage claim from spoken answers in Kannada, Hindi or English to a Form A draft for review. |
| [SHWASA](https://rajathkiran.me/#projects/shwasa) | Trace a breathing recording through a COPD screening research pipeline. This prototype is for research only. |
| [AyuDost AI](https://rajathkiran.me/#projects/ayudost-ai) | See how AyurChat retrieves sources before composing an answer. |
| [MediQ](https://rajathkiran.me/#projects/mediq-health-platform) | Explore the React interface and how Supabase row-level security protects consultation data. |
| [Highly Available Web App](https://rajathkiran.me/#projects/highly-available-web-app) | Take a simulated VM offline and watch the load balancer route requests around it. |
| [Microservices on GKE](https://rajathkiran.me/#projects/microservices-on-gke) | Change the traffic load and watch how the simulated cluster scales its pods. |

[Browse all 36 projects](https://rajathkiran.me/#projects)

## Screenshots

| Light | Dark |
| --- | --- |
| ![Portfolio homepage in light mode](docs/images/live-home-light.webp) | ![Portfolio homepage in dark mode](docs/images/live-home-dark.webp) |

<details>
<summary>Mobile views</summary>

<p align="center">
  <img src="docs/images/live-mobile-home.webp" alt="About on mobile" width="28%" />
  <img src="docs/images/live-mobile-projects.webp" alt="Projects on mobile" width="28%" />
  <img src="docs/images/live-mobile-resume.webp" alt="Résumé on mobile" width="28%" />
</p>

</details>

## Run locally

Use Node.js 18 or newer. The repository pins Node 20 in [`.node-version`](.node-version).

```sh
git clone https://github.com/Rajath2005/rajathkiran.me.git
cd rajathkiran.me
npm run dev
```

Open [localhost:3000](http://localhost:3000). The static preview runs without a dependency install. Set `PORT` to choose a different port.

For **Ask Rajath**, set `GEMINI_API_KEY` in your shell or Netlify environment and run `netlify dev` with the [Netlify CLI](https://docs.netlify.com/cli/get-started/) installed. Keep the key out of the repository and browser code. The contact form uses Formspree, so replace its endpoint before testing submissions on a fork.

Run the cloud simulation tests with `node --test tests/cloud-models.test.mjs`.

## How it works

| Area | Implementation |
| --- | --- |
| Portfolio | [HTML](index.html), [CSS](assets/css) and [JavaScript modules](assets/js) with hash links for sections and individual case studies |
| Desk | [Printer](assets/js/printer.js), [skill drawer](assets/js/skillpile.js) and [Three.js miniatures](assets/js/miniatures.js) with reduced-motion support |
| Cloud labs | [Simulation models](assets/js/cloud-models.mjs) run locally in the browser |
| Ask Rajath | A [Netlify Function](netlify/functions/ask-rajath.js) sends questions and [portfolio context](netlify/functions/knowledge.js) to Gemini |
| Film | Desktop and phone captures, custom animation and a 100 BPM score. The [video](docs/media/portfolio-film.mp4) loads only when opened. |

[Architecture](docs/ARCHITECTURE.md) · [Features](docs/FEATURES.md) · [Easter eggs](docs/EASTER_EGGS.md) · [Changelog](docs/CHANGELOG.md) · [Machine-readable overview](llms.txt)

## Get in touch

I’m open to internships in AI/ML, cloud engineering and full-stack development. [Email me](mailto:rajathajeru@gmail.com) or [connect on LinkedIn](https://www.linkedin.com/in/rajath-kiran/).

For bugs and contributions, [open an issue](https://github.com/Rajath2005/rajathkiran.me/issues) or see the [contribution guide](CONTRIBUTING.md). The code is available under the [MIT License](LICENSE). Please replace my personal details, photos and credentials when adapting the site.
