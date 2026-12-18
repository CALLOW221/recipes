# Recipes — new website

A fresh, responsive recipe library for Recipes.Callow.Cloud.

## Current build
- Responsive collection homepage with a refreshed editorial-style design.
- Search by recipe title and category filters.
- Accessible recipe cards and individual recipe detail views using shareable URL fragments.
- Ingredients, method and allergen sections ready for verified source content.
- Individual recipe printing and collection printing.
- Structured catalogue in `recipes.js`; layout and behaviour are kept in separate files.

## Content migration
The original collection contains 55 recipe sheets. The current catalogue contains 36 verified titles. The original source sheets are still required to migrate all 55 titles and their exact ingredients, quantities, methods and allergen notes. Missing details are deliberately not invented. Allergen information must be checked against the source sheets before recipes are treated as complete.

The original recipes were stored in the private Joey — The Project Studio project under “BTEC recipes”. Retrieve those source sheets for the content migration.

## Preview
Open `index.html` in a browser, or serve the repository with a static web server.

## Production safety
This repository is separate from the existing live site. Do not change DNS, MX records or the current production website until the replacement has been reviewed and explicitly approved.
