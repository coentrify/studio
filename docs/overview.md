# Studio

What Studio does. The director only looks and reacts, and Studio works out where a reaction belongs.

## The Stream

The middle of the page is a stream to scroll through and work off, with every project in it.

- The stream holds everything that happens, newest first: things to judge, and news such as work that started.
- Work that stands still until the director answers is marked, and stands on top until then.
- News leaves with a like, or by itself once it was scrolled past. One button at the end likes the rest of it.
- A thing to judge stays until it has a verdict. Liked, it is done. Sent back, it leaves until its new take is there.
- What was answered leaves only once it is off the screen or liked, so nothing moves under the eye.
- A second tab holds what needs an answer alone, with how much that is.
- While agents post, the thing on the screen stays where it is, and its new take comes in its place.
- An empty stream says that all is clear, and how much is being made.
- A line on top asks a project for something new.

## Beside The Stream

- On the left stand the projects, each with a color of its own and how much of it needs the director, and the links of each, such as its wiki and its latest build.
- A tap on a project shows it alone, and All brings the rest back.
- On the right stands what is being made and since when, what was sent back, what comes next and what is done.
- What was sent back or asked for says so until an agent heard it.
- On a smaller screen both sides are a tap away, and the stream has the whole width.

## All Projects

- The page holds every project on this machine. A project joins with its first post. One whose folder is gone is left out, and is back once the folder is.
- A verdict goes back to the project it is about, so each project's agent reads only its own.

## The Mailbox

- The same page also stands online, so the director judges from any device, and an agent in the cloud posts to it.
- The director signs in with a key, once per device. Each agent has a key of its own, which posts and reads what was said, and opens neither the page nor its media.
- Whoever comes without a key gets the page that asks for one, and nothing else. A key is taken back at once.
- A post shows once all of its media arrived.
- The setup is in [The Mailbox](workspace/mailbox.md).

## The Page

- The page moves by itself only for an order, a tap on the side, or Play.
- Overview lays everything side by side.
- A card reads from the top: the title or the question, one line about it, the thing itself large, and the buttons.
- A 3D model turns by dragging, from under it to on top, and does what it can do, such as open its door, with a tap.
- The wheel, plus and minus, or two fingers bring a model closer, to the point under the pointer. A scroll that only passes over a model moves the page, and so does one away from a model already seen whole. Any picture, clip or model opens large, where the wheel zooms to the point under the pointer.
- A clip has a play button and a slider that goes to any moment of it.
- The takes before stand behind the button Before, each with what was said about them.

## Judging

- Like is one tap. The thing is done and leaves the stream, with an undo that covers no other button. Among what is done it is still there to look at and to bring back.
- Needs Work sends the thing back, and the reason can be said while it is still on the screen.
- A question in words alone has a field of its own for the answer.
- Versions of one picture or model stand in a row under a large one. A tap shows a version large, and This One picks it. Sounds stand below each other, each with its own button.
- None, Make New Ones turns down all of them.
- The maker's own doubts stand under a thing as short lines, the likeliest flaw first. A tap on one says it is wrong, and a second tap takes that back.

## The Host

- A face at the bottom answers in a few words that go away by themselves. Only Play lets it speak aloud, so it never talks over the director.
- An order is done at once, typed or spoken: "show me the trees", "next", "the old one", "number two", "closer", "open the door", "undo", "show me everything", "show me the website", "all projects".
- A project answers to its name, or to the last words of it. What stands on the page is looked through first, and then the other projects.
- With nothing on the screen to talk about, a phrase is something new to ask for.
- A phrase that is more than an order, such as "the trees are too dark", is kept as a remark. The orders are matched in code, so none waits for a model.

## Talking

- Talk keeps listening while the director scrolls from thing to thing, and each phrase is saved with the thing on screen as it was said.
- A phrase spoken across two things is split at the word where the screen changed.
- The page served on this machine uses the browser's own speech recognition, which in some browsers sends the sound to the browser's maker. Where the browser has none, the button is not there, and typing works.

## Playing

- Play goes through everything by itself. Each line is told and stands on the screen, and each clip and sound plays to its end.
- Scrolling by hand ends it.
- Play never leaves a thing while the director is talking or typing about it, and tells its lines without a voice while Talk is on.

## What It Keeps

- The posts, copies of their media, the comments and the looks stand in `.studio/` at the root of the project. The folder ignores itself in git.
- A still takes a PNG, JPEG or WebP, a sound an MP3 or WAV, and a walkthrough an MP4 or WebM, and the other rungs either of those or a 3D model as GLB. MP4 in H.264 plays in every browser.
- The 3D view loads Three.js from a public address, so it needs the network. Everything else works without.
- On this machine the page answers this machine alone, by `localhost`, and only the page itself can write.
- A removed thing leaves the page and takes the media of every take with it, for good. What was said about it stays. A dropped thing only leaves the page.
- An exported page hosted as a Claude artifact keeps its comments and looks in the artifact's own database, in the collections `comments` and `looks`. The artifact declares `db`, `dictation` and `tts`, and the agent reads the comments there.

## The Checks

- A post with a missing title, an unknown rung, a missing file, media that does not fit its rung or a walkthrough with no line refuses, and adds nothing.
- The page holds the posts, and serves their media whole and by range.
- A media name no post holds is not found, a path that climbs out of the folder included.
- A new take stands in the place of the earlier one, with what was said about it.
- A comment is kept and printed once, and again with `--all`.
- A doubt is confirmed and taken back, and a doubt nobody posted refuses.
- A dropped thing leaves the page, and a new post brings it back.
- A removed thing leaves the page with the media of every take, and its next post starts afresh.
- A clean removes what was judged done long enough ago, and nothing else.
- One page holds every project, and a verdict reaches its own project and no other.
- A project whose folder is gone is skipped, and two folders of one name stay apart.
- An unchanged feed is not sent again.
- Waiting for comments ends with the next one, or at its time.
- A done thing is brought back, and the feed names its project.
- A verdict is kept on a thing or on one of its versions. An unknown verdict and a version that does not exist refuse.
- A comment from another site, for an unknown post, or without words refuses.
- A look is kept with its moment.
- An export holds the page, the newest takes, the ones before and their media, and refuses a folder that exists.
- A request by another host name refuses.
- In the mailbox, an agent posts, the director judges in a browser, the agent hears it, and a removed thing is gone from storage.
- In the mailbox, no key, a wrong one, one taken back and one of the other kind open nothing, media included.
- In the mailbox, another site writes nothing and signs nobody in.
- In the mailbox, a post shows once its media arrived, and agents posting at once get a number each.
- A full mailbox takes no more media.
- A comment is new until an agent said that it heard it, so one lost on its way comes again.
- Two projects whose names give one key never touch each other.
- A take whose thing was removed on its way is refused.
- A word the server will never take gives way to the next, and the page says so.
- The setup makes only what is missing.
- In a browser, the wheel scrolls the page over a model the pointer only rests on, and zooms one the pointer was moved onto.
- In a browser, a liked thing goes to what is done and comes back, a version is picked with one button, and an order is told from a remark.
- In a browser, the stream holds everything with held-up work on top, one project stands alone, and a reload stays there.
- In a browser, news leaves with a like or once it is scrolled past, and wakes no agent.
- In a browser, a thing sent back leaves until its new take, and the page says whether an agent heard it.
- In a browser, the answer to one thing never covers the buttons of the next, on a desktop and a phone.
- In a browser, something new is asked of one project and stands beside the stream until it is heard.
- In a browser, a question is answered in its own field, and nothing else gets the answer.
- In a browser, the thing being read, its focus and a clip that plays are left alone while agents post.
- In a browser, undo steps back through what was liked, and never through news.
- News is seen only once its title was on the screen.
- A link that goes anywhere but the web refuses.
- In a browser, an order names a project, all of them, or a thing of another project.
- On a phone, the stream stays within the screen, and both sides open with a tap.
- In a browser, every icon stands in the middle of its button.
