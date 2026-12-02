# Task is to create a Task/ To do list
## What do i have at this stage?
I just created on 10/26/2026 a count tracker so when you input an assignment you would like to do the total count of the list goes up so that way you know how many total items are in the list.

On tuesday i created a local json to read in items from a list and it did not work in the browser but we determined i believe and hope i have this right CORS maybe im thinking of something else but after we fixed it using AI to get the commands to put in the terminal it worked as intended putting a count for each list item.

On thursday i just added a select theme it does not change the theme yet but it does save what theme you choose and works as intended at this stage.

---
# Question From A11
I did state like cash showed in his demo i have yet to have it change the theme yet but i have got it to save.  How has this changed it well i finnally learned how to save some things it is very neat for me and im excited to learn more on it along with that im looking forward to adding where the theme actually changes.

---
## Instructor Comments

### Quality Work
- `renderCount()` centralizes updates to the task-count display, and loading the JSON file and adding a task updated the count as expected.
- The theme selector saves its value in `localStorage` and restores it after reload. The status text reflects the selected value, matching the selection-and-persistence behavior demonstrated in class.

### Suggested Improvements
- Keep the task data and count synchronized after editing. The Remove button still uses the task's original title, so removing an edited task removes it from the list but not from the task array or count; the browser showed a count of 3 with only 2 visible tasks.
