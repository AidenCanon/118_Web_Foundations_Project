# Task is to create a Task/ To do list
## What do i have at this stage?
I added a fetch button along with fetch in the script.js it is fetching data from https://jsonplaceholder.typicode.com/posts/1 and outputting lorem ipsum but the API itself is working as intended it is fetching what it is supposed to and outputting it. 
I had used AI to find out why it was outputting mumbo jumbo essentially and did it wrong and with Cash's help using AI he helped me figure it out.
The .then response is fetching the data and transferring it into a json the second .then json is making it so that it can come out as readable text content. 
There is error handling for .then response and for the .then json as well the .then json one the error handling for that is the .catch.
There is loading text so that you know it is changing so when you click the fetch button it says loading.

## Change made on 10/22/2026
I refactored it into a function / an async function and did the try instead of not having the try ultimately i changed it to the way cash taught us using the async function.  It still works as intended on the button click it runs through and works.


---
# Question From A10
For the question in the schoology a challenge i faced because i had never ran into it before was the API or outside dat source was being outputted into lorem ipsum and i asked cash about it he told me to use AI so that is what i did.  We eventually found out it was lorem ipsum because AI determined it after reading the output.  I did not necessarily resolve it i just found out what it was outputting and cash said it would be alright since it was still pulling from an outside source.


---
## Instructor Comments

### Quality Work
- `fetchPost()` uses `async`/`await` to retrieve a post, checks the response, parses selected JSON fields, and displays the title and body. The page shows loading feedback and a visible error message if the request fails.
- The README explains how you investigated the unexpected response and why you kept the sample API data. The Fetch Post interaction was verified in the browser.

### Suggested Improvements
- In the README, label the `.then()` explanation as the earlier implementation and identify the submitted `async`/`await` code as the final version. This is only to make the development history clear, not a suggestion to use `async`/`await` for browser rendering.
