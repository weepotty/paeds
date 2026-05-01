# Migration Testing Checklist

## Pre-Deployment Verification

### ✅ File Structure
- [x] All HTML files in root directory (9 files)
- [x] JavaScript in `js/app.js`
- [x] CSS in `css/mystyles.css`
- [x] Images in `images/` directory
- [x] PDFs in `pdfs/` directory
- [x] `netlify.toml` configuration file
- [x] Updated `README.md` and `DEPLOYMENT.md`

### ✅ Removed Files
- [x] `config.js` (exposed OAuth credentials) - DELETED
- [x] `views/` directory (EJS templates) - DELETED
- [x] `models/` directory (database models) - DELETED
- [x] `public/contact.js` (old contact form) - DELETED

### ✅ Code Migration
- [x] All drug data moved to `js/app.js`
- [x] All calculation logic client-side
- [x] SessionStorage implementation for patient data
- [x] Form handlers for all calculator pages
- [x] Banner updates across pages
- [x] Modal functionality preserved
- [x] Weight estimation checkbox
- [x] New patient button functionality

## Testing Checklist

### Home Page (Drug Calculator)
To test locally, run: `npx http-server .` or `python3 -m http.server 8000`

#### Data Entry
- [ ] Enter weight: 20kg, age: 5 years
- [ ] Verify "enter weight & age" banner updates to show patient data
- [ ] Check "Current Patient" box appears on desktop
- [ ] Check "New Patient" button appears on mobile

#### Drug Calculations
- [ ] Premeds table populates correctly
  - Midazolam (buccal): 6 mg
  - Midazolam (oral): 10 mg
  - Dexmedetomidine: 40 mcg
- [ ] Emergency drugs show amount and volume
- [ ] Induction drugs show amount and volume
- [ ] Antibiotics table populates
- [ ] Antiemetics show amount and volume
- [ ] Painkillers show amount, volume, frequency

#### Special Cases
- [ ] Enter weight <5kg: Check painkiller doses are halved
- [ ] Enter weight >50kg: Check max doses applied
- [ ] Enter age <1, months <=1: Check neonate warning appears
- [ ] Enter unusual weight (e.g., 80kg for 5yo): Check weight warning appears

#### PCA Instructions
- [ ] Weight <5kg: Shows consultant advice message
- [ ] Weight 5-49kg: Shows <50kg protocol PDF
- [ ] Weight ≥50kg: Shows ≥50kg protocol PDF

#### Weight Estimation
- [ ] Enter age: 5 years
- [ ] Check "estimate weight" checkbox
- [ ] Verify weight field auto-fills with 18kg (2 x (5+4))
- [ ] Uncheck box, verify weight field clears

#### New Patient Button
- [ ] Click "New Patient" button
- [ ] Verify form reappears
- [ ] Verify banner resets to "enter weight & age"
- [ ] Verify patient data clears

### Navigation & SessionStorage
- [ ] Enter patient data on home page
- [ ] Navigate to Airway page
- [ ] Verify patient data persists in banner
- [ ] Navigate to WETFLAG page
- [ ] Verify patient data persists
- [ ] Navigate back to home
- [ ] Verify calculations are still displayed

### Airway Page
- [ ] Verify patient data loads from sessionStorage
- [ ] Check ETT sizing table
  - Age <1, months <8: 3.0mm
  - Age 5: 4.5mm
  - Age 14: 7.0mm
- [ ] Check LMA sizing
  - Weight <5kg: Size 1
  - Weight 20kg: Size 2.5
  - Weight 60kg: Size 5
- [ ] Check respiratory rate ranges
  - Neonate: 40-60
  - 5 years: 20-26
  - 10+ years: 16-20
- [ ] Check tidal volume calculation (6ml/kg)
- [ ] Check maintenance fluids
  - 20kg: 60 ml/h
  - 2/3 maintenance: 40 ml/h

### WETFLAG Page
- [ ] Verify patient data loads from sessionStorage
- [ ] Check all parameters calculate correctly:
  - Weight (estimated): (age+4) x 2
  - Energy: 4J/kg (max 150J)
  - Tube size: age/4 + 4
  - Tube length oral: age/2 + 12
  - Tube length nasal: age/2 + 15
  - Fluid: 10ml/kg
  - Lorazepam: 0.1mg/kg
  - Adrenaline: 0.1ml/kg
  - Glucose 10%: 2ml/kg

### Formulae Page
- [ ] Verify all drug reference tables display
- [ ] Check dosing information is accurate
- [ ] Verify links to obesity/malnutrition guidelines work

### Guidelines Pages
#### Emergencies
- [ ] Cardiac Arrhythmias PDF link works
- [ ] ALS full guidelines PDF link works
- [ ] ALS Quick Glance modal opens
- [ ] LA Toxicity PDF link works

#### Perioperative
- [ ] Dexmedetomidine Premed PDF works
- [ ] Quick Glance modal opens
- [ ] All guideline PDF links work (antimicrobials, cortisol, diabetes, potassium, VTE)

#### Pain
- [ ] Morphine NCA/PCA PDF works
- [ ] Other NCA/PCA guidelines PDF works
- [ ] All procedure-specific PDFs work (appendicectomy, fractures, wound infiltration, epidural)

### Starterpack Page (Password Protected)
- [ ] Page loads without password (will be protected after Netlify deployment)
- [ ] Trainee starter pack PDF link works
- [ ] Induction powerpoint PDF link works
- [ ] Staffcare leaflet PDF link works

### Contact Page
- [ ] "Send an email" button works
- [ ] Clicking opens mailto: link
- [ ] Email client opens with correct address (paedsinduction@gmail.com)

### UI/UX Testing
- [ ] All navigation links work
- [ ] Navbar burger menu works on mobile
- [ ] All modals open and close correctly
- [ ] Back to top buttons work
- [ ] Responsive design works on mobile/tablet/desktop
- [ ] All images load correctly
- [ ] All PDFs embed correctly

### Browser Compatibility
Test in multiple browsers:
- [ ] Chrome/Edge
- [ ] Firefox
- [ ] Safari
- [ ] Mobile Safari (iOS)
- [ ] Mobile Chrome (Android)

## Post-Deployment Testing (Netlify)

### Deployment Verification
- [ ] Site deploys successfully on Netlify
- [ ] All pages load without errors
- [ ] No 404 errors in browser console
- [ ] All static assets load (CSS, JS, images, PDFs)

### Password Protection
- [ ] Navigate to starterpack.html
- [ ] Verify password prompt appears (if enabled)
- [ ] Enter correct password
- [ ] Verify page loads after authentication

### Performance
- [ ] Check page load times
- [ ] Verify sessionStorage works across page loads
- [ ] Test with slow 3G network
- [ ] Check mobile performance

### Analytics & Monitoring
- [ ] Enable Netlify analytics (optional)
- [ ] Monitor for errors in Netlify logs
- [ ] Check for 404 errors

## Known Limitations

### Compared to Server Version
1. **Password Protection**: Now handled by Netlify (site-level or Identity)
   - Previous: Server-side authentication per route
   - Current: Netlify-managed password protection

2. **Contact Form**: Now uses mailto: link
   - Previous: Server-side email sending via Gmail OAuth2
   - Current: Opens user's email client

3. **State Management**: Now uses sessionStorage
   - Previous: Server-side state in memory
   - Current: Browser sessionStorage (clears on browser close)

4. **PDF Routes**: Now static files
   - Previous: Server routes with fs.readFile (which were broken anyway)
   - Current: Direct static file serving

## Migration Success Criteria

✅ All criteria must be met:

1. Drug calculations produce identical results to server version
2. Patient data persists across page navigations
3. All PDF links work
4. All modals function correctly
5. Weight estimation works
6. New patient button clears data
7. Warnings (neonate, weight) display correctly
8. Mobile responsiveness maintained
9. No exposed credentials in repository
10. Successful Netlify deployment

## Rollback Plan

If critical issues found:
1. Old Heroku deployment still active
2. Can revert DNS to Heroku
3. Git history preserved for rollback
4. Keep monitoring old deployment until confident

## Post-Migration Checklist

After successful deployment:
- [ ] Update DNS to point to Netlify
- [ ] Test with custom domain
- [ ] Verify HTTPS certificate active
- [ ] Inform users of migration
- [ ] Monitor for issues for 1 week
- [ ] Decommission Heroku app after confidence period
