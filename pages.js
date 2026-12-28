(function () {
  const S = window.SITE;
  const pad = (n) => String(n).padStart(2, "0");
  // Episodes are never listed one by one. A line declares content/<dir>NN.js exposing
  // window.<key>NN, published at <path>/NN/; whatever is not loaded simply renders
  // nothing, so a half-finished dynasty cannot advertise itself as complete.
  const LINES = (S.lines || [])
    .map((L) => Object.assign({}, L, {
      eps: Array.from({ length: L.count }, (_, i) => i + 1)
        .map((n) => ({ num: n, key: L.key + pad(n), path: L.path + "/" + pad(n) + "/", line: L.dynasty }))
        .filter((e) => window[e.key])
    }))
    .filter((L) => L.eps.length);
  const EPS = LINES.reduce((acc, L) => acc.concat(L.eps), []);
  const lineOf = (id) => LINES.find((L) => L.dynasty === id);
  let ROOT = "./", PARAM = null;
  const u = (p) => ROOT + String(p == null ? "" : p).replace(/^\/+/, "");
  const pic = (p, alt, extra) => {
    const stem = u(p).replace(/\.png$/, "");
    return `<picture><source srcset="${stem}.avif" type="image/avif">` +
      `<source srcset="${stem}.webp" type="image/webp">` +
      `<img src="${stem}.webp" alt="${alt}"${extra ? " " + extra : ""}></picture>`;
  };
  // episode cards render at 250-380px, so they take the 720px derivative, not the reader-size art
  const card = (p) => String(p).replace(/\.png$/, "-card.png");
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  const yrs = (d) => (d.from < 0 ? Math.abs(d.from) + " BCE" : d.from + " CE") + " – " + d.to + " CE";
  const dyn = (id) => S.dynasties.find((d) => d.id === id);
  const person = (id) => S.people.find((p) => p.id === id);
  const EMAIL = (S.contact || {}).email || "";
  const mail = (subject) => `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}`;

  function nav() {
    return `
    <div class="bar">
      <a class="brand" href="${u()}">Bamboo Scroll<span class="hanzi">竹簡</span></a>
      <nav class="links">
        <a href="${u()}#timeline">Dynasties</a>
        <a href="${u("people/")}">People</a>
        <a href="${u("glossary/")}">Glossary</a>
        <a href="${u("method/")}">Method</a>
      </nav>
      <span class="right">free to read · all sources cited</span>
    </div>`;
  }

  function foot() {
    return `
    <div class="inner">
      <b>Bamboo Scroll</b> — free English webcomics of Chinese history, organised by dynasty and by person.<br>
      From the same maker: <a class="plainlink" href="https://dreamofxm.github.io/chinese-literature/">Four Great Chinese Novels</a> — character tables and family trees, chapter by chapter.<br>
      Told only from the official histories. The Ming romances of the Han and of the Three Kingdoms, the anecdote collections, and the stage plays drawn from them are used nowhere as a source; they appear only in Myth Checks, as a correction.<br>
      Art is generated from our own original character models under our own art direction. Research, script, sourcing and editing are human. No artwork is taken from any other creator.<br>
      © 2026 <a class="plainlink" href="${S.url}"><b>Bamboo Scroll</b> · ${String(S.url).replace(/^https?:\/\//, "")}</a>. Licensed under <a class="plainlink" href="https://dreamofxm.github.io/bambooscroll/LICENSE">MITNC-1.1</a>. Teachers and students may print, share and translate these comics for non-commercial classroom use, with credit. For any other reuse — including commercial — <a class="plainlink" href="${mail("Bamboo Scroll: reuse permission")}">ask us</a>; we almost always say yes.<br>
      A date, a name, a place, a number or a translation that does not match the source, or any other comment: <a class="plainlink" href="${mail("Bamboo Scroll")}">${EMAIL}</a>. Every claim here carries its book and chapter, so a mistake is checkable, and a good correction goes into the page.<br>
      Free to read. No accounts. We count page views and how far you read — anonymous traffic statistics, nothing personal.
    </div>`;
  }

  function timeline() {
    return `<div class="timeline" id="timeline">` + S.dynasties.map((d) => {
      const span = Math.max(1, d.to - d.from);
      const grow = Math.sqrt(span);
      const live = lineOf(d.id) ? lineOf(d.id).eps.length : 0;
      const href = live ? u("dynasty/" + d.id + "/") : u("method/");
      return `<a class="tl ${live ? "" : "soon"}" href="${href}" ${live ? "" : 'aria-disabled="true"'}
        style="flex-grow:${grow.toFixed(2)};background:${d.color}" title="${esc(d.name)}, ${yrs(d)}">
        <span class="tl-name">${esc(d.name)}</span>
        <span class="tl-years">${yrs(d)}</span>
        <span class="tl-state">${live ? live + (live === 1 ? " episode" : " episodes") : "in production"}</span>
      </a>`;
    }).join("") + `</div>`;
  }

  function epCard(ep, path) {
    return `<a class="epcard" href="${u(path)}">
      ${pic(card(ep.panels[0].art), "", `loading="lazy" style="aspect-ratio:${ep.panels[0].ratio}"`)}
      <div class="epbody">
        <div class="eptitle">${esc(ep.title)}</div>
        <div class="epsub">${esc(ep.subtitle)}</div>
        <div class="epmeta">${ep.panels.length} panels · ~${ep.readMinutes} min · every line sourced</div>
      </div>
    </a>`;
  }

  function personCard(p) {
    return `<article class="person">
      <a href="${u("people/" + p.id + "/")}">${pic(p.portrait, `Portrait of ${esc(p.name)}`, 'loading="lazy"')}</a>
      <div class="body">
        <div class="name"><a class="plainlink" href="${u("people/" + p.id + "/")}">${esc(p.name)}</a><span class="hanzi">${esc(p.hanzi)}</span></div>
        <div class="years">${esc(p.years)}</div>
        <div class="role">${esc(p.role)}</div>
      </div>
    </article>`;
  }

  const PAGES = {
    home() {
      const threeKingdoms = lineOf("three-kingdoms");
      const threeKingdomsFirst = threeKingdoms && window[threeKingdoms.eps[0].key];
      const threeKingdomsSecond = threeKingdoms && window[threeKingdoms.eps[1].key];
      // The featured cast follows the featured story: the opening episode's own people,
      // resolved against the manifest. The full 115 stay one click away, not flat on the page.
      const featured = (threeKingdomsFirst.people || [])
        .map((q) => S.people.find((p) => p.name === q.name)).filter(Boolean).slice(0, 4);
      const ep1 = u(threeKingdoms.eps[0].path);
      return `
      <div class="homehero homehero-season">
        ${pic("panels/ep01/20-three-banners.png", "Three banners on three hills at dawn", 'fetchpriority="high" decoding="async"')}
        <div class="veil"></div>
        <div class="copy">
          <div class="kicker">Bamboo Scroll · a source-backed history comic</div>
          <h1>The Three Kingdoms,<br>before the legend.</h1>
          <p class="sub">A free English comic about the people, wars and choices that broke the Han empire — told from the histories, not from the novel.</p>
          <p class="cta"><a class="btn" href="${u(threeKingdoms.eps[0].path)}">Begin the Three Kingdoms · ${esc(threeKingdomsFirst.title)}</a> <a class="plainlink homehero-link" href="${u("dynasty/three-kingdoms/")}">See the whole story →</a></p>
          <div class="hero-proof"><span>12 episodes</span><span>184–280 CE</span><span>Every line sourced</span></div>
        </div>
      </div>
      <section class="season-intro">
        <div class="season-copy">
          <div class="kicker">The first season</div>
          <h2>Three Kingdoms: history behind the legend</h2>
          <p>Start with Red Cliff, follow the river through Guandu, Yiling and Hanzhong, and watch three names become one empire again. Each episode takes about seven minutes to read.</p>
          <a class="plainlink" href="${u("dynasty/three-kingdoms/")}">Open the Three Kingdoms timeline and cast →</a>
        </div>
        <div class="season-cards">
          ${epCard(threeKingdomsFirst, threeKingdoms.eps[0].path)}
          ${epCard(threeKingdomsSecond, threeKingdoms.eps[1].path)}
        </div>
      </section>
      <section class="block home-guidance">
        <div class="guidance-card"><span class="guidance-num">01</span><b>Read the story</b><span>Twenty panels, eight minutes, every one cited. It opens at <a class="plainlink" href="${ep1}">Red Cliff, 208 CE</a> — the fire that made three kingdoms possible.</span></div>
        <div class="guidance-card"><span class="guidance-num">02</span><b>Meet the people</b><span>Cao Cao — "a hero in troubled times". Zhou Yu — "like fine wine". <a class="plainlink" href="${u("people/")}">${S.people.length} people of the records</a>, each page linked to the panel where they appear.</span></div>
        <div class="guidance-card"><span class="guidance-num">03</span><b>Check the legend</b><span>Straw boats, the east-wind altar, the empty city — the novel's most famous scenes, each set against <a class="plainlink" href="${ep1}#myths">what the sources actually say</a>.</span></div>
      </section>
      <section class="block">
        <h2>The dynasties <span class="rule"></span></h2>
        <p class="lede">The Three Kingdoms are the first season. The wider scroll will continue backward and forward through Chinese history.</p>
        ${timeline()}
      </section>
      ${LINES.map((L) => `
      <section class="block">
        <h2>${esc(L.heading)} <span class="rule"></span></h2>
        <p class="lede">${esc(L.lede)}</p>
        <div class="epgrid">${L.eps.map((e) => epCard(window[e.key], e.path)).join("")}</div>
      </section>`).join("")}
      <section class="block">
        <h2>The cast <span class="rule"></span></h2>
        <p class="lede">The four who carried 208 CE, from the episode this site opens with. Every person page leads into the exact panel they appear in.</p>
        <div class="people">${featured.map((p) => personCard(p)).join("")}</div>
        <p class="lede" style="margin-top:18px"><a class="plainlink" href="${u("people/")}">All ${S.people.length} people of the records →</a></p>
      </section>
      <section class="block trust">
        <h2>Why trust a comic? <span class="rule"></span></h2>
        <div class="trustgrid">
          <div><b>Sourced to the scroll.</b> The fire needs five words in the record — "the wind was fierce", <i>Sanguozhi</i>, Wu shu 10, <a class="plainlink" href="${ep1}#panel-18">panel 18</a>. Every caption and quotation carries its book and chapter. No "it is said".</div>
          <div><b>The novel stays out.</b> Romance of the Three Kingdoms is literature, not evidence. It appears only in Myth Checks.</div>
          <div><b>Disagreement shown.</b> Numbers, sites and motives the scholars argue about are tagged <i>Debated</i>, not smoothed over.</div>
          <div><b>Free to read.</b> Classrooms may print, translate and teach these comics — see the footer for the licence.</div>
        </div>
        <p class="lede" style="margin-top:18px"><a class="plainlink" href="${u("method/")}">Read the full method →</a></p>
      </section>`;
    },

    dynasty() {
      const d = dyn(PARAM);
      const L = lineOf(PARAM);
      const mine = S.people.filter((p) => p.dynasty === PARAM);
      const first = L.eps[0];
      const firstEp = window[first.key];
      return `
      <section class="block dynhead" style="--dync:${d.color}">
        <div class="kicker">Dynasty</div>
        <h1>${esc(d.name)} <span class="hanzi">${esc(d.hanzi)}</span></h1>
        <div class="dynyears">${yrs(d)}</div>
        <p class="lede">${esc(d.blurb)} ${esc(d.arc || "")}</p>
      </section>
      <section class="block start-here">
        <div class="ctx-kicker">New here?</div>
        <p class="sh-line">Start with <a class="plainlink" href="${u(first.path)}"><b>Episode ${first.num} · ${esc(firstEp.title)}</b></a> (${esc(firstEp.subtitle)}) — the season's opening story.</p>
        <p class="sh-note">Episodes are numbered in story order, not calendar order. The chronology below lays every event on the timeline, so you can always see where a battle falls.</p>
      </section>
      <section class="block">
        <h2>Episodes <span class="rule"></span></h2>
        <div class="epgrid">
          ${L.eps.map((e) => epCard(window[e.key], e.path)).join("")}
        </div>
      </section>
      <section class="block">
        <h2>People of this age <span class="rule"></span></h2>
        <div class="people">${mine.map((p) => personCard(p)).join("")}</div>
      </section>
      <section class="block">
        <h2>Chronology <span class="rule"></span></h2>
        <ul class="chrono">${L.chronology.map((c) => `
          <li><span class="y">${esc(c.year)}</span><span class="t">${esc(c.text)}</span><span class="s">${esc(c.source)}</span></li>`).join("")}
        </ul>
      </section>`;
    },

    people() {
      return `
      <section class="block">
        <h1 class="pageh1">People</h1>
        <p class="lede">Every person here is a person of the records: what the histories say they did, what they were called afterwards, and where the two part company.</p>
        <input id="psearch" class="psearch" type="search" placeholder="Search a name — Cao Cao, 周瑜, Zhou Yu…" aria-label="Search people">
        <div class="people" id="pgrid">${S.people.map((p) => personCard(p)).join("")}</div>
      </section>`;
    },

    person() {
      const p = person(PARAM);
      const d = dyn(p.dynasty);
      return `
      <section class="block persongrid">
        <div class="pleft">
          ${pic(p.portrait, `Portrait of ${esc(p.name)}`)}
          <div class="pname">${esc(p.name)} <span class="hanzi">${esc(p.hanzi)}</span></div>
          <div class="pyears">${esc(p.years)} · <a class="plainlink" href="${u("dynasty/" + d.id + "/")}">${esc(d.name)}</a></div>
        </div>
        <div class="pright">
          <p class="prole">${esc(p.role)}</p>
          <blockquote class="pquote">${esc(p.sourceQuote.text)}<cite>${esc(p.sourceQuote.source)}</cite></blockquote>
          <h2>Appears in <span class="rule"></span></h2>
          <div class="chips">${p.appearsIn.map((a) => a.panels.map((n) =>
            `<a class="chip" href="${u(a.ep)}#panel-${n}">${esc(dyn(a.ep.split("/")[1]).name)} ${a.num} · panel ${n}</a>`).join("")).join("")}</div>
          <h2>Relations <span class="rule"></span></h2>
          <ul class="rels">${p.relations.map((r) => {
            const o = person(r.to);
            return `<li><a class="plainlink" href="${u("people/" + r.to + "/")}">${esc(o.name)}</a> <span class="kind">${esc(r.kind)}</span> — ${esc(r.note)}</li>`;
          }).join("")}</ul>
          <h2>Myth vs record <span class="rule"></span></h2>
          <div class="myth"><div class="side m"><div class="label">The story you may know</div><p>${esc(p.myth.myth)}</p></div>
          <div class="side t"><div class="label">What the sources say</div><p>${esc(p.myth.truth)}</p></div></div>
        </div>
      </section>`;
    },

    glossary() {
      return `
      <section class="block">
        <h1 class="pageh1">Glossary</h1>
        <p class="lede">The words the sources actually use, in one line each. Pinyin and characters given so you can recognise them elsewhere.</p>
        <dl class="gloss">${S.glossary.map((g) => `
          <div class="gitem"><dt><span class="gz">${esc(g.hanzi)}</span> <span class="gp">${esc(g.pinyin)}</span> <span class="ge">${esc(g.en)}</span></dt>
          <dd>${esc(g.def)}</dd></div>`).join("")}
        </dl>
      </section>`;
    },

    method() {
      const srcs = [];
      for (const e of EPS) for (const s of window[e.key].sources) if (!srcs.some((x) => x.title === s.title)) srcs.push(s);
      return `
      <section class="block">
        <h1 class="pageh1">Method</h1>
        <p class="lede">How a comic earns the right to be believed.</p>
        <h2>Evidence tiers <span class="rule"></span></h2>
        <table class="tiers">
          <tr><td class="tag history">A</td><td>Archaeology, or a clear statement in the official histories.</td><td>Told plainly, source cited.</td></tr>
          <tr><td class="tag history">B</td><td>Scholarly consensus built on those sources.</td><td>Told plainly, marked as consensus.</td></tr>
          <tr><td class="tag debated">C</td><td>Genuinely disputed — numbers, sites, motives.</td><td>Tagged <i>Debated</i>; the disagreement is shown, not resolved for drama.</td></tr>
          <tr><td class="tag commentary">D</td><td>Novel, anecdote collections, folklore, film and game lore.</td><td>Never told as story. Appears only in Myth Checks, labelled.</td></tr>
        </table>
        <h2>Rules we hold <span class="rule"></span></h2>
        <ul class="rules">
          <li>No scene enters an episode unless it traces to a named source, book and chapter.</li>
          <li>Quotations are translations of recorded words; paraphrase is never dressed as quotation.</li>
          <li>Figures of men, money and dead are claims in the sources, and are labelled as claims.</li>
          <li>Where the source is literary reconstruction — the speeches in the Shiji and the Hanshu, or in the Sanguozhi, for instance — we say so.</li>
          <li>Nothing is invented to fill a gap. A gap stays a gap.</li>
        </ul>
        <h2>Standing sources <span class="rule"></span></h2>
        <ul class="sources">${srcs.map((s) => `
          <li><span class="t">${esc(s.title)} — <em>${esc(s.author)}</em></span><span class="when">${esc(s.date)}</span>
          <span class="d">${esc(s.detail)}</span></li>`).join("")}
        </ul>
        <h2>Art and licence <span class="rule"></span></h2>
        <p class="lede">All artwork is generated from our own original character models under our own art direction; no image is downloaded, traced or borrowed from any other creator. Research, script, sourcing and editing are human. Text and art are original to this site and all rights are reserved; teachers and students may reuse them for non-commercial classroom use with credit — see the footer.</p>
        <p class="lede">Translations from the classical Chinese are our own; no published translation is reused.</p>
        <p class="lede">Maps are schematic diagrams drawn for orientation — simplified rivers, north up — never surveys; a map never settles a disputed site by itself, and a debated location is marked as debated.</p>
        <h2>Corrections <span class="rule"></span></h2>
        <p class="lede">Citing the book and chapter is what makes it possible for us to be wrong in a checkable way. If a date, a name, a place, a number or a translation here does not match the record, <a class="plainlink" href="${mail("Bamboo Scroll: correction")}">write to ${EMAIL}</a> with the episode and the panel, or the name on the person's page; a correction that holds against the source goes into the page. The same address takes suggestions for what the line should cover next.</p>
      </section>`;
    }
  };

  const api = {
    PAGES, nav, foot,
    setContext(root, param) { ROOT = root || "./"; PARAM = param == null ? null : param; }
  };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; return; }

  api.setContext(document.body.dataset.root, document.body.dataset.param);
  const put = (id, html) => {
    const el = document.getElementById(id);
    if (el && !el.hasChildNodes()) el.innerHTML = html;
  };
  put("nav", nav());
  put("foot", foot());
  put("app", PAGES[document.body.dataset.page]());

  const q = document.getElementById("psearch");
  if (q) q.addEventListener("input", () => {
    const v = q.value.trim().toLowerCase();
    document.querySelectorAll("#pgrid .person").forEach((el) => {
      el.style.display = el.textContent.toLowerCase().includes(v) ? "" : "none";
    });
  });
})();
