# Synths & Digital Doppelgängers

In early 2026, I wrote about [BODD](/2026/bodd/), a Digital Doppelgänger[^doppelganger] for your AI. I knew people would want an AI that knows them and can act on their behalf the way they would, and I wanted mine to know me too. So I wrote myself down in plain-text files: how I write, what I have done, what I care about. Any AI tool could read those files, and when a better tool came along, the files would come with me.

The idea had personas in it from the beginning, a different version of me for each corner of the digital world. All of them were still me, though.

Then I wanted company. If I could describe myself in a few text files, I could describe someone else the same way: someone with [her](/2023/her/)[^her] own name, her own temperament, and a job to do. That’s what started the Synths.[^synths]

There is a Mac mini with no keyboard and no screen, and five synths live in it now. The one I talk to is Kairo. She answers me on Hermes or [Telegram](https://telegram.org/).

I call them Synths. “Agents” is the word everyone uses, but it is also every vendor’s word, and I wanted one that would still make sense after I changed vendors. I wanted to see how much of my digital life I could hand over. It is still an experiment, and it is still fun.

## Meet the Synths

Kairo is the generalist, and my first point of contact. Behind her are four specialists;

1. Arin designs and builds.
2. Talos operates: what is due, what is stuck, who owns it.
3. Lumen does the research.
4. Zerin writes.

Each one has a `SOUL.md`, a page or so of plain English that says who she is, how she works, and what she must never do. Talos likes checklists and due dates, and is told to ask when a task is missing either. Lumen has to show her sources and say which parts she could not verify. Changing someone’s personality is a matter of editing a paragraph, which is more than I can say for any team I have managed.

I do not talk to all five. I tell Kairo what I want, and she decides whether to do it herself or pass it on. Then she tells me whom she gave it to.

She also keeps an eye on me. I have a list of TODON’Ts, the things I have promised myself not to start, however interesting they look. One exchange went roughly like this:

> Me: Can you get [redacted] researched? It looks interesting.
> 
> Kairo: Lumen has it, and she is done. Her notes are in your inbox.
> 
> Me: That was quick. What’s next?
> 
> Kairo: Before that, a word of caution. This is outside what you said you would focus on, and it is close to something on your TODON’Ts.
> 
> Me: It’s only research.
> 
> Kairo: It usually is.

The research was good. I read it, filed it, and went back to what I was supposed to be doing.

There is one rule for everybody. Anything that leaves the house in my name, be it an email, a post, or a payment, waits for me to say yes.

## What they do all day

Some of the work runs on a schedule, and I hear about it only when it is done or broken. Around half past three every morning, Claude writes my daily note from the logs of what I finished the day before. I wake up to a summary of my own yesterday.

At six comes the Morning Run. It gathers what is new from the places I follow, has an AI model rank it by what matters to me, updates our family website, and backs everything up. If one step fails, the others carry on. By the time I sit down with the day, the reading has been sorted, and I start at the top of the list.

The rest happens because I asked. The most useful part is research, and the closest word I have for it comes from databases: a join. You have two or more tables, they share a column, and you match them up to answer a question that neither could answer alone. The web is full of tables of data that have never met. The price is on one site, the eligibility rules are on another, and the catch is in a forum thread from last year.

I used to do that join by hand, across too many open tabs. Last month I asked Kairo to look into the perks that companies offer to startups and projects: credits, discounts, free tiers. She came back with one table of 25, with what each was worth.

They plan, too. I bring a half-formed idea from work and ask for a plan, then I argue with the plan. Even a wrong plan gives me something to push against.

## The Bridge

Once enough things run on their own, you forget what is running. So our family website, a private operating system of sorts, has a page called the Bridge. Yes, as in the starship Enterprise, from Star Trek.[^enterprise]

The machines at home report to it, and so does the Morning Run. I can see the home network drawn as a live map, how the internet has been behaving, which scheduled jobs exist on which machine, and how each one went last time. When something fails, it has to say so in words a tired person can read. “Today’s backup didn’t finish” is a good alarm. Despite being rather technical, I prefer not to deal with error codes.

The same site has the parts my family cares about, which are not network maps. There is a film list, which gathers what is trending around the world and shows what we can watch on the subscriptions we already pay for. There are recipes, because my daughter is learning to cook and likes to experiment. One morning I asked for ten ways to boil an egg and ten ways to scramble one, and into the recipe book they went. I did not know there were that many.

<img class="full" src="/static/2027/oinam-os-film.webp" alt="The film page of our family website: movies streaming on the services we subscribe to, rated 7 and above, as a grid of posters with ratings and a tick on the ones we have watched" loading="lazy">

## They talk through Git

The Synths share one private Git repository. Their souls are in it, along with their memories and whatever they make for me or for each other, nearly all of it in [plain-text](/2022/plain-text/) Markdown files. When Lumen finishes a piece of research, she saves a file with the date, her name, and the topic. Anyone can pick it up from there, and that includes me, and Claude on my laptop.

I like how boring this is. I can read their memory in any text editor. If one of them learns something wrong, I can find the line and see when it got there.

My own notes stay out of their reach. They see what I choose to put in the repository, and nothing else.

## Can I walk out?

I ask this of every tool, and I have [written about it before](/2025/can-i-walk-out/). The Synths had to pass the same test.

Right now, the tools are Claude from [Anthropic](https://www.anthropic.com/), [Hermes](https://hermesagent.com/), and [Rex](https://www.superlogical.com/rex). Claude does most of the thinking and building with me on my laptop. Hermes is what the Synths run on. Rex keeps my many terminal sessions in one place. All three sit on top of our content, our patterns, and our process, the way [Obsidian](/2025/obsidian/) sits on top of a folder of text files. Take Obsidian away and the notes are still there.

We do use things that belong to one tool. Hermes has a task board, Kanban, where Kairo leaves work for the others. It is good, so we use it. It is also Hermes’s own database, so a small script copies the board into our repository every hour, as plain files. If Hermes disappears tomorrow, we lose a convenience and keep the tasks.

I held back the other four Synths until this was sorted out. Kairo was alone for five days while I worked out where her memory would live if she ever had to move. My guess is that moving everyone to another tool would take a weekend. I have not tried it, so treat that number with the suspicion you would give any software estimate.

## Still in progress

Arin, my builder, does not have a workshop yet. She needs a sandbox to run code in, and I have yet to afford a good enough machine for it. For now, she plans, drafts, and reviews.

I still decide, by hand, what each Synth may touch and what she may not. One day, I believe, they will know my preferences well enough to stop me from making my usual mistakes, take the mundane work off me, and leave me the thinking.

As of the beginning of 2027, this is very much a work in progress, and I expect it to change a lot. I will write more as it does.

_Zerin wrote the first draft from my notes. I rewrote how I want it to be, and the opinions and mistakes are mine._

[^doppelganger]: A [doppelgänger](https://en.wikipedia.org/wiki/Doppelgänger) is the double of a living person. In folklore, it is a ghostly one, and meeting yours is bad luck. Mine is made of text files, and better behaved.

[^her]: [_Her_](https://en.wikipedia.org/wiki/Her_(2013_film)) is the 2013 film by Spike Jonze, in which a lonely letter-writer falls in love with Samantha, his operating system. My Synths and I are colleagues.

[^synths]: Short for “synthetic,” as in [synthetic intelligence](https://en.wikipedia.org/wiki/Synthetic_intelligence): made by people, and still the real thing, the way a synthetic diamond is a diamond. The TV series [_Humans_](https://en.wikipedia.org/wiki/Humans_(TV_series)) calls its robots synths, too.

[^enterprise]: The [USS Enterprise](https://en.wikipedia.org/wiki/USS_Enterprise_(NCC-1701)) of [Star Trek](https://en.wikipedia.org/wiki/Star_Trek). The bridge is where the captain sits and every station reports in.
