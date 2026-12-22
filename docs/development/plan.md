# Plan

The work toward 0.1.0: Studio becomes the one place where the director judges every project, from any device, and what is said reaches the agent it is meant for.

- All Projects In One Feed (active)
- The Mailbox
- Studio is used on a real game: whether the director opens it, what gets skipped, and whether a remark in it replaces a playtest remark.
- Talking is tried with a real microphone, and the 3D view on a real phone.
- The mailbox goes online, on the director's go.
- The local version is reached from other devices over a tunnel such as Tailscale, and works with no cloud at all.
- Studio goes on npm, so a project installs it like coentrify.
- Coentrify's Proof Ladder points at Studio once it can be installed, and the two agree on the form of a post.
- After that, the first step of [Mission Control](../ideas/dump.md#mission-control): the live voice.

## All Projects In One Feed

The director works on several projects at once and judges all of them in one Studio, by scrolling and answering.

- Home is All: one feed with the things to judge from every project.
- A segmented control at the top holds All first, then each project. A tap shows one project alone, with its folders on the left.
- Each card shows its project, by name and by a color of its own.
- An order can name a project.

## The Mailbox

Every agent posts to one place, in the cloud or on the director's machine, and what the director says goes back to the agent it is meant for.

- Storage stands behind one layer with two forms: the folder on this machine, and Cloudflare. The page and the commands are the same for both.
- Media is removable for good, and all there to see until then.
- Nobody but the director and the director's agents reads or writes the mailbox, media included. Each has a key of its own, easy to take back.
- Nothing is made in the director's Cloudflare account before the director's own go.

## Exit Check

Both items are done when every line holds, each shown by a test or a capture.

- `npm test` passes, with the cases that stood before.
- In a browser, two projects stand in one feed, the control shows one alone, a verdict on each reaches its own project and no other, and an order names a project.
- In a browser, a verdict moves nothing that stays on the page, and scrolling is left alone, in All too.
- Captures of All, one project and the overview, on desktop and phone, have been looked at and show no fault.
- Against Cloudflare's emulator, a post with media made by the command line shows on the page, a verdict on the page is printed by the command line, and a removed thing's media is gone from storage.
- Against the emulator, every path without a key, with a wrong key and with a key taken back gives nothing, media included, and an agent's key gives no verdict.
- The steps for the director are written down, and none was run on a real account.
