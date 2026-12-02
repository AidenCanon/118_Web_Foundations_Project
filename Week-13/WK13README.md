# Task is to create a Task/ To do list

## What do i have at this stage?

- Trim was added to the edit function
- Maxlength was added and AI Actually suggested this so that way someone can not just input a large script even with it being textcontent.
- I updated the count function because often after changing some things in edit it would get out of sync you could say because of the count display that was there because render count already displayed it correctly and now it seems to work fine.
- After everything i changed it all seems to be working as intended.

---

# Question From A12

An issued i identify was that a character limit was needed so a user could not have a long script to be inputted into the user input to prevent it i added maxlength to the code for the user input.
Trim was to reject input containing blank spaces.
Im going to be honest i did not think anything could go wrong but so i did what cash has said if you cant think of something ask AI and see what it says. So i asked it and it suggest to add the maxlength so that a user cant input a script along with that the AI said great job because of having the textcontent.

---

## Instructor Comments

### Quality Work

- You added a 100-character limit and trim checks for edits, and kept task output as text. Browser checks confirmed that blank input is rejected, markup is displayed as text, and an overlength edit shows an error.
- Deriving the displayed count from the task array and keeping each task as an object corrected the edit-then-remove count issue. That sequence was verified in the browser.
- You explained using AI to identify a possible input issue and described the changes you made.

### Suggested Improvements

- Clarify the security note: a length limit restricts input size but does not prevent scripts or XSS by itself. Rendering user input as text rather than HTML is the safeguard that prevents markup from being interpreted here. (textContent)
- Give a clear message when an empty or whitespace-only task is rejected. Also clarify that `trim()` removes leading and trailing whitespace; it does not remove spaces within a task.
