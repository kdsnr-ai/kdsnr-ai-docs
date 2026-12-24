(function () {
  var el = document.getElementById('sidebar');
  if (!el) return;
  var inSub = /\/research\//.test(location.pathname);
  var R = inSub ? '../' : '';
  var file = location.pathname.split('/').pop() || 'index.html';
  var page = (inSub ? 'research/' : '') + file;

  function group(href, label, open, hasChildren) {
    return '<a class="group' + (open ? ' open' : '') + '" href="' + href + '">' + label +
      (hasChildren ? '<span class="chev"></span>' : '') + '</a>';
  }
  function items(list) {
    return '<ul>' + list.map(function (it) {
      return '<li' + (it.sub ? ' class="sub"' : '') + '><a' + (it.on ? ' class="active"' : '') + ' href="' + it.href + '">' + it.label + '</a></li>';
    }).join('') + '</ul>';
  }

  var P = R + 'pipeline.html#';
  var C = R + 'composer.html#';
  var A = R + 'archive.html#';
  var X = R + 'proxy.html#';
  var I = R + 'start.html#';
  var DASH = 'https://kdsnr-ai-dashboard.vercel.app';
  el.innerHTML =
    '<a class="brand" href="' + R + 'research/index.html"><span>KDSNR-AI</span><img src="' + R + 'assets/mark.png" alt=""></a>' +
    '<nav>' +
    group(R + 'update.html', '<span class="group-label">Update</span>', false, false) +
    group(R + 'research/index.html', 'Research &amp; Development', false, false) +
    '<a class="group" href="' + DASH + '" target="_blank" rel="noopener">Dashboard</a>' +
    '<div class="nav-head">API Docs</div>' +
    '<div class="nav-tree">' +
    group(R + 'start.html', 'Installation &amp; Start', page === 'start.html', true) +
    items([
      { href: I + 'install', label: '설치' },
      { href: I + 'api-key', label: 'API Key 발급' },
      { href: I + 'client', label: 'Client' },
    ]) +
    group(R + 'pipeline.html', 'Pipeline', page === 'pipeline.html', true) +
    items([
      { href: P + 'overview', label: '개요' },
      { href: P + 'question', label: 'Question 스키마' },
      { href: P + 'api-usage', label: 'API 사용법' },
      { href: P + 'import-file', label: 'import_file', sub: true },
      { href: P + 'extract-question', label: 'extract_question', sub: true },
    ]) +
    group(R + 'composer.html', 'Composer', page === 'composer.html', true) +
    items([
      { href: C + 'overview', label: '개요' },
      { href: C + 'api-usage', label: 'API 사용법' },
      { href: C + 'compose-hwpx', label: 'compose_hwpx', sub: true },
      { href: C + 'preview', label: 'preview', sub: true },
      { href: C + 'export-preview', label: 'export_preview', sub: true },
      { href: C + 'hwp-to-pdf', label: 'hwp_to_pdf', sub: true },
      { href: C + 'hwp-to-hwpx', label: 'hwp_to_hwpx', sub: true },
    ]) +
    group(R + 'archive.html', 'Archive', page === 'archive.html', true) +
    items([
      { href: A + 'overview', label: '개요' },
      { href: A + 'schema', label: '반환 스키마' },
      { href: A + 'api-usage', label: 'API 사용법' },
      { href: A + 'search-questions', label: 'search_questions', sub: true },
      { href: A + 'get-question', label: 'get_question', sub: true },
      { href: A + 'find-similar-questions', label: 'find_similar_questions', sub: true },
      { href: A + 'list-exams', label: 'list_exams', sub: true },
    ]) +
    group(R + 'proxy.html', 'Proxy', page === 'proxy.html', true) +
    items([
      { href: X + 'overview', label: '개요' },
      { href: X + 'api-usage', label: 'API 사용법' },
      { href: X + 'gpt', label: 'OpenAI GPT', sub: true },
      { href: X + 'claude', label: 'Anthropic Claude', sub: true },
      { href: X + 'gemini', label: 'Google Gemini', sub: true },
    ]) +
    '</div>' +
    '<div class="nav-head">서비스</div>' +
    '<div class="nav-tree">' +
    group(R + 'mcp-setup.html', 'MCP', /^mcp-/.test(file), true) +
    items([
      { href: R + 'mcp-setup.html', label: '설치' },
      { href: R + 'mcp-setup.html#chatgpt', label: 'ChatGPT', sub: true },
      { href: R + 'mcp-setup.html#claude', label: 'Claude', sub: true },
      { href: R + 'mcp-setup.html#gemini', label: 'Gemini', sub: true },
    ]) +
    group(R + 'davinci.html', 'Davinci', /^davinci/.test(file), true) +
    items([
      { href: R + 'davinci.html', label: '소개', on: file === 'davinci.html' },
      { href: R + 'davinci-setup.html', label: '설치' },
      { href: R + 'davinci-setup.html#windows', label: 'Windows', sub: true },
      { href: R + 'davinci-setup.html#mac', label: 'Mac', sub: true },
    ]) +
    '</div>' +
    '</nav>' +
    '<div class="foot">(주)강남대성수능연구소<br>kdsnrai@gmail.com</div>';

  var scrollbar = document.createElement('div');
  scrollbar.className = 'sidebar-scrollbar';
  scrollbar.innerHTML = '<div class="sidebar-scrollbar-thumb"></div>';
  document.body.appendChild(scrollbar);
  var scrollbarThumb = scrollbar.firstChild;

  function syncScrollbar() {
    var viewport = el.clientHeight;
    var total = el.scrollHeight;
    var range = total - viewport;
    if (viewport <= 0 || range <= 0) {
      scrollbar.style.display = 'none';
      return;
    }
    scrollbar.style.display = '';
    var height = Math.max(28, viewport * viewport / total);
    var top = el.scrollTop / range * (viewport - height);
    scrollbarThumb.style.height = height + 'px';
    scrollbarThumb.style.transform = 'translateY(' + top + 'px)';
  }

  el.addEventListener('scroll', syncScrollbar, { passive: true });
  window.addEventListener('resize', syncScrollbar);
  requestAnimationFrame(syncScrollbar);

  el.querySelectorAll('.group .chev').forEach(function (ch) {
    ch.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      ch.closest('.group').classList.toggle('open');
      requestAnimationFrame(syncScrollbar);
    });
  });

  var NEW_DAYS = 2;

  function dateFromId(id) {
    var m = /^v(\d{4})(\d{2})(\d{2})$/.exec(id || '');
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
  }

  function markNew(d) {
    if (!d || Date.now() >= d.getTime() + NEW_DAYS * 86400000) return;
    var label = el.querySelector('a[href$="update.html"] .group-label');
    if (label) label.insertAdjacentHTML('beforeend', '<span class="nav-new">NEW</span>');
  }

  var toggle = document.createElement('button');
  toggle.className = 'nav-toggle';
  toggle.type = 'button';
  toggle.textContent = '\u2192';
  toggle.setAttribute('aria-label', '메뉴 열기');
  var scrim = document.createElement('div');
  scrim.className = 'nav-scrim';
  scrim.style.display = 'none';
  function setOpen(on) {
    el.classList.toggle('open', on);
    toggle.textContent = on ? '\u2190' : '\u2192';
    toggle.setAttribute('aria-label', on ? '메뉴 닫기' : '메뉴 열기');
    scrim.style.display = on ? 'block' : 'none';
  }
  toggle.addEventListener('click', function () { setOpen(!el.classList.contains('open')); });
  scrim.addEventListener('click', function () { setOpen(false); });
  el.addEventListener('click', function (e) {
    if (e.target.closest('a')) setOpen(false);
  });
  document.body.appendChild(scrim);
  document.body.appendChild(toggle);

  fetch(R + 'update.html', { cache: 'no-cache' })
    .then(function (r) { return r.ok ? r.text() : ''; })
    .then(function (html) {
      var m = html.match(/<h2[^>]*class="part"[^>]*id="(v\d{8})"/);
      markNew(m ? dateFromId(m[1]) : null);
    })
    .catch(function () {});
})();
