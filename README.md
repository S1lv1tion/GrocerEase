# GrocerEase

GrocerEase is a lightweight grocery-list and budget-tracking website. It helps users plan a shopping list, track purchases, and see how much of their budget remains.

## Features

- Create, edit, purchase, undo, and delete grocery items.
- Track item quantities, unit prices, and total costs.
- Set a grocery budget and view purchased and remaining amounts.
- See the date and time an item was added or purchased.
- Receive in-app notifications when an item is added or marked as purchased.
- Create a local demo account with a username, Gmail address, and password.
- Keep grocery lists, budgets, and notifications separate for each account in the browser.

## Project structure

```text
CSS/
  style.css                 Shared page styling
HTML/
  index.html                Grocery app
  login.html                Login page
  signup.html               Account creation page
JAVASCRIPT/
  auth-storage.js           Local demo accounts and session handling
  grocery-app.js            Grocery list, budget, clock, and notification UI
  grocery-storage.js        Per-account grocery and budget storage
  login.js                  Login form behavior
  notification-storage.js   Per-account notification storage
  signup.js                 Signup form behavior
```

## Run locally

The site uses JavaScript modules and the browser Web Crypto API, so serve it over HTTP or HTTPS instead of opening the HTML files directly with `file://`.

For example, from the project root:

```bash
python3 -m http.server 8000
```

Then open [the login page](./HTML/login.html) at `http://localhost:8000/HTML/login.html`. You can also use the VS Code Live Server extension and open the same path.

## How browser storage works

All data stays in the current browser and website origin. It is not uploaded to a server, shared with other users, or synchronized across devices.

- Accounts are saved in `localStorage` under `grocerEaseDemoUsersV1`. Passwords are stored as salted PBKDF2 hashes, not plaintext.
- Grocery items and budgets are saved per account under `grocerEaseUserDataV1:<account-id>`.
- Notifications are saved separately per account under `grocerEaseNotificationsV1:<account-id>`.
- The currently signed-in account ID is held in `sessionStorage` under `grocerEaseDemoSessionV1`.

Clearing this site's browser storage removes its local accounts and data. A Gmail address is checked for its format only; no verification email is sent.

## Demo security note

This is a static-site demo, not production authentication. Browser storage can be inspected or changed by the person using the browser, and there is no password recovery or server-side account verification. Do not use a real or reused password.

## Publish with GitHub Pages

The app pages are in the `HTML/` folder. After enabling GitHub Pages for the repository, open the login page at:

```text
https://<your-github-username>.github.io/<repository-name>/HTML/login.html
```

The website's assets are linked to the sibling `CSS/` and `JAVASCRIPT/` folders.
