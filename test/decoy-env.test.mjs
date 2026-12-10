// `/.env` is a decoy, and has to stay one.
//
// This host publishes the repository root as-is, so a file named `.env` here
// becomes https://johannes.nagl.name/.env. That is the whole mechanism: nothing
// links to it, so a request for it is someone probing for a secrets file rather
// than following the site. The file answers them.
//
// The risk this file guards is the obvious one. A path called `.env` sitting in
// a repository is an invitation to put real configuration in it -- by hand, or
// by a tool that writes one without asking. On this host that is instantly a
// public URL. So the decoy is pinned to the one property that distinguishes it
// from the real thing: it assigns nothing.
import { test } from "node:test";
import assert from "node:assert/strict";
import { HOST, exists, localRefs, read } from "./helpers/site.mjs";

const DECOY = ".env";

test("the decoy exists, because the site is pointless without it", () => {
  assert.ok(exists(DECOY), `${DECOY} is missing -- /.env would 404 and say nothing`);
});

test("the decoy assigns nothing: every line in it is a comment", () => {
  const assignments = read(DECOY)
    .split("\n")
    .map((line, i) => [i + 1, line.trim()])
    .filter(([, line]) => line !== "" && !line.startsWith("#"))
    .map(([n, line]) => `line ${n}: ${line}`);

  assert.deepEqual(
    assignments,
    [],
    "/.env is served publicly and must stay a decoy. These lines are not " +
      `comments, so something has started treating it as a real .env:\n${assignments.join("\n")}`,
  );
});

test("the decoy tells the reader where to identify themselves", () => {
  const body = read(DECOY);
  assert.match(
    body,
    new RegExp(`https://${HOST.replace(/\./g, "\\.")}/\\?name=`),
    `${DECOY} no longer carries the URL that makes it worth fetching`,
  );
});

test("nothing on the site links to the decoy", () => {
  // A linked honeypot is not a honeypot: a request for it would stop meaning
  // that someone went looking. The file says this about itself, too.
  assert.ok(
    !localRefs().includes(DECOY),
    `index.html links to /${DECOY}, which destroys the signal it exists to produce`,
  );
});
