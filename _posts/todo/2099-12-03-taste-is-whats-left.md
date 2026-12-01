# Taste Is What’s Left

Ask an AI for a landing page today and you will get one in seconds. It will have a hero section, a gradient, three feature cards with icons, and a button that says “Get Started.” It will work. It will also look like every other landing page an AI has made this year.

That is not the AI’s fault. It gives you the most likely page, and the most likely page is the average of everything it has seen. When making things gets cheap, the average gets very cheap, and you start to see it everywhere.

So the scarce part moves. It used to be making the thing. Now it is choosing what to make, and knowing when to stop.

## A small example of my own

[`oinam.dev`](https://oinam.dev) is where I keep the design rules and components I hand to AI agents when we build something together. It is a design system in plain HTML, CSS, and JavaScript: no framework, no build step, and no dependencies. You copy the files into your project and link one stylesheet. An agent reads one page to learn the rules, and a short page for each of the 38 components when it needs one.

Nothing about it is clever. It does not try to cover every case a web app might have. It covers the ones most web apps need (buttons, forms, tables, dialogs, tabs, a theme that follows the system’s light or dark), and covers them well, with accessibility checked from the first decision rather than bolted on.

The hard part was not writing the CSS. An agent can write CSS faster than I can read it. The hard part was saying no: to a dependency that would save a day, or a build step that every tutorial assumes. [TODO: one specific thing you cut from oinam.dev, and why.]

## Taste is a list of refusals

I used to think taste was knowing what is good. Now I think most of it is knowing what to leave out, and being stubborn about it when the easier path is right there.

An AI does not get tired of adding things. It will happily give you a fourth feature card and an animation on scroll. Every one of them is reasonable on its own. Together they make the average page again. Somebody has to be the editor, and that somebody has to have a reason for every “no.”

That is also why I write those reasons down. A rule with a reason attached can be handed to an agent, or to a new colleague, and it travels. A rule that lives only in my head is just my mood.

## Less, on purpose

[TODO: your position, said plainly. A suggestion to start from: most web apps need far less than we build, and the time AI saves on making things is best spent deciding what not to make.]
