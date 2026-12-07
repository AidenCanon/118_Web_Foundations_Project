# Capstone Project

## What do i have at this stage?

- I added the CSS so the pages look more consistent. It also makes the navigation, forms, and tables work better on smaller screens.
- I added dark mode and it remembers the theme you picked when you come back to the pages.
- I updated the Home, Login, PC Builds, Compare Builds, and Contact pages to use the same style and navigation.
- I made changes to the PC Builds page and its JavaScript, and updated `server.py` to go along with the changes.
- I removed the example build from `Assets/Buildata.json` so the compare page can use the builds that are actually there.
- I added the compare page JavaScript. It loads the builds, shows their parts next to each other, adds up the prices, and tells you which one costs less.
- I also added a demo login. You can enter a username and use the menu to log out or change the theme. It does not sign in to a real account or save your password.

## 12/1/26

- I added AltPc.js so that i could find a way without using the server to run the program and have it work which is why build-storage.js the way i actually came to the conclusion was i looked back at my 3 page project and went off that but added on to it.
- If i would like to use the

## AI Use

- Note all AI use was just explaining such as ideas or something i could change to make better.
- I ended up using AI in the situation of my CSS to help with the gradients and stuff i find i always have issues with the colors matching and looking well together. So i asked for suggestions and what is in there now is what i went with but i feel like the dark mode feels a bit to dark.
- AI Was used to help me find a way to read and write to json via the web browser it suggested a server.

## Instructor Comments

### Quality Work

- The PC Builds and Compare pages support the main workflow: creating builds, adding components, calculating totals, and comparing prices. Browser checks confirmed build data persisted across pages and the comparison identified the lower-cost build.
- The budget display, responsive shared styling, and disclosed demo-login limits are useful refinements. The login stores a demo username but does not store the password or claim real authentication.
- The project history shows meaningful checkpoints, including the move from server-backed storage to a browser-storage implementation.

### Suggested Improvements

- The proposal describes comparing price-to-performance, but the current comparison uses component names and prices only. Add a performance measure that supports the comparison, or revise the project purpose to describe price and budget comparison.
- Clarify the active storage approach in `HowToRun.md`: the PC Builds and Compare pages load `AltPc.js` and use browser `localStorage`; since they do not currently use `server.py` or `Buildata.json` to save builds. Explain that the server is optional for the active version, or make the selected storage path consistent. ("server" commonly refers to a backend service that handles data storage and retrieval.)
- Add an explicit local-demo response to the Contact Us form. At present, valid submission follows the browser's default form behavior and does not display a confirmation or send a message.
- Complete the unfinished note 🤣 and add the required Week 16 reflection: identify the most important build decision, evidence of testing or any remaining blocker, and how you verified meaningful AI-assisted changes.
