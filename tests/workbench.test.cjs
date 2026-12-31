// Dependency-free regression checks for the static workbench's data model and
// generated markup. These are not a browser layout or YouTube network test.
const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root=path.resolve(__dirname,'..');
const source=fs.readFileSync(path.join(root,'app.js'),'utf8');
const archive=JSON.parse(fs.readFileSync(path.join(root,'data/summaries.json'),'utf8'));
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');

function harness() {
  const elements=new Map();
  const create=()=>({innerHTML:'',textContent:'',hidden:false,open:false,showModal(){this.open=true;},close(){this.open=false;},value:'',dataset:{},classList:{add(){},remove(){},toggle(){}},setAttribute(){},querySelector(){return null},querySelectorAll(){return []},focus(){},scrollIntoView(){},addEventListener(){}});
  for(const match of html.matchAll(/\bid="([^"]+)"/g)) elements.set(match[1],create());
  // The browser runtime is not invoked. A small shell records the emitted HTML.
  elements.get('comparison-toolbar').querySelector=()=>create();
  const location={hash:'',href:'https://example.test/stack/'};
  const history={pushState(_a,_b,h){location.hash=h;},replaceState(_a,_b,h){location.hash=h;}};
  const document={getElementById(id){assert.ok(elements.has(id),'Unknown DOM id '+id);return elements.get(id);},querySelectorAll(){return []}};
  const ctx=vm.createContext({document,history,location,URLSearchParams,Intl,matchMedia:()=>({matches:false}),archive});
  const code=source.replace(/\ninit\(\);\s*$/,'')+`
state.data=archive;
state.rows=archive.videos.flatMap(video=>(video.sharings||[]).map((sharing,index)=>({video,sharing,index,key:rowKey(video,index),topics:tagsFor(sharing)})));
globalThis.api={state,TOPICS,DIMENSIONS,setView,closeReader,filteredRows,filteredSessions,renderMetrics,renderTopics,renderResults,renderView,renderInspector,renderCompare,renderDims,selectEvidence,handleHash,toggleCompare,hashFor,playerMarkup,watchUrl,seconds,findVideo,findRow,esc,markdownUrl,badge};
`;
  vm.runInContext(code,ctx);
  return {api:ctx.api,elements,location};
}

test('archive coverage; all original sharings and dimensions remain available',()=>{
  const {api}=harness();
  assert.equal(api.state.data.videos.length,23);
  assert.equal(api.state.rows.length,115);
  assert.equal(new Set(api.state.rows.map(r=>r.key)).size,115);
  for(const r of api.state.rows) {
    assert.ok(r.sharing.title&&r.sharing.speaker&&r.sharing.timestamp);
    for(const d of api.DIMENSIONS)assert.ok(Array.isArray(r.sharing[d.key]),d.key);
    assert.ok(api.seconds(r.sharing.timestamp)<=r.video.duration_seconds);
  }
});
test('topic matching is transparent and works across multiple tracks',()=>{
  const {api,elements}=harness();
  api.renderTopics();
  for(const topic of api.TOPICS) {
    api.state.topic=topic.id;
    const rows=api.filteredRows();
    assert.ok(rows.length>0,topic.id);
    assert.ok(rows.every(r=>r.topics.includes(topic.id)));
    assert.ok(new Set(rows.map(r=>r.video.track)).size>=2,topic.id);
    assert.ok(elements.get('topics').innerHTML.includes(rows.length+' sharings'));
  }
  const airlift=api.findRow('MCyyEAsASFM:1');
  assert.ok(airlift.topics.includes('platform'));
  assert.ok(airlift.topics.includes('productivity'));
  assert.ok(api.findRow('MCyyEAsASFM:2').topics.includes('governance'));
});
test('track, speaker, topic, dimension and query compose; no-results and reset',()=>{
  const {api,elements}=harness();
  const s=api.state;
  s.view='explore';s.limit=8;
  s.track='Engineering';s.topic='platform';s.query='Airlift';s.dimension='solution';
  assert.ok(api.filteredRows().some(r=>r.key==='MCyyEAsASFM:1'));
  assert.ok(api.filteredRows().every(r=>r.video.track==='Engineering'&&r.topics.includes('platform')));
  s.speaker=api.findRow('MCyyEAsASFM:1').sharing.speaker;
  assert.ok(api.filteredRows().every(r=>r.sharing.speaker===s.speaker));
  s.query='___impossible___';api.renderResults();
  assert.equal(api.filteredRows().length,0);
  assert.match(elements.get('results').innerHTML,/No matching results/);
  Object.assign(s,{track:'Platforms',topic:'all',speaker:'all',dimension:'all',query:''});
  assert.equal(api.filteredSessions().length,1);
  assert.equal(api.filteredSessions()[0].id,'l4-Q2D8HXDU');
  Object.assign(s,{track:'all',topic:'all',speaker:'all',dimension:'all',query:''});
  assert.equal(api.filteredSessions().length,23);
  api.renderResults();assert.match(elements.get('result-status').textContent,/115 of 115/);
  assert.equal((elements.get('results').innerHTML.match(/class="evidence-card/g)||[]).length,8);
  s.limit=16;api.renderResults();
  assert.equal((elements.get('results').innerHTML.match(/class="evidence-card/g)||[]).length,16);
});
test('archive metrics and session-level search are based on the source data',()=>{
  const {api,elements}=harness();
  api.renderMetrics();
  assert.equal(elements.get('stat-videos').textContent,23);
  assert.equal(elements.get('stat-sharings').textContent,115);
  assert.equal(elements.get('stat-hours').textContent,'32.7h');
  assert.match(elements.get('track-distribution').innerHTML,/Platforms/);
  assert.match(elements.get('track-filters').innerHTML,/data-track="Platforms"/);
  api.state.view='sessions';api.state.query='Singpass';
  assert.ok(api.filteredSessions().some(v=>v.id==='QvkF1fyToP4'));
  api.renderResults();assert.match(elements.get('results').innerHTML,/Read session report/);
});
test('deep links distinguish same-day meetups and select exact sharing',()=>{
  const {api,elements,location}=harness();
  const v=api.findVideo('2026-07-07-ai');
  assert.equal(v.track,'AI');
  assert.equal(api.findVideo('2026-07-07-engineering').track,'Engineering');
  assert.equal(api.findVideo('2026-06-04-cybersecurity-may-2026').id,'9kzd5kj3YX4');
  assert.equal(api.findVideo('2026-06-04-cybersecurity-mar-2026').id,'PHxz1aHlEII');
  assert.equal(api.findVideo('2026-06-03-cybersecurity-jan-2026').id,'OBzn7WJS_8w');
  assert.equal(api.findVideo('2026-06-03-cybersecurity-oct-2025').id,'jCqI1rNXBgg');
  assert.equal(api.findVideo('2026-06-03-cybersecurity-sept-2025').id,'3zzY6eFBSa0');
  const r=api.findRow('MCyyEAsASFM:1');
  location.hash=api.hashFor(r.video,r);
  api.handleHash();
  assert.equal(api.state.selected.key,r.key);
  assert.match(elements.get('inspector').innerHTML,/Airlift/);
  assert.equal(elements.get('reader-dialog').open,true);
  assert.match(elements.get('inspector').innerHTML,/Starts at 0:18:53/);
  assert.match(elements.get('inspector').innerHTML,/Challenge to Solve/);
  assert.match(elements.get('inspector').innerHTML,/Lessons Learnt/);
  assert.match(elements.get('inspector').innerHTML,/&t=1133s/);
});
test('explicit playback uses privacy-enhanced timestamped embed; chapter changes seek',()=>{
  const {api,elements}=harness();
  api.selectEvidence('sharing','MCyyEAsASFM:1');
  assert.match(elements.get('inspector').innerHTML,/data-load-video/);
  assert.doesNotMatch(elements.get('inspector').innerHTML,/<iframe/);
  api.selectEvidence('sharing','MCyyEAsASFM:1',{play:true});
  assert.match(elements.get('inspector').innerHTML,/youtube-nocookie\.com\/embed\/MCyyEAsASFM\?start=1133/);
  api.selectEvidence('sharing','MCyyEAsASFM:2');
  assert.match(elements.get('inspector').innerHTML,/start=2920/);
  api.selectEvidence('sharing','rIMI7UAm-wA:0');
  assert.doesNotMatch(elements.get('inspector').innerHTML,/<iframe/);
});
test('comparison supports two or three original reports, not generated claims',()=>{
  const {api,elements}=harness();
  const ids=['MCyyEAsASFM:1','MCyyEAsASFM:2','rIMI7UAm-wA:1','rIMI7UAm-wA:2'];
  ids.forEach(key=>api.toggleCompare(key,true));
  assert.equal(api.state.compared.size,3);
  api.state.view='compare';api.renderCompare();
  let markup=elements.get('compare-content').innerHTML;
  assert.match(markup,/--compare-columns:3/);
  assert.match(markup,/Airlift/);assert.match(markup,/Iter/);
  assert.match(markup,/Challenge to Solve/);assert.match(markup,/Lessons Learnt/);
  api.state.dimension='solution';api.renderCompare();
  markup=elements.get('compare-content').innerHTML;
  assert.match(markup,/Solution/);assert.doesNotMatch(markup,/role="rowheader">Challenge to Solve/);
  api.toggleCompare(ids[0],false);api.toggleCompare(ids[1],false);
  assert.match(elements.get('compare-content').innerHTML,/Select at least two sharings/);
});
test('untrusted text is escaped and unsupported paths are not used',()=>{
  const {api}=harness();
  assert.equal(api.esc('<img onerror="x">'),'&lt;img onerror=&quot;x&quot;&gt;');
  assert.equal(api.markdownUrl({markdown_path:'javascript:alert(1)'}),'summaries/compiled-pointers.md');
  assert.match(api.watchUrl(api.findVideo('MCyyEAsASFM'),1133),/^https:\/\/www\.youtube\.com\/watch\?v=MCyyEAsASFM&t=1133s$/);
});

test('editorial archive defaults to all sessions and preserves both reader paths',()=>{
  const {api,elements,location}=harness();
  api.handleHash();
  assert.equal(api.state.view,'sessions');
  assert.equal(api.state.limit,12);
  assert.match(elements.get('result-status').textContent,/23 of 23 sessions/);
  assert.equal((elements.get('results').innerHTML.match(/class="evidence-card session-card"/g)||[]).length,12);
  assert.equal(elements.get('show-more').hidden,false);
  assert.match(elements.get('show-more').textContent,/11 remaining/);
  assert.match(elements.get('results').innerHTML,/Cybersecurity meetup/);
  api.selectEvidence('session','MCyyEAsASFM',{focus:true});
  assert.equal(elements.get('reader-dialog').open,true);
  assert.match(elements.get('inspector').innerHTML,/Executive summary/);
  assert.match(elements.get('inspector').innerHTML,/Overall session takeaways/);
  assert.match(elements.get('inspector').innerHTML,/Session chapters/);
  api.selectEvidence('sharing','MCyyEAsASFM:1',{focus:true});
  assert.equal(api.state.view,'sessions');
  assert.match(elements.get('inspector').innerHTML,/Challenge to Solve/);
  assert.match(elements.get('inspector').innerHTML,/Key Pointers/);
  api.closeReader();
  assert.equal(elements.get('reader-dialog').open,false);
  assert.equal(api.state.selected,null);
  assert.equal(location.hash,'#sessions');
  api.setView('explore');
  assert.equal(elements.get('topic-section').hidden,false);
  assert.match(elements.get('results').innerHTML,/pointer-details/);
  api.setView('sessions');
  assert.equal(elements.get('topic-section').hidden,true);
});
test('full sharing reader keeps all reporting dimensions even with a narrow pointer filter',()=>{
  const {api,elements}=harness();
  api.state.dimension='solution';
  api.selectEvidence('sharing','MCyyEAsASFM:1');
  const report=elements.get('inspector').innerHTML;
  for(const d of api.DIMENSIONS)assert.match(report,new RegExp(d.label));
  assert.match(report,/reader-video/);
  assert.match(report,/reader-report/);
});
