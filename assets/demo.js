'use strict';

// Icons
const $ = id => document.getElementById(id);
const query = selector => document.querySelector(selector);
const all = selector => document.querySelectorAll(selector);

const shapes = {
  play:'<path d="M6 3.5 20 12 6 20.5Z"/>',
  pause:'<path d="M8 5v14M16 5v14" stroke-width="3"/>',
  stop:'<rect fill="currentColor" x="5" y="5" width="14" height="14"/>',
  info:'<circle cx="12" cy="12" r="9.2"/><path d="M12 11v5m0-9v.6" stroke-width="2"/>',
  chip:'<rect x="5" y="5" width="14" height="14" rx="1"/><path d="M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3M9 9h6v6H9z"/>',
  memory:'<path d="M2 6h20v4a2 2 0 0 0 0 4v3H2v-3a2 2 0 0 0 0-4zM7 10v3m5-3v3m5-3v3M5 17v2m4-2v2m6-2v2m4-2v2"/>',
  box:'<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5"/>',
  layers:'<path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
  clock:'<circle cx="12" cy="12" r="9.2"/><path d="M12 6.5V12l3.5 2"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  copy:'<rect x="8" y="8" width="13" height="13" rx="1"/><path d="M15 5V3H3v12h2"/>',
  download:'<path d="M3 16v5h18v-5M12 3v13m-5-5 5 5 5-5"/>',
  x:'<path d="m5 5 14 14M5 19 19 5"/>',
  back:'<path d="M5 5v14m14-14L9 12l10 7Z"/>',
  next:'<path d="M19 5v14M5 5l10 7-10 7Z"/>',
  power:'<path d="m14 2-11 12h8l-1 8 11-13h-8z"/>',
  wave:'<path d="M2 12h5l3-9 4 18 3-9h5"/>',
  users:'<circle cx="9" cy="8" r="4"/><path d="M2 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2M16 4a4 4 0 0 1 0 8m2 3q4 1 4 6"/>'
};

function icon(name) {
  return `<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7">${shapes[name]}</svg>`;
}

function iconButton(button, name, title) {
  button.innerHTML = icon(name);
  button.title = title;
  button.setAttribute('aria-label', title);
}

for (const el of all('[data-icon]')) {
  const name = el.dataset.icon;
  if (el.matches('i')) el.outerHTML = icon(name);
  else if (el.title) iconButton(el, name, el.title);
  else el.insertAdjacentHTML('afterbegin', icon(name));
}

// Example prompts and responses
// Keep each sample paired with its source so an edited report cannot
// accidentally receive a diagnosis based on the original report.
const presets = [
  {
    id: 'incident',
    label: 'Incident analysis',
    prompt: 'Analyze the following technical incident report and extract the root cause, affected systems and recommended actions.',
    context: 'At 09:42 UTC, a deployment reduced the orders API database pool from 80 connections to 8. Requests timed out waiting for connections. Checkout and order tracking returned HTTP 503 until the rollback at 09:49 UTC.',
    output: [
      'Root cause\nThe deployment cut the database pool from 80 connections to 8. Requests timed out.',
      'Affected systems\nCheckout and order tracking returned HTTP 503 for 7 minutes.',
      'Recommended actions\nKeep the pool at 80. Check limits before deployment and monitor connection wait times.'
    ].join('\n\n')
  },
  {
    id: 'summary',
    label: 'Technical summary',
    prompt: 'Summarize these deployment notes in two sentences. Include the performance change and the next step.',
    context: 'The search team moved the index to local NVMe storage on two of eight nodes. Under the same workload, p95 latency fell from 240 ms to 90 ms. The error rate held at 0.1%. The team plans to migrate the other nodes after a 24-hour observation period.',
    output: 'Moving two search nodes to local NVMe storage cut p95 latency by 62.5%, from 240 ms to 90 ms, while the error rate held at 0.1%. The team will monitor the change for 24 hours before migrating the remaining six nodes.'
  },
  {
    id: 'json',
    label: 'JSON extraction',
    prompt: 'Extract the node ID, region, GPU count, memory per GPU in GB and status from this inventory record. Return only JSON.',
    context: 'Node gpu-07 is online in region eu-west. It has one GPU with 16 GB of memory. The last health check passed.',
    output: JSON.stringify({
      node_id: 'gpu-07',
      region: 'eu-west',
      gpu_count: 1,
      memory_per_gpu_gb: 16,
      status: 'online'
    }, null, 2)
  }
];

const exampleText = p => p.prompt + '\n\n' + p.context;
const normalize = text => String(text ?? "").trim().replace(/\s+/g, ' ').toLowerCase();

function answer(prompt, context = '') {
  const request = normalize(prompt);
  const source = normalize(context);
  for (const p of presets) {
    if (request === normalize(p.prompt) && (!source || source === normalize(p.context))) return p.output;
    if (!source && request === normalize(exampleText(p))) return p.output;
  }

  const message = request.replace(/[.!?]+$/, '');
  if (/^(hi|hey|hello|hello world|zdravo|ćao|cao)$/.test(message)) return 'Hello! This is the T3C simulator.';
  if (/^(ping|test)$/.test(message)) return 'Pong. The simulator is ready.';
  if (/^(who are you|what can you do|help)$/.test(message)) {
    return 'I simulate three tasks offline. I can show an incident analysis, a technical summary or a JSON extraction using the supplied examples.';
  }
  if (/^(what is |calculate )?2\s*\+\s*2$/.test(message)) return '4';
  return 'This offline simulation uses fixed examples. Choose an example with its original text to see a sample response. Custom requests need a connected model.';
}

window.T3CModel = { presets, answer };

// Throughput chart
function drawCurve(container, rows) {
  const width = container.clientWidth, height = container.clientHeight;
  if (!width || !height) return;

  const left = 43, right = width - 12, bottom = height - 49;
  const center = (left + right) / 2;
  const step = 15;
  const x = n => left + (n - 1) / 49 * (right - left);
  const y = value => bottom - value / (4 * step) * (bottom - 21);
  const text = (x, y, value, anchor = 'middle') =>
    `<text x="${x}" y="${y + 4}" text-anchor="${anchor}">${value}</text>`;

  let axes = text(center, height - 9, 'Parallel requests');
  for (let value = 0; value <= 4 * step; value += step) {
    axes += `<path d="M${left} ${y(value)}H${right}" stroke="var(--line)" stroke-dasharray="${value ? '4 4' : 'none'}"/>`;
    axes += text(left - 11, y(value), value, 'end');
  }
  for (const {n} of metrics.profiles) {
    axes += `<path d="M${x(n)} ${bottom}v5" stroke="var(--line)"/>`;
    axes += text(x(n), bottom + 16, n);
  }

  const ordered = [...rows].sort((a, b) => a.n - b.n);
  const empty = 'Run a test to plot results.';
  const summary = ordered.map(({n, throughput}) =>
    `${requests(n)}, ${throughput} tokens per second`
  ).join('. ');

  let line = '', dots = '', labels = '';
  if (ordered.length > 1) {
    const points = ordered.map(r => `${x(r.n)},${y(r.throughput)}`).join(' ');
    line = `<polygon points="${x(ordered[0].n)},${bottom} ${points} ${x(ordered.at(-1).n)},${bottom}" fill="var(--blue)"/>
      <polyline points="${points}" fill="none" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round"/>`;
  }
  for (const {n, throughput} of ordered) {
    const px = x(n), py = y(throughput);
    dots += `<circle cx="${px}" cy="${py}" r="4.5" fill="var(--accent)" stroke="var(--ink)" stroke-width="1.5"/>`;
    labels += n === 1 ? text(px + 10, py + 4, throughput, 'start')
                      : text(px, py - 14, throughput, 'end');
  }
  container.innerHTML = `<svg role="img" aria-label="${summary || empty}" style="display:block"
    width="100%" height="100%" font-size="11" fill="var(--muted)">
    ${axes}${line}${dots}
    <g fill="var(--ink)" font-weight="700" paint-order="stroke" stroke="var(--paper)" stroke-width="3">${labels || text(center, y(step * 2.5), empty)}</g>
  </svg>`;
}

// Simulated hardware and live charts
window.metrics = (() => {
  // Estimated performance for short requests at each concurrency level.
  // Untuned speed inferred from https://www.youtube.com/watch?v=X9b8epwplFw
  const idle = {gpu: 3, power: 15, memory: 13.2, throughput: 0, ttft: 0};
  const profiles = [
    {n: 1,  throughput: 31, gpu: 56, power: 149, memory: 13.6, ttft: 0.45},
    {n: 5,  throughput: 46, gpu: 69, power: 181, memory: 14.1, ttft: 0.86},
    {n: 10, throughput: 53, gpu: 77, power: 207, memory: 14.7, ttft: 1.42},
    {n: 20, throughput: 55, gpu: 80, power: 216, memory: 14.8, ttft: 3.25},
    {n: 50, throughput: 48, gpu: 74, power: 199, memory: 14.9, ttft: 8.90}
  ];
  const fields = {
    gpu: ['chip', 'GPU utilization', '%', 30],
    memory: ['memory', 'GPU memory', '/ 16 GB', 0, 1],
    power: ['power', 'Power draw', 'W', 90],
    throughput: ['wave', 'Total throughput', 'tok/s', 60, 1],
    n: ['users', 'Requests', '', 4],
    ttft: ['clock', 'Time to first token', 's', .4, 2]
  };
  const range = $('range'), pause = $('pause');
  const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
  let counter = 0, seed = 18, paused = null;

  function noise() {
    seed = seed * 16807 % 2147483647;
    return seed / 2147483647 - .5;
  }

  function sample(n) {
    const t = ++counter;
    const load = profiles.find(p => p.n === n) || idle;
    const wave = Math.sin(t * .35) * .5 + noise();
    return {
      n,
      gpu: load.gpu + wave * (n ? 6 : 2),
      memory: load.memory + noise() * .12,
      power: Math.round(load.power + (wave + noise()) * (n ? 15 : 3)),
      throughput: load.throughput * (1 + wave * .08),
      ttft: load.ttft * (1 + noise() * .16)
    };
  }

  // Pre-fill the 15-minute chart window with simulated GPU loads.
  function previous(t) {
    if (t > 60) return t % 39 < 17 ? [1, 5, 10, 5, 1][Math.floor(t / 39) % 5] : 0;
    if (t >= 27 && t <= 41) return t >= 32 && t <= 36 ? 10 : 5;
    if (t >= 48 && t <= 56 || t >= 7 && t <= 19) return 1;
    return 0;
  }
  let samples = Array.from({length: 901}, (_, i) => sample(previous(900 - i)));

  function chart(id, key) {
    const [symbol, label, unit, floor, digits = 0] = fields[key];
    const tile = document.createElement('div');
    tile.className = 'metric';
    tile.innerHTML = `<dl><dt>${icon(symbol)}${label}</dt><dd><span></span><small>${unit}</small></dd></dl>
      <div class="plot" aria-hidden="true"><svg></svg><div class="cursor" hidden></div><output hidden></output></div>
      <div class="axis" aria-hidden="true"></div>`;
    $(id).appendChild(tile);
    const find = selector => tile.querySelector(selector);
    const plot = find('.plot'), svg = find('.plot svg');
    const axis = find('.axis'), number = find('dd span');
    const cursor = find('.cursor'), tip = find('output');
    let position, seconds, values;

    function hover() {
      if (position == null || !values) return;
      const count = values.length - 1;
      const index = Math.round(position * count);
      const age = Math.round((1 - index / count) * seconds);
      tip.textContent = `${age ? '-' + age + 's' : 'Now'} · ${values[index].toFixed(digits)} ${key === 'memory' ? 'GB' : unit}`;
      cursor.hidden = tip.hidden = false;
      cursor.style.left = position * 100 + '%';
      const half = tip.offsetWidth / 2;
      tip.style.left = clamp(position * plot.offsetWidth, half, plot.offsetWidth - half) + 'px';
    }
    plot.onpointermove = event => {
      const rect = plot.getBoundingClientRect();
      position = clamp((event.clientX - rect.left) / rect.width, 0, 1);
      hover();
    };
    plot.onpointerleave = () => {
      position = null;
      cursor.hidden = tip.hidden = true;
    };

    return function draw(data, duration) {
      const w = plot.clientWidth - 2, h = plot.clientHeight;
      if (w <= 0 || !h) return;
      if (duration !== seconds) {
        seconds = duration;
        const age = n => '−' + (n <= 60 ? n + 's' : n / 60 + 'm');
        axis.innerHTML = `<span>${age(seconds)}</span><span>${age(seconds / 2)}</span><span>Now</span>`;
      }
      const count = Math.min(seconds, Math.max(96, Math.floor(w * .72)));
      values = Array.from({length: count + 1}, (_, i) =>
        data.at(-1 - seconds + Math.round(i * seconds / count))[key]);
      const latest = values.at(-1);
      number.textContent = latest.toFixed(digits);

      const memory = key === 'memory';
      const min = memory ? Math.floor(Math.min(...values) - .23) : 0;
      const peak = Math.max(...values);
      const max = memory ? Math.ceil(peak + .25) : Math.max(peak * 1.09, floor);
      const y = v => (h - 5 - (v - min) / (max - min) * (h - 9)).toFixed(1);
      const points = values.map((v, i) => (i * w / count).toFixed(1) + ',' + y(v)).join(' ');
      const grid = [3, .33 * h, .66 * h, h - 1].map(row => `M0 ${row}H${w}`).join('');
      svg.innerHTML = `<path d="${grid}" stroke="var(--line)" stroke-dasharray="3 4"/>
        <polygon points="0,${h} ${points} ${w},${h}" fill="var(--chart-fill)" opacity=".88"/>
        <polyline points="${points}" stroke="var(--chart-line)" stroke-width="1.7" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
        <circle cx="${w}" cy="${y(latest)}" r="4" fill="var(--accent)" stroke="var(--ink)" stroke-width="1.3"/>`;
      hover();
    };
  }

  const normal = ['gpu', 'memory', 'power', 'throughput'];
  const charts = {
    overview: normal.map(key => chart('metrics', key)),
    inference: normal.map(key => chart('monitor', key)),
    benchmark: ['throughput', 'n', 'gpu', 'ttft'].map(key => chart('bench-metrics', key))
  };
  function render() {
    const page = query('.page:not([hidden])')?.id;
    const duration = {overview: Number(range.value), inference: 30, benchmark: 20}[page];
    const data = page === 'overview' && paused ? paused : samples;
    for (const draw of charts[page] || []) draw(data, duration);
  }
  function setPause(snapshot) {
    paused = snapshot;
    iconButton(pause, paused ? 'play' : 'pause', paused ? 'Resume metrics' : 'Pause metrics');
    query('.metrics-title').textContent = paused ? 'Metrics paused' : 'Live metrics';
    render();
  }
  pause.onclick = () => setPause(paused ? null : samples.slice());
  range.onchange = render;
  new ResizeObserver(render).observe(query('main'));
  document.fonts.ready.then(render);

  return {
    profiles, render,
    step(n, speed, replace = false) {
      const row = sample(n);
      if (speed !== undefined) row.throughput = speed;
      if (replace) samples.pop();
      else samples.shift();
      samples.push(row);
      render();
    },
    reset() {
      range.value = '60';
      setPause(null);
    },
    save() {
      return {samples:samples.slice(), paused, seed, counter, range:range.value};
    },
    restore(state) {
      ({samples, seed, counter} = state);
      range.value = state.range;
      setPause(state.paused);
    }
  };
})();

// Interactive console
const pages = all('.page');
const heading = query('h1');
const escapeHTML = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
let job = null, level = 0, rows = [], sampleTime = 0, toastTimer;

function go(name = location.hash.slice(1), focus = false) {
  if (!$(name)?.matches('.page')) name = 'overview';
  for (const page of pages) page.hidden = page.id !== name;
  for (const link of all('nav a')) link.ariaCurrent = link.hash === '#' + name ? 'page' : null;
  heading.textContent = $(name).ariaLabel;
  document.title = heading.textContent + ' | T3C';
  window.scrollTo(0, 0);
  if (focus) heading.focus({preventScroll: true});
  metrics.render();
  if (name === 'benchmark') showResults();
}

query('header').onclick = event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (link.hash === '#play') return playDemo();
  if (link.hash !== location.hash) history.pushState(null, '', link.hash);
  go(link.hash.slice(1), true);
};
window.onpopstate = () => {
  if (location.hash === '#play') return playDemo();
  stopDemo();
  go();
};

function toast(message) {
  $('toast').textContent = message;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('toast').textContent = '', 2400);
}

const dialog = $('dialog');
$('simulation').onclick = () => dialog.showModal();
$('close').onclick = () => dialog.close();
dialog.onclick = ({target, clientX:x, clientY:y}) => {
  if (target !== dialog) return;
  const {left, right, top, bottom} = dialog.getBoundingClientRect();
  if (x < left || x > right || y < top || y > bottom) dialog.close();
};

for (const [button, source] of [['copy-code','code'], ['copy-output','response'], ['copy-json','json']]) {
  const content = $(source);
  $(button).onclick = async () => {
    try {
      await navigator.clipboard.writeText(content.textContent);
    } catch {
      const selection = getSelection();
      selection.selectAllChildren(content);
      if (!document.execCommand('copy')) return toast('Text selected. Use your copy shortcut.');
      selection.removeAllRanges();
    }
    toast('Copied to clipboard');
  };
}

// Inference
const message = $('message');
const example = $('example');
const promptBox = $('prompt');
const response = $('response');
const fields = {infer:promptBox, send:message};
for (const p of presets) example.add(new Option(p.label, p.id));
example.add(new Option('Custom prompt', 'custom'));

function setResponse(text = '', stats = '') {
  response.innerHTML = escapeHTML(text).replace(/^(Root cause|Affected systems|Recommended actions)$/gm, '<strong>$1</strong>');
  $('copy-output').disabled = !text;
  $('token-stats').textContent = stats;
}

function selectExample(id) {
  const preset = presets.find(p => p.id === id);
  promptBox.value = preset ? exampleText(preset) : '';
  promptBox.oninput();
  if (!preset) promptBox.focus();
}

example.onchange = () => selectExample(example.value);
$('clear').onclick = () => selectExample('custom');
promptBox.oninput = () => {
  example.value = presets.find(p => exampleText(p) === promptBox.value)?.id || 'custom';
  setResponse();
  buttons();
};
promptBox.onkeydown = e => {
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
    e.preventDefault();
    $('infer').click();
  }
};

const model = $('model').textContent;
$('infer-model').textContent = model;
const {profiles} = metrics;
const {throughput: rate, ttft} = profiles[0];
const firstToken = ttft * 1000;

// Both interfaces use the same simulated first-token delay and generation rate.
function generate(type) {
  const input = fields[type].value;
  if (job || !input.trim()) return;
  const result = answer(input);
  const tokens = Math.ceil(result.length / 4);
  if (type === 'send') setJSON('', 'Sending…');
  else setResponse('', 'Waiting for first token…');
  setJob({elapsed:0, n:1, type, result, tokens, duration:firstToken + 1000 * tokens / rate});
}

const inference = () => generate('infer');
const api = () => generate('send');

function stream({elapsed, duration, result, tokens}) {
  if (elapsed < firstToken) return;
  const fraction = (elapsed - firstToken) / (duration - firstToken);
  const text = result.slice(0, Math.floor(result.length * fraction));
  if (text === response.textContent) return;
  if (!response.textContent) sampleJob(true);
  setResponse(text, `${Math.ceil(tokens * fraction)} tokens · ${rate.toFixed(1)} tok/s · ${seconds(elapsed)}`);
  response.scrollTop = response.scrollHeight;
}

// Benchmark
const levels = $('levels');
const benchStatus = $('bench-status');
const requests = n => n === 1 ? '1 request' : n + ' parallel requests';

for (const n of [0, ...profiles.map(p => p.n)]) {
  const button = document.createElement('button');
  button.textContent = n || 'All';
  button.dataset.n = n;
  button.title = n ? requests(n) : 'Run all five request levels';
  button.onclick = () => selectLevel(n);
  levels.append(button);
}

function selectLevel(n) {
  level = n;
  for (const button of levels.children) button.ariaPressed = button.dataset.n === String(n);
  benchStatus.textContent = n ? `Run ${requests(n)}.` : 'Run all five levels in sequence.';
}

function showResults() {
  query('#results tbody').innerHTML = profiles.map(row => {
    const values = rows.includes(row)
      ? [row.throughput, row.gpu + '%', row.ttft.toFixed(2) + ' s']
      : ['—', '—', '—'];
    const latest = row === rows.at(-1) ? ' class="latest"' : '';
    return `<tr${latest}><td>${row.n}</td><td>${values.join('</td><td>')}</td></tr>`;
  }).join('');
  $('csv').disabled = !rows.length;
  drawCurve($('curve'), rows);
}
new ResizeObserver(() => drawCurve($('curve'), rows)).observe($('curve'));

function resetResults() {
  rows = [];
  selectLevel(0);
  showResults();
}

function benchmark(stage = 3200) {
  if (job || stage <= 0) return;
  const list = profiles.filter(p => !level || p.n === level);
  if (!level) resetResults();
  setJob({elapsed:0, type:'run-bench', list, stage, index:0, n:list[0].n, duration:stage * list.length});
}

function measure(task) {
  const done = Math.floor(task.elapsed / task.stage);
  if (done === task.index) return;
  task.index = done;
  // An individual run replaces only its own row. All includes every finished stage.
  if (task.list.length === 1) rows = rows.filter(row => row.n !== task.n).concat(task.list);
  else rows = task.list.slice(0, done);
  showResults();
  if (done < task.list.length) {
    task.n = task.list[done].n;
    setJob(task);
  }
}

$('csv').onclick = () => {
  const lines = ['source,model,parallel_requests,throughput_tokens_per_second,gpu_utilization_percent,time_to_first_token_seconds'];
  for (const row of profiles) {
    if (rows.includes(row)) lines.push(['simulation',model,row.n,row.throughput,row.gpu,row.ttft.toFixed(2)].join(','));
  }
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([lines.join('\r\n')], {type:'text/csv;charset=utf-8'}));
  link.download = 't3c-benchmark-simulated.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 2000);
};

// API playground
const language = $('language');

function codeSample() {
  const url = 'http://localhost:8000/v1';
  const messages = [{role:'user', content:message.value}];
  const body = JSON.stringify({model, messages});
  if (language.value === 'Python') return `from openai import OpenAI

client = OpenAI(base_url="${url}", api_key="demo")
response = client.chat.completions.create(
    model="${model}", messages=${JSON.stringify(messages)}
)
print(response.choices[0].message.content)`;

  if (language.value === 'cURL') return `curl ${url}/chat/completions \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer demo" \\
  -d '${body.replaceAll("'", "'\"'\"'")}'`;

  return `const response = await fetch("${url}/chat/completions", {
  method: "POST",
  headers: {"Content-Type": "application/json", "Authorization": "Bearer demo"},
  body: JSON.stringify(${body})
});
console.log(await response.json());`;
}

function renderCode(clear = true) {
  const tokens = /"(?:[^"\\]|\\.)*"|\b(?:from|import|await|const|print|curl|fetch|OpenAI)\b/g;
  $('code').innerHTML = escapeHTML(codeSample()).replace(tokens, word =>
    `<span class="${word.startsWith('"') ? 'string' : 'keyword'}">${word}</span>`);
  if (clear) setJSON();
  buttons();
}

function setJSON(text = '', status = '') {
  $('json').textContent = text;
  $('copy-json').disabled = !text;
  $('http-status').textContent = status;
  $('http-status').className = status.startsWith('200') ? 'success' : 'muted';
}

message.oninput = () => renderCode();
language.onchange = () => renderCode(false);
for (const el of [message, query('.codebox')]) {
  el.onkeydown = e => {
    if (e.key === 'Enter' && e.target === el) $('send').click();
  };
}

function apiResponse(content) {
  const reply = {role:'assistant', content};
  return JSON.stringify({model, choices:[{message:reply, finish_reason:'stop'}]}, null, 2);
}

// The same controls and clock drive manual and guided runs.
const seconds = ms => (ms / 1000).toFixed(2) + ' s';
const actions = {infer:inference, 'run-bench':benchmark, send:api};
for (const [id, start] of Object.entries(actions)) {
  const button = $(id);
  button.dataset.label = button.textContent;
  button.onclick = () => job ? finish(true) : start();
}

function buttons() {
  for (const id of Object.keys(actions)) {
    const button = $(id);
    const active = job?.type === id;
    button.disabled = job ? !active : fields[id]?.value.trim() === '';
    button.title = job && !active ? 'Wait for the current task to finish' : '';
    const label = active ? 'Stop' : button.dataset.label;
    if (label !== button.textContent) button.innerHTML = icon(active ? 'stop' : 'play') + label;
  }
  response.classList.toggle('streaming', job?.type === 'infer');
  for (const el of [promptBox, example, $('clear')]) el.disabled = job?.type === 'infer';
  for (const el of [message, language]) el.disabled = job?.type === 'send';
  const running = job?.type === 'run-bench';
  for (const el of levels.children) {
    el.disabled = running;
    el.classList.toggle('current', running && Number(el.dataset.n) === job.n);
  }
  if (running) benchStatus.textContent = `Running ${requests(job.n)}…`;
  $('play').ariaDisabled = String(Boolean(job));
}

function sampleJob(replace = false) {
  let speed;
  if (job?.tokens) speed = job.elapsed < firstToken ? 0 : rate;
  metrics.step(job?.n || 0, speed, replace);
}

function setJob(task) {
  job = task;
  buttons();
  sampleJob(true);
}

function finish(stopped = false) {
  if (!job) return;
  if (job.type === 'infer') {
    if (stopped) $('token-stats').textContent = 'Stopped · ' + seconds(job.elapsed);
  } else if (job.type === 'run-bench') {
    const count = job.list.length > 1 ? ` · ${job.index} of ${job.list.length} levels` : '';
    benchStatus.textContent = (stopped ? 'Stopped' : 'Complete') + count + ' · Simulated data';
  } else {
    setJSON(stopped ? '' : apiResponse(job.result), stopped ? 'Stopped' : '200 OK · ' + seconds(job.duration));
  }
  setJob(null);
}

function tick(delta) {
  if (job) {
    job.elapsed = Math.min(job.elapsed + delta, job.duration);
    if (job.type === 'infer') stream(job);
    if (job.type === 'run-bench') measure(job);
    if (job.elapsed === job.duration) finish();
  }
  sampleTime += delta;
  if (sampleTime >= 1000) {
    sampleJob();
    sampleTime %= 1000;
  }
}

// Keep the user's inputs, output and chart state while the demo runs.
function capture() {
  return {
    page:query('.page:not([hidden])').id, level, rows, sampleTime, scrollY,
    metrics:metrics.save(), status:benchStatus.textContent,
    inputs:[promptBox, example, message, language].map(el => [el, el.value]),
    offsets:[promptBox, response, $('json'), query('.codebox')].map(el => [el, el.scrollTop]),
    result:[response.textContent, $('token-stats').textContent],
    json:[$('json').textContent, $('http-status').textContent]
  };
}

function restore(saved) {
  finish(true);
  ({rows, sampleTime} = saved);
  selectLevel(saved.level);
  benchStatus.textContent = saved.status;
  for (const [el, value] of saved.inputs) el.value = value;
  renderCode(false);
  setResponse(...saved.result);
  setJSON(...saved.json);
  go(saved.page);
  metrics.restore(saved.metrics);
  for (const [el, top] of saved.offsets) el.scrollTop = top;
  window.scrollTo(0, saved.scrollY);
}

window.consoleApp = {go, selectExample, renderCode, inference, benchmark, api, tick, finish, capture, restore, resetResults};
selectExample(presets[0].id);
selectLevel(0);
renderCode();
go();
window.onload = () => scrollTo(0, 0);

// Guided demo
const player = query('.player');
const stage = query('.stage');
const progress = query('.player progress');
const report = presets[0];
const typingStart = 4, typingEnd = 6;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
$('duration').textContent = progress.max;

function slate(html) {
  return () => {
    stage.hidden = false;
    stage.innerHTML = `<div class="slate">${html}</div>`;
  };
}

function reveal(selector) {
  const block = query(selector);
  if (block.getBoundingClientRect().bottom > innerHeight - 28) {
    block.scrollIntoView({block:'center', behavior:reducedMotion.matches ? 'instant' : 'smooth'});
  }
}

const showFooter = () => reveal('footer');

// Seconds, chapter title, action. A title marks a navigation target.
const timeline = [
  [0, 'System overview', () => go('overview')],
  [1.7, '', showFooter],
  [typingStart, 'Inference', () => {
    go('inference');
    selectExample(report.id);
    promptBox.value = '';
  }],
  [typingEnd, '', () => promptBox.value = exampleText(report)],
  [6.3, '', inference],
  [7, '', () => reveal('#response')],
  [10.4, '', showFooter],
  [12, 'Performance benchmark', () => {
    resetResults();
    go('benchmark');
  }],
  [12.3, '', () => benchmark(650)],
  [12.8, '', () => reveal('#bench-metrics')],
  [14, '', () => reveal('#curve')],
  [15.6, '', showFooter],
  [17, 'API access', () => {
    go('api');
    message.value = 'Hello!';
    language.value = 'Python';
    renderCode();
  }],
  [18, '', api],
  [18.9, '', showFooter],
  [21, 'Local inference', slate('<h2>Local inference.</h2>')],
  [22.6, '', slate('<h2>Your data.</h2>')],
  [24.2, '', slate('<h2>Your infrastructure.</h2>')],
  [26, 'The Calculation Company', slate(
    '<img src="' + query('.brand img').src + '" alt="The Calculation Company">' +
    '<h2>AI infrastructure. Under your control.</h2><p>luka@calculationcompany.com</p>')]
];
const scenes = timeline.filter(([, title]) => title);

let session, paused, hideTimer, endTimer, scene, time, nextCue;
let last = performance.now(), started;

function showControls() {
  if (!session) return;
  player.classList.remove('away');
  clearTimeout(hideTimer);
  if (!paused) hideTimer = setTimeout(() => player.classList.add('away'), 2300);
}

function pauseDemo(value) {
  paused = value;
  clearTimeout(endTimer);
  started = performance.now() - time * 1000;
  if (!paused) endTimer = setTimeout(stopDemo, (progress.max - time) * 1000);
  iconButton($('demo-pause'), paused ? 'play' : 'pause', paused ? 'Resume demo' : 'Pause demo');
  showControls();
}

function jump(index, stayPaused = paused) {
  if (index >= scenes.length) return stopDemo();
  const cue = scenes[Math.max(0, index)];
  nextCue = timeline.indexOf(cue);
  time = cue[0];
  advance(time);
  pauseDemo(stayPaused);
}

function advance(target) {
  if (target >= progress.max) return stopDemo();

  // Split slow frames at cue boundaries so each task gets its own elapsed time.
  while (nextCue < timeline.length && timeline[nextCue][0] <= target) {
    const cue = timeline[nextCue++];
    const [at, title, run] = cue;
    tick((at - time) * 1000);
    time = at;
    if (title) {
      finish(true);
      scene = scenes.indexOf(cue);
      $('chapter').textContent = title;
      $('demo-back').disabled = scene === 0;
      stage.hidden = true;
      window.scrollTo(0, 0);
    }
    run();
  }
  tick((target - time) * 1000);
  time = target;
  if (time >= typingStart && time < typingEnd) {
    const fraction = (time - typingStart) / (typingEnd - typingStart);
    promptBox.value = report.prompt.slice(0, Math.floor(report.prompt.length * fraction));
  }
  progress.value = time;
  $('demo-time').textContent = '00:' + String(Math.floor(time)).padStart(2, '0') + ' / 00:' + progress.max;
  stage.classList.toggle('fade', time >= progress.max - .65);
}

setInterval(() => {
  const now = performance.now();
  const delta = now - last;
  last = now;
  if (!session) tick(delta);
  else if (!paused) advance((now - started) / 1000);
}, 50);

function setPlaying(playing) {
  for (const el of all('.brand, nav, main, footer')) el.inert = playing;
  document.body.classList.toggle('presenting', playing);
  player.hidden = !playing;
}

function playDemo() {
  if (session || job) return;
  session = capture();
  session.hash = location.hash === '#play' ? '' : location.hash;
  if (location.hash !== '#play') history.replaceState(null, '', '#play');
  metrics.reset();
  setPlaying(true);
  jump(0, false);
}

function stopDemo() {
  if (!session) return;
  clearTimeout(hideTimer);
  clearTimeout(endTimer);
  setPlaying(false);
  stage.hidden = true;
  stage.replaceChildren();
  if (location.hash === '#play') history.replaceState(null, '', location.pathname + location.search + session.hash);
  restore(session);
  session = null;
  $('play').focus({preventScroll:true});
}

$('demo-stop').onclick = stopDemo;
$('demo-pause').onclick = () => pauseDemo(!paused);
$('demo-back').onclick = () => jump(scene - 1);
$('demo-next').onclick = () => jump(scene + 1);
player.onpointerleave = player.onfocusin = showControls;
player.onpointerup = e => e.target.closest('button')?.blur();
document.onpointermove = document.onpointerdown = showControls;
document.onvisibilitychange = () => { if (session && document.hidden) pauseDemo(true); };
document.onkeydown = e => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  if (!session && e.target === $('play') && e.code === 'Space') {
    e.preventDefault();
    return playDemo();
  }
  if (!session) return;
  const keys = {Escape:'stop', Space:'pause', ArrowLeft:'back', ArrowRight:'next'};
  if (e.code === 'Tab') showControls();
  if (keys[e.code]) {
    e.preventDefault();
    $('demo-' + keys[e.code]).click();
  }
};

if (location.hash === '#play') playDemo();
