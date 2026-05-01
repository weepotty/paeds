# Netlify Deployment Guide

## Step-by-Step Deployment

### 1. Prepare Your Repository

Your site is now ready for deployment. All static files are in place:
- HTML files in the root directory
- JavaScript in `js/app.js`
- CSS in `public/css/mystyles.css`
- Images in `images/`
- PDFs in `public/pdfs/`

### 2. Deploy to Netlify

#### Option A: Deploy via GitHub

1. **Push to GitHub**:
   ```bash
   git add .
   git commit -m "Migrate to static site for Netlify"
   git push origin main
   ```

2. **Connect to Netlify**:
   - Go to [https://app.netlify.com/](https://app.netlify.com/)
   - Click "Add new site" → "Import an existing project"
   - Choose "GitHub" and authorize Netlify
   - Select your repository

3. **Configure Build Settings**:
   - **Build command**: (leave empty)
   - **Publish directory**: `.`
   - Click "Deploy site"

#### Option B: Drag and Drop Deploy

1. Go to [https://app.netlify.com/drop](https://app.netlify.com/drop)
2. Drag your entire project folder onto the page
3. Netlify will automatically deploy

### 3. Configure Site Settings

#### A. Site Name
1. Go to Site settings → General → Site details
2. Click "Change site name"
3. Choose a name (e.g., `paeds-induction`)
4. Your site will be available at `https://paeds-induction.netlify.app`

#### B. Password Protection (for Starterpack Page)

**Important**: Netlify's built-in password protection works at the site level or with Netlify Identity. For page-level protection, you have two options:

**Option 1: Basic Password Protection (Simplest)**
1. Go to Site settings → Visitor access
2. Enable "Password protection"
3. Set a password
4. This will protect the entire site

**Option 2: Netlify Identity (Page-Level)**
1. Enable Netlify Identity in Site settings
2. Add users who should have access
3. Update `netlify.toml` to use Identity-based redirects
4. This requires additional setup but allows per-page protection

**Note**: For the simplest solution matching your old setup, use Option 1 and manually share the password with authorized users.

#### C. Custom Domain (Optional)

1. Go to Domain settings
2. Click "Add custom domain"
3. Enter your domain (e.g., `paedsinduction.com`)
4. Follow Netlify's instructions to configure DNS:
   - If using Netlify DNS: Let Netlify manage your DNS records
   - If using external DNS: Add CNAME/A records as instructed

5. Enable HTTPS (automatic with Netlify)

### 4. Environment Configuration

The `netlify.toml` file in your project root configures:
- Build settings
- Redirects
- Security headers
- Cache control

**Current configuration**:
- Publishes from root directory
- Sets security headers
- Configures cache for static assets
- Handles 404 redirects

### 5. Verify Deployment

After deployment, test:

1. **Home page**: Visit your site URL
2. **Drug calculator**: Enter weight and age, verify calculations
3. **Navigation**: Test all page links
4. **Patient data persistence**: Enter patient data, navigate between pages, verify data persists
5. **Guidelines pages**: Check all PDF links work
6. **Starterpack page**: Verify password protection (if enabled)
7. **Contact page**: Click email link, verify mailto: opens
8. **Mobile**: Test on mobile device

### 6. Continuous Deployment

Netlify automatically deploys when you push to your main branch:

```bash
# Make changes
git add .
git commit -m "Update drug doses"
git push origin main
# Netlify auto-deploys!
```

### 7. Rollback (if needed)

If something goes wrong:
1. Go to Deploys tab in Netlify
2. Find a previous successful deploy
3. Click "Publish deploy"

Your old Heroku deployment remains active until you're ready to switch DNS.

## Troubleshooting

### Issue: 404 errors on page navigation
- **Fix**: Ensure `netlify.toml` has the redirect rule for 404s to index.html

### Issue: JavaScript not loading
- **Fix**: Check browser console for errors. Verify `js/app.js` path is correct

### Issue: Patient data not persisting
- **Fix**: Check if sessionStorage is enabled in browser. Some browsers block it in private mode

### Issue: CSS not loading
- **Fix**: Verify `public/css/mystyles.css` exists and path in HTML is correct

### Issue: Password protection not working
- **Fix**: Ensure you've enabled it in Netlify dashboard under Visitor access

## Next Steps

After successful deployment:

1. **Update DNS**: Point your domain to Netlify (if using custom domain)
2. **Monitor**: Check Netlify analytics for traffic and errors
3. **Decommission Heroku**: Once confident, shut down old Heroku app
4. **Update links**: Update any external links to your old domain
5. **Inform users**: Let users know about the migration (faster, no downtime!)

## Support

For Netlify-specific issues:
- [Netlify Documentation](https://docs.netlify.com/)
- [Netlify Community](https://answers.netlify.com/)

For app-specific issues:
- Email: paedsinduction@gmail.com
