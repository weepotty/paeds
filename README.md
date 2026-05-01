# No Matter How Small 👶🏻

A static web app for paediatric anaesthetists, providing automated drug calculations and easy access to guidelines. This app minimises human error by automating drug dose calculations and consolidates guidelines in one accessible place.

### ✨ [Live Demo](https://paedsinduction.com/)

## Version 2.0 - Static Site Migration

This app has been migrated from a Node.js/Express server-side application to a **fully static site** that can be hosted on Netlify, GitHub Pages, or any static hosting platform.

### Key Features

- **Drug Calculator**: Automated dose calculations for premeds, induction drugs, emergency drugs, antibiotics, antiemetics, and analgesics
- **Airway & Fluids**: ETT sizing, LMA sizing, respiratory rates, and maintenance fluid calculations
- **WETFLAG**: Emergency parameters calculator
- **Guidelines**: Quick access to local and national anaesthesia guidelines
- **Mobile-Friendly**: Fully responsive design for use on the go
- **No Backend Required**: All calculations run in the browser using JavaScript

## Technology Stack

- **Frontend**: Pure HTML, CSS (Bulma framework), and vanilla JavaScript
- **Styling**: Bulma CSS framework with custom SASS
- **Hosting**: Netlify (or any static hosting)
- **State Management**: Browser sessionStorage for patient data persistence

## Deployment to Netlify

### Quick Deployment

1. **Connect to Netlify**:
   - Log in to [Netlify](https://app.netlify.com/)
   - Click "Add new site" → "Import an existing project"
   - Connect your GitHub repository

2. **Build Settings**:
   - Build command: (leave empty)
   - Publish directory: `.` (root)
   - Click "Deploy site"

3. **Configure Password Protection** (for starterpack page):
   - Go to Site settings → Visitor access
   - Enable "Password protection"
   - Set your desired password
   - The `/starterpack.html` page will be protected

4. **Custom Domain** (optional):
   - Go to Domain settings
   - Add your custom domain (e.g., `paedsinduction.com`)
   - Follow Netlify's DNS configuration instructions

### Local Development

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Build CSS** (if modifying styles):
   ```bash
   npm run css-build
   ```

3. **Serve locally**:
   ```bash
   # Use any static server, e.g.:
   npx http-server .
   # Or
   python3 -m http.server 8000
   ```

4. **Open in browser**:
   ```
   http://localhost:8000
   ```

## Project Structure

```
/
├── index.html              # Main drug calculator page
├── airway.html            # Airway & fluids calculator
├── wetflag.html           # WETFLAG emergency calculator
├── formulae.html          # Drug dosage reference
├── emergencies.html       # Emergency guidelines
├── perioperative.html     # Perioperative guidelines
├── pain.html              # Pain management guidelines
├── starterpack.html       # Trainee resources (password-protected)
├── contact.html           # Contact page
├── netlify.toml          # Netlify configuration
├── js/
│   └── app.js            # All client-side logic
├── css/
│   └── mystyles.css      # Compiled CSS
├── sass/
│   └── mystyles.scss     # Source SASS files
├── images/               # Image assets
├── pdfs/                 # PDF guidelines
└── public/
    ├── app.js            # (deprecated, kept for reference)
    └── css/              # CSS directory
```

## Migration Notes

This app was previously built with:
- Node.js + Express for server-side rendering
- EJS templates
- Server-side state management
- Server-side drug calculations
- OAuth2 email integration

**All of these have been eliminated** in favor of a pure static site:
- ✅ All calculations now run client-side in JavaScript
- ✅ Patient data persists in browser sessionStorage
- ✅ EJS templates converted to static HTML
- ✅ Contact form replaced with mailto: link
- ✅ Password protection handled by Netlify
- ✅ No server, no database, no backend dependencies

## Disclaimer

This drug calculator is provided in good faith. While its contents and calculations have been verified, the calculator is provided 'as-is' and without any support or warranty of any kind.

## License

ISC

## Author

Shona Chan 👩🏻‍⚕️

Last updated: May 2026
