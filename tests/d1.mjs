import { DatabaseSync } from 'node:sqlite';
import worker from '../worker/worker.js';
import { pbkdf2Sync } from 'node:crypto';
import assert from 'node:assert/strict';

// Adapter lokal untuk subset D1 yang dipakai Worker.
export async function sekolah(t) {
  const sql = new DatabaseSync(':memory:');
  t.after(() => sql.close());
  const DB = {
    prepare(query) {
      const stmt = () => sql.prepare(query);
      let values = [];
      return {
        bind(...args) {
          values = args;
          return this;
        },
        async all() {
          return { results: stmt().all(...values) };
        },
        async first() {
          return stmt().get(...values);
        },
        async run() {
          const q = stmt();
          if (q.columns().length)
            return {
              results: q.all(...values),
              meta: { changes: sql.prepare('SELECT changes() n').get().n },
            };
          return { meta: q.run(...values) };
        },
      };
    },
    async batch(stmts) {
      sql.exec('BEGIN');
      try {
        const results = [];
        for (const stmt of stmts) results.push(await stmt.run());
        sql.exec('COMMIT');
        return results;
      } catch (error) {
        sql.exec('ROLLBACK');
        throw error;
      }
    },
  };
  const env = { DB, TURNSTILE_SECRET: 'fixture' };
  const call = async (body, origin) => {
    const url = 'https://local.invalid/';
    const req =
      typeof body === 'string'
        ? new Request(url + '?action=' + body)
        : new Request(url, {
            method: 'POST',
            headers: origin ? { Origin: origin } : {},
            body: JSON.stringify(body),
          });
    return (await worker.fetch(req, env)).json();
  };
  let hostname, action;
  t.mock.method(globalThis, 'fetch', async (url) => {
    assert.equal(url, 'https://challenges.cloudflare.com/turnstile/v0/siteverify');
    return Response.json({ success: true, hostname, action });
  });
  await call('kalender_list');
  sql.exec(`INSERT INTO master_pegawai(id,Nama_Lengkap,Status_Aktif) VALUES('p','Uji','YA');
    INSERT INTO personel_meta(id,kelompok) VALUES('p','guru');`);
  const pin = crypto.randomUUID(),
    salt = 'contoh';
  const hash = 'pbkdf2:' + salt + ':' + pbkdf2Sync(pin, salt, 100000, 32, 'sha256').toString('hex');
  sql
    .prepare(
      "INSERT INTO akun_pegawai(id,login,hash,versi,username,surat,bmd,bos,mutu,layanan,humas) VALUES('p','pegawai:p',?,'1','contoh',1,1,1,1,1,1)",
    )
    .run(hash);
  const scopes = ['esurat', 'bmd', 'bos', 'mutu', 'layanan', 'humas'];
  for (const k of scopes) {
    const name = k === 'esurat' ? 'surat' : k;
    sql
      .prepare('INSERT INTO link(nama,url,publik) VALUES(?,?,0)')
      .run(name, 'https://' + name + '.sdn05tekarang.sch.id/');
  }
  function verify(scope, a) {
    hostname =
      scope === 'sdn05'
        ? 'sdn05tekarang.sch.id'
        : (scope === 'esurat' ? 'surat' : scope) + '.sdn05tekarang.sch.id';
    action = a;
  }
  const login = async (scope, kode_pindah) => {
    verify(scope, scope + '_login');
    const r = await call({ action, username: 'contoh', pin, turnstile: 'uji', kode_pindah });
    assert.equal(r.ok, true, r.error);
    return r.token;
  };
  return { sql, env, call, login, scopes, verify };
}
