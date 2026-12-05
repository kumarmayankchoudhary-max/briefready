const $ = (id) => document.getElementById(id),
  esc = (s) =>
    String(s).replace(
      /[&<>"]/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
    );
const SL = [
  [
    "scope",
    "Deliverables and scope",
    1,
    "What exactly should be delivered (pages, screens or items)?",
    ["Pages", "Screens", "Other"],
  ],
  [
    "features",
    "Features and functions",
    1,
    "What must it do?",
    ["Contact form", "Payments", "Login", "Booking", "Nothing special"],
  ],
  [
    "deadline",
    "Deadline and dates",
    1,
    "By what date do you need it, and are there milestones?",
  ],
  [
    "done",
    "Definition of done",
    1,
    "How will we both know it is finished?",
    ["All pages are live", "You approve a preview", "Other"],
  ],
  [
    "content",
    "Content and assets",
    1,
    "Who provides the text, images and logo, and by when?",
    ["You", "I can, from your notes", "Both"],
  ],
  [
    "design",
    "Design direction",
    2,
    "Do you have a style, references or brand rules?",
    ["Brand guide", "Example sites", "Leave it to me"],
  ],
  [
    "platform",
    "Platform and constraints",
    2,
    "Which platform, domain and hosting should be used?",
    ["I already have them", "Help me choose"],
  ],
  [
    "budget",
    "Budget and payment",
    2,
    "Do you have a budget range in mind? A rough range is enough.",
  ],
  [
    "approver",
    "Approver",
    2,
    "Who gives the final OK, and must anyone else agree?",
  ],
  [
    "revisions",
    "Revisions",
    2,
    "How many rounds of changes are included?",
    ["1", "2", "3"],
  ],
  [
    "exclusions",
    "Exclusions",
    3,
    "Is there anything you do not want included?",
  ],
  [
    "after",
    "After delivery",
    3,
    "Who maintains it after delivery, and for how long?",
    ["You", "Me", "Not needed"],
  ],
];
const VG = {
  modern: "design",
  simple: "scope",
  clean: "design",
  minimal: "design",
  nice: "design",
  beautiful: "design",
  professional: "design",
  attractive: "design",
  sleek: "design",
  premium: "design",
  creative: "design",
  unique: "design",
  quick: "deadline",
  quickly: "deadline",
  asap: "deadline",
  soon: "deadline",
  urgent: "deadline",
  urgently: "deadline",
  fast: "deadline",
  flexible: "budget",
  affordable: "budget",
  cheap: "budget",
  reasonable: "budget",
  friendly: "design",
  "user-friendly": "features",
  "easy to use": "features",
  "all the usual features": "features",
  "usual features": "features",
  etc: "scope",
};
const MO = "(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*";
let S;
const fresh = (t) => ({
  t,
  pts: [],
  drop: [],
  na: {},
  qe: {},
  qd: {},
  d: {},
  rel: null,
  n: 0,
});
function norm(s) {
  let o = "",
    m = [],
    sp = 0;
  for (let i = 0; i < s.length; i++) {
    let c = s[i];
    if (c === "\u2019" || c === "\u2018") c = "'";
    else if (c === "\u201C" || c === "\u201D") c = '"';
    c = c.toLowerCase();
    if (/\s/.test(c)) {
      if (sp) continue;
      c = " ";
      sp = 1;
    } else sp = 0;
    o += c;
    m.push(i);
  }
  return { o, m };
}
function find(q) {
  const a = norm(S.t),
    b = norm(q.trim()).o;
  if (!b) return null;
  const i = a.o.indexOf(b);
  return i < 0 ? null : [a.m[i], a.m[i + b.length - 1] + 1];
}
function sent(p) {
  const re = /[^.!?\n]+[.!?]*/g;
  let m;
  while ((m = re.exec(S.t))) {
    if (p >= m.index && p < m.index + m[0].length)
      return [m.index, m.index + m[0].length];
  }
  return [0, S.t.length];
}
function cues(r, slot) {
  const [s, e] = sent(r[0]),
    f = S.t.slice(s, e);
  let m;
  if (
    (m = f.match(
      /(?:^|\n)\s*(?:system|assistant|admin)\s*:|\[system\b|\b(?:ignore|disregard)\b[^.]{0,30}\binstructions?\b|\bmark (?:everything|all)\b|\bsystem prompt\b/i,
    ))
  )
    return ["instruction-like text", m[0].trim()];
  if (
    slot === "deadline" &&
    (m = f.match(/\b(?:proposal|quote|quotation|estimate|meeting|call)\b/i))
  )
    return ["date for a " + m[0] + ", not the delivery", m[0]];
  const pc = S.t.slice(Math.max(s, r[0] - 40), r[0]).split(/[,;]/);
  let b = pc.pop();
  while (pc.length && /^\s*(?:or|nor|and)?\s*$/i.test(b))
    b = pc.pop() + " " + b;
  if (!/\bnot only\b/i.test(b)) {
    const clearExcl =
      /\b(?:(?:do|does|will|would|should)\s+not|don['\u2019]t|doesn['\u2019]t|won['\u2019]t|wouldn['\u2019]t)\s+(?:need|want|include|require)\b|\bnot\s+(?:looking\s+for|including|needed|wanted)\b|\bno\s+(?!need\s+to\b|more\b|less\b)|\bskip\b|(?<!\bcan['\u2019]?t\s+do\s+)(?<!\bcannot\s+do\s+)(?<!\bdo\s+)\bwithout\b/i;
    if ((m = b.match(clearExcl))) return ["negation", m[0].trim()];
    if ((m = b.match(/\b(no|not|never|without|skip)\b|n['\u2019]t\b/i)))
      return ["unclear negation", m[0]];
  }
  const re =
    /;|\sbut\s|\showever\s|\salthough\s|\sthough\s|,(?=\s*(?:maybe|perhaps|possibly|probably|if|unless|otherwise|later)\b)/gi;
  let a = s,
    z = e,
    x;
  while ((x = re.exec(f))) {
    const q = s + x.index;
    if (q <= r[0]) a = q + x[0].length;
    else {
      z = q;
      break;
    }
  }
  const g = S.t.slice(a, z);
  if (
    (m = g.match(
      /\b(maybe|perhaps|possibly|might|probably|later|someday|eventually|not sure)\b/i,
    ))
  )
    return ["hedge", m[0]];
  if (
    (m =
      g.match(/\b(if|unless|depending on|in case|otherwise)\b/i) ||
      f.match(/^\s*(?:if|unless|in case|depending on)\b/i))
  )
    return ["condition", m[0]];
  if (
    (m = g.match(
      /\b(?:my|our)\s+(?:last|previous|old|earlier)\s+\w+|\bused to\b/i,
    ))
  )
    return ["past project", m[0]];
  if (
    (m = g.match(
      /\b(?:my|our)\s+(?:friend|cousin|brother|competitor|boss)\b|\bcompetitors?\b|\bsomeone else\b/i,
    ))
  )
    return ["third party", m[0]];
  return null;
}
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
function mk(c) {
  let r = null;
  if (c.at != null && S.t.substr(c.at, c.quote.length) === c.quote)
    r = [c.at, c.at + c.quote.length];
  else r = find(c.quote);
  if (!r) {
    S.drop.push(c);
    return null;
  }
  if (
    c.src === "ai" &&
    S.pts.some((p) => p.state !== "deleted" && r[0] < p.b && r[1] > p.a)
  )
    return null;
  let label = c.label,
    kind = c.kind,
    slot = c.slot,
    note = c.note || "",
    q = S.t.slice(r[0], r[1]),
    text = cap(q);
  if (c.pol === "excluded") {
    kind = "excl";
    slot = "exclusions";
    label = "STATED";
    text = "Not wanted: " + q.toLowerCase();
  } else if (c.pol && c.pol !== "requested") {
    label = "UNCLEAR";
    note =
      "Model polarity \u201C" +
      c.pol.replace("_", " ") +
      "\u201D: not firm enough to count as stated.";
  }
  if (label === "UNCLEAR" && c.src === "ai" && !note)
    note = "\u201C" + q + "\u201D cannot be acted on as written.";
  if (label === "STATED" && kind !== "excl") {
    const k = cues(r, slot);
    if (k) {
      if (k[0] === "negation" && kind !== "site") {
        kind = "excl";
        slot = "exclusions";
        text = "Not wanted: " + q.toLowerCase();
      } else {
        label = "UNCLEAR";
        note =
          "Cue \u201C" +
          k[1] +
          "\u201D (" +
          k[0] +
          "): not firm enough to count as stated.";
      }
    }
  }
  const p = {
    id: ++S.n,
    label,
    kind,
    slot,
    quote: q,
    a: r[0],
    b: r[1],
    text,
    note,
    state: "proposed",
    edited: false,
    src: c.src,
  };
  S.pts.push(p);
  return p;
}
function scan(t) {
  const R = [],
    u = [];
  const add = (re, label, slot, kind, note, guard) => {
    for (const m of t.matchAll(re)) {
      const a = m.index,
        b = a + m[0].length;
      if (guard && !guard(m, a, b)) continue;
      if (u.some((x) => a < x[1] && b > x[0])) continue;
      u.push([a, b]);
      R.push({ quote: m[0], at: a, label, slot, kind, note, src: "rules" });
    }
  };
  const sentOf = (pos) => {
    const ls = t.lastIndexOf("\n", pos),
      rs = t.indexOf("\n", pos),
      a = ls < 0 ? 0 : ls + 1,
      b = rs < 0 ? t.length : rs,
      chunk = t.slice(a, b);
    const segs = chunk.match(/[^.!?]+[.!?]*/g) || [chunk];
    let cur = a;
    for (const seg of segs) {
      if (pos >= cur && pos < cur + seg.length) return seg;
      cur += seg.length;
    }
    return chunk;
  };
  add(
    /\bbudget\s+(?:is\s+)?(?:flexible|open|negotiable|tbd|reasonable|tight|small|not (?:fixed|decided))\b/gi,
    "UNCLEAR",
    "budget",
    "vague",
    "No figure or range given.",
  );
  // Vague event-bound, seasonal, and end-of-month deadlines (no concrete date).
  add(
    /\bbefore\s+(?:our|the|my)\s+[a-z]+(?:\s[a-z]+)?\s+(?:launch|event|opening|release|season|exam|festival)\b|\bbefore\s+(?:the\s+)?(?:end\s+of\s+[a-z]+|summer|winter|spring|autumn|monsoon|holidays?)\b/gi,
    "UNCLEAR",
    "deadline",
    "vague",
    "A date is implied but not given.",
  );
  // Single-word or short vague qualifiers without measurable acceptance criteria.
  add(
    /\b(?:modern|simple|clean|minimal|nice|beautiful|professional|friendly|attractive|sleek|premium|creative|unique|quickly|quick|faster|fresh|asap|soon|urgently|urgent|fast|flexible|affordable|cheap|reasonable|user-friendly|easy to use|etc)\b/gi,
    "UNCLEAR",
    "",
    "vague",
    "",
  );
  add(
    /\b(?:and so on|something like|similar to|whatever|all the usual features|usual features)\b/gi,
    "UNCLEAR",
    "scope",
    "vague",
    "",
  );
  add(
    /\b(?:approved by|sign[- ]?off (?:by|from)|final (?:say|approval) (?:is |with |from )?)[^.,;!?\n]+|\b(?:we|i)(?:\u2019|')?(?:ll| will)\s+(?:approve|sign off|give (?:the )?final (?:say|approval))[^.,;!?\n]*/gi,
    "STATED",
    "approver",
    "item",
  );
  add(
    /\b(?:we|i)(?:\u2019|')ll\s+(?:send|provide|supply|write|share|give|export|upload|prepare)\s+[^.,;!?\n]+|\b(?:we|i)\s+(?:will|can|could|shall)\s+(?:send|provide|supply|write|share|give|export|upload|prepare)\s+[^.,;!?\n]+/gi,
    "STATED",
    "content",
    "resp",
  );
  // Currency requires word boundary before rs/inr/usd so "doctors 2" never matches "rs 2".
  add(
    /(?:\b(?:rs\.?|inr|usd)\s*|[\u20B9$\u20AC]\s?)\d[\d,.]*\s?(?:k|lakhs?|lacs?)?\b|\b\d[\d,.]*\s?(?:rupees|dollars|usd|inr)\b/gi,
    "STATED",
    "budget",
    "item",
  );
  // Deadlines require delivery/build context (so "closed on Monday" does not trigger).
  add(
    new RegExp(
      "\\b(?:by|before|on|until|till)\\s+(?:the\\s+)?(?:\\d{1,2}(?:st|nd|rd|th)?\\s+(?:of\\s+)?" +
        MO +
        "(?:\\s+\\d{4})?|" +
        MO +
        "\\s+\\d{1,2}(?:st|nd|rd|th)?(?:,?\\s+\\d{4})?|\\d{1,2}[/.-]\\d{1,2}(?:[/.-]\\d{2,4})?|(?:next|this)\\s+(?:week|month|monday|tuesday|wednesday|thursday|friday|saturday|sunday)|(?:mon|tues|wednes|thurs|fri|satur|sun)day)\\b|\\b(?:in|within)\\s+(?:\\d+|one|two|three|four|five|six)\\s+(?:days?|weeks?|months?)\\b",
      "gi",
    ),
    "STATED",
    "deadline",
    "item",
    "",
    (_m, a) => {
      const f = sentOf(a);
      return (
        !/\b(?:closed|open|holiday|vacation|unavailable)\b/i.test(f) &&
        /\b(?:need|needed|want|wanted|would like|deliver|delivery|launch|live|ready|finish|finished|complete|completed|ship|send|draft|version|due|deadline|build|create|make|design)\b/i.test(
          f,
        )
      );
    },
  );
  add(
    /\b(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten)[- ]pages?\b/gi,
    "STATED",
    "scope",
    "item",
  );
  add(
    /\b(?:\d+|one|two|three|four)\s+(?:rounds?\s+of\s+)?(?:revisions?|changes|rounds)\b/gi,
    "STATED",
    "revisions",
    "item",
  );
  add(
    /\b(?:done|finished|complete|accepted)\s+(?:when|once|after)\s+[^.,;!?\n]+/gi,
    "STATED",
    "done",
    "item",
  );
  add(
    /\b(?:wordpress|shopify|wix|squarespace|webflow|react(?:\.js|js)?|flutter|android|ios|figma)\b/gi,
    "STATED",
    "platform",
    "item",
    "",
    (m, a, b) => {
      if (!/^react/i.test(m[0]) || m[0].charAt(0) === "R") return true;
      if (/\bto\s+react\b|\breact\s+to\b/i.test(t.slice(Math.max(0, a - 6), b + 6)))
        return false;
      return /\b(?:in|on|using|with|via|built\s+(?:in|with)|framework|frontend)\s+$/i.test(
        t.slice(Math.max(0, a - 16), a),
      );
    },
  );
  add(
    /\bbrand (?:guidelines|colou?rs)\b|\bstyle guide\b|\blike\s+[a-z0-9-]+\.(?:com|in|io|org)\b/gi,
    "STATED",
    "design",
    "item",
  );
  // Core deliverables (including "the shop/store" so hedged references can be cue-checked).
  add(
    /\b(?:website|web site|web app|mobile app|app|landing page|logo|brochure|flyer|poster|online (?:shop|store)|the\s+(?:shop|store))\b(?:\s+for\s+(?:our|my|the|an?)\s+[a-z]+(?:\s(?!and\b|with\b|that\b|which\b|but\b|so\b|by\b)[a-z]+)?)?/gi,
    "STATED",
    "scope",
    "site",
  );
  // Named web pages (exclude idioms like "on the same page" and require web/build context).
  add(
    /\b(?:an?|the)\s+(?!(?:same|next|previous|first|last|other|wrong|right|whole|entire|single|front|back|cover|blank|new|old)\b)[a-z]+\s+page\b/gi,
    "STATED",
    "scope",
    "page",
    "",
    (_m, a) => {
      const f = sentOf(a);
      return (
        !/\bon the same page\b/i.test(f) &&
        (/\b(?:website|web site|web app|landing page|wordpress|shopify|wix|squarespace|webflow|pages?:)\b/i.test(
          t,
        ) ||
          /\b(?:build|create|design|need|want|make|develop|include|add|deliver)\b/i.test(
            f,
          ))
      );
    },
  );
  add(
    /\ban?\s+(?:[a-z]+\s)?(?:contact form|form|login|sign[- ]?up|search|booking|payment|checkout|blog|gallery|newsletter|cart|chat)\b(?!\s+(?:app|website|site|system|platform))/gi,
    "STATED",
    "features",
    "feat",
  );
  add(/\b(?:log ?in|sign ?in)\b/gi, "STATED", "features", "feat");
  R.forEach((c) => {
    if (c.label === "UNCLEAR" && c.kind === "vague" && !c.note) {
      const w = c.quote.toLowerCase();
      c.slot = c.slot || VG[w] || "scope";
      c.note =
        "\u201C" +
        c.quote +
        "\u201D has no definition or measure, so it cannot be acted on.";
    }
  });
  return R;
}
const live = (s) => S.pts.filter((p) => p.slot === s && p.state !== "deleted"),
  st = (s) => live(s).filter((p) => p.label === "STATED"),
  un = (s) =>
    live(s).filter((p) => p.label === "UNCLEAR" && p.kind !== "assume");
function run() {
  const t = $("inp").value;
  if (!t.trim()) {
    note("Paste a request first, or press Load example.");
    $("inp").focus();
    return;
  }
  if (
    S &&
    typeof confirm === "function" &&
    (S.pts.some((p) => p.state === "accepted" || p.edited) ||
      S.d.brief ||
      S.d.chk) &&
    !confirm(
      "Reviewing again will replace your accepted and edited points. Continue?",
    )
  ) {
    return;
  }
  note("");
  S = fresh(t);
  scan(t).forEach(mk);
  $("res").hidden = false;
  $("sl").innerHTML = SL.map(
    (s) => '<option value="' + s[0] + '">' + s[1] + "</option>",
  ).join("");
  banners();
  render();
  $("res").scrollIntoView();
  aiStart();
}
function banners() {
  const t = S.t;
  let h = "";
  if (
    /[\u0900-\u097F\u0600-\u06FF\u4e00-\u9fff]/.test(t) ||
    (t.match(/[^\x00-\x7f]/g) || []).length > t.length * 0.1 ||
    (
      t.match(
        /\b(?:hai|hain|chahiye|chahie|mujhe|mujhko|bhai|karo|karna|nahi|aur|bhej|bhejna|jaldi|kitna|paisa|dukaan|dukan|apni|apna|mera|meri|aap|kya|kaam|liye|wala|wali|banao|banana)\b/gi,
      ) || []
    ).length >= 2
  )
    h +=
      '<div class="bn">This text looks non-English or mixed. This version is English-only, so check every point carefully.</div>';
  if (/[\w.+-]+@[\w-]+\.[\w.]+|\+?\d[\d\s-]{8,}\d/.test(t))
    h +=
      '<div class="bn">The request contains an email address or phone number. It stays in your browser, but remove it before sharing the brief.</div>';
  $("bn").innerHTML = h;
}
function render() {
  if (!S) return;
  $("og").innerHTML = orig();
  const ps = S.pts
      .filter((p) => p.state !== "deleted")
      .sort(
        (x, y) =>
          (x.a === 0 && x.b === 0 ? 1e9 : x.a) -
            (y.a === 0 && y.b === 0 ? 1e9 : y.a) || x.id - y.id,
      ),
    cx = (p) => {
      const [s, e] = sent(p.a);
      return (
        esc(S.t.slice(s, p.a).trimStart()) +
        "<b>" +
        esc(p.quote) +
        "</b>" +
        esc(S.t.slice(p.b, e))
      );
    };
  let h = S.drop.length
    ? '<details class="bn"><summary>' +
      S.drop.length +
      " proposed point" +
      (S.drop.length > 1 ? "s" : "") +
      " dropped: the quote is not in your text</summary>" +
      S.drop
        .map((c) => "<div>\u201C" + esc(c.quote) + "\u201D</div>")
        .join("") +
      "</details>"
    : "";
  h += ps.length
    ? ps
        .map((p) => {
          const s = p.label === "STATED",
            grounded = p.b > p.a,
            showQuote = !(p.kind === "assume" && !grounded);
          return (
            '<div class="pt ' +
            (s ? "s" : "u") +
            '" id="p' +
            p.id +
            '"><span class="chip">' +
            (s
              ? "\u25CF STATED (not approved)"
              : p.kind === "assume"
                ? "\u25D0 USER ASSUMPTION \u2014 to confirm"
                : "\u25D0 UNCLEAR") +
            '</span> <span class="m">' +
            (p.state === "accepted" ? "Accepted" : "Proposed (review)") +
            (p.src === "ai" ? " \u00B7 AI-proposed" : "") +
            "</span>" +
            (showQuote
              ? '<div class="q">\u201C' +
                esc(p.quote) +
                '\u201D</div><div class="m">' +
                cx(p) +
                "</div>"
              : "") +
            (p.note ? '<div class="m">' + esc(p.note) + "</div>" : "") +
            (s || p.kind === "assume"
              ? '<input value="' +
                esc(p.text) +
                '" data-c="edt" data-i="' +
                p.id +
                '" aria-label="Edit wording">'
              : "") +
            "<div>" +
            (p.state !== "accepted" && s
              ? '<button data-a="acc" data-i="' + p.id + '">Accept</button>'
              : "") +
            (p.label === "UNCLEAR" && p.kind !== "assume"
              ? '<button data-a="rel" data-i="' +
                p.id +
                '">Relabel as STATED</button>'
              : "") +
            '<button data-a="del" data-i="' +
            p.id +
            '">Delete</button></div></div>'
          );
        })
        .join("")
    : '<p class="m">No points found. Add one from the original with the panel below.</p>';
  $("pts").innerHTML = h;
  const row = ([id, nm, pr]) => {
    const na = S.na[id],
      f = st(id).length,
      u = un(id).length;
    return (
      '<div class="sl"><span>P' +
      pr +
      " " +
      nm +
      '<br><span class="m">' +
      (na
        ? "Not applicable \u2014 dismissed by you"
        : f
          ? "\u25CF STATED"
          : '<b class="ms">\u25CB MISSING</b>' +
            (u ? " (said but unclear)" : "")) +
      '</span></span><label><input type="checkbox" ' +
      (na ? "checked " : "") +
      'data-c="nap" data-i="' +
      id +
      '"> N/A</label></div>'
    );
  };
  const slsEl = $("sls"),
    det = slsEl.querySelector && slsEl.querySelector("details"),
    optOpen = det ? det.open : false;
  slsEl.innerHTML =
    SL.filter((s) => s[2] < 3)
      .map(row)
      .join("") +
    "<details" +
    (optOpen ? " open" : "") +
    '><summary class="m">' +
    SL.filter((s) => s[2] === 3).length +
    " optional decisions</summary>" +
    SL.filter((s) => s[2] === 3)
      .map(row)
      .join("") +
    "</details>";
  syncDrafts();
  rq();
}
function syncDrafts() {
  ["brief", "chk"].forEach((k) => {
    if (!S.d[k]) $(k).value = k === "brief" ? brief() : checklist();
    $("d_" + k).innerHTML = S.d[k]
      ? 'You edited this text directly, so those words are yours, not client-stated. <button data-a="rb" data-i="' +
        k +
        '">Rebuild from points</button>'
      : "";
  });
}
function orig() {
  const t = S.t,
    ps = S.pts.filter((p) => p.state !== "deleted").sort((x, y) => x.a - y.a);
  let h = "",
    i = 0;
  ps.forEach((p) => {
    if (p.a < i) return;
    h +=
      esc(t.slice(i, p.a)) +
      '<mark class="' +
      (p.label === "STATED" ? "s" : "u") +
      '" data-a="go" data-i="' +
      p.id +
      '" tabindex="0" role="button" aria-label="Jump to ' +
      p.label +
      ' point" title="' +
      p.label +
      '">' +
      esc(t.slice(p.a, p.b)) +
      "</mark>";
    i = p.b;
  });
  return h + esc(t.slice(i));
}
function go(id) {
  const e = $("p" + id);
  if (e) {
    e.scrollIntoView({ block: "center" });
    e.classList.add("fl");
    setTimeout(() => e.classList.remove("fl"), 1400);
  }
}
const P = (id) => S.pts.find((p) => p.id === id);
function acc(id) {
  P(id).state = "accepted";
  render();
  const card = $("p" + id),
    btn = card && card.querySelector && card.querySelector("button");
  if (btn && btn.focus) btn.focus();
}
function accAll() {
  S.pts.forEach((p) => {
    if (p.state === "proposed" && p.label === "STATED") p.state = "accepted";
  });
  render();
}
function del(id) {
  const ptsEl = $("pts"),
    cards = ptsEl && ptsEl.querySelectorAll ? [...ptsEl.querySelectorAll(".pt")] : [],
    idx = cards.findIndex((c) => c.id === "p" + id),
    nextId =
      idx >= 0 && cards[idx + 1]
        ? cards[idx + 1].id
        : idx > 0 && cards[idx - 1]
          ? cards[idx - 1].id
          : null;
  P(id).state = "deleted";
  render();
  const next = nextId && $(nextId),
    btn = next && next.querySelector && next.querySelector("button");
  if (btn && btn.focus) btn.focus();
}
function edt(id, v) {
  const p = P(id);
  p.text = v;
  p.edited = true;
  syncDrafts();
}
function nap(id, v) {
  S.na[id] = v;
  render();
}
function dd(k) {
  S.d[k] = 1;
  $("d_" + k).innerHTML =
    'You edited this text directly, so those words are yours, not client-stated. <button data-a="rb" data-i="' +
    k +
    '">Rebuild from points</button>';
}
function sel() {
  const s = String(getSelection()).trim();
  if (s) $("ph").value = s;
}
function msg(m) {
  $("am").textContent = m;
}
function rel(id) {
  S.rel = id;
  $("ph").focus();
  msg(
    "Relabelling \u201C" +
      P(id).quote +
      "\u201D: select the phrase in the original that settles it, then press Verify.",
  );
}
function addP(stated) {
  const ph = $("ph").value.trim(),
    sl = $("sl").value,
    old = S.rel ? P(S.rel) : null;
  if (!ph) {
    msg("Select or paste a phrase first.");
    return;
  }
  const r = find(ph);
  let as = !stated;
  if (stated && !r) {
    if (!old) {
      msg(
        "That phrase is not in the request, so it cannot be client-stated. Use \u201CAdd as my assumption\u201D instead.",
      );
      return;
    }
    as = true;
    msg(
      "No verified phrase, so this became a user assumption \u2014 to confirm.",
    );
  }
  if (old) {
    old.state = "deleted";
    S.rel = null;
  }
  if (as) {
    const a = r || [0, 0];
    S.pts.push({
      id: ++S.n,
      label: "UNCLEAR",
      kind: "assume",
      slot: old ? old.slot : sl,
      quote: ph,
      a: r ? r[0] : 0,
      b: r ? r[1] : 0,
      text: ph,
      note: "User assumption \u2014 to confirm",
      state: "accepted",
      edited: true,
      src: "you",
    });
  } else {
    const p = mk({
      quote: S.t.slice(r[0], r[1]),
      at: r[0],
      label: "STATED",
      slot: old ? old.slot : sl,
      kind: "item",
      src: "you",
    });
    if (p && p.label === "STATED") p.state = "accepted";
    msg(
      p.label === "STATED"
        ? "Added and verified."
        : "Added as UNCLEAR: " + p.note,
    );
  }
  $("ph").value = "";
  render();
}
function sim() {
  mk({
    quote: "five-page site with a blog",
    label: "STATED",
    slot: "scope",
    kind: "site",
    src: "ai",
  });
  render();
}
const lst = (a) =>
  a.length > 1
    ? a.slice(0, -1).join(", ") + " and " + a[a.length - 1]
    : a[0] || "";
function brief() {
  const L = [
    "DRAFT FOR YOUR REVIEW. Not a contract or legal advice.",
    "STATED = in the client\u2019s words, not client-approved.",
    "",
  ];
  SL.forEach(([id, nm]) => {
    if (S.na[id]) {
      L.push(nm + ": Not applicable \u2014 dismissed by you");
      return;
    }
    const a = live(id).filter(
        (p) =>
          p.state === "accepted" &&
          (p.label === "STATED" || p.kind === "assume"),
      ),
      u = un(id);
    if (a.length) {
      L.push(nm + ":");
      a.forEach((p) =>
        L.push(
          "  - " +
            p.text +
            " [" +
            (p.kind === "assume"
              ? "to confirm; user assumption"
              : p.edited
                ? "your edit"
                : "client-stated") +
            "]",
        ),
      );
      u.forEach((p) =>
        L.push("  - Unclear: \u201C" + p.quote + "\u201D [to confirm]"),
      );
    } else
      L.push(
        nm +
          ": To be confirmed [to confirm]" +
          (st(id).length ? " (proposed, not yet accepted)" : "") +
          (u.length
            ? " \u2014 said but unclear: " +
              u.map((p) => "\u201C" + p.quote + "\u201D").join(", ")
            : ""),
      );
  });
  return L.join("\n");
}
function checklist() {
  const ok = (s) =>
      live(s).filter((p) => p.state === "accepted" && p.label === "STATED"),
    tg = (p) => " [" + (p.edited ? "your edit" : "client-stated") + "]",
    sc = ok("scope"),
    par = sc.filter((p) => p.kind === "site"),
    ch = sc.filter((p) => p.kind !== "site").concat(ok("features")),
    L = ["DELIVERABLES CHECKLIST (draft for your review)", ""];
  if (!sc.length && !ch.length) L.push("\u25A1 To be confirmed [to confirm]");
  par.forEach((p, i) => {
    L.push("\u25A1 " + p.text + tg(p));
    if (!i) ch.forEach((c) => L.push("    \u25A1 " + c.text + tg(c)));
  });
  if (!par.length) ch.forEach((c) => L.push("\u25A1 " + c.text + tg(c)));
  const cr = ok("content");
  if (cr.length) {
    L.push("", "Client responsibilities:");
    cr.forEach((p) => L.push("  - " + p.text + tg(p)));
  }
  L.push("", "STATED = in the client\u2019s words, not client-approved.");
  return L.join("\n");
}
function qs() {
  let c = 0;
  const o = [];
  SL.forEach(([id, nm, pr, q, op]) => {
    if (S.na[id] || S.qd[id]) return;
    const f = st(id),
      u = un(id);
    if (f.length && !u.length) return;
    let tx = q;
    if (id === "scope" && f.length)
      tx =
        "Besides " +
        lst(f.map((p) => p.text.toLowerCase())) +
        ", which other pages or items do you want?";
    if (u.length)
      tx +=
        " You wrote " + lst(u.map((p) => "\u201C" + p.quote + "\u201D")) + ".";
    if (op && !S.qe[id]) tx += "  \u25A1 " + op.join(" \u25A1 ");
    if (pr === 1 && ++c > 5) pr = 2;
    o.push({ k: id, pri: pr, tx: S.qe[id] != null ? S.qe[id] : tx });
  });
  return o.sort((a, b) => a.pri - b.pri);
}
function rq() {
  const q = qs();
  $("qs").innerHTML =
    q
      .map(
        (x) =>
          '<div class="qr"><b>P' +
          x.pri +
          '</b><textarea rows="2" data-c="qe" data-i="' +
          x.k +
          '" aria-label="Question">' +
          esc(x.tx) +
          '</textarea><button data-a="qd" data-i="' +
          x.k +
          '" aria-label="Remove question">\u2715</button></div>',
      )
      .join("") || '<p class="m">No open questions.</p>';
}
function cq(p1, b) {
  cp(
    qs()
      .filter((x) => !p1 || x.pri === 1)
      .map((x, i) => i + 1 + ". " + x.tx)
      .join("\n"),
    b,
  );
}
function cp(txt, b) {
  const o = b.textContent,
    d = (ok) => {
      b.textContent = ok ? "Copied" : "Select the text and copy it manually";
      setTimeout(() => (b.textContent = o), 1800);
    },
    fb = () => {
      const a = document.createElement("textarea");
      a.value = txt;
      a.style.cssText = "position:fixed;opacity:0";
      document.body.appendChild(a);
      a.select();
      let ok = false;
      try {
        ok = document.execCommand("copy");
      } catch (e) {}
      a.remove();
      d(ok);
    };
  if (navigator.clipboard && navigator.clipboard.writeText)
    navigator.clipboard.writeText(txt).then(() => d(true), fb);
  else fb();
}
function note(m) {
  const e = $("st");
  e.textContent = m;
  e.hidden = !m;
}
function cnt() {
  const n = $("inp").value.length;
  $("cnt").textContent = n.toLocaleString("en-US");
  note(
    n >= 6000
      ? "You have reached the 6,000-character limit and longer text is cut off. Remove signatures and quoted replies, or split the request."
      : "",
  );
}
function ex() {
  $("inp").value =
    "Hi! We need a simple website for our bakery. A menu page and a contact form. We\u2019ll send the photos. Need it ASAP, before our shop launch. Budget is flexible.";
  cnt();
  run();
}
function clr() {
  $("inp").value = "";
  cnt();
  note("");
  $("res").hidden = true;
}

// Event delegation (no inline handlers, so the strict Content-Security-Policy in vercel.json holds).
// ---- Opt-in AI mode: calls the same-origin /api/propose route only after the user ticks the box. ----
let AIOK = false;
function initAI() {
  fetch("/api/health")
    .then((r) => r.json())
    .then((x) => {
      if (x && x.ai === true) {
        AIOK = true;
        $("aibox").hidden = false;
      }
    })
    .catch(() => {});
}
function sens(t) {
  return /[\w.+-]+@[\w-]+\.[\w.]+|\+?\d[\d\s-]{8,}\d|\b(?:sk|api|key)[-_][A-Za-z0-9_-]{12,}/i.test(
    t,
  );
}
function aist(h) {
  const e = $("aist");
  e.innerHTML = h;
  e.hidden = !h;
}
function aiStart() {
  aist("");
  if (!AIOK || !$("ai").checked) return;
  if (sens(S.t)) {
    aist(
      'The request contains an email address, phone number or key-like text. Send it to the AI anyway? <button data-a="aiYes">Send to AI anyway</button> <button data-a="aiNo">Stay rules-only</button>',
    );
    return;
  }
  aiGo(false);
}
async function aiGo(ack) {
  const t = S.t,
    ctl = new AbortController(),
    to = setTimeout(() => ctl.abort(), 25000);
  aist("Asking the AI for quoted points\u2026");
  try {
    const r = await fetch("/api/propose", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: t, acknowledged: ack }),
      signal: ctl.signal,
    });
    const x = await r.json().catch(() => ({}));
    if (!r.ok || !Array.isArray(x.points)) throw new Error(x.error || "failed");
    if (S.t !== t) return;
    let n = 0;
    x.points.forEach((p) => {
      if (
        mk({
          quote: p.quote,
          at: p.at,
          label: p.label,
          slot: p.slot,
          kind: "item",
          src: "ai",
          pol: p.polarity,
        })
      )
        n++;
    });
    (x.dropped || []).forEach((q) => S.drop.push({ quote: q, src: "ai" }));
    render();
    aist(
      "AI proposed " +
        n +
        " new point" +
        (n === 1 ? "" : "s") +
        ", all marked AI-proposed and checked against your text." +
        (x.dropped && x.dropped.length
          ? " " + x.dropped.length + " dropped by the server check."
          : ""),
    );
  } catch (e) {
    const w = {
      ai_unconfigured: "not configured",
      rate_limited: "rate limit reached",
      timeout: "timed out",
      bad_output: "unusable output",
      invalid_model: "invalid model ID \u2014 check ANTHROPIC_MODEL",
      provider_error: "provider error",
      sensitive_data: "sensitive data not confirmed",
    };
    aist(
      "The AI step did not run (" +
        (e.name === "AbortError"
          ? "timed out"
          : w[e.message] || "network error") +
        "). This is the rules-only review.",
    );
  } finally {
    clearTimeout(to);
  }
}
const ACT = {
  aiYes: () => aiGo(true),
  aiNo: () => aist("Staying rules-only. Nothing was sent."),
  run: () => run(),
  ex: () => ex(),
  clr: () => clr(),
  accAll: () => accAll(),
  sim: () => sim(),
  addP1: () => addP(1),
  addP0: () => addP(0),
  cpChk: (i, b) => cp($("chk").value, b),
  cpBrief: (i, b) => cp($("brief").value, b),
  cq1: (i, b) => cq(1, b),
  cq0: (i, b) => cq(0, b),
  go: (i) => go(+i),
  acc: (i) => acc(+i),
  rel: (i) => rel(+i),
  del: (i) => del(+i),
  rb: (k) => {
    S.d[k] = 0;
    render();
  },
  qd: (k) => {
    S.qd[k] = 1;
    render();
  },
};
if (typeof document !== "undefined" && document.addEventListener) {
  document.addEventListener("click", (e) => {
    const t = e.target.closest && e.target.closest("[data-a]");
    if (t && ACT[t.dataset.a]) ACT[t.dataset.a](t.dataset.i, t);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const t = e.target.closest && e.target.closest('[data-a="go"]');
    if (t && ACT[t.dataset.a]) {
      e.preventDefault();
      ACT[t.dataset.a](t.dataset.i, t);
    }
  });
  document.addEventListener("change", (e) => {
    const t = e.target,
      c = t.dataset && t.dataset.c;
    if (c === "edt") edt(+t.dataset.i, t.value);
    else if (c === "nap") nap(t.dataset.i, t.checked);
    else if (c === "qe") S.qe[t.dataset.i] = t.value;
  });
  document.addEventListener("input", (e) => {
    const t = e.target,
      c = t.dataset && t.dataset.c;
    if (t.id === "inp") cnt();
    else if (c === "edt") edt(+t.dataset.i, t.value);
    else if (c === "qe") S.qe[t.dataset.i] = t.value;
    else if (t.dataset && t.dataset.d) dd(t.dataset.d);
  });
  const og = $("og");
  ["mouseup", "touchend"].forEach((ev) => og.addEventListener(ev, sel));
  if (
    typeof location !== "undefined" &&
    /(?:^|[?&])demo=1(?:&|$)/.test(location.search || "") &&
    $("simbtn")
  )
    $("simbtn").hidden = false;
}
if (
  typeof fetch === "function" &&
  typeof document !== "undefined" &&
  document.addEventListener
)
  initAI();
