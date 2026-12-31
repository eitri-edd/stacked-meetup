/* STACK Glass — session archive and evidence reader.
   The source JSON and Markdown reports remain unchanged. */
const $ = id => document.getElementById(id);
const TRACKS = ['AI', 'Data', 'Engineering', 'Cybersecurity', 'Platforms'];
const DIMENSIONS = [
  {key:'challenge_to_solve', label:'Challenge to Solve', cls:'dim-challenge'},
  {key:'solution', label:'Solution', cls:'dim-solution'},
  {key:'lessons_learnt', label:'Lessons Learnt', cls:'dim-lessons'},
  {key:'key_pointers', label:'Key Pointers', cls:'dim-pointers'}
];
// Deliberately transparent keyword classification; one sharing can match multiple topics.
const TOPICS = [
  {id:'governance', label:'Agent governance', detail:'Identity, guardrails & accountability', icon:'<path d="M12 22s8-3.5 8-11V5l-8-3-8 3v6c0 7.5 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/>', patterns:[/agent(?:ic)?\s+(?:governance|security|identity|identities|guardrails|permissions|runtime|ops|trust|risk)/i,/non-human identit/i,/agent.{0,60}(?:guardrail|kill switch|audit trail|governance|permission|credential)/i,/(?:guardrail|governance|credential isolation).{0,60}agent/i,/trusted (?:llm|ai systems?)/i,/ai[- ]spm/i]},
  {id:'platform', label:'Platform engineering', detail:'Composable infrastructure & runtimes', icon:'<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>', patterns:[/platform engineering/i,/kubernetes/i,/infrastructure platform/i,/platform products/i,/ephemeral (?:sandbox|workspace|environment)/i,/container stack/i,/composable (?:platform|infrastructure|primitive)/i,/gitops/i,/singpass.{0,35}infrastructure/i,/airlift/i,/\bPlatformAI\b/i,/cloud (?:infrastructure|platform|architecture)/i]},
  {id:'data', label:'Trusted data', detail:'Context, standards & quality', icon:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0"/>', patterns:[/data (?:quality|standard|governance|lineage|contract|engineering|catalog|integrity|trust|mesh|product|pipeline)/i,/context layer/i,/metadata/i,/semantic (?:layer|model|standard)/i,/trusted data/i,/data-centric/i]},
  {id:'productivity', label:'Developer productivity', detail:'AI-native development & delivery', icon:'<path d="M3 5h18M3 12h18M3 19h18"/><circle cx="8" cy="5" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="10" cy="19" r="2"/>', patterns:[/developer productivity/i,/coding agent/i,/agentic (?:coding|development)/i,/software factor/i,/outer[- ]loop/i,/inner[- ]loop/i,/software development life cycle/i,/\bSDLC\b/i,/developer experience/i,/claude code/i,/CI\/CD/i,/\bAirlift\b/i,/\bIter\b/i]}
];
const state = {data:null, rows:[], view:'sessions', track:'all', topic:'all', speaker:'all', dimension:'all', query:'', sort:'newest', limit:12, selected:null, compared:new Set(), playing:false};
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const trackClass = track => 'track-' + String(track).toLowerCase().replace(/[^a-z]/g,'');
const slug = v => String(v.filename).replace(/\.md$/,'');
const rowKey = (v,i) => v.id + ':' + i;
const seconds = timestamp => String(timestamp || '0').split(':').reduce((sum, part) => sum*60 + (Number(part)||0), 0);
const readableDate = date => new Intl.DateTimeFormat('en-SG',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(date+'T00:00:00Z'));
const videoId = v => /^[A-Za-z0-9_-]{11}$/.test(v.id) ? v.id : '';
const watchUrl = (v,t=0) => 'https://www.youtube.com/watch?v='+encodeURIComponent(videoId(v))+(t?'&t='+t+'s':'');
const thumbnailUrl = v => 'https://i.ytimg.com/vi/'+encodeURIComponent(videoId(v))+'/hqdefault.jpg';
const markdownUrl = v => /^summaries\/[\w-]+\.md$/.test(v.markdown_path) ? v.markdown_path : 'summaries/compiled-pointers.md';
const displayTitle = v => {const title=v.title.replace(/^STACK Meetup\s*\[[^\]]+\]\s*[:–-]?\s*/i,'');return /^[A-Za-z]{3,9}\s+\d{4}$/.test(title)?v.track+' meetup — '+title:title;};
const findVideo = id => state.data?.videos.find(v => v.id===id || slug(v)===id || v.date===id);
const findRow = key => state.rows.find(r=>r.key===key);
const selectedRow = () => state.selected?.kind==='sharing' ? findRow(state.selected.key) : null;
const selectedVideo = () => selectedRow()?.video || (state.selected?.kind==='session' ? findVideo(state.selected.key) : null);
const topicById = id => TOPICS.find(t=>t.id===id);
const allText = sh => [sh.title,sh.speaker,sh.summary,...DIMENSIONS.flatMap(d=>sh[d.key]||[])].join(' ');
const tagsFor = sh => TOPICS.filter(t=>t.patterns.some(p=>p.test(allText(sh)))).map(t=>t.id);
const headerFor = {sessions:true,explore:true,compare:true};
const hashFor = (v,r=null) => '#session='+encodeURIComponent(slug(v))+(r?'&sharing='+r.index:'');
function announce(message) { $('announcer').textContent=message; }
function setHash(hash,replace=false) { if(location.hash!==hash) history[replace?'replaceState':'pushState'](null,'',hash); }
function badge(v) { return '<span class="track-badge '+trackClass(v.track)+'">'+esc(v.track)+'</span>'; }
function iconMarkup(topic) { return '<svg viewBox="0 0 24 24" aria-hidden="true">'+topic.icon+'</svg>'; }
function topicTag(id) { const t=topicById(id); return t?'<span class="topic-tag topic-'+t.id+'">'+esc(t.label)+'</span>':''; }
function image(v, extra='') { return '<img src="'+thumbnailUrl(v)+'" alt="" width="480" height="270" loading="lazy" decoding="async" '+extra+'>'; }
function thumb(v,label,attrs,title) { return '<button type="button" class="thumbnail" '+attrs+' aria-label="'+esc(title)+'">'+image(v)+'<span class="thumb-play" aria-hidden="true">▶</span><span class="thumbnail-label">'+esc(label)+'</span></button>'; }
function listItems(items) { return items?.length ? '<ul>'+items.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>' : '<p>No pointers recorded for this dimension.</p>'; }
function renderDims(sh, focus=state.dimension) { const dims=focus==='all' ? DIMENSIONS : DIMENSIONS.filter(d=>d.key===focus); return '<div class="dimension-stack">'+dims.map(d=>'<section class="dimension-section '+d.cls+'"><h3>'+d.label+'</h3>'+listItems(sh[d.key])+'</section>').join('')+'</div>'; }
function renderMetrics() {
  const data=state.data, counts=TRACKS.map(t=>[t,data.videos.filter(v=>v.track===t).length]), max=Math.max(1,...counts.map(x=>x[1]));
  $('stat-videos').textContent=data.videos.length;
  $('stat-sharings').textContent=state.rows.length;
  $('stat-hours').textContent=(data.videos.reduce((sum,v)=>sum+(v.duration_seconds||0),0)/3600).toFixed(1)+'h';
  $('window-label').textContent=data.window_label || 'STACK MEETUPS';
  $('track-distribution').innerHTML=counts.map(([t,n])=>'<div class="distribution-row '+trackClass(t)+'"><span>'+esc(t)+'</span><span class="distribution-track"><span class="distribution-fill" style="width:'+n/max*100+'%"></span></span><strong>'+n+'</strong></div>').join('');
  $('track-filters').innerHTML=[['all',data.videos.length],...counts].map(([t,n])=>'<button type="button" data-track="'+esc(t)+'" aria-pressed="'+(state.track===t)+'" class="'+trackClass(t)+'"><span class="track-dot" aria-hidden="true"></span>'+esc(t==='all'?'All tracks':t)+'<span class="nav-count">'+n+'</span></button>').join('');
  $('track-select').innerHTML='<option value="all">All tracks</option>'+TRACKS.map(t=>'<option>'+esc(t)+'</option>').join('');
  const speakers=[...new Set(state.rows.map(r=>r.sharing.speaker).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
  $('speaker-select').innerHTML='<option value="all">All speakers</option>'+speakers.map(s=>'<option value="'+esc(s)+'">'+esc(s)+'</option>').join('');
}
function renderTopics() {
  $('topics').innerHTML=TOPICS.map(t=>{
    const count=state.rows.filter(r=>r.topics.includes(t.id)).length;
    return '<button type="button" class="topic-card topic-'+t.id+'" data-topic="'+t.id+'" aria-pressed="'+(state.topic===t.id)+'"><span class="topic-top"><span class="topic-icon">'+iconMarkup(t)+'</span><span class="topic-count">'+count+' sharings</span></span><strong>'+esc(t.label)+'</strong><small>'+esc(t.detail)+'</small></button>';
  }).join('');
  $('clear-topic').hidden=state.topic==='all';
}
function matches(row) {
  const q=state.query.trim().toLowerCase();
  const v=row.video, sh=row.sharing;
  return (state.track==='all'||v.track===state.track) &&
    (state.topic==='all'||row.topics.includes(state.topic)) &&
    (state.speaker==='all'||sh.speaker===state.speaker) &&
    (state.dimension==='all'||(sh[state.dimension]||[]).length>0) &&
    (!q||[v.title,v.track,v.date,sh.title,sh.speaker,sh.summary,
      ...(state.dimension==='all'?DIMENSIONS.flatMap(d=>sh[d.key]||[]):sh[state.dimension]||[])].join(' ').toLowerCase().includes(q));
}
function sorted(items,title,date) {
  return [...items].sort((a,b)=>state.sort==='title'?title(a).localeCompare(title(b)):state.sort==='oldest'?date(a).localeCompare(date(b)):date(b).localeCompare(date(a)));
}
function filteredRows() { return sorted(state.rows.filter(matches),r=>r.sharing.title,r=>r.video.date); }
function filteredSessions() {
  const matching=new Set(filteredRows().map(r=>r.video.id));
  const q=state.query.trim().toLowerCase();
  return sorted(state.data.videos.filter(v=>matching.has(v.id) || (
    state.topic==='all' && state.speaker==='all' && state.dimension==='all' &&
    (state.track==='all'||v.track===state.track) && q &&
    [v.title,v.executive_summary,...v.key_themes,...v.overall_takeaways].join(' ').toLowerCase().includes(q)
  )),v=>v.title,v=>v.date);
}
function renderFilters() {
  $('track-select').value=state.track;
  $('speaker-select').value=state.speaker;
  $('dimension-select').value=state.dimension;
  $('sort-select').value=state.sort;
  // Do not replace a focused search field or topic button during typing.
  if($('search-input').value!==state.query) $('search-input').value=state.query;
  document.querySelectorAll('[data-track]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.track===state.track)));
  document.querySelectorAll('[data-topic]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.topic===state.topic)));
  $('clear-topic').hidden=state.topic==='all';
}
function renderComparisonBar() {
  const n=state.compared.size;
  $('compare-count').textContent=n;
  $('comparison-toolbar').hidden=!n||state.view==='compare';
  $('comparison-status').textContent=n+' of 3 sharings selected'+(n===3?' · Maximum reached':'');
  $('comparison-toolbar').querySelector('[data-view=compare]').disabled=n<2;
  document.querySelectorAll('[data-compare]').forEach(i=>{i.checked=state.compared.has(i.dataset.compare);i.disabled=n>=3&&!i.checked;});
}
function renderResults() {
  const isSessions=state.view==='sessions', all=isSessions?filteredSessions():filteredRows();
  const total=isSessions?state.data.videos.length:state.rows.length;
  const topic=topicById(state.topic);
  $('results-title').textContent=isSessions?'Meetup sessions':topic?topic.label:'Compiled speaker sharings';
  $('result-status').textContent=all.length+' of '+total+(isSessions?' sessions':' sharings')+(topic?' · '+topic.label:'');
  $('results').classList.toggle('session-grid',isSessions);
  $('results').classList.toggle('pointer-list',!isSessions);
  $('results').innerHTML=all.length?all.slice(0,state.limit).map(isSessions?sessionCard:sharingCard).join(''):
    '<div class="empty-state"><h3>No matching results</h3><p>Try a different search or reset your filters.</p><button class="button secondary" type="button" data-reset>Reset filters</button></div>';
  $('show-more').hidden=all.length<=state.limit;
  $('show-more').textContent='Show more ('+Math.max(0,all.length-state.limit)+' remaining)';
  renderComparisonBar();
}
function sharingCard(row) {
  const {video:v, sharing:sh,key}=row;
  const d=DIMENSIONS.find(d=>d.key===state.dimension);
  const preview=d?(sh[d.key]||[])[0]||sh.summary:sh.summary;
  const attrs='data-open-sharing="'+esc(key)+'"';
  return '<article class="evidence-card pointer-card">'+
    thumb(v,sh.timestamp,attrs+' data-play','Watch '+sh.title)+
    '<div class="card-content"><div class="card-meta">'+badge(v)+'<span>'+esc(readableDate(v.date))+' · '+esc(sh.timestamp)+'</span></div>'+
    '<button type="button" class="card-title" '+attrs+'>'+esc(sh.title)+'</button>'+
    '<p class="card-speaker">'+esc(sh.speaker)+'</p><p class="card-summary">'+(d?'<strong>'+d.label+': </strong>':'')+esc(preview)+'</p>'+
    '<div class="card-actions"><button class="button secondary" type="button" '+attrs+'>Read full sharing ↗</button>'+
    '<label class="compare-check"><input type="checkbox" aria-label="'+esc('Compare '+sh.title)+'" data-compare="'+esc(key)+'" '+(state.compared.has(key)?'checked':'')+'>Compare</label>'+
    '<a class="text-button" href="'+esc(watchUrl(v,seconds(sh.timestamp)))+'" target="_blank" rel="noopener noreferrer">YouTube ↗</a></div></div>'+
    '<details class="pointer-details"><summary>View '+(d?d.label:'all four reporting dimensions')+'</summary>'+renderDims(sh)+'</details></article>';
}
function sessionCard(v) {
  const attrs='data-open-session="'+esc(v.id)+'"';
  const chapters=v.sharings.slice(0,3);
  const more=v.sharings.length-chapters.length;
  return '<article class="evidence-card session-card">'+thumb(v,v.duration,attrs+' data-play','Watch '+displayTitle(v))+
    '<div class="card-content"><div class="card-meta">'+badge(v)+'<span>'+esc(readableDate(v.date))+'</span></div>'+
    '<button type="button" class="card-title" '+attrs+'>'+esc(displayTitle(v))+'</button>'+
    '<p class="card-summary">'+esc(v.executive_summary)+'</p>'+
    '<div class="card-themes">'+(v.key_themes||[]).slice(0,3).map(t=>'<span>'+esc(t)+'</span>').join('')+'</div>'+
    '<div class="sharing-preview"><strong>'+v.sharings.length+' speaker sharings</strong><ol>'+chapters.map(sh=>'<li>'+esc(sh.title)+'</li>').join('')+'</ol>'+
    (more?'<small>+'+more+' more in the full report</small>':'')+'</div>'+
    '<div class="card-actions"><button type="button" class="button primary" '+attrs+'>Read session report <span aria-hidden="true">↗</span></button>'+
    '<a class="text-button" href="'+esc(markdownUrl(v))+'">Markdown ↗</a></div></div></article>';
}
function playerMarkup(v,t) {
  const id=videoId(v);
  if(!id) return '<p>Video unavailable. See the original Markdown report.</p>';
  if(state.playing) return '<iframe title="'+esc('Source video: '+displayTitle(v))+'" src="https://www.youtube-nocookie.com/embed/'+id+'?start='+t+'&autoplay=1&rel=0" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>';
  return '<button type="button" class="poster" data-load-video aria-label="'+esc('Play source video'+(t?' at '+(selectedRow()?.sharing.timestamp||t):''))+'">'+image(v)+'<span class="thumb-play" aria-hidden="true">▶</span><span class="poster-label">Play source video'+(t?' · '+esc(selectedRow()?.sharing.timestamp||t):'')+'</span></button>';
}
function renderInspector() {
  const v=selectedVideo(), r=selectedRow(), el=$('inspector');
  if(!v) { el.innerHTML='<h2 id="inspector-title" class="sr-only">Session report</h2>';state.playing=false;return; }
  const sh=r?.sharing,t=sh?seconds(sh.timestamp):0;
  const title=sh?sh.title:v.title;
  const report=sh?
    '<section class="inspector-body"><p class="source-line">Source: '+esc(v.title)+' · '+esc(sh.timestamp)+'</p><h3>Sharing summary</h3><p>'+esc(sh.summary)+'</p>'+
      (r.topics.length?'<div class="topic-tags" aria-label="Matched topics">'+r.topics.map(topicTag).join('')+'</div>':'')+'</section>'+renderDims(sh,'all'):
    '<section class="inspector-body"><h3>Executive summary</h3><p>'+esc(v.executive_summary)+'</p><div class="topic-tags">'+(v.key_themes||[]).map(t=>'<span class="track-badge">'+esc(t)+'</span>').join('')+'</div></section>'+
    '<section class="inspector-body"><h3>Overall session takeaways</h3><div class="takeaways">'+listItems(v.overall_takeaways)+'</div></section>'+
    '<h3 class="reader-section-title">Session sharings &amp; key pointers</h3>'+
    v.sharings.map((s,i)=>'<article class="reader-sharing"><div class="card-meta"><span>'+esc(s.timestamp)+'</span> · <span>'+esc(s.speaker)+'</span></div><h3>'+esc(s.title)+'</h3><p>'+esc(s.summary)+'</p><button type="button" class="text-button" data-open-sharing="'+esc(rowKey(v,i))+'">Open sharing &amp; video →</button><details class="reader-inline"><summary>Read all four dimensions</summary>'+renderDims(s,'all')+'</details></article>').join('');
  el.innerHTML='<header class="reader-top"><div class="reader-top-inner"><button type="button" class="button secondary reader-back" data-close-inspector><span aria-hidden="true">←</span> Back to archive</button>'+
    '<div class="reader-top-actions"><a class="button secondary" href="'+esc(markdownUrl(v))+'">Markdown ↗</a><button class="button secondary" type="button" data-copy-md>Copy Markdown</button><button class="button secondary" type="button" data-copy-link>Copy link</button><a class="button primary" href="'+watchUrl(v,t)+'" target="_blank" rel="noopener noreferrer">YouTube ↗</a></div></div></header>'+
    '<div class="reader-scroll"><div class="reader-inner"><header class="reader-title"><div class="card-meta">'+badge(v)+'<span>'+esc(readableDate(v.date))+' · '+esc(sh?sh.timestamp:v.duration)+'</span></div>'+
    '<h2 id="inspector-title" tabindex="-1">'+esc(title)+'</h2><p class="card-speaker">'+esc(sh?sh.speaker:v.sharings.length+' speaker sharings · '+v.duration)+'</p></header>'+
    '<div class="reader-layout"><div class="reader-report">'+report+
    '<div class="inspector-actions">'+(sh?'<button class="button secondary" type="button" data-open-session="'+esc(v.id)+'">Full session overview</button>':'')+'<a class="button secondary" href="'+esc(markdownUrl(v))+'">Read source Markdown ↗</a></div></div>'+
    '<aside class="reader-video" aria-label="Source video and chapters"><section class="video-panel"><div class="video-heading"><span>Source video</span><span>'+esc(sh?sh.timestamp:v.duration)+'</span></div>'+
    '<div class="video-frame">'+playerMarkup(v,t)+'</div><div class="video-meta"><span>'+(sh?'Starts at '+esc(sh.timestamp):'Full session · '+esc(v.duration))+'</span><a href="'+watchUrl(v,t)+'" target="_blank" rel="noopener noreferrer">Open in YouTube ↗</a></div></section>'+
    '<section class="chapter-panel"><h3>Session chapters ('+v.sharings.length+')</h3><div class="chapter-list">'+v.sharings.map((s,i)=>'<button class="chapter" type="button" data-open-sharing="'+esc(rowKey(v,i))+'" '+(r?.index===i?'aria-current="true"':'')+'><time>'+esc(s.timestamp)+'</time><span>'+esc(s.title)+'</span></button>').join('')+'</div></section></aside></div></div></div>';
}
function stopPlayback() { state.playing=false;$('inspector').querySelector('iframe')?.remove(); }
function hideReader() {
  const dialog=$('reader-dialog');
  if(dialog.open)dialog.close();
}
function revealInspector() {
  const dialog=$('reader-dialog');
  if(!dialog.open)dialog.showModal();
  const scroll=$('inspector').querySelector('.reader-scroll');
  if(scroll)scroll.scrollTop=0;
  $('inspector-title')?.focus({preventScroll:true});
}
function closeReader() {
  const selection=state.selected;
  stopPlayback();hideReader();state.selected=null;setHash('#'+state.view,true);
  renderInspector();
  const trigger=selection&&[...document.querySelectorAll(selection.kind==='sharing'?'[data-open-sharing]':'[data-open-session]')].find(el=>
    (selection.kind==='sharing'?el.dataset.openSharing:el.dataset.openSession)===selection.key);
  (trigger||$('search-input')).focus({preventScroll:true});
}
function selectEvidence(kind,key,{play=false,history=true,focus=false}={}) {
  const r=kind==='sharing'?findRow(key):null,v=r?.video||(kind==='session'?findVideo(key):null);
  if(!v) return;
  const wasPlaying=state.playing && selectedVideo()?.id===v.id;
  state.selected={kind,key:kind==='sharing'?r.key:v.id};
  // A chapter follows an already-playing video. Other recordings require explicit play.
  state.playing=play||(kind==='sharing'&&wasPlaying);
  if(history) setHash(hashFor(v,r));
  renderInspector();
  if(focus) revealInspector();
}
function renderCompare() {
  const rows=[...state.compared].map(findRow).filter(Boolean);
  const dims=state.dimension==='all'?DIMENSIONS:DIMENSIONS.filter(d=>d.key===state.dimension);
  if(rows.length<2) {
    $('compare-content').innerHTML='<div class="empty-state"><h3>Select at least two sharings</h3><p>Check Compare next to up to three sharings in the insights explorer. Then compare their reports here.</p><button type="button" class="button primary" data-view="explore">Browse sharings</button></div>';
    return;
  }
  const cell=(html,cls='')=>'<div class="compare-cell '+cls+'" role="cell">'+html+'</div>';
  // Layout uses CSS grid sub-elements with semantic rows and cells via display:contents.
  const makeRow=(label,contents,cls='')=>'<div class="compare-row" role="row"><div class="compare-cell compare-label '+cls+'" role="rowheader">'+label+'</div>'+contents.join('')+'</div>';
  $('compare-content').innerHTML='<div class="compare-scroll" tabindex="0" role="region" aria-label="Scrollable comparison"><div class="compare-grid" role="table" aria-label="Sharing comparison" style="--compare-columns:'+rows.length+'">'+
    makeRow('Source evidence',rows.map(r=>cell(thumb(r.video,r.sharing.timestamp,'data-open-sharing="'+esc(r.key)+'" data-play','Watch '+r.sharing.title)+badge(r.video)+'<h3>'+esc(r.sharing.title)+'</h3><p>'+esc(r.sharing.speaker)+'</p><button type="button" class="button secondary" data-open-sharing="'+esc(r.key)+'">Inspect evidence</button><button type="button" class="text-button" data-remove-compare="'+esc(r.key)+'">Remove</button>','compare-header')))+
    makeRow('Sharing summary',rows.map(r=>cell('<p class="summary">'+esc(r.sharing.summary)+'</p>')))+
    dims.map(d=>makeRow(d.label,rows.map(r=>cell(listItems(r.sharing[d.key]))),d.cls)).join('')+'</div></div>';
}
function renderView() {
  document.querySelectorAll('.view-nav [data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===state.view)));
  $('topic-section').hidden=state.view!=='explore';
  $('filter-bar').classList.toggle('compare-mode',state.view==='compare');
  $('workbench').hidden=state.view==='compare';
  $('compare-view').hidden=state.view!=='compare';
  renderFilters();renderComparisonBar();
  if(state.view==='compare') renderCompare();else renderResults();
  renderInspector();
}
function setView(view,{hash=true}={}) {
  if(!Object.hasOwn(headerFor,view)) return;
  stopPlayback();hideReader();state.view=view;state.selected=null;state.limit=view==='sessions'?12:8;
  if(view==='sessions')state.topic='all';
  if(hash)setHash('#'+view);
  renderView();
}
function updateFilters() {
  state.limit=state.view==='sessions'?12:8;renderFilters();
  if(state.view==='compare') {renderCompare();return;}
  renderResults();
}
function resetFilters() { Object.assign(state,{track:'all',topic:'all',speaker:'all',dimension:'all',query:'',sort:'newest'});updateFilters(); }
function toggleCompare(key,checked) {
  if(!findRow(key))return;
  if(checked&&state.compared.size<3)state.compared.add(key);else if(!checked)state.compared.delete(key);
  renderComparisonBar();if(state.view==='compare')renderCompare();
  announce(state.compared.size+' sharings selected for comparison');
}
function handleHash() {
  const raw=location.hash.slice(1);
  if(raw.startsWith('session=')) {
    const p=new URLSearchParams(raw),v=findVideo(p.get('session')), index=p.get('sharing');
    if(v) {
      stopPlayback();
      state.view=index!==null?'explore':'sessions';
      if(index!==null&&/^\d+$/.test(index)&&v.sharings[Number(index)]) state.selected={kind:'sharing',key:rowKey(v,Number(index))};
      else state.selected={kind:'session',key:v.id};
      // Render enough results to keep deep-linked items visible when unfiltered.
      const selectedIndex=state.view==='explore'?filteredRows().findIndex(r=>r.key===state.selected.key):filteredSessions().findIndex(x=>x.id===v.id);
      state.limit=Math.max(state.view==='sessions'?12:8,selectedIndex+1);
      renderView();
      if(state.selected) revealInspector();
      return;
    }
  }
  const view=raw==='pointers'||raw==='pointers-view'?'explore':raw==='sessions-view'?'sessions':Object.hasOwn(headerFor,raw)?raw:'sessions';
  setView(view,{hash:false});
}
function themeSetup() {
  function update() {
    const dark=document.documentElement.dataset.theme!=='light';
    $('theme-label').textContent=dark?'Light mode':'Dark mode';
    $('theme-toggle').setAttribute('aria-label',dark?'Switch to light mode':'Switch to dark mode');
  }
  $('theme-toggle').addEventListener('click',()=>{
    const current=document.documentElement.dataset.theme||'dark';
    document.documentElement.dataset.theme=current==='dark'?'light':'dark';
    try{localStorage.setItem('stack-glass-theme',document.documentElement.dataset.theme);}catch{}
    update();
  });
  update();
}
function wireEvents() {
  document.addEventListener('click',async event=>{
    if(!state.data)return;
    const btn=event.target.closest('button');
    if(!btn)return;
    if(btn.dataset.view) { setView(btn.dataset.view);if(btn.hasAttribute('data-scroll-results'))$('workspace').scrollIntoView({block:'start'});return; }
    if(btn.dataset.track) { state.track=btn.dataset.track;updateFilters();return; }
    if(btn.dataset.topic) { state.topic=state.topic===btn.dataset.topic?'all':btn.dataset.topic;updateFilters();return; }
    if(btn.hasAttribute('data-reset')){resetFilters();return;}
    if(btn.dataset.openSharing){selectEvidence('sharing',btn.dataset.openSharing,{play:btn.hasAttribute('data-play'),focus:true});return;}
    if(btn.dataset.openSession){selectEvidence('session',btn.dataset.openSession,{play:btn.hasAttribute('data-play'),focus:true});return;}
    if(btn.hasAttribute('data-load-video')){state.playing=true;const v=selectedVideo(), r=selectedRow();if(v)$('inspector').querySelector('.video-frame').innerHTML=playerMarkup(v,r?seconds(r.sharing.timestamp):0);return;}
    if(btn.hasAttribute('data-close-inspector')) {closeReader();return;}
    if(btn.dataset.removeCompare){toggleCompare(btn.dataset.removeCompare,false);return;}
    if(btn.hasAttribute('data-copy-md')||btn.hasAttribute('data-copy-link')){
      try {
        let content=location.href;
        if(btn.hasAttribute('data-copy-link') && selectedVideo()) content=location.href.split('#')[0]+hashFor(selectedVideo(),selectedRow());
        if(btn.hasAttribute('data-copy-md')){const v=selectedVideo();if(!v)return;const res=await fetch(markdownUrl(v));if(!res.ok)throw Error('Could not load Markdown');content=await res.text();}
        await navigator.clipboard.writeText(content);announce('Copied to clipboard');const old=btn.textContent;btn.textContent='Copied!';setTimeout(()=>{btn.textContent=old;},1500);
      } catch { announce('Copy failed. Use the source link instead.');btn.textContent='Copy failed'; }
    }
  });
  document.addEventListener('change',event=>{if(event.target.matches('[data-compare]'))toggleCompare(event.target.dataset.compare,event.target.checked);});
  $('search-input').addEventListener('input',e=>{state.query=e.target.value;updateFilters();});
  $('track-select').addEventListener('change',e=>{state.track=e.target.value;updateFilters();});
  $('speaker-select').addEventListener('change',e=>{state.speaker=e.target.value;updateFilters();});
  $('dimension-select').addEventListener('change',e=>{state.dimension=e.target.value;updateFilters();});
  $('sort-select').addEventListener('change',e=>{state.sort=e.target.value;updateFilters();});
  $('reset-filters').addEventListener('click',()=>{if(state.view==='compare'){state.dimension='all';updateFilters();}else resetFilters();});
  $('clear-topic').addEventListener('click',()=>{state.topic='all';updateFilters();});
  $('clear-compare').addEventListener('click',()=>{state.compared.clear();renderComparisonBar();if(state.view==='compare')renderCompare();});
  $('show-more').addEventListener('click',()=>{state.limit+=8;renderResults();});
  $('reader-dialog').addEventListener('cancel',event=>{event.preventDefault();closeReader();});
  window.addEventListener('hashchange',()=>{if(state.data)handleHash();});
}
async function init() {
  themeSetup();wireEvents();
  try {
    const res=await fetch('data/summaries.json');if(!res.ok)throw Error('HTTP '+res.status);
    state.data=await res.json();
    state.rows=state.data.videos.flatMap(video=>(video.sharings||[]).map((sharing,index)=>({video,sharing,index,key:rowKey(video,index),topics:tagsFor(sharing)})));
    renderMetrics();renderTopics();handleHash();
  } catch(error) {
    $('result-status').textContent='Could not load the archive.';
    $('results').innerHTML='<div class="empty-state"><h3>Unable to load summaries</h3><p>'+esc(error.message)+'</p><a href="summaries/compiled-pointers.md">Read the Markdown archive</a></div>';
  }
}
init();
