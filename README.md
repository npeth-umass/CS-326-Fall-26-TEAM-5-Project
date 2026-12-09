# CS-326-Fall-26-TEAM-5-Project

## Congressional Stock Watch

---

## Table of Contents

- [Getting Set Up](#getting-set-up)
- [Team Roster](#team-roster)
- [Team Agreement](#team-agreement)
- [Project Idea/Overall Goal](#project-ideaoverall-goal)
- [Testing](#testing)
- [How to Use](#how-to-use)
- [System Diagram](#system-diagram)
- [New Features](#new-features)
- [Update Documentations (Changes)](#update-documentations-changes)
- Sprint 4
  - [Signing Up and Logging In](#sprint-4-signing-up-and-logging-in)
  - [Testing the Ownership Rule](#sprint-4-testing-the-ownership-rule)
  - [Health Check](#sprint-4-health-check)
  - [Accessibility Audit](#sprint-4-accessibility-audit)
- [Design Decisions](#design-decisions)
  - [Sprint 2](#sprint-2-design-decisions)
  - [Sprint 3](#sprint-3-design-decisions)
  - [Sprint 4](#sprint-4-design-decisions)

---

## Getting Set Up

```bash
git clone https://github.com/npeth-umass/CS-326-Fall-26-TEAM-5-Project
cd "CS-326-Fall-26-TEAM-5-Project"
npm install
npm run build:css ##RUN THIS WHEN YOU EDIT THE CSS/ADD TAILWIND CLASSES TO HTML OR EJS FILES!!
dc-up mongo
npm start
```

`npm install` installs everything in `package.json` (express, mongoose, bcrypt, cookie-parser, tailwind, jest), so you don't need to install them one by one.

`dc-up mongo` only works in the course dev container. If you're running on your own laptop, start MongoDB yourself and pass the address in front of the commands, since `npm start` doesn't read the `.env` file:

```bash
MONGODB_URI=mongodb://127.0.0.1:27017/devdb npm run seed
MONGODB_URI=mongodb://127.0.0.1:27017/devdb npm start
```

Then in another terminal window run:

```bash
npm run seed
```

This will start a local server at port 3000. So just go to **<http://localhost:3000>** and you should see the server running

---

## Team Roster

| Name            | GitHub Username   |
| --------------- | ----------------- |
| Yash Sawhney    | `yashsawhney06`   |
| Neville Pethani | `npeth-umass`     |
| Jayden Zoll     | `jzoll2`          |
| Kehan Xu        | `SpookyyTheGhost` |

---

## Team Agreement!!

| Topic | Agreement |
| ----- | --------- |
| **Communication** | We will coordinate over iMessage group chat per day to day basis as needed... each person checks in daily during active sprint work and responds within a few hours during working hours of project. We will also be in person at a set time when discussed and communication will be in person then. |
| **How we plan to achieve work** | A PR is going to be "done" when it passes review and gets at least two teammate's approval and has no merge conflicts with `main`. It shouldn't break existing functionality as well. |
| **Code review turnaround** | Reviewers aim to look at open PRs within 24 hours so work doesn't stall. |
| **Disagreements** | We'll talk it out over messages and in person if need be, and aim for consensus first. If we're still stuck we will take a quick majority vote and if our team is evenly split we bring Professor Richards for his guidance on how to approach the best methodology for the course of our project as a tiebreak. |
| **Task ownership** | Before starting a feature we will post in our iMessage group chat on what feature we are picking up so we don't duplicate work. |

---

## Project Idea/Overall Goal

Our project tracks U.S. Congress members' individual stock trades alongside their voting records on related bills. We will surface potential conflicts of interest where a lawmaker voted on legislation affecting an industry, a certain sector, or a company in which they personally held stock in. This goes beyond the classroom because congressional stock trading has increasing public scrutiny, and existing disclosure data such as STOCK Act filings, roll-call votes, etc. are public but scattered and hard for ordinary citizens to cross reference, which could influence their voting. The application benefits voters and watchdog groups who want an easy way to ask *"did a person vote on something they had a financial stake in?"* without manually referencing or doing their own research. While we are unsure now, we expect the "corruption" methodology we use to grade to get more defined as we dig into the data and as our project develops.

---

## Testing

If you want to run the Jest Tests run:

```bash
npm test
```

The tests use mocks, so they don't need MongoDB running. To load the starting politicians and trades into the database, run `npm run seed`.

If you want to change a user's role then you use:

```bash
npm run seed:admin -- you@example.com          # promote to admin
npm run seed:admin -- you@example.com member   # demote
```

---

## How to Use

1. Run `npm install` and then `npm start` then open **<http://localhost:3000>** in your browser. You'll see the home page with a navbar at the top.
2. Click **Politicians** in the navbar to see the list of Congress members we're tracking, with each one's name and party.
3. Click **Trades** in the navbar to see the stock trades they've made. Each trade shows the politician's name, the stock, the number of shares, the price per share, and the total spent.
4. To add a trade fill out the form on the Trades page with the politician's name, the stock, the number of shares, and the price per share, then click **Add Trade**. The new trade shows up in the list on the page.
5. If you leave out a required field, the page shows an error message saying what's missing instead of saving the trade.

---

## System Diagram

```
                                     Browser
                            (signed sessionId cookie)
                                        |
   GET /politicians, /trades, ...   POST /signup, /login, /logout   GET /health
                                        |
                                        v
                                    server.js
                                        |
              +-------------------------+------------------------+
              |                                                  |
              v                                                  v
        cookieParser                               GET /health (in server.js,
              |                                    no login needed) -> JSON
              v                                    { status, db, uptime }
 middleware/attachUser.js
   reads sessionId -> sessions.js
   looks up the account -> repositories/usersRepository.js
   -> dtos/userDto.js -> sets req.user (with role)
              |
          +---+-------------------------+-----------------------------+
          |                             |                             |
          v                             v                             v
    routes/auth.js             routes/politician.js            routes/trade.js
          |                 (wrapped in asyncHandler.js)    (wrapped in asyncHandler.js)
          |                             |                             |
          |                             v                             v
          |               middleware/requireLogin.js     middleware/requireLogin.js
          |               on POST and DELETE             on POST and DELETE
          |               (not logged in -> 401)         (not logged in -> 401)
          |                             |                             |
          v                             v                             v
     controllers/                  controllers/                  controllers/
  authController.js         politicianController.js        tradeController.js
          |                             |                             |
          v                             v                             v
      services/                     services/                     services/
   authService.js             politicianService.js            tradeService.js
   (bcrypt hash/compare)      isOwnerOrAdmin(user, politician) isOwnerOrAdmin(user, trade)
                              after loading the record:        after loading the record:
                              not owner or admin -> 403        not owner or admin -> 403
     |          |               |            |                 |            |
     |          v               |            v                 |            v
     |   dtos/userDto.js        |   dtos/politicianDto.js      |    dtos/tradeDto.js
     v                          v                              v
 repositories/              repositories/                  repositories/
 usersRepository.js         politicianRepository.js        tradeRepository.js
     |                          |                              |
     v                          |                              |
 models/userModel.js            |                              |
 (role: member | admin)         |                              |
     |                          |                              |
     +--------------------------+------------------------------+
                                |
                                v
                      db.js (mongoose.connect)
                                |
                                v
                       MongoDB (database)
       users collection | politicians collection | trades collection

Shared helpers:
asyncHandler.js -> wraps every async route handler so errors reach the error middleware in server.js
result.js -> Ok / Err, returned by every service (authService, politicianService, tradeService)

Admin role:
scripts/seedAdmin.js -> models/userModel.js -> MongoDB
    (npm run seed:admin -- <email> [admin|member]; the only way to make an admin)

Tests (Jest, ESM):
__tests__/politicianService.test.js -> services/politicianService.js
    mocks: repositories/politicianRepository.js, dtos/politicianDto.js
__tests__/tradeService.test.js -> services/tradeService.js
    mocks: repositories/tradeRepository.js
__tests__/authService.test.js -> services/authService.js
    mocks: repositories/usersRepository.js, bcrypt
(mocks use jest.unstable_mockModule, so no real MongoDB is touched)

Response path:
service -> controller
  -> res.render('trades' / 'politicians' / 'details' / 'login' / 'signup'), or a partial
     from views/partials/ for HTMX requests
  -> views/*.ejs + views/partials/*.ejs
  -> HTML sent to Browser

Static files:
Browser -> public/style.css, public/index.html, public/focus.js
  (focus.js keeps keyboard focus in place after HTMX add, delete, and errors)

Tailwind:
src/input.css -> public/style.css

Seed:
scripts/seed.js -> db.js -> MongoDB (loads data/trades.json and data/politicians.json)
```

---

## New Features

- Split the route handler into four layers: route, controller, service and repository.
- Created Json files to permanentlys store data.
- Added EJS files for each route and navigatation between them.
- Added Home Page
- Added CSS styling for each web page.
- Added Jest tests for every validation rule our service layer enforces, to use the test right `npm test` into the terminal

### Features:

- Code is split into four layers: routes, controllers, services and repositories.
- Data is stored permanently in JSON file
- Each page is an EJS template with a shared header for navigation.
- Home page with links to the politicians and trades pages.
- CSS styling for every page.
- Forms on the Politicians and Trades pages let you add and delete entries in the browser.

### Pages:

| Method | Path                 | Description                                    |
| ------ | -------------------- | ---------------------------------------------- |
| GET    | `/`                  | Home page with links to politicians and trades |
| GET    | `/politicians`       | List of politicians + create form              |
| GET    | `/politicians/:name` | Details for one politician (In JSON currently) |
| GET    | `/trades`            | List of trades for each politician             |

### Adding or Deleting:

- Open `/politicians` or `/trades`.
- There is a form that you can fill in and add/remove entries with
- Server will notify you if there is a missing field/other errors

**Create a politician**

| Field     | Required | Notes                                                    |
| --------- | :------: | -------------------------------------------------------- |
| `name`    | Yes      | Format "Last, First". Must be unique (case-insensitive). |
| `party`   | Yes      | Text                                                     |
| `state`   | No       | Text, e.g. `MA`                                          |
| `chamber` | No       | Text, e.g. `Senate`                                      |

**Create a trade**

| Field           | Required | Notes                 |
| --------------- | :------: | --------------------- |
| `name`          | Yes      | The politician's name |
| `stock`         | Yes      | Text, e.g. `Google`   |
| `shares`        | Yes      | Positive whole number |
| `pricePerShare` | Yes      | Positive number       |

> `totalSpent` is calculated by the server (`shares × pricePerShare`)

---

## Update Documentations (Changes)

### MongoDB

The trades feature now saves to MongoDB instead of `data/trades.json` and the repository (`repositories/tradeRepository.js`) uses a Mongoose schema (`models/trade.js`) with per record operations: `getAll`, `findById`, `create`, `updateById`, and `removeById`. To see it, start MongoDB, run `npm run seed` to load the starting trades, then run `npm start` and open `/trades`. Trades you add or delete stay changed after restarting the server.

### Exceptions

The routes and controller did not change while three other places did because they all assumed a trade's id was its position in the array:

- `views/trades.ejs` now puts `trade._id` on each list item instead of the list index
- `public/form.js` uses the `_id` from the server for new trades, and the function that renumbered ids after an add or delete was removed
- `services/tradeService.js` `deleteTrade` no longer converts the id to a number, it just passes it to `removeById`

Politicians also moved to MongoDB (`models/politician.js`, `repositories/politicianRepository.js`) where Politicians are still deleted by name, so the view and `form.js` didn't change, but `services/politicianService.js` did as it had its own `create` and `removeByName` functions that read and rewrote the whole JSON array so those moved into the repository.

### HTMX

When you do the form, the form goes through HTMX instead of a seperate `forms.js`. Interactions are editing the politician and trades forms.

### Tests

test files are stored at `__tests__` and to run them, you just run `npm test`

### Tailwind

Intergrated old css file into the HTML/EJS files through tailwind, added different formats to shrinking/enlarging window (textboxes are stacked when small, in a row when large to allow for a better user experience.). Additonally, fixed overflow for smaller windows and removed horizontal scroll bar.

---

## Sprint 4: Signing Up and Logging In

Go to `/signup`, enter an email and a password (at least 8 characters), and you get logged in and sent to the home page. To log in later, go to `/login`. We used a signed session cookie: logging in makes a session id on the server (`sessions.js`) and sends it back in an HttpOnly cookie signed with `SESSION_SECRET`. We picked sessions over tokens because our pages are server-rendered EJS, so the browser sends the cookie on every request by itself and we didn't need any client code to store or attach a token.

## Sprint 4: Testing the Ownership Rule

You can only delete trades and politicians you added, unless you're an admin. To test it with two accounts:

1. Sign up as A (`a@test.com`) and add a trade on `/trades`.
2. Log out, sign up as B (`b@test.com`), and click Delete on A's trade. You get a 403 *"You can only delete trades you created."*
3. Make B an admin with `npm run seed:admin -- b@test.com`, log in as B again, and delete A's trade. It works.

If you're not logged in at all, `requireLogin` stops the request before the service: the page sends you to `/login`, and an HTMX or JSON request gets a 401.

## Sprint 4: Health Check

Run `curl -i localhost:3000/health`. It returns 200 with JSON like `{"status":"ok","db":"connected","uptime":42}` and doesn't need a login. If MongoDB is down, it returns 503 with `"status":"degraded"`.

## Sprint 4: Accessibility Audit

I went through `/trades` and `/politicians` using only the keyboard (safari has some limitations) and checked the colors with a contrast checker. Here's what I found and fixed:

- The form boxes had no labels, just placeholder text. I added a hidden label to each one. To check, inspect a box and it has a label.
- After deleting a row, the focus outline disappeared. Now it moves to the next Delete button. To check, Tab to Delete and press Enter.
- After adding a trade or politician, the focus disappeared. Now it goes back to the first box. To check, fill out the form and press Enter.
- After a failed submit, the focus disappeared. Now it goes to the empty box. To check, leave Stock blank and submit.
- Every Delete button just said "Delete." Now a screen reader hears which row it's for, like "Delete trade by Warren, Elizabeth."
- The focus outline was hard to see. I added a thicker blue outline (white in the nav bar). To check, Tab through the page.
- The placeholder text was too light (3.37:1). I made it darker (4.77:1).
- The new login and signup pages already had real labels, but the input borders were too light. I changed them to the darker border like the other forms.

**Contrast** (needs 4.5:1 to pass):

| Element        | Ratio   | Result |
| -------------- | ------- | ------ |
| Body text      | 13.68:1 | Pass   |
| Add buttons    | 14.48:1 | Pass   |
| Delete button  | 6.54:1  | Pass   |
| Delete hover   | 4.89:1  | Pass   |
| Nav link hover | 6.70:1  | Pass   |

All pass.

*— Yash Sawhney*

---

## Design Decisions

### Sprint 2 Design Decisions

Put the data in a json so we can transfer the data through commits. This is better than MongoDB because we can transfer data through commits. Also if we only had the MongoDB system for storing data it would be harder to test the POST and DELETE requests since we would have to skim the actual code to find the test formats.

*— Neville Pethani*

Created a style.css file to organize the homepage/other pages and make the ui design look nice. I ended up choosing to use a css instead of a inline in index.html because its reusable and I didnt want to have to copy and paste the html for multiple pages. Another reason I ended up choosing to use a style.css sheet was after conversing with Neville, we decided that it would look nice and neat if all of the code for formatting ws separated into a different file, making the index code easier to read.

*— Jayden Zoll*

Used EJS files to display webpages instead of static HTML files. This way, we didn't have to include additional javascript file for each html file for the interface, additionally EJS provides more clarity as to what each element represents.

*— Kehan Xu*

Put the check for a missing trades.json in the repository so it just returns an empty list if the file isn't there yet. This is better than putting it in the service because the service shouldn't care where the data is stored.

*— Yash Sawhney*

### Sprint 3 Design Decisions

Added a home button to the navbar since it isn't completely obvious to click the name on the top left to go back to the home page. Also added htmx to keep the javascript more clean for the form by removing the need to skim through multiple different files and looking closely at id names to tell what each element on the page actually does. Instead of having to go through lines of javascript and having to read two separate files and match the ids of each element, the htmx allows us to see directly what is happening in the ejs files, directly making it easier to read since everything is in the same file. Not having this would mean debugging would require more lines of code, debugging between two files instead of one and introduce more bugs with it being possible to specify the wrong elementId to execute an unintended function.

*— Neville Pethani*

For Sprint 3, I switched trade deletes to use MongoDB's `_id` instead of the trade's position in the list as otherwise we would've had to keep using the position by sorting the trades the same way every time and deleting the "nth" one. That would have meant fewer changes, but the position shifts whenever someone else adds or deletes a trade so a Delete button could remove the wrong trade. Using `_id` cost us changes to trades.ejs, form.js, and deleteTrade in the service, but each Delete button now always points at the same trade.

*— Yash Sawhney*

For the service-layer tests, I replaced the repositories with test doubles using `jest.unstable_mockModule` similar to how we were taught to do it in unit 13. One alternative was to test the services against the real repositories, but I think the mocked version is better for these tests because they are about our validation rules. With mocks the suite runs in under a second needs nothing running and leaves no data behind.

*— Jayden Zoll*

For this sprint my design decision was restyling into tailwind. I added the tailwind css file at src/input.css and removed/overwrote the old style.css files. I integrated most of the old css code into the HTML files with tailwind minus a few I kept as components in the tailwind file because it was more efficient/readable (e.g not repeating css code for the same bodys and links etc). Additionally, I added better support for different window sizes, adding breakpoints that made the UI fit on each window size well. An alternative was continuing to use our old css file with no tailwind;however, our shipped version is better because it allowed easier and cleaner implementation of breakpoints for our politician website, the breakpoint presents allows us to quickly make the website more usable for users on devices with differing resolutions.The alternative would have costed scalablity since it would be a lot harder to keep track of so many different element tags that it would have slowed developement substantially down the line.

*— Kehan Xu*

### Sprint 4 Design Decisions

I put all the focus fixes in one file, public/focus.js, instead of adding hx-on code to every form and Delete button. Putting it on each button would keep the code next to the button, but we'd have to copy it into four files and could forget it on new buttons. With one file, both pages get the same fix and there's only one place to change it.

*— Sprint 4, Yash Sawhney*

I put the ownership and role check in the service layer instead of in route middleware. I kept requiredLogin on the routes but ownership needs the record so i kept the check in the service. The alternative method was a route-level requireOwner middleware but I chose the service option because the rule then protects every caller, even one that forgets the middleware, and I can unit test it with a mocked repository and no database. The middleware approach would have cost an extra database lookup, tied the rule to the HTTP layer, and left a security hole on any route where I forgot to attach it.

*— Kehan Xu*

I made the decision to store passwords securely using bcrypt hashing rather than storing them in plain text, so that users' passwords are protected in the MongoDB database. I also used server-side sessions for authentication instead of signed tokens such as JWTs, because this allows the app to remove a user's session from sessions.js when they log out, meaning their old cookie stops working straight away. Using JWTs would mean that a token could remain valid after logout until it expires, making it less suitable for how this app handles authentication. I also linked the login and signup pages so users can easily move between them.

*— Neville Pethani*

I added a public GET /health route  I put it in server.js before cookieParser and attachUser. The route also checks the MongoDB connection and returns a 503 when the database is down. The alternative was always returning { "status": "ok" }, which is simpler, but then the app would look healthy to a monitor even when it couldn't reach its data. I also updated the system diagram to show the new auth and authorization pieces: the signed session cookie, attachUser, requireLogin, the ownership checks in the services, and the users collection.

*— Sprint 4, Jayden Zoll*

I updated the README.md with section dividers, Subheadings, Tables, fixed rendereings, code formatting, and smaller things like adding italics and boldings. I also added a table of contents

*— Sprint 5, Jayden Zoll*