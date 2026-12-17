<div align="center">

<img src="./assets/banner.svg" alt="Billel Bouras: full-stack developer and designer. Web, SaaS, 3D and design." width="100%"/>

<p>
  <a href="https://billelbr.github.io/test/"><img src="https://img.shields.io/badge/Live_portfolio-3de0ff?style=for-the-badge&logo=githubpages&logoColor=05060a" alt="Live portfolio"/></a>
  <a href="https://www.behance.net/billelbouras"><img src="https://img.shields.io/badge/Behance-0b1020?style=for-the-badge&logo=behance&logoColor=7aa7ff" alt="Behance"/></a>
  <a href="https://www.linkedin.com/in/billel-bouras-31216231b/"><img src="https://img.shields.io/badge/LinkedIn-0b1020?style=for-the-badge&logo=linkedin&logoColor=7aa7ff" alt="LinkedIn"/></a>
  <a href="https://www.youtube.com/@Studio_Billel_Br"><img src="https://img.shields.io/badge/YouTube-0b1020?style=for-the-badge&logo=youtube&logoColor=7aa7ff" alt="YouTube"/></a>
  <a href="mailto:billelbouras31@gmail.com"><img src="https://img.shields.io/badge/Email-0b1020?style=for-the-badge&logo=gmail&logoColor=7aa7ff" alt="Email"/></a>
</p>

<a href="https://billelbr.github.io/test/">
  <img src="./assets/preview/hero.jpg" alt="Portfolio hero: a living 3D blob that follows the mouse, with the headline Crafting web, SaaS and 3D experiences." width="100%"/>
</a>

**[Open the live portfolio →](https://billelbr.github.io/test/)**

</div>

## About

I'm **Billel Bouras**, a full-stack developer and designer from **Blida, Algeria**. I build fast websites, multi-role SaaS platforms and real-time 3D, and I design the brand around them. I trained in graphic arts and taught myself to code by shipping real projects, so the same person draws the interface and wires it up.

Open to **freelance** work. The quickest way to reach me is [billelbouras31@gmail.com](mailto:billelbouras31@gmail.com) or [WhatsApp](https://api.whatsapp.com/send/?phone=213797475913).

## What I do

| | |
|---|---|
| **Web** | Responsive sites, landing pages, WordPress, Webflow and Framer, with GSAP and WebGL motion where it earns its place. |
| **SaaS** | Multi-role platforms: auth, permissions, real-time, billing logic, dashboards. Next.js, TypeScript, Supabase (Postgres with row-level security). |
| **3D** | Three.js scenes, GLSL shaders, scroll-driven product moments, interactive viewers. |
| **Design** | Logos, identity, social campaigns, UI/UX and motion in Figma, Illustrator, Photoshop, After Effects and Premiere. |

## What's inside the portfolio

<table>
<tr>
<td width="50%"><a href="https://billelbr.github.io/test/#expertise"><img src="./assets/preview/expertise.jpg" alt="Pinned expertise section where scrolling swaps a 3D shape for Web, SaaS, 3D and Design"/></a><br/><sub><b>Scroll-driven 3D.</b> A pinned section where each scroll step morphs the WebGL shape: browser, SaaS layers, torus knot, live bézier.</sub></td>
<td width="50%"><a href="https://billelbr.github.io/test/#work"><img src="./assets/preview/work.jpg" alt="Horizontal scrolling gallery of projects"/></a><br/><sub><b>Horizontal project gallery.</b> Pinned, with image parallax, card tilt and a live progress counter.</sub></td>
</tr>
<tr>
<td width="50%"><a href="https://billelbr.github.io/test/#lab"><img src="./assets/preview/lab.jpg" alt="Gyro Core, an interactive 3D model built only from code"/></a><br/><sub><b>3D Lab.</b> "Gyro Core", a model built only from code. Drag to orbit, switch material, wireframe, light colour, and watch it assemble as you scroll in.</sub></td>
<td width="50%"><br/><ul>
<li>Live WebGL background: custom GLSL blob, particles, mouse parallax</li>
<li>Smooth scrolling (Lenis) with GSAP ScrollTrigger</li>
<li>Masked text reveals, words that light up on scroll, counters</li>
<li>Custom cursor and magnetic buttons (desktop)</li>
<li>Marquee that reacts to scroll speed and direction</li>
<li>Accessible: keyboard focus, <code>prefers-reduced-motion</code>, mobile layout</li>
<li>Static site: no build step, no framework</li>
</ul></td>
</tr>
</table>

## Featured projects

| Project | What it is | Stack |
|---|---|---|
| **POSITIV OS** | SaaS operating system for a creative agency: requests, versioned review, files, brand system, hour-based billing, three roles, EN / FR / AR. Private. | Next.js, TypeScript, Supabase, Tailwind |
| [**Positiv Agency**](https://positiv.agency) | Marketing site for an embedded creative team serving channel partners. | Web design, front-end |
| [**PositivStudio**](https://github.com/BillelBR/PositivStudio) | Windows video editor: timeline, motion graphics, automatic subtitles, AI assistant. Runs locally. | TypeScript |
| [**Verba**](https://github.com/BillelBR/verba) | Writing assistant across apps: suggestions, correction, offline EN / FR / AR translation, wrong-keyboard fixer. | Rust |
| [**Gold Algeria**](https://billelbr.github.io/dzgoldprice/) | Live gold prices in Algeria (18 / 21 / 22 / 24 carat) with charts and an Arabic / English switch. | JavaScript |
| **Canteen Management** | Meals, suppliers, stock and daily operations with a dashboard. | PHP, MySQL |

More design work (branding, UI/UX, social, motion) is on [Behance](https://www.behance.net/billelbouras).

## Toolbox

<div align="center">

<img src="https://skillicons.dev/icons?i=html,css,js,ts,react,nextjs,threejs,tailwind,supabase,rust,php,mysql,wordpress,figma,ai,ps,ae,pr,git,github&perline=10" alt="Tools: HTML, CSS, JavaScript, TypeScript, React, Next.js, Three.js, Tailwind, Supabase, Rust, PHP, MySQL, WordPress, Figma, Illustrator, Photoshop, After Effects, Premiere, Git, GitHub"/>

</div>

## Run it locally

It is a plain static site, so any static server works:

```bash
git clone https://github.com/BillelBR/test.git
cd test
python -m http.server 8000      # or: npx serve
# open http://localhost:8000
```

ES modules and the import map need a server (opening `index.html` straight from disk will not work).

```
index.html        page structure and content
css/style.css     design tokens, layout, responsive rules
js/main.js        scroll, pins, animation, cursor, navigation
js/scene.js       fixed WebGL stage (blob shader, four shapes, particles)
js/lab.js         the interactive "Gyro Core" model
assets/           images, CV, banner, previews
```

Libraries (loaded from jsDelivr): [Three.js](https://threejs.org) 0.170, [GSAP](https://gsap.com) 3.13 with ScrollTrigger, [Lenis](https://lenis.darkroom.engineering) 1.3. Fonts: Space Grotesk, Inter, JetBrains Mono.

## Contact

**Billel Bouras** · Blida, Algeria · [billelbouras31@gmail.com](mailto:billelbouras31@gmail.com) · +213 797 47 59 13

© 2026 Billel Bouras. The code, design and my own work shown here are mine; client and third-party brands appear only as examples of design work.
