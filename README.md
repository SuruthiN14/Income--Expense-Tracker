# PennyPlan — Personal Finance Dashboard

A responsive income and expense tracker built with HTML5, CSS3 and vanilla JavaScript (ES6+).

## Features

- Add income and expense entries with description, amount, category and date.
- Live income, expense and balance summary.
- Recent transaction list with delete and type filters.
- Browser `localStorage` persistence.
- Form validation and empty states.
- Spending-by-category breakdown with CSS progress bars.
- Dynamic savings-rate and balance insight.
- Dark/light theme toggle and CSV export.
- Responsive sidebar/dashboard layout for desktop, tablet and mobile.

## Files

```text
income-expense-tracker/
├── index.html
├── style.css
├── script.js
└── README.md
```

## Run locally

1. Download and extract the project.
2. Open the folder in VS Code.
3. Open `index.html` in a browser, or use VS Code Live Server.
4. Add sample income and expense transactions to explore the dashboard.

No framework, installation, backend or database is required.

## JavaScript concepts demonstrated

`const`, `let`, arrow functions, template literals, destructuring, array methods (`map`, `filter`, `reduce`, `sort`), DOM manipulation, event delegation, form validation, `localStorage`, Blob and CSV export.

## GitHub and deployment

```bash
git init
git add .
git commit -m "Create PennyPlan finance dashboard"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/income-expense-tracker.git
git push -u origin main
```

Create the repository first and replace `YOUR-USERNAME` with your GitHub username. For GitHub Pages, open **Settings → Pages**, select **Deploy from a branch**, choose `main` and `/ (root)`, then save. Add the published URL to your LMS submission.

## Screenshots

Before submitting, run the app and add your own screenshots:
- `screenshots/desktop-dashboard.png`
- `screenshots/mobile-dashboard.png`

## AI assistance disclosure

AI assistance was used to help plan the interface, generate an initial implementation, and explain/debug HTML, CSS and JavaScript. Review and test all code, customize the project, and understand the functions before submission. Be prepared to explain your implementation during the viva.

## Data note

Transactions are stored in the browser's local storage on the device being used. They are not synced to another device or server. Clearing browser site data may remove them.
