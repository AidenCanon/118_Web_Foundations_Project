# Task is to create a Task/ To do list

## What do i have at this stage?

- Changes made on tuesday were an background image was added
- AI Was used to generate three images i chose the one that looked the best and agreed with it so i coded that in to the page itself and added it to when the size got smaller it would scale with it.
- Cash suggested to have AI tell me ways to generate the image to be a smaller size i did end up doing that and it generated the same photo as a webp and made it smaller by like 90% so now i have it where that image loads when the screen gets below 700 pixels for mobile users so that it does not look bad.
- Cash said to ask AI on Big O to see what it is i thought it was Big O of 1 and that is what the AI said in the end but it actually said its not really any Big O.

On thursday i moved my theme to nav tab because i felt it was more appropriate i did have to use AI to get the button to work i was having troubles and part of it was to do with my original code but the big problem was i was not labeling it as a button which i eventually found out after having the AI Explain the problem along with that i had it generate me some colors for the dark theme it seems to work well.

- I did some error checking for my button it was not lining up with the rest on the nav and i found i needed to add a site nav in my css along with align items center in .site-nav ul after fixing these things it all lined up correctly.

- AI was used to help lighten up the colors for the dark mode and i ended up trying the ones it outputted and ended up agreeing with what it gave.

---

# Question From A12

Looking at my original code for the theme i felt i made it more efficient after looking at it and i say this because instead of having three options i have 2 but not only that i simplified it down to two functions which allow there to be less code actually and it still works the same as intended.
To actually answer the question at hand efficiency changes the way i look at coding by needing a way such as to make the code smaller, understandable, and works as intended and all errors that come up still would be fixed. And with what i said about theme above for me to get it to work on a page all i have to do is write two lines of code maybe three if the css is not already there but i feel the makes more efficiency.

---

## Instructor Comments

### Quality Work

- You identified image size as an efficiency concern and used a smaller WebP image for narrow screens. The WebP file is about 97% smaller than the PNG, reducing image data for mobile users.
- You explained how you investigated the theme button and navigation alignment, used AI suggestions, and chose colors you felt worked. The shared theme control also preserved its selection when navigating between pages.
- Nice addition for the "background image" btw.

### Suggested Improvements

- Review the image preload in `index.html`: it requests the WebP at desktop widths, while the desktop CSS uses the PNG. The browser reported the preloaded WebP was not used; align the preload with the image actually needed or remove it.
- Check the navigation at narrow widths. At 390 pixels, the navigation extends slightly beyond the viewport; adjusting its layout would avoid horizontal overflow.
