// Icons, screenshots and comments. All saved text is escaped before display.
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const baseCard = card, baseOpen = openAsset;
const safe = (a) => ({ ...a, title: esc(a.title), description: esc(a.description), details: esc(a.details), version: esc(a.version), symbol: esc(a.symbol || '◇') });
const iconImg = (a) => `<img src="/api/images/${esc(a.icon)}" alt="" style="width:96px;height:96px;object-fit:cover;border-radius:16px">`;

card = (a) => {
  const html = baseCard(safe(a));
  return a.icon ? html.replace(/(<span class="cover-symbol">)[\s\S]*?(<\/span>)/, (m, start, end) => start + iconImg(a) + end) : html;
};

openAsset = (id) => {
  const i = assets.findIndex((x) => x.id === id);
  if (i < 0) return;
  const a = assets[i];
  assets[i] = safe(a);
  try { baseOpen(id); } finally { assets[i] = a; }
  currentAsset = a;
  const root = document.getElementById('detailContent');
  if (a.icon) root.querySelector('.detail-visual').innerHTML = iconImg(a);
  const gallery = root.querySelector('.gallery');
  if (a.shots?.length) {
    gallery.innerHTML = a.shots.map((s) => `<a href="/api/images/${esc(s)}" target="_blank"><img loading="lazy" src="/api/images/${esc(s)}" alt="Screenshot" style="width:100%;border-radius:12px"></a>`).join('');
    gallery.parentElement.querySelector('.section-desc').textContent = 'Click a screenshot to see it full size.';
  } else gallery.parentElement.remove();

  const box = root.querySelector('.comments');
  box.innerHTML = '<h2>Comments</h2><form class="comment-form"><input class="field" name="name" placeholder="Display name" maxlength="40" required><textarea class="field" name="body" rows="3" placeholder="Share your thoughts…" maxlength="500" required></textarea><button class="primary">Post comment</button><p role="status"></p></form><div></div>';
  const form = box.querySelector('form'), list = box.lastElementChild, status = form.querySelector('[role=status]');
  const url = `/api/assets/${encodeURIComponent(id)}/comments`;
  const load = async () => {
    const r = await fetch(url);
    if (!r.ok) { list.textContent = 'Comments could not be loaded.'; return; }
    const { comments } = await r.json();
    list.innerHTML = comments.map((c) => `<p><b>${esc(c.name)}</b><br>${esc(c.body)}</p>`).join('') || '<p>No comments yet.</p>';
  };
  form.onsubmit = async (e) => {
    e.preventDefault();
    const r = await fetch(url, { method: 'POST', body: JSON.stringify(Object.fromEntries(new FormData(form))) });
    if (r.ok) { form.reset(); status.textContent = 'Posted.'; load(); }
    else status.textContent = (await r.json().catch(() => ({}))).error || 'Could not post.';
  };
  load();
};
render();
