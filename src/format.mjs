// The form of a post, a comment and the feed, shared by the command line, the page's server and the online mailbox.
export const RULE = '(The Proof Ladder)';
export const STILL = 'still';
export const SOUND = 'sound';
export const WALKTHROUGH = 'walkthrough';
export const RUNGS = [STILL, SOUND, 'look-around', 'interaction', WALKTHROUGH];
const IMAGES = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' };
const VIDEOS = { '.mp4': 'video/mp4', '.webm': 'video/webm' };
const SOUNDS = { '.mp3': 'audio/mpeg', '.wav': 'audio/wav' };
const MODELS = { '.glb': 'model/gltf-binary' };
const TYPES = { ...IMAGES, ...SOUNDS, ...VIDEOS, ...MODELS };
const VERDICTS = { good: 'good', bad: 'not good', new: 'none of them, make new ones', pick: 'this one', off: 'wrong', fine: 'fine after all', open: 'not done yet, brought back' };
const DOUBT_VERDICTS = ['off', 'fine'];
const DONE_VERDICTS = ['good', 'pick'];
const COMMENT_CAP = 4000;
const PROJECT_KEY = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ADDRESS = /^([a-z0-9-]+)\/(\d+)$/;

export const extensionOf = (name) => name.match(/\.[^./\\]+$/)?.[0].toLowerCase() ?? '';
export const typeOf = (name) => TYPES[extensionOf(name)];
export const isProjectKey = (key) => typeof key === 'string' && PROJECT_KEY.test(key);

// The key of a project from its name. Letters a key cannot hold leave a mark of the whole name in it, so two names in
// another script never share one.
export function keyOf(name) {
  const plain = name.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase();
  const key = plain.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return /[^\P{L}a-z]|[^\P{N}0-9]/u.test(plain) || key === '' ? `${key || 'project'}-${markOf(name)}` : key;
}
const markOf = (text) => [...new TextEncoder().encode(text.normalize('NFC'))].reduce((mark, byte) => Math.imul(mark ^ byte, 0x01000193) >>> 0, 0x811c9dc5).toString(36);


// A post is known everywhere by its project and its number in it, `inn-game/3`.
export const addressOf = (project, id) => `${project}/${id}`;
export function parseAddress(address) {
  const [, project, id] = (typeof address === 'string' && address.match(ADDRESS)) || [];
  return project === undefined ? undefined : { project, id: Number(id) };
}

const trimmed = (texts) => texts.map((text) => text.trim()).filter(Boolean);
const isTexts = (value) => Array.isArray(value) && value.every((one) => typeof one === 'string');

// A post as it is kept, or the reason it is not whole. The media is a list of file names, of which only the kind counts.
export function parsePost({ title, rung, media, say = [], tags = [], doubts = [], thing }) {
  if (typeof title !== 'string' || !title.trim() || !rung || !isTexts(media) || !media.length) {
    return { error: 'a post needs a title, a rung and its media', isUsage: true };
  }
  if (!RUNGS.includes(rung)) {
    return { error: `"${rung}" is no rung: ${RUNGS.join(', ')} ${RULE}` };
  }
  if (!isTexts(say) || !isTexts(tags) || !isTexts(doubts) || (thing !== undefined && typeof thing !== 'string')) {
    return { error: 'the lines, tags, doubts and thing of a post are text' };
  }
  const kinds = { [STILL]: IMAGES, [SOUND]: SOUNDS, [WALKTHROUGH]: VIDEOS }[rung] ?? { ...VIDEOS, ...MODELS };
  const wrong = media.find((file) => !Object.hasOwn(kinds, extensionOf(file)));
  if (wrong !== undefined) {
    return { error: `the media of a ${rung} is one of ${Object.keys(kinds).join(', ')}, and ${wrong} is not ${RULE}` };
  }
  const spoken = trimmed(say);
  if (rung === WALKTHROUGH && spoken.length === 0) {
    return { error: `a walkthrough is told as well as shown: give each line it says with --say ${RULE}` };
  }
  return { post: { title: title.trim(), rung, say: spoken, tags: trimmed(tags), doubts: trimmed(doubts), thing } };
}

export const mediaNames = (id, media) => media.map((file, index) => `${id}-${index + 1}${extensionOf(file)}`);

// What the director said about a post, or nothing where it says nothing the post can take.
export function parseComment(about, { text, verdict, option }) {
  const words = typeof text === 'string' ? text.trim() : undefined;
  const isAboutDoubt = DOUBT_VERDICTS.includes(verdict);
  if (!isOptionOf(about, option)) {
    return undefined;
  }
  if (verdict === undefined) {
    return words && words.length <= COMMENT_CAP ? { text: words, option } : undefined;
  }
  if (isAboutDoubt) {
    return about.doubts.includes(words) ? { verdict, text: words, option } : undefined;
  }
  return typeof verdict === 'string' && Object.hasOwn(VERDICTS, verdict) ? { verdict, option } : undefined;
}
export const isOptionOf = (about, option) => option === undefined || (Number.isInteger(option) && option >= 1 && option <= about.media.length);

// What a comment says in words: its verdict, on the version it is about, or its text.
export const inWords = ({ text, verdict, option }) => `${option === undefined ? '' : `version ${option}: `}${[VERDICTS[verdict], text].filter(Boolean).join(', ')}`;

// The posts of a project as things: the newest take of each, the takes before it, and what was said about those.
// A post without a thing is a thing of its own. A record that drops a thing ends it until its next post.
export function thingsOf(records, comments) {
  const takes = new Map();
  for (const record of records) {
    const name = record.of === undefined ? (record.thing === undefined ? record.id : `thing ${record.thing}`) : record.of;
    takes.set(name, [...(takes.get(name) ?? []), record]);
  }
  const about = Map.groupBy(comments, ({ post }) => post);
  return [...takes.values()]
    .map((all) => ({ last: all.at(-1), all }))
    .filter(({ last }) => !last.dropped)
    .sort((one, other) => one.last.id - other.last.id)
    .map(({ last, all }) => {
      const earlier = all.slice(0, -1);
      const gone = earlier.findLast(({ removed }) => removed)?.id ?? 0;
      return {
        post: last,
        before: earlier.filter(({ dropped, id }) => !dropped && id > gone).reverse(),
        said: earlier.flatMap(({ id }) => about.get(id) ?? []),
        comments: about.get(last.id) ?? [],
      };
    });
}

// When a thing was judged done, or nothing where it is still open.
export function doneAt({ comments }) {
  const last = comments.findLast(({ verdict, option }) => verdict !== undefined && !DOUBT_VERDICTS.includes(verdict) && (option === undefined || verdict === 'pick'));
  return DONE_VERDICTS.includes(last?.verdict) ? last.at : undefined;
}

// The feed the page reads: every project, and its things and comments by their address.
export function feedOf(projects) {
  return {
    projects: projects.map(({ key, name }) => ({ key, name })),
    posts: projects.flatMap(({ key, records, comments }) =>
      thingsOf(records, comments).map(({ post, before, said }) => ({
        ...post,
        ...placed(key, post),
        project: key,
        before: before.map((take) => placed(key, take)),
        said: said.map(inWords),
      })),
    ),
    comments: projects.flatMap(({ key, comments }) => comments.map((one) => ({ ...one, post: addressOf(key, one.post) }))),
  };
}
const placed = (key, { id, media }) => ({ id: addressOf(key, id), media: media.map((file) => `${key}/${file}`) });
