// Keeps the posts and what was said in a D1 database, and their media in an R2 bucket that nobody reaches but the
// Worker. A change to what the page shows raises the feed's version, so a page that asks again reads one row.
import { mediaNames } from '../format.mjs';

// The most files the bucket deletes in one call.
const DELETE_CAP = 1000;

export class CloudflareStore {
  constructor(database, bucket) {
    this.database = database;
    this.bucket = bucket;
  }

  #run(sql, ...values) {
    return this.database.prepare(sql).bind(...values);
  }

  #change(...statements) {
    return this.database.batch([...statements, this.#run('UPDATE feed SET version = version + 1')]);
  }

  async #list(sql, column, project) {
    const { results } = await this.#run(sql, project).all();
    return results.map((row) => JSON.parse(row[column]));
  }

  async version() {
    return String(await this.#run('SELECT version FROM feed').first('version'));
  }

  // A project is there once a post of it shows.
  async projects() {
    const { results } = await this.#run('SELECT key, name, read FROM projects WHERE EXISTS (SELECT 1 FROM records WHERE project = key AND is_shown = 1) ORDER BY number').all();
    return results;
  }

  // Every project with its posts and what was said, in as many queries for a hundred projects as for one, since the free
  // plan allows 50 for a request.
  async all() {
    const projects = await this.projects();
    const { results: records } = await this.#run('SELECT project, record FROM records WHERE is_shown = 1 ORDER BY project, id').all();
    const { results: comments } = await this.#run('SELECT project, comment FROM comments ORDER BY number').all();
    const [posted, said] = [Map.groupBy(records, ({ project }) => project), Map.groupBy(comments, ({ project }) => project)];
    return projects.map((project) => ({ ...project, records: (posted.get(project.key) ?? []).map(({ record }) => JSON.parse(record)), comments: (said.get(project.key) ?? []).map(({ comment }) => JSON.parse(comment)) }));
  }

  records(project) {
    return this.#list('SELECT record FROM records WHERE project = ? AND is_shown = 1 ORDER BY id', 'record', project);
  }

  comments(project) {
    return this.#list('SELECT comment FROM comments WHERE project = ? ORDER BY number', 'comment', project);
  }

  looks(project) {
    return this.#list('SELECT look FROM looks WHERE project = ? ORDER BY number', 'look', project);
  }

  // The numbers are taken in the statement that writes them, so two agents posting at once get one each.
  #insert(project, records, isShown) {
    return this.#run(
      `INSERT INTO records (project, id, is_shown, at, record)
       SELECT ?1, next.id + one.key, ?2, json_extract(one.value, '$.at'), json_set(one.value, '$.id', next.id + one.key)
       FROM json_each(?3) AS one, (SELECT COALESCE(MAX(id), 0) + 1 AS id FROM records WHERE project = ?1) AS next WHERE true
       RETURNING id`,
      project, isShown ? 1 : 0, JSON.stringify(records),
    );
  }

  async nameOf(project) {
    return (await this.#run('SELECT name FROM projects WHERE key = ?', project).first('name')) ?? undefined;
  }

  // Starts a post that shows once its media has arrived.
  async begin(project, name, post, files) {
    const [, { results: [{ id }] }] = await this.database.batch([
      this.#run('INSERT INTO projects (key, name) VALUES (?, ?) ON CONFLICT (key) DO NOTHING', project, name),
      this.#insert(project, [{ id: 0, at: new Date().toISOString(), ...post }], false),
    ]);
    const media = mediaNames(id, files);
    await this.#run("UPDATE records SET record = json_set(record, '$.media', json(?)) WHERE project = ? AND id = ?", JSON.stringify(media), project, id).run();
    return { id, media };
  }

  async begun(project, id) {
    const text = await this.#run('SELECT record FROM records WHERE project = ? AND id = ? AND is_shown = 0', project, id).first('record');
    return text === null ? undefined : JSON.parse(text);
  }

  // Shows a post, unless its thing was taken off the page while the media was on its way.
  async show(project, id) {
    const [{ results }] = await this.#change(this.#run(
      `UPDATE records SET is_shown = 1 WHERE project = ?1 AND id = ?2 AND NOT EXISTS (
         SELECT 1 FROM records AS later WHERE later.project = ?1 AND later.id > ?2 AND json_extract(later.record, '$.dropped') = 1
         AND json_extract(later.record, '$.thing') = json_extract(records.record, '$.thing'))
       RETURNING id`,
      project, id,
    ));
    return results.length > 0;
  }

  async addRecords(project, records) {
    await this.#change(this.#insert(project, records, true));
  }

  async addComment(project, comment) {
    await this.#change(this.#run('INSERT INTO comments (project, comment) VALUES (?, ?)', project, JSON.stringify(comment)), this.#run('UPDATE projects SET said = said + 1 WHERE key = ?', project));
  }

  async addLook(project, look) {
    await this.#run('INSERT INTO looks (project, look) VALUES (?, ?)', project, JSON.stringify(look)).run();
  }

  async heard(project) {
    return (await this.#run('SELECT said, read FROM projects WHERE key = ?', project).first()) ?? { said: 0, read: 0 };
  }

  async markRead(project, count) {
    await this.#change(this.#run('UPDATE projects SET read = MAX(read, MIN(said, ?)) WHERE key = ?', count, project));
  }

  async stored() {
    return (await this.#run('SELECT COALESCE(SUM(size), 0) AS size FROM media').first('size')) ?? 0;
  }

  async storeMedia(project, name, body, type) {
    const { size } = await this.bucket.put(`${project}/${name}`, body, { httpMetadata: { contentType: type } });
    await this.#run('INSERT INTO media (project, name, size) VALUES (?, ?, ?) ON CONFLICT (project, name) DO UPDATE SET size = excluded.size', project, name, size).run();
  }

  // The size of a file a shown post holds, or nothing for any other name. A file's name opens with its post's number.
  async sizeOf(project, name) {
    return (await this.#run('SELECT size FROM media JOIN records ON records.project = media.project AND records.id = CAST(media.name AS INTEGER) WHERE media.project = ? AND media.name = ? AND is_shown = 1', project, name).first('size')) ?? undefined;
  }

  async kept(project, names) {
    const { results } = await this.#run('SELECT name FROM media WHERE project = ? AND name IN (SELECT value FROM json_each(?))', project, JSON.stringify(names)).all();
    return results.map(({ name }) => name);
  }

  async media(project, name, offset, length) {
    return length === 0 ? null : (await this.bucket.get(`${project}/${name}`, { range: { offset, length } }))?.body ?? null;
  }

  // The list keeps a file until the bucket let go of it, so a run that stops halfway is finished by the next.
  async deleteMedia(project, names) {
    for (let from = 0; from < names.length; from += DELETE_CAP) {
      await this.bucket.delete(names.slice(from, from + DELETE_CAP).map((name) => `${project}/${name}`));
    }
    await this.#run('DELETE FROM media WHERE project = ? AND name IN (SELECT value FROM json_each(?))', project, JSON.stringify(names)).run();
  }

  // Lets go of the posts whose media never arrived whole.
  async forgetBegun(project, before) {
    const { results } = await this.#run('SELECT record FROM records WHERE project = ? AND is_shown = 0 AND at < ?', project, before).all();
    if (results.length > 0) {
      await this.deleteMedia(project, results.flatMap(({ record }) => JSON.parse(record).media ?? []));
      await this.#run('DELETE FROM records WHERE project = ? AND is_shown = 0 AND at < ?', project, before).run();
    }
  }

  async roleOf(hash) {
    return (await this.#run('SELECT role FROM keys WHERE hash = ?', hash).first('role')) ?? undefined;
  }
}
