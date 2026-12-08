# Chunks — website

A responsive website for **Chunks**, a small cookie bakery in Bangalore that bakes thick, soft-centred, 100% eggless cookies.

**Live site:** https://akashchandramohan.github.io/chunks-website-iimb/

## Pages

| Page | What it does |
|---|---|
| `index.html` | Home: hero, product highlights, cookie tins, ingredients, how to eat it, story teaser, gifting teaser, FAQ |
| `cookies.html` | Full menu with a pack picker (3 / 5 / 10) that updates the price, plus Box of 3 and cookie tins |
| `gifting.html` | Gifting and corporate orders, how it works, and an enquiry form |
| `about.html` | The Chunks story |
| `contact.html` | Contact details, a message form and the full FAQ |

## Features

- **Cart:** add products from any page; the cart is saved in the browser (`localStorage`) and carries across pages. "Place order by email" opens an email to the team with the order and total filled in.
- **Forms:** gifting enquiry and contact forms check required fields and email format, then open a pre-filled email to `teamchunks123@gmail.com`. No server needed.
- **Mobile-first layout:** CSS Grid and Flexbox with breakpoints at 1000px, 860px and 620px, plus a collapsible menu on phones.
- **Accessibility:** skip link, labelled controls, visible focus rings, keyboard-closable cart (Esc), alt text on all images, and reduced-motion support.

## Built with

- HTML5, CSS3 (custom properties, Grid, Flexbox) and vanilla JavaScript; no frameworks or build step
- Fonts: Fraunces, Figtree and Patrick Hand, self-hosted (SIL Open Font License)
- Hosted on GitHub Pages

## Structure

All files sit at the top level of the repo, so GitHub Pages can serve them directly:

```
index.html  cookies.html  gifting.html  about.html  contact.html
styles.css   all styling
main.js      cart, pack picker, forms, menu
*.jpg *.png  product photos
logo.svg  favicon.svg
*.woff2      self-hosted web fonts
```

## Run locally

Open `index.html` in a browser, or serve the folder:

```
python3 -m http.server
```
