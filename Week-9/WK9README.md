# Task is to create a Task/ To do list

## What do i have at this stage?

I added a function in tasktodo.js to edit the task list so now any thing you add to the list is now editable.
Along with that i did end up using AI to make the contrast of my site look better because it honestly did not look good some could say it was hard to read also overwhelming so i liked what AI suggested and that was the different way to contrast the colors if you look at week 9 compared to week 8 it is much more readable and not overwhelming.

---

# Question From A9

I did not break my code into smaller parts i actually after asking the instructor added a function that was needed for the web site i made it so tasks are editable. Why i did this was because towards my end goal i would like it to be editable but there still may be changes to come to make it better i am unsure what those are yet.

---

## Instructor Comments

### Quality Work

- You identified task editing as a useful capability for the project’s end goal and added an Edit control with a dedicated `editTask` function.
- You explained why you changed the color contrast, disclosed using AI for suggestions, and compared the Week 9 palette with Week 8. The revised dark text on light surfaces and white navigation text improve readability.

### Suggested Improvements

- Biggest issue - Fix the edit flow: `editButton` is local to `createTaskItem` but referenced from `editTask`, so clicking Edit updates the text and then raises a `ReferenceError`. A second edit also fails to update the task. Keep the task data and displayed item in sync after editing.
- For A9, clarify the separation of responsibilities between task data, display updates, and event handling. Your current code has four named functions. Your README explains why you did not restructure the existing code. I get it. But don't let that stop you from reflecting on what you learned from the current structure.
