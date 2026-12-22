// Keeps the posts and what was said in a D1 database, and their media in an R2 bucket that nobody reaches but the
// Worker. A change to what the page shows raises the feed's version, so a page that asks again reads one row.
import { mediaNames } from '../format.mjs';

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
    const { results } = await this.#run('SELECT key, name FROM projects WHERE EXISTS (SELECT 1 FROM records WHERE project = key AND is_shown = 1) ORDER BY number').all();
    return results;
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

  // The number is taken in the statement that writes it, so two agents posting at once get one each.
  #insert(project, record, isShown) {
    return this.#run(
      `INSERT INTO records (project, id, is_shown, at, record)
       SELECT ?1, next.id, ?2, ?3, json_set(?4, '$.id', next.id) FROM (SELECT COALESCE(MAX(id), 0) + 1 AS id FROM records WHERE project = ?1) AS next
       RETURNING id`,
      project, isShown ? 1 : 0, record.at, JSON.stringify(record),
    );
  }

  // Starts a post that shows once its media has arrived.
  async begin(project, name, post, files) {
    const [, { results: [{ id }] }] = await this.database.batch([
      this.#run('INSERT INTO projects (key, name) VALUES (?, ?) ON CONFLICT (key) DO NOTHING', project, name),
      this.#insert(project, { id: 0, at: new Date().toISOString(), ...post }, false),
    ]);
    const media = mediaNames(id, files);
    await this.#run("UPDATE records SET record = json_set(record, '$.media', json(?)) WHERE project = ? AND id = ?", JSON.stringify(media), project, id).run();
    return { id, media };
  }

  async begun(project, id) {
    const text = await this.#run('SELECT record FROM records WHERE project = ? AND id = ? AND is_shown = 0', project, id).first('record');
    return text === null ? undefined : JSON.parse(text);
  }

  show(project, id) {
    return this.#change(this.#run('UPDATE records SET is_shown = 1 WHERE project = ? AND id = ?', project, id));
  }

  async addRecord(project, record) {
    await this.#change(this.#insert(project, { id: 0, ...record }, true));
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
    await this.#run('UPDATE projects SET read = ? WHERE key = ?', count, project).run();
  }

  async stored() {
    return (await this.#run('SELECT COALESCE(SUM(size), 0) AS size FROM media').first('size')) ?? 0;
  }

  async storeMedia(project, name, body, type) {
    const { size } = await this.bucket.put(`${project}/${name}`, body, { httpMetadata: { contentType: type } });
    await this.#run('INSERT INTO media (project, name, size) VALUES (?, ?, ?) ON CONFLICT (project, name) DO UPDATE SET size = excluded.size', project, name, size).run();
  }

  async sizeOf(project, name) {
    return (await this.#run('SELECT size FROM media WHERE project = ? AND name = ?', project, name).first('size')) ?? undefined;
  }

  async media(project, name, offset, length) {
    return length === 0 ? null : (await this.bucket.get(`${project}/${name}`, { range: { offset, length } }))?.body ?? null;
  }

  // The list keeps a file until the bucket let go of it, so a run that stops halfway is finished by the next.
  async deleteMedia(project, names) {
    for (const name of names) {
      await this.bucket.delete(`${project}/${name}`);
      await this.#run('DELETE FROM media WHERE project = ? AND name = ?', project, name).run();
    }
  }

  // Lets go of the posts whose media never arrived whole.
  async forgetBegun(project, before) {
    const { results } = await this.#run('SELECT id, record FROM records WHERE project = ? AND is_shown = 0 AND at < ?', project, before).all();
    for (const { id, record } of results) {
      await this.deleteMedia(project, JSON.parse(record).media ?? []);
      await this.#run('DELETE FROM records WHERE project = ? AND id = ? AND is_shown = 0', project, id).run();
    }
  }

  async roleOf(hash) {
    return (await this.#run('SELECT role FROM keys WHERE hash = ?', hash).first('role')) ?? undefined;
  }
}
