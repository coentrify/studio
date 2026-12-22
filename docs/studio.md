# Studio

What Studio does. The director only looks and reacts, and Studio works out where a reaction belongs.

## The Script

- `studio` runs from the root of the project whose work is judged.
- `post --title <text> --rung <still|sound|look-around|interaction|walkthrough> --media <file>... [--say <line>]... [--tag <kind>]... [--doubt <text>]... [--thing <name>]` adds a post. Several `--media` make a choice between versions, and an earlier post with the same `--thing` gives way to the new take.
- `drop --thing <name>` takes a thing off the page.
- `serve [--port <port>]` serves the page, on port 4747 without one.
- `comments [--all]` prints the comments and verdicts no call has printed before, or all of them.
- `looks` prints what was on screen when, to lay beside the record of a call.
- `export <folder>` writes the page, the takes and their media as files, for a place that hosts pages.

## The Page

- The project stands on the left: a folder per tag, the things in it, and an archive of what is done. The thing on screen is lit up in it, and a tap goes to any of them. On a phone it slides in from a button.
- The things to judge stand under each other in the same order, and scroll the way any page does. The page moves by itself only for an order, a tap on the left, or Play.
- Overview lays everything side by side.
- A card reads from the top: the title or the question, one line about it, the thing itself large, and the buttons.
- A 3D model turns by dragging, from under it to on top, and does what it can do, such as open its door, with a tap.
- The wheel, plus and minus, or two fingers bring a model closer, to the point under the pointer. A scroll that only passes over a model moves the page, and so does one away from a model already seen whole. Any picture, clip or model opens large, where the wheel zooms to the point under the pointer.
- A clip has a play button and a slider that goes to any moment of it.
- The takes before stand behind the button Before, each with what was said about them.

## Judging

- A thumbs up is one tap. The thing is done, leaves the page and goes to the archive, with an undo beside the host. In the archive it is still there to look at and to bring back.
- A thumbs down keeps the thing on the page, marked as being redone, until its new take comes.
- Versions of one picture or model stand in a row under a large one. A tap shows a version large, and This One picks it. Sounds stand below each other, each with its own button.
- None, Make New Ones turns down all of them.
- The maker's own doubts stand under a thing as short lines, the likeliest flaw first. A tap on one says it is wrong, and a second tap takes that back.

## The Host

- A face at the bottom answers in a few words that go away by themselves. Only Play lets it speak aloud, so it never talks over the director.
- An order is done at once, typed or spoken: "show me the trees", "next", "the old one", "number two", "closer", "open the door", "undo", "show me everything".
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
- The page answers on this machine alone, by `localhost`, and only the page itself can write.
- An exported page hosted as a Claude artifact keeps its comments and looks in the artifact's own database, in the collections `comments` and `looks`. The artifact declares `db`, `dictation` and `tts`, and the agent reads the comments there.

## The Checks

- A post with a missing title, an unknown rung, a missing file, media that does not fit its rung or a walkthrough with no line refuses, and adds nothing.
- The page holds the posts, and serves their media whole and by range.
- A media name no post holds is not found, a path that climbs out of the folder included.
- A new take stands in the place of the earlier one, with what was said about it.
- A comment is kept and printed once, and again with `--all`.
- A doubt is confirmed and taken back, and a doubt nobody posted refuses.
- A dropped thing leaves the page, and a new post brings it back.
- A done thing is brought back, and the feed names its project.
- A verdict is kept on a thing or on one of its versions. An unknown verdict and a version that does not exist refuse.
- A comment from another site, for an unknown post, or without words refuses.
- A look is kept with its moment.
- An export holds the page, the newest takes, the ones before and their media, and refuses a folder that exists.
- A request by another host name refuses.
- In a browser, the wheel scrolls the page over a model the pointer only rests on, and zooms one the pointer was moved onto.
- In a browser, a good thing goes to the archive and comes back, a version is picked with one button, and an order is told from a remark.
- In a browser, every icon stands in the middle of its button.
