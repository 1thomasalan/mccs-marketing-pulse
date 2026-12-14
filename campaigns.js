// MCCS Pulse v86: Campaigns (v87: Print report, A4 Navy/Clean/Dusk, see cpPrint) (approved mockup files/campaigns-mockup, 2026-12-14).
//  Data: evData().campaigns = [P.campParse rows] from the Strategic Events sheet's Campaigns tab, published (encrypted, inside the
//  events payload) by the MCCS Social Media project. Optional evData().campSnaps = {postId:[[exportDay,views,reach,eng,linkClicks],...]}
//  gives the day-by-day social change. No campaign is defined in this file: with no payload campaigns, the view shows how to add one.
//  Matching (core.js): pinned post IDs always; keyword posts only inside the campaign dates; collaborator accounts never (gsPosts);
//  GA4 page paths by day (prefix match); TV slides by slide NAME (exact names from the sheet, then keywords in the name).
//  Plays are slide starts: a trend only, never people. Marketing Office Screens are left out by default (they inflate plays).
// Loaded last. Uses app globals at call time only.
const CPN={id:null,sub:'list',office:false,tick:0,k:'',L:[]};
const CP_OFFICE=/marketing office/i;
function cpAll(){const d=typeof evData==='function'?evData():null,raw=d&&Array.isArray(d.campaigns)?d.campaigns:[];if(CPN.k===raw){return CPN.L}
  CPN.k=raw;CPN.L=raw.map(c=>{try{return P.campNorm(c)}catch(e){return null}}).filter(Boolean);return CPN.L}
const cpGet=id=>cpAll().find(c=>c.id===id)||null;
const cpVisible=()=>cpAll().filter(c=>P.campStat(c,Date.now()).k!=='hidden');
// ---- formatting ----
const cpD=(k,o)=>k?P.fmtDate(k,Object.assign({weekday:'short'},o||{})):'';
const cpTm=tm=>{if(!tm)return '';const [h,m]=tm.split(':').map(Number);return `${h%12||12}:${String(m).padStart(2,'0')} ${h<12?'AM':'PM'}`};
const cpNowTxt=()=>new Date().toLocaleString('en-US',{timeZone:'Asia/Tokyo',weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})+' JST';
const cpWhen=k=>{try{const x=dataStatus().find(s=>s.k===k);return x&&x.when?new Date(x.when).toLocaleString('en-US',{timeZone:'Asia/Tokyo',weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})+' JST':''}catch(e){return ''}};
const cpAcct=r=>r.plat==='ig'?'@'+r.page:r.page;
const cpX=n=>n>=10?Math.round(n)+'×':n.toFixed(1)+'×';
// ---- roll-up for one campaign (cached per data state) ----
const CPR=new Map();
function cpRoll(c){const t=P.todayKey(),posts=gsPosts(),sg=typeof sgAll==='function'?sgAll():[],D=typeof SPL!=='undefined'?SPL.data:null;
  const key=[c.id,posts.length,S.web.length,(S.web[S.web.length-1]||{}).end,sg.length,D?D.through+'|'+Object.keys(D.days||{}).length:'',CPN.office,t].join('~');const hit=CPR.get(c.id);if(hit&&hit.key===key)return hit.R;
  const upto=c.e<t?c.e:t,R={c,t,upto};
  // social
  R.posts=P.campPosts(c,posts);const L=R.posts.map(x=>x.r);R.fb=L.filter(r=>r.plat==='fb');R.ig=L.filter(r=>r.plat==='ig');
  const sum=(a,f)=>a.reduce((s,r)=>s+(+f(r)||0),0);R.so={v:sum(L,r=>r.v),fbv:sum(R.fb,r=>r.v),igv:sum(R.ig,r=>r.v),fbvw:sum(R.fb,r=>r.vw),igre:sum(R.ig,r=>r.re),hasVw:R.fb.some(r=>r.vw!=null),
    e:sum(L,P.eng),fbe:sum(R.fb,P.eng),ige:sum(R.ig,P.eng),lc:sum(R.fb,r=>r.lc)};
  const th=typeof srThru==='function'?srThru():{fb:'',ig:'',we:'',sg:''};R.thru=th;
  // web: campaign days (up to today) + 5 days before for context
  R.web=c.paths.length&&S.web.length?P.campWeb(c,S.web,P.addDays(c.s,-5),upto<c.s?c.s:upto):null;
  if(R.web){const inC=R.web.days.filter(d=>d[0]>=c.s&&d[1]!=null);R.we={views:inC.reduce((a,d)=>a+d[1],0),users:inC.reduce((a,d)=>a+d[2],0),ke:inC.reduce((a,d)=>a+d[4],0),days:inC.length,from:inC.length?inC[0][0]:'',to:inC.length?inC[inC.length-1][0]:''}}
  // TV
  R.slides=P.campSlides(c,sg,t).map(x=>Object.assign(x,cpPlays(x.name,c.s,upto)));
  R.tv={p:0,pAll:0,office:0,split:false,daily:new Map()};for(const x of R.slides){if(!x.pl)continue;R.tv.p+=x.pl.p;R.tv.pAll+=x.pl.pAll;R.tv.office+=x.pl.off;R.tv.split=R.tv.split||x.pl.split;for(const [k,v] of x.pl.daily)R.tv.daily.set(k,(R.tv.daily.get(k)||0)+v)}
  R.tv.thru=D?D.through||'':'';R.tv.has=!!D;
  // snapshots (publisher-kept lifetime numbers per export day)
  const d=evData();R.trend=d&&d.campSnaps?P.campTrend(d.campSnaps,L.map(r=>r.id)):null;
  CPR.set(c.id,{key,R});return R}
// plays for one slide name over [s,e] (JST days), with and without Marketing Office Screens. Uses day.sg[name][group] when the log has it.
function cpPlays(name,s,e){const D=typeof SPL!=='undefined'?SPL.data:null;if(!D||!D.days)return {pl:null};const from=D.from||Object.keys(D.days).sort()[0],thru=D.through||Object.keys(D.days).sort().pop();
  const a=s<from?from:s,b=e>thru?thru:e;const out={p:0,pAll:0,off:0,sc:0,split:false,first:'',last:'',daily:[],a,b};if(a>b)return {pl:out};
  for(let k=a;k<=b;k=P.addDays(k,1)){const day=D.days[k],v=day&&day.s&&day.s[name];if(!v){out.daily.push([k,0]);continue}
    let off=0;const g=day.sg&&day.sg[name];if(g){out.split=true;for(const x in g)if(CP_OFFICE.test(x))off+=g[x]}
    const all=v[0]||0,shown=CPN.office?all:all-off;out.pAll+=all;out.off+=off;out.p+=shown;out.sc=Math.max(out.sc,v[1]||0);if(!out.first)out.first=k;out.last=k;out.daily.push([k,shown])}
  return {pl:out}}
function cpSlideState(x,R){const t=R.t,it=x.item,pl=x.pl;
  if(it&&it.now)return {cls:'live',t:'Running now',s:pl&&pl.pAll?`${nf(pl.p)} plays ${cpD(pl.first)} – ${cpD(pl.last)}`:'in rotation; no plays logged yet'};
  if(pl&&pl.pAll)return {cls:'done',t:`Played ${cpD(pl.first)} – ${cpD(pl.last)}`,s:`${nf(pl.p)} plays`};
  if(x.d&&x.d>t)return {cls:'sched',t:`Scheduled for ${cpD(x.d)}`,s:'not on screens yet'};
  if(x.d&&R.tv.thru&&R.tv.thru<x.d)return {cls:'wait',t:'No plays data for its dates yet',s:`plays log runs to ${cpD(R.tv.thru)}`};
  return {cls:'none',t:'No plays yet',s:R.tv.has?`plays log to ${cpD(R.tv.thru)}`:'plays log not loaded'}}
// ---- shared pieces ----
function cpCov(R){const c=R.c,T=R.thru,end=R.upto,parts=[],w=[];const fd=k=>k?P.fmtDate(k):'—',late=(d,n)=>d&&d<end&&P.daysBetween(d,end)-1>n;
  parts.push(`Facebook posts to ${fd(T.fb)}`);if(late(T.fb,2))w.push({t:`Facebook posts stop at ${fd(T.fb)}, so later posts aren’t counted yet`,w:1});
  parts.push(`Instagram posts to ${fd(T.ig)}`);if(late(T.ig,2))w.push({t:`Instagram posts stop at ${fd(T.ig)}, so later posts aren’t counted yet`,w:1});
  if(c.paths.length){parts.push(`web pages (GA4) to ${fd(R.web?R.web.thru:'')}`);if(R.web&&late(R.web.thru,2))w.push({t:`Web numbers stop at ${fd(R.web.thru)}`,w:1})}
  if(R.slides.length){parts.push(`signage plays to ${fd(R.tv.thru)}`);if(R.tv.thru&&late(R.tv.thru,2))w.push({t:`Slide plays stop at ${fd(R.tv.thru)}`,w:1})}
  return {parts,w}}
function cpStatChip(k){return `<span class="cp-st ${k}">${k==='running'?'Running':k==='upcoming'?'Upcoming':k==='hidden'?'Hidden':'Ended'}</span>`}
function cpRing(st,sz){const p=Math.round(st.frac*100);return `<span class="cp-ring" style="--p:${p}%;width:${sz}px;height:${sz}px"><i>${st.k==='upcoming'?'Soon':st.day+'/'+st.of}</i></span>`}
// ---- Today entry (only while a campaign is running) ----
function cpToday(){const now=Date.now(),L=cpVisible().map(c=>({c,st:P.campStat(c,now)})).filter(x=>x.st.k==='running');if(!L.length)return '';
  return `<section class="cp-today">${L.map(({c,st})=>{let R=null;try{R=cpRoll(c)}catch(e){console.warn('campaign',e)}const bits=[`Day ${st.day} of ${st.of}`];
    if(R&&R.posts.length)bits.push(`${nf(R.so.v)} social views`);if(R&&R.we)bits.push(`${nf(R.we.views)} page views`);
    return `<button class="card cp-entry cp-tap" data-nav="campaign:${esc(c.id)}">${cpRing(st,54)}<span class="cp-et"><small>Campaign running</small><b>${esc(c.name)}</b><span>${bits.join(' · ')}</span>${st.next?`<span>Next: ${esc(st.next.label)}, ${esc(cpD(st.next.d))}${st.next.tm?' '+cpTm(st.next.tm):''}</span>`:''}</span><span class="cp-go">›</span></button>`}).join('')}</section>`}
// ---- list ----
function cpListView(){const now=Date.now(),L=cpVisible().map(c=>({c,st:P.campStat(c,now)})),ord={running:0,upcoming:1,ended:2};
  L.sort((a,b)=>ord[a.st.k]-ord[b.st.k]||(a.st.k==='ended'?(a.c.e<b.c.e?1:-1):(a.c.s<b.c.s?-1:1)));const d=evData(),url=d&&d.sheet&&d.sheet.url;
  const row=({c,st})=>{let R=null;try{if(st.k!=='upcoming')R=cpRoll(c)}catch(e){}const kv=[];if(R){kv.push(R.posts.length?`${nf(R.so.v)} social views (lifetime)`:'no matched posts yet');if(c.paths.length)kv.push(R.we?`${nf(R.we.views)} page views`:'no web data yet');if(R.slides.length)kv.push(R.tv.p?`${nf(R.tv.p)} slide plays`:'TV: no plays yet')}
    return `<button class="cp-li cp-tap" data-nav="campaign:${esc(c.id)}"><span class="cp-lm"><b>${esc(c.name)}${c.sub?` <em>· ${esc(c.sub)}</em>`:''}</b><small>${esc(cpD(c.s))} to ${esc(cpD(c.e,{year:'numeric'}))}${st.k==='running'?` · day ${st.day} of ${st.of}`:st.k==='upcoming'?` · starts in ${esc(P.campLeft(P.campAt(c.s,'')-now))}`:''}${c.owner?' · owner '+esc(c.owner):''}</small>${kv.length?`<small class="cp-kv">${kv.join(' · ')}</small>`:''}</span>${cpStatChip(st.k)}<span class="cp-go">›</span></button>`};
  return `<div class="cp-v"><button class="hback" data-nav="overview">${hic('back',15)}Today</button><div class="cp-lh"><h1>Campaigns</h1>${url?`<a class="hbtn ghost sm" href="${esc(url)}" target="_blank" rel="noopener">${hic('sheet',15)}Open the sheet</a>`:''}</div>
   ${scopeLine(['from the Campaigns tab in the Strategic Events sheet'+(d&&d.updated?', published '+esc(fMdJ(d.updated)):''),'all times JST','status is automatic: Upcoming before the start date, Running to the end date, then Ended'])}
   ${L.length?`<div class="card cp-list">${L.map(row).join('')}</div>`:`<div class="card cp-empty"><h2>No campaigns yet</h2><p>Add a row to the <b>Campaigns</b> tab in the Strategic Events sheet: name, start and end dates (JST), phases, match keywords, any post IDs, web paths and TV slide names. Pulse picks it up on the next data publish, matches the posts, web pages and slides, and shows a running campaign page here and on Today.</p>${url?`<a class="hbtn sm" href="${esc(url)}" target="_blank" rel="noopener">${hic('sheet',15)}Open the sheet</a>`:''}</div>`}
   <p class="cp-fn">Finished campaigns stay listed. Social numbers are lifetime totals from the Meta exports; slide plays count how often a slide started on a screen, not people.</p></div>`}
// ---- detail ----
function cpTypical(r){const ps=gsPosts(),a=P.addDays(r.d,-90),peers=ps.filter(x=>x.plat===r.plat&&x.page===r.page&&x.d>=a&&x.d<=r.d);const others=peers.filter(x=>x.id!==r.id).map(x=>x.v).sort((x,y)=>x-y);
  const med=others.length>=5?others[Math.floor(others.length/2)]:null;const byLc=peers.slice().sort((x,y)=>(y.lc||0)-(x.lc||0)),lcRank=r.lc?byLc.findIndex(x=>x.id===r.id)+1:0;
  const lcs=others.length?peers.filter(x=>x.id!==r.id).map(x=>x.lc||0).sort((x,y)=>x-y):[],lcMed=lcs.length?lcs[Math.floor(lcs.length/2)]:0;return {med,n:peers.length,lcRank,lcMed}}
function cpMean(r,T,c){const acc=cpAcct(r),out=[];if(T.med){const x=r.v/T.med;out.push(x>=2?`about ${cpX(x)} the views of a typical ${esc(acc)} post in the last 90 days.`:x>=1.2?`above typical, ${cpX(x)} the views of a typical ${esc(acc)} post.`:x>=.8?`about typical for ${esc(acc)} so far.`:`below a typical ${esc(acc)} post so far (${cpX(x)}).`)}
  else out.push(`too few ${esc(acc)} posts in the last 90 days to compare.`);
  if(r.plat==='fb'&&r.lc){if(T.lcRank===1)out.push(`Most link clicks of any ${esc(acc)} post in 90 days (#1 of ${T.n}; typical is ${nf(T.lcMed)}), so it is sending people to the web page.`);else if(T.lcRank&&T.lcRank<=5)out.push(`#${T.lcRank} of ${T.n} ${esc(acc)} posts for link clicks in 90 days.`)}
  if(r.plat==='ig'&&c.paths.length)out.push('Instagram posts have no clickable link, so web visits come mostly from Facebook and the QR codes.');
  if(r.cm>=10)out.push(`${nf(r.cm)} comments, so people are talking about it.`);return out.join(' ')}
function cpPostCard(x,R){const r=x.r,T=cpTypical(r),ig=r.plat==='ig',when=new Date(r.t).toLocaleString('en-US',{timeZone:'Asia/Tokyo',weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
  const exp=ig?R.thru.ig:R.thru.fb,m=ig?[[nf(r.v),'Views'],[nf(r.re),'Reach'],[nf(r.rx),'Likes'],[nf(r.cm+r.sh+r.sv),'Comments, shares, saves']]:[[nf(r.v),'Views'],[r.vw!=null?nf(r.vw):'—','Viewers'],[nf(r.lc),'Link clicks'],[nf(r.rx+r.cm+r.sh),'Reactions, comments, shares']];
  const mx=T.med?Math.max(r.v,T.med):r.v,cap=String(r.cap||'').replace(/\s*https?:\/\/\S+/g,'').trim()||'(no caption)';
  return `<div class="card cp-tp"><div class="cp-tph"><button class="cp-th t-${ig?'ig':'fb'}" data-post="${esc(r.id)}" aria-label="Open this post in Pulse"><img data-th="${esc(r.id)}" alt=""><span>${ig?'Instagram':'Facebook'} post</span></button><div class="cp-tpm"><span class="cp-tag ${ig?'ig':'fb'}">${ig?'Instagram':'Facebook'}</span>${x.why==='pinned'?'<span class="cp-tag pin">pinned in the sheet</span>':''}
   <div class="cp-ttl">“${esc(cap.length>110?cap.slice(0,108)+'…':cap)}”</div><div class="cp-meta">${esc(cpAcct(r))} · posted ${esc(when)} JST · lifetime to the export (posts to ${esc(P.fmtDate(exp||r.d))})</div></div></div>
   <div class="cp-mrow">${m.map(([v,l])=>`<div><b>${v}</b><small>${l}</small></div>`).join('')}</div>
   ${T.med?`<div class="cp-cmp"><div class="cp-row"><span>Views vs ${esc(cpAcct(r))}’s typical post (median, last 90 days)</span><b>${cpX(r.v/T.med)}</b></div><div class="cp-hb"><span class="${ig?'ig':'fb'}" style="width:${r.v/mx*100}%"></span></div><div class="cp-hb ty"><span style="width:${T.med/mx*100}%"></span></div><div class="cp-row sm"><span>This post ${nf(r.v)}</span><span>Typical ${nf(T.med)}</span></div></div>`:''}
   <div class="cp-mean"><b>What this means:</b> ${cpMean(r,T,R.c)}</div>
   ${r.link?`<a class="cp-lnk" href="${esc(r.link)}" target="_blank" rel="noopener">Open post on ${ig?'Instagram':'Facebook'} ↗</a>`:''}</div>`}
function cpBars(days,c,cls,fmt){const max=Math.max(1,...days.map(d=>d[1]||0)),n=days.length,first=days.findIndex(d=>d[0]>=c.s),lab=n>12;
  return `<div class="cp-bars ${cls}" style="--n:${n}">${days.map((d,i)=>{const pre=d[0]<c.s,na=d[1]==null,h=na?0:Math.max(d[1]?3:0,d[1]/max*100);
    return `<div class="cp-bc${pre?' pre':''}${na?' na':''}${i===first?' first':''}" title="${esc(cpD(d[0]))}: ${na?'no data yet':(fmt||nf)(d[1])}"><span class="cp-bv">${na?'':(fmt||nf)(d[1])}</span><i style="height:${h}%"></i><span class="cp-bl">${lab?+d[0].slice(8):esc(cpD(d[0]).replace(',',''))}</span></div>`}).join('')}</div>`}
function cpWebCard(R){const c=R.c,W=R.web,we=R.we;if(!c.paths.length)return '';
  const p0=c.paths[0];if(!W)return `<div class="card cp-tp"><div class="cp-tph"><div class="cp-th t-we"><span>Web page</span></div><div class="cp-tpm"><span class="cp-tag web">Website · GA4</span><div class="cp-ttl">Campaign web page</div><div class="cp-meta">${esc(p0)}</div></div></div><div class="cp-gap"><b>No web page data in Pulse yet.</b> GA4 page numbers arrive with the weekly data publish.</div></div>`;
  const days=W.days.filter(d=>d[0]<=R.upto),miss=days.filter(d=>d[0]>=c.s&&d[1]==null).length;
  return `<div class="card cp-tp"><div class="cp-tph"><div class="cp-th t-we"><span>Web page</span></div><div class="cp-tpm"><span class="cp-tag web">Website · GA4</span><div class="cp-ttl">Campaign web page${c.paths.length>1?'s':''}</div><div class="cp-meta">okinawa.usmc-mccs.org${esc(p0)}${c.paths.length>1?` + ${c.paths.length-1} other path${c.paths.length>2?'s':''}`:''} · ${we.days?`${esc(cpD(we.from))} to ${esc(cpD(we.to))} (GA4 days)`:'no campaign days in the data yet'}</div></div></div>
   <div class="cp-mrow"><div><b>${nf(we.views)}</b><small>Page views</small></div><div><b>${nf(we.users)}</b><small>Users (daily, added)</small></div><div><b>${nf(we.ke)}</b><small>Key events</small></div><div><b>${W.pages.length}</b><small>Paths with visits</small></div></div>
   <div class="cp-chart">${cpBars(days,c,'web')}<div class="cp-cap">Page views per GA4 day: 5 days before the start (grey) and campaign days${miss?`; ${miss} campaign day${miss>1?'s':''} after ${esc(cpD(W.thru))} not in the data yet (dashed)`:''}. GA4 doesn’t state its time zone in the export, so a day’s edges may differ slightly from JST. Totals count campaign days only.</div></div>
   <div class="cp-mean"><b>What this means:</b> ${cpWebMean(days,c)}</div>
   <a class="cp-lnk" href="https://www.okinawa.usmc-mccs.org${esc(p0)}" target="_blank" rel="noopener">okinawa.usmc-mccs.org/…${esc(p0.split('/').pop())} ↗</a></div>`}
function cpWebMean(days,c){const inC=days.filter(d=>d[0]>=c.s&&d[1]!=null);if(!inC.length)return 'campaign days are not in the GA4 data yet.';const top=inC.reduce((a,d)=>d[1]>a[1]?d:a,inC[0]),last=inC[inC.length-1];
  const pre=days.filter(d=>d[0]<c.s&&d[1]!=null),preAvg=pre.length?pre.reduce((a,d)=>a+d[1],0)/pre.length:0;
  let s=`the busiest day was ${esc(cpD(top[0]))} with ${nf(top[1])} views`;if(preAvg>=1&&top[1]>preAvg*3)s+=`, about ${Math.round(top[1]/preAvg)}× the daily average before the start`;
  if(last!==top&&last[1]<top[1]*.3)s+=`, then interest settled to ${nf(last[1])} on ${esc(cpD(last[0]))}. The next phase should bring a new spike.`;else s+='.';return s}
function cpTvCard(R){const c=R.c,tv=R.tv;if(!R.slides.length)return '';const on=CPN.office;
  const rows=R.slides.map(x=>{const st=cpSlideState(x,R),it=x.item;return `<div class="cp-sl"><span class="cp-slt">${it&&it.t?`<img data-sg="${esc(it.t)}" alt="">`:''}</span><span class="cp-slm"><b title="${esc(x.name)}">${esc(x.name)}</b><small>${x.listed?'listed in the sheet':'name matches a keyword'}${it&&it.playlist?' · '+esc(it.playlist)+' playlist':''}</small></span><span class="cp-sls ${st.cls}">${esc(st.t)}<small>${esc(st.s)}</small></span></div>`}).join('');
  const thru=tv.thru,days=[];if(tv.has&&thru)for(let k=c.s;k<=(R.upto<thru?R.upto:thru);k=P.addDays(k,1))days.push([k,tv.daily.get(k)||0]);
  const offTxt=!tv.split?'This plays log has no screen-group split, so Marketing Office Screens are included.':on?`Including Marketing Office Screens (${nf(tv.office)} of ${nf(tv.pAll)} plays).`:`Marketing Office Screens left out (${nf(tv.office)} of ${nf(tv.pAll)} plays came from them). Tap to include.`;
  return `<div class="card cp-tp"><div class="cp-tph"><div class="cp-th t-tv"><span>TV slides</span></div><div class="cp-tpm"><span class="cp-tag tv">Digital signage</span><div class="cp-ttl">TV slide${R.slides.length>1?'s':''} · ${R.slides.length}</div><div class="cp-meta">ScreenCloud plays log ${tv.has?`runs to ${esc(cpD(thru))} (it can trail a day or two)`:'not loaded on this device yet'} · matched by slide name</div></div></div>
   <div class="cp-sll">${rows}</div>
   ${tv.has?`<div class="cp-mrow"><div><b>${nf(tv.p)}</b><small>Slide plays${tv.split&&!on?', office out':''}</small></div><div><b>${nf(tv.pAll)}</b><small>All screens</small></div><div><b>${tv.split?nf(tv.office):'—'}</b><small>Marketing office</small></div><div><b>${R.slides.filter(x=>x.item&&x.item.now).length}</b><small>Running now</small></div></div>
   ${tv.split?`<button class="cp-office cp-tap" id="cpOffice" aria-pressed="${on?'true':'false'}"><span class="cp-sw${on?' on':''}"><i></i></span>${on?'Including':'Leaving out'} Marketing Office Screens</button>`:''}<p class="cp-cap">${esc(offTxt)}</p>
   ${days.length&&tv.pAll?`<div class="cp-chart">${cpBars(days,c,'tv')}<div class="cp-cap">Plays per JST day${tv.split&&!on?', Marketing Office Screens left out':''}.</div></div>`:''}`:`<div class="cp-gap"><b>Plays log not loaded yet.</b> It loads with the Signage view once this device is unlocked.</div>`}
   <div class="cp-mean"><b>How to read it:</b> a play is one time a slide started on a screen. It shows whether the slide is in rotation and how often. It does not show how many people saw it, so plays are never added to reach.</div></div>`}
function cpPhaseCards(st){if(!st.phases.length)return '';const t=st.t;
  return `<section class="cp-sec"><h2>Phases <small>JST · done, next, upcoming</small></h2><div class="cp-tl">${st.phases.map(p=>{const lab=p.st==='done'?(p.d===t?'✓ Live today':'✓ Done · live since '+cpD(p.d).replace(/^\w+, /,'')):p.st==='next'?'Next · in '+P.campLeft(p.at-Date.now()):p.reveal?'Reveal':'Upcoming';
    return `<div class="cp-ph ${p.st==='done'?'done':p.st==='next'?'nextp':'upc'}${p.reveal?' rev':''}"><div class="cp-pst">${esc(lab)}</div><div class="cp-pd">${esc(cpD(p.d))}${p.tm?' · '+cpTm(p.tm):''}</div><div class="cp-pn">${esc(p.label)}</div></div>`}).join('')}</div></section>`}
function cpDetail(c){const now=Date.now(),st=P.campStat(c,now),R=cpRoll(c),so=R.so,cov=cpCov(R),fbW=cpWhen('fb'),igW=cpWhen('ig');
  const tps=[R.fb.length||c.posts.length||c.kw.length?'fb':'',R.ig.length||c.posts.length||c.kw.length?'ig':'',c.paths.length?'we':'',R.slides.length?'tv':''].filter(Boolean),rep={fb:R.fb.length>0,ig:R.ig.length>0,we:!!(R.we&&R.we.days),tv:R.tv.pAll>0};
  const nRep=tps.filter(k=>rep[k]).length,cur=st.phases.filter(p=>p.st==='done').length,rev=st.reveal;
  const pills=[`<span class="cp-p on">${st.k==='running'?`Day ${st.day} of ${st.of}`:st.k==='upcoming'?`Starts ${esc(cpD(c.s))}`:'Ended '+esc(cpD(c.e))}</span>`,st.phases.length?`<span class="cp-p">Phase ${Math.max(1,cur)} of ${st.phases.length}</span>`:'',`<span class="cp-p">${tps.length} touchpoint${tps.length===1?'':'s'} · ${nRep} reporting</span>`].join('');
  const sofar=st.k==='upcoming'?'not started':`${cpD(c.s)} to ${cpD(R.upto)}`;
  const kpi=(dot,l,v,s,na)=>`<div class="card cp-kpi"><div class="cp-kl"><i style="background:${dot}"></i>${l}</div>${na?`<div class="cp-kv na">${v}</div>`:`<div class="cp-kv">${v}</div>`}<div class="cp-ks">${s}</div></div>`;
  const metaAsOf=[fbW&&igW&&fbW===igW?`Facebook + Instagram: Meta lifetime export received ${esc(fbW)}`:[fbW?'Facebook export received '+esc(fbW):'',igW?'Instagram export received '+esc(igW):''].filter(Boolean).join(' · ')];
  const nx=st.next,next=nx?`<div class="card cp-next"><div class="cp-nl">${nx.reveal?'Reveal':'Next phase'}</div><div class="cp-nv">${esc(nx.label)} · ${esc(cpD(nx.d))}${nx.tm?' '+cpTm(nx.tm):''}</div><div class="cp-cd" data-cpat="${nx.at}">in ${esc(P.campLeft(nx.at-now))}</div>${rev&&rev!==nx&&rev.at>now?`<div class="cp-ns">Reveal in <span data-cpat="${rev.at}" data-bare="1">${esc(P.campLeft(rev.at-now))}</span> (${esc(cpD(rev.d))}${rev.tm?', '+cpTm(rev.tm):''} JST)</div>`:''}</div>`:st.k!=='upcoming'&&rev?`<div class="card cp-next"><div class="cp-nl">Revealed</div><div class="cp-nv">${esc(rev.label)}</div><div class="cp-ns">${esc(cpD(rev.d))}${rev.tm?', '+cpTm(rev.tm):''} JST</div></div>`:'';
  const reach=so.hasVw?`FB viewers ${nf(so.fbvw)} + IG reach ${nf(so.igre)}. Added together, so one person on both counts twice.`:R.fb.length?`IG reach ${nf(so.igre)} only. Facebook viewers arrive with the next data publish.`:`IG reach ${nf(so.igre)}.`;
  const tvK=R.slides.length?(!R.tv.has?kpi('var(--cp-tv)','TV slide plays','Not loaded','The plays log loads once this device is unlocked. Plays are a trend, never reach.',1):R.tv.pAll?kpi('var(--cp-tv)','TV slide plays',nf(R.tv.p),`${R.tv.split&&!CPN.office?`Marketing Office Screens left out (all screens ${nf(R.tv.pAll)}). `:''}JST days to ${esc(cpD(R.tv.thru))}. Plays are a trend, never reach.`):kpi('var(--cp-tv)','TV slide plays','No plays yet',`None of the ${R.slides.length} slides has a play in the log (to ${esc(cpD(R.tv.thru))}). Plays are a trend, never reach.`,1)):'';
  const weK=c.paths.length?(R.we&&R.we.days?kpi('var(--cp-web)','Campaign page views',nf(R.we.views),`GA4 page views, ${esc(cpD(R.we.from))} to ${esc(cpD(R.we.to))}. ${nf(R.we.users)} users (daily users added up).`):kpi('var(--cp-web)','Campaign page views','No data yet','GA4 page data has no campaign days yet.',1)):'';
  const soK=R.posts.length?kpi('var(--glow)','Social views',nf(so.v),`Facebook ${nf(so.fbv)} + Instagram ${nf(so.igv)}. Lifetime views of the ${R.posts.length} matched post${R.posts.length>1?'s':''}.`)+kpi('var(--glow)','People reached',nf((so.hasVw?so.fbvw:0)+so.igre),reach)+kpi('var(--glow)','Engagements',nf(so.e),`Reactions, likes, comments, shares, saves. FB ${nf(so.fbe)} + IG ${nf(so.ige)}.`):kpi('var(--glow)','Social views','No posts yet',`No post matches the keywords or pinned IDs${R.thru.fb?' (posts to '+esc(P.fmtDate(R.thru.fb))+')':''}.`,1);
  const cards=[...R.posts.slice(0,6).map(x=>cpPostCard(x,R)),cpWebCard(R),cpTvCard(R)].filter(Boolean),more=R.posts.slice(6);
  const trend=R.trend?`<div class="card cp-trend"><h3>Social change between exports <small>all matched posts, from saved lifetime snapshots</small></h3>${cpBars(R.trend.deltas.map(d=>[d[0],d[1]]),{s:R.trend.deltas[0][0]},'so')}<div class="cp-cap">New views added between one Meta export and the next (export days ${esc(cpD(R.trend.pts[0][0]))} to ${esc(cpD(R.trend.pts[R.trend.pts.length-1][0]))}).</div></div>`
    :`<div class="cp-gap cp-sec"><b>Daily social trend:</b> Meta exports give lifetime totals per post, not daily numbers. The Facebook and Instagram numbers here are lifetime totals as of ${esc([fbW,igW].filter(Boolean)[0]||'the latest export')}. A day-by-day line appears once two exports have been saved.</div>`;
  return `<div class="cp-v"><div class="cp-top"><button class="hback" data-nav="campaigns">${hic('back',15)}Campaigns</button><button class="hbtn sm ghost cp-prbtn cp-tap" data-cpprint="${esc(c.id)}" title="A4 campaign report to print or save as PDF">${hic('print',15)}Print report</button></div>
   <header class="cp-hero"><div class="cp-eye">Campaign${c.sub?' · '+esc(c.sub):''}</div><h1>${esc(c.name)}</h1><div class="cp-who">${esc(cpD(c.s))} to ${esc(cpD(c.e,{year:'numeric'}))}${rev?` · ${esc(rev.label)}`:''}</div>
    <div class="cp-pills">${pills}${cpStatChip(st.k)}</div>
    <div class="cp-prog"><div class="cp-bar"><span style="width:${st.frac*100}%"></span></div><div class="cp-lbl"><span>${esc(cpD(c.s))} launch</span><span>${rev?esc(cpD(rev.d))+(rev.tm?' '+cpTm(rev.tm):'')+' reveal':esc(cpD(c.e))+' end'}</span></div></div>
    <div class="cp-asof">All times JST. As of <span id="cpNow">${esc(cpNowTxt())}</span>.${metaAsOf[0]?'<br>'+metaAsOf[0]:''}</div>
    ${scopeLine([...cov.w,'data in Pulse: '+cov.parts.join(' · '),'social: pinned posts plus keyword matches published '+esc(P.rangeLabel(c.s,c.e)),'collaborator accounts left out',c.accts.length?'accounts: '+esc(c.accts.join(', ')):''],'cp-scope')}
    ${next}</header>
   <section class="cp-sec"><h2>Campaign totals so far <small>${esc(sofar)} · all touchpoints</small></h2><div class="cp-kg">${soK}${weK}${tvK}</div></section>
   ${cpPhaseCards(st)}
   <section class="cp-sec"><h2>By touchpoint <small>each card names its account and dates</small></h2><div class="cp-tps">${cards.join('')}</div>
   ${more.length?`<div class="card cp-more"><h3>${more.length} more matched post${more.length>1?'s':''}</h3>${more.map(x=>`<button class="cp-mp cp-tap" data-post="${esc(x.r.id)}"><span>${esc(cpAcct(x.r))} · ${esc(cpD(x.r.d))}<small>${esc(String(x.r.cap||'').slice(0,90))}</small></span><b>${nf(x.r.v)}<small>views</small></b></button>`).join('')}</div>`:''}</section>
   ${trend}
   <p class="cp-fn">Facebook and Instagram: Meta lifetime post exports (publish times converted from Pacific to JST). Website: GA4 “Pages and screens” daily export. TV: ScreenCloud plays log (slide starts). Matching follows the Campaigns tab in the Strategic Events sheet.</p></div>`}
// ---- view + wiring ----
function cpView(){if(CPN.sub==='detail'){const c=cpGet(CPN.id);if(c)return cpDetail(c);CPN.sub='list'}return cpListView()}
function bindCp(){$$('.cp-v [data-post]').forEach(b=>b.onclick=e=>{e.stopPropagation();b.classList.add('cp-pressed');postSheet(b.dataset.post);setTimeout(()=>b.classList.remove('cp-pressed'),300)});
  const o=$('#cpOffice');if(o)o.onclick=()=>{CPN.office=!CPN.office;try{localStorage.pulseCpOffice=CPN.office?'1':''}catch(e){}o.setAttribute('aria-pressed',CPN.office);o.querySelector('.cp-sw').classList.toggle('on',CPN.office);const y=scrollY;render();scrollTo(0,y);if(typeof toast==='function')toast(CPN.office?'Slide plays now include Marketing Office Screens':'Marketing Office Screens left out of slide plays')};
  if(typeof hubThumbs==='function')hubThumbs();if(typeof sgFill==='function')sgFill($('#app'));if(typeof spKick==='function')spKick('campaigns')}
try{CPN.office=localStorage.pulseCpOffice==='1'}catch(e){}
// Print report buttons (campaign page header, global search campaign banner)
document.addEventListener('click',e=>{const b=e.target.closest('[data-cpprint]');if(!b)return;e.preventDefault();e.stopPropagation();cpPrintFrom(b,b.dataset.cpprint)},true);
// countdowns tick while a campaign page is open
setInterval(()=>{if(S.view!=='campaigns')return;const n=Date.now();document.querySelectorAll('[data-cpat]').forEach(el=>{const at=+el.dataset.cpat,l=P.campLeft(at-n);el.textContent=l?(el.dataset.bare?l:'in '+l):'now'});const t=$('#cpNow');if(t)t.textContent=cpNowTxt()},30e3);
// press feedback before navigating (the app's global [data-nav] handler does the navigation)
document.addEventListener('pointerdown',e=>{const b=e.target.closest('.cp-tap');if(b){b.classList.add('cp-pressed');setTimeout(()=>b.classList.remove('cp-pressed'),350)}},true);
// dock button (laptop and up; on phones Campaigns opens from Today and Events). Shown only when there are campaigns.
function cpDockBtn(){const d=$('#dock');if(!d)return null;let b=$('#bCamp');if(!b){b=document.createElement('button');b.id='bCamp';b.dataset.v='campaigns';b.className='dk';b.innerHTML='<svg viewBox="0 0 24 24"><path d="M4 10v4h3l6 4V6L7 10H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/></svg>Campaigns';
  b.onclick=()=>hubNav('campaigns');const sep=d.querySelector('.dsep');d.insertBefore(b,sep||null)}b.style.display=cpVisible().length?'':'none';return b}
{const _n=hubNav;hubNav=function(t){const [a,b]=String(t).split(':');if(a==='campaigns'||a==='campaign'){if(typeof gsClose==='function')gsClose(true);if($('#sheet').classList.contains('show'))closeSheet();
   S.view='campaigns';CPN.sub=a==='campaign'&&b?'detail':'list';CPN.id=a==='campaign'?b:null;render();scrollTo(0,0);return}return _n.apply(this,arguments)};
 const _r=render;render=function(){if(S.view==='campaigns'&&!TV.on&&!(S.locked&&SYNC.meta)&&S.posts.length){const app=$('#app');$('#dock').style.display='flex';let h;try{h=cpView()}catch(e){console.error('campaigns',e);h=`<div class="cp-v"><button class="hback" data-nav="overview">${hic('back',15)}Today</button><div class="card cp-empty"><h2>Couldn’t build this campaign page</h2><p>Something in the campaign data didn’t read. The rest of Pulse is fine. Check the Campaigns tab row, then wait for the next publish.</p></div></div>`}
   app.innerHTML=topbar()+h;bindTop();bindCp();hubDock();return}return _r.apply(this,arguments)};
 const _d=hubDock;hubDock=function(){const r=_d.apply(this,arguments);const b=cpDockBtn();if(b)b.classList.toggle('on',S.view==='campaigns');return r};
 const _t=hubToday;hubToday=function(){const h=_t.apply(this,arguments);let x='';try{x=cpToday()}catch(e){console.warn('campaign today',e)}return x?h.replace('<section class="hlead">',x+'<section class="hlead">'):h};
 if(typeof hubEvList==='function'){const _l=hubEvList;hubEvList=function(){const h=_l.apply(this,arguments),n=cpVisible().length;return n?h.replace('<div class="acts">',`<div class="acts"><button class="hbtn ghost" data-nav="campaigns">${hic('flag',16)}Campaigns · ${n}</button>`):h}}}

// ---- Today "Top content": pinned tile while a campaign runs + campaign pills on matching posts and pages ----
function cpTopTile(){const now=Date.now(),L=cpVisible().map(c=>({c,st:P.campStat(c,now)})).filter(x=>x.st.k==='running');if(!L.length)return null;const {c,st}=L[0];let R;try{R=cpRoll(c)}catch(e){return null}
  const wv=R.we?R.we.views:0,tot=R.so.v+wv,ch=[R.fb.length?'Facebook':'',R.ig.length?'Instagram':'',R.we&&R.we.days?'web page':''].filter(Boolean),top=R.posts.slice().sort((a,b)=>b.r.v-a.r.v)[0];
  const end=[R.thru.fb,R.thru.ig,R.web&&R.web.thru].filter(Boolean).sort().pop()||R.upto,to=end<R.upto?end:R.upto;
  const parts=[R.posts.length?`social ${hk(R.so.v)}`:'',R.we&&R.we.days?`web ${hk(wv)}`:''].filter(Boolean).join(' + ');
  const html=`<button class="tc cp-tc cp-tap" data-nav="campaign:${esc(c.id)}" title="Open the ${esc(c.name)} campaign page"><div class="thumb t-cp">${top?`<img data-th="${esc(top.r.id)}" alt="">`:''}<span class="cb cp">${hic('flag',11)}Running campaign</span><span class="evt">Day ${st.day} of ${st.of}</span></div>
   <div class="b"><div class="t" title="Running campaign · ${esc(c.name)}"><span class="cp-vh">Running campaign · </span>${esc(c.name)}</div><div class="m"><b>${tot?hk(tot):'—'}</b><span title="${esc(parts)}">${tot?(R.posts.length&&R.we&&R.we.days?'views · social + web':'views'):'no data yet'}</span></div><div class="cp-tcs">${esc(P.rangeLabel(c.s,to))}${ch.length?' · '+esc(ch.join(', ')):''}</div></div></button>`;
  return {k:'cp',key:'cp:'+c.id,html}}
const CPT={k:'',m:null};
function cpTag(key){const L=cpVisible();if(!L.length||!key)return null;const k=L.map(c=>c.id).join()+'|'+gsPosts().length+'|'+S.web.length+'|'+P.todayKey();
  if(CPT.k!==k){const m=new Map();for(const c of L){try{for(const x of P.campPosts(c,gsPosts()))if(!m.has('so:'+x.r.id))m.set('so:'+x.r.id,c)}catch(e){}}CPT.m=m;CPT.k=k}
  if(CPT.m.has(key))return CPT.m.get(key);if(key.startsWith('we:')){const p=key.slice(3).replace(/[?#].*$/,'').replace(/\/+$/,'').toLowerCase();return L.find(c=>c.paths.some(x=>p===x||p.startsWith(x)))||null}return null}
if(typeof evTag==='function'){const _et=evTag;evTag=function(key){const h=_et.apply(this,arguments);let c=null;try{c=cpTag(key)}catch(e){}return c?h+`<button class="evtag cp" data-nav="campaign:${esc(c.id)}" title="Matched to the ${esc(c.name)} campaign">${hic('flag',11)}${esc(c.name)}</button>`:h}}
// ---- search: offer a campaign that matches the query (global search + search report) ----
function cpFind(q){const n=P.sNorm(q);if(n.length<3)return null;const L=cpVisible();
  return L.find(c=>P.sNorm(c.name)===n)||L.find(c=>c.kw.some(k=>P.sNorm(k)===n))||L.find(c=>P.sNorm(c.name).includes(n)||n.includes(P.sNorm(c.name)))||null}
// campaign items for a search report on the campaign's dates: its matched posts, web paths and slides (keys as srBuild uses them)
function cpReportKeys(c,ws,we){const R=cpRoll(c),inW=d=>d&&d>=ws&&d<=we,so=R.posts.filter(x=>x.why==='pinned'||inW(x.r.d)).map(x=>'so:'+x.r.id);
  let wpg=[];if(S.web.length){const W=P.campWeb(c,S.web,ws,we);if(W)wpg=W.pages.map(p=>'we:'+p[0])}
  const sg=R.slides.filter(x=>x.item&&(x.item.now||sgOver(x.item,ws,we))).map(x=>'sg:'+x.item.name);return {so,we:wpg,sg}}
// ---- v87: printable campaign report (A4 portrait, Navy / Clean / Dusk, aims for 2 pages) ----
//  Uses the exec report's #report / #pages / .a4 plumbing (index.html print CSS: @page A4, one .a4 per page, colours kept).
//  Style: the style picked on this report's bar (remembered), else a non-default Settings report style, else Clean (paper-friendly).
//  Blocks flow onto pages by measured height; a block that doesn't fit moves to the next page (3 pages at most).
if(!HI.print)HI.print='<path d="M7 9V4h10v5"/><rect x="4" y="9" width="16" height="8" rx="2"/><path d="M7 14h10v6H7z"/>';
const CP_RS={light:'Clean',navy:'Navy',dusk:'Dusk'};
function cpRStyle(){try{const s=localStorage.pulseCpRStyle;if(CP_RS[s])return s;const raw=JSON.parse(localStorage.pulseCfg||'{}');if(raw.rStyle&&raw.rStyle!=='navy'&&CP_RS[raw.rStyle])return raw.rStyle}catch(e){}return 'light'}
const cpPrinted=()=>'Printed '+new Date().toLocaleString('en-US',{timeZone:'Asia/Tokyo',month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'})+' JST';
// bar chart as SVG (prints crisply; colours from the page style's CSS variables)
function cpSvgBars(days,s,kind,W){const n=days.length;if(!n)return '';W=W||330;const H=104,top=14,bot=16,mx=Math.max(1,...days.map(d=>d[1]||0)),bw=W/n,first=days.findIndex(d=>d[0]>=s),lab=n>16;let g='';
  days.forEach((d,i)=>{const x=i*bw,cx=x+bw/2,w=Math.min(34,bw*.62),pre=d[0]<s,na=d[1]==null,h=na?0:Math.max(d[1]?2:0,d[1]/mx*(H-top-bot));
    if(na)g+=`<rect x="${(cx-w/2).toFixed(1)}" y="${(H-bot-(H-top-bot)*.55).toFixed(1)}" width="${w.toFixed(1)}" height="${((H-top-bot)*.55).toFixed(1)}" style="fill:none;stroke:var(--cpmu);stroke-dasharray:3 2"/>`;
    else g+=`<rect x="${(cx-w/2).toFixed(1)}" y="${(H-bot-h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="2" style="fill:var(${pre?'--cppre':'--cp'+kind})"/>`;
    if(!na)g+=`<text x="${cx.toFixed(1)}" y="${(H-bot-h-3).toFixed(1)}" text-anchor="middle" style="font-size:${n>20?7:9}px;fill:var(${pre?'--cpmu':'--cfg'})">${nf(d[1])}</text>`;
    if(!lab||i%2===0||i===n-1)g+=`<text x="${cx.toFixed(1)}" y="${H-4}" text-anchor="middle" style="font-size:${n>12?7.5:9}px;fill:var(--cpmu)">${esc(n>9?P.fmtDate(d[0]).replace(/^\w+ /,''):cpD(d[0]).replace(/,.*/,'')+' '+P.fmtDate(d[0]).replace(/^\w+ /,''))}</text>`;
    if(i===first&&first>0)g+=`<line x1="${x.toFixed(1)}" x2="${x.toFixed(1)}" y1="2" y2="${H-bot}" style="stroke:var(--cpacc);stroke-dasharray:3 2"/><text x="${(x-3).toFixed(1)}" y="9" text-anchor="end" style="font-size:8px;fill:var(--cpacc)">start</text>`});
  return `<svg class="cpsv" viewBox="0 0 ${W} ${H}" role="img" aria-label="${kind==='w'?'Page views':kind==='t'?'Slide plays':'New social views'} per day"><line x1="0" x2="${W}" y1="${H-bot}" y2="${H-bot}" style="stroke:var(--cpax)"/>${g}</svg>`}
function cpPrintKpis(R){const so=R.so,c=R.c,K=[];
  if(R.posts.length){K.push(['Social views',nf(so.v),`Facebook ${nf(so.fbv)} + Instagram ${nf(so.igv)}. Lifetime views of the ${R.posts.length} matched post${R.posts.length>1?'s':''}.`]);
    K.push(['People reached',nf((so.hasVw?so.fbvw:0)+so.igre),so.hasVw?`FB viewers ${nf(so.fbvw)} + IG reach ${nf(so.igre)}. Added together, so one person on both counts twice.`:`IG reach ${nf(so.igre)} only. Facebook viewers arrive with the next data publish.`]);
    K.push(['Engagements',nf(so.e),`Reactions, likes, comments, shares, saves. FB ${nf(so.fbe)} + IG ${nf(so.ige)}.`])}
  else K.push(['Social views','No posts yet','No post matches the keywords or pinned IDs yet.',1]);
  if(c.paths.length)K.push(R.we&&R.we.days?['Campaign page views',nf(R.we.views),`GA4 page views, ${cpD(R.we.from)} to ${cpD(R.we.to)}. ${nf(R.we.users)} users (daily users added up).`]:['Campaign page views','No data yet','GA4 page data has no campaign days yet.',1]);
  if(R.slides.length){const tv=R.tv,off=tv.split?(CPN.office?`Marketing Office Screens included (${nf(tv.office)} of ${nf(tv.pAll)}). `:`Marketing Office Screens left out (all screens ${nf(tv.pAll)}). `):'';
    K.push(!tv.has?['TV slide plays','Not loaded','The plays log loads once this device is unlocked. Plays are a trend, never reach.',1]:tv.pAll?['TV slide plays',nf(tv.p),`${off}JST days to ${cpD(tv.thru)}. Plays are a trend, never reach.`]:['TV slide plays','No plays yet',`None of the ${R.slides.length} slides has a play in the log (to ${cpD(tv.thru)}).`,1])}
  return K}
function cpPrintPost(x,R){const r=x.r,ig=r.plat==='ig',T=cpTypical(r),when=new Date(r.t).toLocaleString('en-US',{timeZone:'Asia/Tokyo',weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}),exp=ig?R.thru.ig:R.thru.fb;
  const m=ig?[[nf(r.v),'Views'],[nf(r.re),'Reach'],[nf(r.rx),'Likes'],[nf(r.cm+r.sh+r.sv),'Comments, shares, saves']]:[[nf(r.v),'Views'],[r.vw!=null?nf(r.vw):'—','Viewers'],[nf(r.lc),'Link clicks'],[nf(r.rx+r.cm+r.sh),'Reactions, comments, shares']];
  const cap=String(r.cap||'').replace(/\s*https?:\/\/\S+/g,'').trim()||'(no caption)',mx=T.med?Math.max(r.v,T.med):r.v;
  return `<div class="wc cpc"><div class="cph"><div class="cpth t-${ig?'ig':'fb'}" data-cpth="${esc(r.id)}"><span>${ig?'IG':'FB'}</span></div><div class="cphm"><span class="cptag ${ig?'ig':'fb'}">${ig?'Instagram':'Facebook'}</span>${x.why==='pinned'?'<span class="cptag pin">pinned in the sheet</span>':''}
   <div class="cpt">“${esc(cap.length>96?cap.slice(0,94)+'…':cap)}”</div><div class="cpm">${esc(cpAcct(r))} · posted ${esc(when)} JST · lifetime to the export (posts to ${esc(P.fmtDate(exp||r.d))})</div></div></div>
   <div class="cpmr">${m.map(([v,l])=>`<div><b>${v}</b><small>${l}</small></div>`).join('')}</div>
   ${T.med?`<div class="cpcmp"><div class="cprw"><span>Views vs ${esc(cpAcct(r))}’s typical post (median, last 90 days)</span><b>${cpX(r.v/T.med)}</b></div><div class="cphb"><i class="${ig?'ig':'fb'}" style="width:${(r.v/mx*100).toFixed(1)}%"></i></div><div class="cphb ty"><i style="width:${(T.med/mx*100).toFixed(1)}%"></i></div><div class="cprw sm"><span>This post ${nf(r.v)}</span><span>Typical ${nf(T.med)}</span></div></div>`:''}
   <div class="cpmean"><b>What this means:</b> ${cpMean(r,T,R.c)}</div></div>`}
function cpPrintWeb(R){const c=R.c,W=R.web,we=R.we;if(!c.paths.length)return '';const p0=c.paths[0],more=c.paths.length>1?` + ${c.paths.length-1} other path${c.paths.length>2?'s':''}`:'';
  const hd=`<div class="cph"><div class="cpth t-we"><span>Web</span></div><div class="cphm"><span class="cptag web">Website · GA4</span><div class="cpt">Campaign web page${c.paths.length>1?'s':''}</div><div class="cpm">okinawa.usmc-mccs.org${esc(p0)}${more}${W&&we.days?` · ${esc(cpD(we.from))} to ${esc(cpD(we.to))} (GA4 days)`:''}</div></div></div>`;
  if(!W)return `<div class="wc cpc">${hd}<div class="cpgap"><b>No web page data in Pulse yet.</b> GA4 page numbers arrive with the weekly data publish.</div></div>`;
  const days=W.days.filter(d=>d[0]<=R.upto),miss=days.filter(d=>d[0]>=c.s&&d[1]==null).length;
  return `<div class="wc cpc">${hd}<div class="cpmr"><div><b>${nf(we.views)}</b><small>Page views</small></div><div><b>${nf(we.users)}</b><small>Users (daily, added)</small></div><div><b>${nf(we.ke)}</b><small>Key events</small></div><div><b>${W.pages.length}</b><small>Paths with visits</small></div></div>
   <div class="cpch">${cpSvgBars(days,c.s,'w',c.paths.length&&R.slides.length?330:680)}<div class="cpcap">Page views per GA4 day: 5 days before the start (grey) and campaign days${miss?`; ${miss} campaign day${miss>1?'s':''} after ${esc(cpD(W.thru))} not in the data yet (dashed)`:''}. GA4 doesn’t state its time zone, so a day’s edges may differ slightly from JST. Totals count campaign days only.</div></div>
   <div class="cpmean"><b>What this means:</b> ${cpWebMean(days,c)}</div></div>`}
function cpPrintTv(R){const c=R.c,tv=R.tv,on=CPN.office;if(!R.slides.length)return '';
  const rows=R.slides.map(x=>{const s=cpSlideState(x,R),it=x.item;return `<tr><td>${esc(x.name.length>62?x.name.slice(0,60)+'…':x.name)}<br><small>${x.listed?'listed in the sheet':'name matches a keyword'}${it&&it.playlist?' · '+esc(it.playlist)+' playlist':''}</small></td><td class="cpss ${s.cls}">${esc(s.t)}<br><small>${esc(s.s)}</small></td></tr>`}).join('');
  const thru=tv.thru,days=[];if(tv.has&&thru)for(let k=c.s;k<=(R.upto<thru?R.upto:thru);k=P.addDays(k,1))days.push([k,tv.daily.get(k)||0]);
  const offTxt=!tv.split?'This plays log has no screen-group split, so Marketing Office Screens are included.':on?`Marketing Office Screens included (${nf(tv.office)} of ${nf(tv.pAll)} plays), as set on the campaign page.`:`Marketing Office Screens left out (${nf(tv.office)} of ${nf(tv.pAll)} plays came from them), as set on the campaign page.`;
  return `<div class="wc cpc"><div class="cph"><div class="cpth t-tv"><span>TV</span></div><div class="cphm"><span class="cptag tv">Digital signage</span><div class="cpt">TV slide${R.slides.length>1?'s':''} · ${R.slides.length}</div><div class="cpm">ScreenCloud plays log ${tv.has?`runs to ${esc(cpD(thru))} (it can trail a day or two)`:'not loaded on this device'} · matched by slide name</div></div></div>
   <table class="cpsl"><tr><th>Slide</th><th>Status</th></tr>${rows}</table>
   ${tv.has?`<div class="cpmr"><div><b>${nf(tv.p)}</b><small>Slide plays${tv.split&&!on?', office out':''}</small></div><div><b>${nf(tv.pAll)}</b><small>All screens</small></div><div><b>${tv.split?nf(tv.office):'—'}</b><small>Marketing office</small></div><div><b>${R.slides.filter(x=>x.item&&x.item.now).length}</b><small>Running now</small></div></div>
   <div class="cpcap cpoff">${esc(offTxt)}</div>${days.length&&tv.pAll?`<div class="cpch">${cpSvgBars(days,c.s,'t',c.paths.length&&R.slides.length?330:680)}<div class="cpcap">Plays per JST day${tv.split&&!on?', Marketing Office Screens left out':''}.</div></div>`:''}`:`<div class="cpgap"><b>Plays log not loaded.</b> It loads with the Signage view once this device is unlocked.</div>`}
   <div class="cpmean"><b>How to read it:</b> a play is one time a slide started on a screen. It shows whether the slide is in rotation and how often, not how many people saw it, so plays are never added to reach.</div></div>`}
function cpPrint(c){const now=Date.now(),st=P.campStat(c,now),R=cpRoll(c),cov=cpCov(R),fbW=cpWhen('fb'),igW=cpWhen('ig'),rs=cpRStyle(),rev=st.reveal,rl=P.rangeLabel(c.s,c.e);
  const tps=[R.fb.length||c.posts.length||c.kw.length?'fb':'',R.ig.length||c.posts.length||c.kw.length?'ig':'',c.paths.length?'we':'',R.slides.length?'tv':''].filter(Boolean),rep={fb:R.fb.length>0,ig:R.ig.length>0,we:!!(R.we&&R.we.days),tv:R.tv.pAll>0},cur=st.phases.filter(p=>p.st==='done').length;
  const pills=[st.k==='running'?`Day ${st.day} of ${st.of}`:st.k==='upcoming'?`Starts ${cpD(c.s)}`:'Ended '+cpD(c.e),st.phases.length?`Phase ${Math.max(1,cur)} of ${st.phases.length}`:'',`${tps.length} touchpoint${tps.length===1?'':'s'} · ${tps.filter(k=>rep[k]).length} reporting`,st.k==='running'?'Running':st.k==='upcoming'?'Upcoming':'Ended'].filter(Boolean);
  const sofar=st.k==='upcoming'?'not started':`${cpD(c.s)} to ${cpD(R.upto)}`;
  const meta=fbW&&igW&&fbW===igW?`Facebook + Instagram: Meta lifetime export received ${esc(fbW)}.`:[fbW?'Facebook export received '+esc(fbW):'',igW?'Instagram export received '+esc(igW):''].filter(Boolean).join(' · ');
  const nx=st.next,nextTxt=nx?`${nx.reveal?'Reveal':'Next phase'}: ${esc(nx.label)} · ${esc(cpD(nx.d))}${nx.tm?' '+cpTm(nx.tm):''} JST (in ${esc(P.campLeft(nx.at-now))})`:'';
  const head=`<div class="cphead"><div class="ttl">${esc(c.name)}</div><div class="st">Campaign report${c.sub?' · '+esc(c.sub):''} · ${esc(cpD(c.s))} to ${esc(cpD(c.e,{year:'numeric'}))}${rev?' · '+esc(rev.label):''} · ${esc(CFG.rOrg)}</div>
   <div class="cppl">${pills.map((p,i)=>`<span class="${i===0?'on':''}">${esc(p)}</span>`).join('')}</div>
   <div class="cppg"><div class="cpbar"><i style="width:${(st.frac*100).toFixed(1)}%"></i></div><div class="cplb"><span>${esc(cpD(c.s))} launch</span>${nextTxt?`<span class="cpnx">${nextTxt}</span>`:''}<span>${rev?esc(cpD(rev.d))+(rev.tm?' '+cpTm(rev.tm):'')+' reveal':esc(cpD(c.e))+' end'}</span></div></div>
   <div class="cpasof">All times JST. Data as of ${esc(cpNowTxt())}. <span class="cpPrinted">${esc(cpPrinted())}</span>.${meta?' '+meta:''}</div>
   ${scopeLine([...cov.w,'data in Pulse: '+cov.parts.join(' · '),'social: pinned posts plus keyword matches published '+esc(P.rangeLabel(c.s,c.e)),'collaborator accounts left out',c.accts.length?'accounts: '+esc(c.accts.join(', ')):''],'rscope cpscope')}</div>`;
  const K=cpPrintKpis(R);
  const kpis=`<div class="cpsec"><div class="cpst">Campaign totals so far <small>${esc(sofar)} · all touchpoints</small></div><div class="cpk" style="--k:${K.length}">${K.map(([l,v,s,na])=>`<div class="wc"><span class="pill">${l}</span><div class="bv${na?' na':''}">${v}</div><div class="bs">${esc(s)}</div></div>`).join('')}</div></div>`;
  const t=st.t,phases=st.phases.length?`<div class="cpsec"><div class="cpst">Phases <small>JST · done, next, upcoming</small></div><div class="cpphs" style="--k:${st.phases.length}">${st.phases.map(p=>{const lab=p.st==='done'?(p.d===t?'✓ Live today':'✓ Done · live since '+cpD(p.d).replace(/^\w+, /,'')):p.st==='next'?'Next · in '+P.campLeft(p.at-now):p.reveal?'Reveal':'Upcoming';
    return `<div class="wc cpph ${p.st==='done'?'done':p.st==='next'?'nextp':'upc'}${p.reveal?' rev':''}"><div class="cpps">${esc(lab)}</div><div class="cppd">${esc(cpD(p.d))}${p.tm?' · '+cpTm(p.tm):''}</div><div class="cppn">${esc(p.label)}</div></div>`}).join('')}</div></div>`:'';
  const posts=R.posts.slice(0,6),rows=[];for(let i=0;i<posts.length;i+=2)rows.push(`<div class="cpg2${posts.length-i===1?' one':''}">${posts.slice(i,i+2).map(x=>cpPrintPost(x,R)).join('')}</div>`);
  if(rows.length)rows[0]=`<div class="cpsec"><div class="cpst">By touchpoint <small>each card names its account and dates</small></div>${rows[0]}</div>`;
  const web=cpPrintWeb(R),tv=cpPrintTv(R),more=R.posts.slice(6);
  const trend=R.trend?`<div class="wc cpc"><div class="cpt" style="margin:0">Social change between exports <small class="cpsm">all matched posts, from saved lifetime snapshots</small></div><div class="cpch">${cpSvgBars(R.trend.deltas.map(d=>[d[0],d[1]]),R.trend.deltas[0][0],'s',680)}<div class="cpcap">New views added between one Meta export and the next (export days ${esc(cpD(R.trend.pts[0][0]))} to ${esc(cpD(R.trend.pts[R.trend.pts.length-1][0]))}).</div></div></div>`
    :`<div class="cpgap"><b>Daily social trend:</b> Meta exports give lifetime totals per post, not daily numbers. The Facebook and Instagram numbers here are lifetime totals as of ${esc([fbW,igW].filter(Boolean)[0]||'the latest export')}. A day-by-day line appears once two exports have been saved.</div>`;
  const moreT=more.length?`<div class="wc cpc"><div class="cpt" style="margin:0">${more.length} more matched post${more.length>1?'s':''}</div><table class="cpsl"><tr><th>Post</th><th>Views</th></tr>${more.slice(0,12).map(x=>`<tr><td>${esc(cpAcct(x.r))} · ${esc(cpD(x.r.d))}<br><small>${esc(String(x.r.cap||'').slice(0,90))}</small></td><td>${nf(x.r.v)}</td></tr>`).join('')}</table>${more.length>12?`<p class="cpcap">Plus ${more.length-12} more on the campaign page.</p>`:''}</div>`:'';
  const touch=[web,tv].filter(Boolean),tRows=touch.length===2?[`<div class="cpg2">${touch.join('')}</div>`]:touch.map(h=>`<div class="cpg1">${h}</div>`);
  if(!rows.length&&tRows.length)tRows[0]=`<div class="cpsec"><div class="cpst">By touchpoint <small>each card names its account and dates</small></div>${tRows[0]}</div>`;
  const src=`Sources: Facebook and Instagram, Meta lifetime post exports (publish times converted from Pacific to JST)${fbW||igW?', received '+esc(fbW||igW):''} · Website, GA4 “Pages and screens” daily export${R.web?' (to '+esc(cpD(R.web.thru))+')':''} · TV, ScreenCloud plays log (slide starts${R.tv.thru?', to '+esc(cpD(R.tv.thru)):''}) · matching follows the Campaigns tab in the Strategic Events sheet · collaborator accounts left out · ${esc(CFG.rOrg)}`;
  const blocks=[head,kpis,phases,...rows,...tRows,trend,moreT].filter(Boolean);
  const pg=(i)=>`<div class="a4 st-${rs} cpA4"><div class="hd"><b>${esc(CFG.rHead)}</b><span>${i?esc(c.name)+' · ':''}${esc(rl)}</span></div><div class="cpbody"></div><div class="ft"><span>${src}</span><span class="cpfpn"><span class="cpPrinted">${esc(cpPrinted())}</span> · page ${i+1}</span></div></div>`;
  const pages=$('#pages');pages.innerHTML='';closeSheet&&$('#sheet').classList.contains('show')&&closeSheet();
  $('#rStyleBar').innerHTML=Object.entries(CP_RS).map(([k,l])=>`<button data-cprs="${k}" class="${rs===k?'on':''}" aria-pressed="${rs===k}">${l}</button>`).join('');
  $('#report').classList.add('show','cprep');{const h=$('#report .rbar>span');if(h){if(h.dataset.orig==null)h.dataset.orig=h.textContent;h.textContent='Campaign report · A4 portrait · pick Clean, Navy or Dusk, then Save as PDF (or print)'}}
  const tmp=document.createElement('div');let cur_=null,n=0;const add=()=>{tmp.innerHTML=pg(n++);cur_=tmp.firstElementChild;pages.appendChild(cur_);return cur_};add();
  const fits=p=>{const ft=p.querySelector('.ft'),b=p.querySelector('.cpbody'),lim=p.getBoundingClientRect().top+ft.offsetTop-6;return b.getBoundingClientRect().bottom<=lim+.5};
  for(const h of blocks){tmp.innerHTML=h;const el=tmp.firstElementChild;const body=cur_.querySelector('.cpbody');body.appendChild(el);if(!fits(cur_)&&body.children.length>1&&n<3){el.remove();add().querySelector('.cpbody').appendChild(el)}}
  const all=$$('#pages .cpA4');all.forEach((p,i)=>{const s=p.querySelector('.cpfpn');s.lastChild.textContent=` · page ${i+1} of ${all.length}`;p.classList.toggle('cpclip',!fits(p))});
  // post thumbnails when this device has them (else the coloured tile stays)
  $$('#pages [data-cpth]').forEach(async el=>{try{const u=typeof thumbFor==='function'?await thumbFor(el.dataset.cpth):null;if(u){el.style.backgroundImage=`url("${u}")`;el.classList.add('img')}}catch(e){}});
  $$('[data-cprs]').forEach(b=>b.onclick=()=>{const k=b.dataset.cprs;try{localStorage.pulseCpRStyle=k}catch(e){}$$('#pages .cpA4').forEach(a=>{a.classList.remove('st-light','st-navy','st-dusk');a.classList.add('st-'+k)});$$('[data-cprs]').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b)});toast(CP_RS[k]+' style')});
  scrollTo(0,0);$('#report').scrollTop=0;fit();return all.length}
// open the report from a button: instant pressed state + label, then the report, then a toast that says what to do next
function cpPrintFrom(btn,id){const c=cpGet(id);if(!c){toast('Couldn’t find this campaign. Pull to refresh, then try again.',{type:'err'});return}const lab=btn.innerHTML;btn.classList.add('cp-pressed','cp-busy');btn.setAttribute('aria-busy','true');btn.innerHTML=`${hic('print',15)}Preparing…`;
  setTimeout(()=>{let ok=0;try{if(typeof gsClose==='function')gsClose(true)}catch(e){}try{ok=cpPrint(c)}catch(e){console.error('campaign print',e)}btn.innerHTML=lab;btn.classList.remove('cp-pressed','cp-busy');btn.removeAttribute('aria-busy');
    if(ok)toast(`Campaign report ready · ${ok} A4 page${ok>1?'s':''} · tap Save as PDF`);else{$('#report').classList.remove('show','cprep');toast('Couldn’t build the report. The campaign page is fine; try again after the next data publish.',{type:'err'})}},40)}
// keep "Printed …" current when the print dialog opens; reset the report bar for other reports
window.addEventListener('beforeprint',()=>{const t=cpPrinted();$$('#pages .cpA4 .cpPrinted').forEach(s=>s.textContent=t)});
{const rb=$('#rBack');if(rb)rb.addEventListener('click',()=>{$('#report').classList.remove('cprep');const h=$('#report .rbar>span');if(h&&h.dataset.orig!=null)h.textContent=h.dataset.orig})}
(function(){const st=document.createElement('style');st.textContent=`
:root{--cp-web:#9ee6d2;--cp-tv:#d8c2ff}
.cp-v{padding-bottom:40px}.cp-v .hback{margin-top:16px}
.cp-lh{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}.cp-lh h1,.cp-hero h1{font-family:var(--serif);font-weight:400;font-size:clamp(30px,6vw,52px);margin:10px 0 4px;line-height:1.1}
.cp-hero{text-align:center;margin:2vh 0 1vh}.cp-hero h1{text-shadow:0 0 60px color-mix(in srgb,var(--glow) 40%,transparent);overflow-wrap:anywhere}
.cp-eye{font-size:11px;letter-spacing:3px;text-transform:uppercase;color:var(--mut2)}.cp-who{font-family:var(--serif);font-style:italic;color:var(--mut2);font-size:clamp(15px,3.6vw,19px)}
.cp-pills{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;align-items:center;margin:16px 0 4px}.cp-p{padding:7px 13px;border-radius:999px;border:1px solid var(--line);font-size:13px;color:var(--mut2);background:rgba(255,255,255,.03)}
.cp-p.on{border-color:var(--glow);color:var(--txt);background:color-mix(in srgb,var(--glow) 13%,transparent)}
.cp-st{font-size:10.5px;letter-spacing:1.2px;text-transform:uppercase;padding:3px 9px;border-radius:999px;border:1px solid var(--line);color:var(--mut2);white-space:nowrap}.cp-st.running{color:#9ee6b4;border-color:rgba(158,230,180,.45)}.cp-st.upcoming{color:var(--glow);border-color:color-mix(in srgb,var(--glow) 45%,transparent)}
.cp-prog{max-width:520px;margin:14px auto 0}.cp-bar{height:6px;border-radius:6px;background:rgba(255,255,255,.1);overflow:hidden}.cp-bar span{display:block;height:100%;background:var(--glow);box-shadow:0 0 12px var(--glow);border-radius:6px}
.cp-lbl{display:flex;justify-content:space-between;gap:10px;font-size:11.5px;color:var(--mut2);margin-top:6px}
.cp-asof{font-size:12px;color:var(--mut2);margin-top:12px;line-height:1.6}.cp-hero .scope.cp-scope{justify-content:center;text-align:center;max-width:860px;margin:8px auto 0}
.cp-next{margin:18px auto 0;max-width:560px;text-align:center;padding:14px 16px}.cp-nl{font-size:11px;letter-spacing:2px;text-transform:uppercase;color:var(--mut2)}.cp-nv{font-family:var(--serif);font-size:20px;margin-top:6px}
.cp-cd{font-weight:250;font-size:30px;font-variant-numeric:tabular-nums;margin-top:4px}.cp-ns{font-size:12px;color:var(--mut2);margin-top:4px}
.cp-sec{margin-top:30px}.cp-v h2{font-family:var(--serif);font-weight:400;font-size:21px;margin:0 0 12px;display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap}
.cp-v h2 small,.cp-v h3 small{font-family:var(--sans);font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:var(--mut2);font-weight:400}
.cp-kg{display:grid;gap:12px;grid-template-columns:repeat(2,minmax(0,1fr))}@media(min-width:900px){.cp-kg{grid-template-columns:repeat(auto-fit,minmax(180px,1fr))}}
.cp-kpi{padding:16px;min-width:0}.cp-kl{font-size:11px;letter-spacing:1.6px;text-transform:uppercase;color:var(--mut2)}.cp-kl i{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:6px;vertical-align:1px}
.cp-kv{font-weight:250;font-size:clamp(28px,6.4vw,38px);margin:8px 0 4px;font-variant-numeric:tabular-nums}.cp-kv.na{font-size:21px;color:var(--mut2);margin:14px 0 10px}.cp-ks{font-size:11.5px;color:var(--mut2);line-height:1.45}
.cp-kg>.cp-kpi:last-child:nth-child(odd){grid-column:1/-1}@media(min-width:900px){.cp-kg>.cp-kpi:last-child:nth-child(odd){grid-column:auto}}
.cp-tl{display:grid;gap:10px;grid-template-columns:1fr}@media(min-width:760px){.cp-tl{grid-template-columns:repeat(auto-fit,minmax(170px,1fr))}}
.cp-ph{padding:14px 16px;border-radius:18px;border:1px solid var(--line);background:rgba(255,255,255,.035)}.cp-pst{font-size:10.5px;letter-spacing:1.6px;text-transform:uppercase;color:var(--mut2)}
.cp-pd{font-family:var(--serif);font-size:17px;margin:6px 0 2px}.cp-pn{font-size:13px;color:var(--mut2);line-height:1.4}.cp-ph.done .cp-pst{color:#9ee6b4}
.cp-ph.nextp{border-color:var(--glow);background:color-mix(in srgb,var(--glow) 9%,transparent)}.cp-ph.nextp .cp-pst{color:var(--glow)}.cp-ph.rev{border-style:dashed}
.cp-tps{display:grid;gap:14px;grid-template-columns:1fr}@media(min-width:900px){.cp-tps{grid-template-columns:repeat(2,minmax(0,1fr))}}
.cp-tp{display:flex;flex-direction:column;gap:12px;min-width:0}.cp-tph{display:flex;gap:14px;align-items:flex-start}
.cp-th{width:88px;height:88px;flex:none;border-radius:14px;display:grid;place-items:center;text-align:center;font-size:10px;letter-spacing:1px;text-transform:uppercase;color:rgba(255,255,255,.85);padding:6px;line-height:1.3;position:relative;overflow:hidden}
.cp-th img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .3s}.cp-th img.in{opacity:1}
.t-fb{background:linear-gradient(150deg,#1d2433,#3c5a9a 60%,#8fb4ff)}.t-ig{background:linear-gradient(135deg,#3b2a6e,#c2477a 60%,#f2a65a)}.t-we{background:linear-gradient(160deg,#1c2b4a,#2f6b6f 60%,#9ee6d2)}.t-tv{background:linear-gradient(160deg,#241d3a,#5a4a8a 60%,#d8c2ff)}
.cp-tpm{min-width:0;flex:1}.cp-ttl{font-family:var(--serif);font-size:19px;line-height:1.2;margin-top:4px;overflow-wrap:anywhere}.cp-meta{font-size:12px;color:var(--mut2);line-height:1.5;margin-top:4px;overflow-wrap:anywhere}
.cp-tag{display:inline-block;font-size:10px;letter-spacing:1px;padding:2px 8px;border-radius:999px;margin-right:6px;border:1px solid;text-transform:uppercase}
.cp-tag.fb{color:var(--fb);border-color:color-mix(in srgb,var(--fb) 50%,transparent)}.cp-tag.ig{color:var(--ig);border-color:color-mix(in srgb,var(--ig) 50%,transparent)}
.cp-tag.web{color:var(--cp-web);border-color:color-mix(in srgb,var(--cp-web) 50%,transparent)}.cp-tag.tv{color:var(--cp-tv);border-color:color-mix(in srgb,var(--cp-tv) 50%,transparent)}.cp-tag.pin{color:var(--mut2);border-color:var(--line)}
.cp-mrow{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;border-top:1px solid var(--line);padding-top:12px}.cp-mrow b{display:block;font-size:21px;font-weight:300;font-variant-numeric:tabular-nums}
.cp-mrow small{display:block;font-size:10.5px;letter-spacing:1px;text-transform:uppercase;color:var(--mut2);margin-top:2px;line-height:1.3}@media(max-width:440px){.cp-mrow{grid-template-columns:repeat(2,minmax(0,1fr));row-gap:12px}}
.cp-cmp{font-size:12.5px;line-height:1.5}.cp-row{display:flex;justify-content:space-between;gap:10px;margin:8px 0 4px;color:var(--mut2)}.cp-row b{color:var(--txt);font-weight:500}.cp-row.sm{font-size:11.5px;margin:4px 0 0}
.cp-hb{height:7px;border-radius:7px;background:rgba(255,255,255,.08);position:relative;overflow:hidden;margin-top:4px}.cp-hb span{position:absolute;left:0;top:0;bottom:0;border-radius:7px;background:rgba(255,255,255,.3)}.cp-hb span.fb{background:var(--fb)}.cp-hb span.ig{background:var(--ig)}
.cp-mean{font-size:13px;line-height:1.5;padding:10px 12px;border-radius:12px;background:color-mix(in srgb,var(--glow) 8%,transparent);border:1px solid color-mix(in srgb,var(--glow) 25%,transparent)}.cp-mean b{font-weight:600;color:var(--glow)}
.cp-lnk{font-size:12.5px;color:var(--mut2);text-decoration:none;border-bottom:1px solid var(--line);align-self:flex-start;word-break:break-all}
.cp-gap{font-size:12.5px;color:var(--mut2);line-height:1.5;padding:10px 12px;border-radius:12px;border:1px dashed var(--line2)}.cp-gap b{color:var(--txt);font-weight:500}
.cp-cap,.cp-v p.cp-cap{font-size:11.5px;color:var(--mut2);margin:6px 0 0;line-height:1.5}
.cp-bars{position:relative;display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:4px;height:150px;border-bottom:1px solid rgba(255,255,255,.18);padding-top:8px}
.cp-bc{position:relative;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%;padding-bottom:18px;min-width:0}
.cp-bc i{display:block;width:min(34px,80%);border-radius:4px 4px 0 0;background:var(--cp-web);max-height:calc(100% - 34px)}.cp-bars.tv .cp-bc i{background:var(--cp-tv)}.cp-bars.so .cp-bc i{background:var(--glow)}
.cp-bc.pre i{background:rgba(158,230,210,.35)}.cp-bc.na i{height:60%!important;background:transparent;border:1px dashed var(--line2);border-bottom:0}
.cp-bc.first::before{content:"";position:absolute;left:-2px;top:-6px;bottom:18px;border-left:1px dashed var(--glow)}
.cp-bv{font-size:10.5px;color:var(--mut2);margin-bottom:3px;font-variant-numeric:tabular-nums;white-space:nowrap}.cp-bc:not(.pre) .cp-bv{color:var(--txt)}
.cp-bl{position:absolute;bottom:1px;font-size:10.5px;color:var(--mut2);white-space:nowrap}
@media(max-width:560px){.cp-bars{gap:2px}.cp-bv{font-size:9px;writing-mode:vertical-rl;transform:rotate(180deg);margin-bottom:2px}.cp-bl{font-size:9px}}
.cp-sll{display:flex;flex-direction:column;border-top:1px solid var(--line)}.cp-sl{display:flex;gap:10px;align-items:center;padding:9px 0;border-bottom:1px solid var(--line)}
.cp-slt{width:56px;height:32px;flex:none;border-radius:6px;background:linear-gradient(160deg,#241d3a,#5a4a8a);overflow:hidden}.cp-slt img{width:100%;height:100%;object-fit:cover;opacity:0}.cp-slt img.in{opacity:1}
.cp-slm{flex:1;min-width:0}.cp-slm b{display:block;font-size:13px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cp-slm small{display:block;font-size:11px;color:var(--mut2)}
.cp-sls{text-align:right;font-size:12.5px;flex:none;max-width:44%}.cp-sls small{display:block;font-size:11px;color:var(--mut2)}.cp-sls.live{color:#9ee6b4}.cp-sls.done{color:var(--txt)}.cp-sls.sched{color:var(--glow)}.cp-sls.wait,.cp-sls.none{color:var(--mut2)}
.cp-office{display:inline-flex;align-items:center;gap:10px;font-size:13px;color:var(--txt);padding:6px 0;align-self:flex-start}.cp-sw{width:34px;height:20px;border-radius:999px;background:rgba(255,255,255,.18);position:relative;transition:background .15s}
.cp-sw i{position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:#fff;transition:left .15s}.cp-sw.on{background:var(--cp-tv)}.cp-sw.on i{left:16px}
.cp-today{margin:14px 0 4px;display:grid;gap:12px}@media(min-width:900px){.cp-today{grid-template-columns:repeat(auto-fill,minmax(420px,1fr))}}
.cp-entry{display:flex;gap:14px;align-items:center;text-align:left;width:100%;padding:14px 16px}.cp-et{display:flex;flex-direction:column;min-width:0;gap:2px}.cp-et small{font-size:10.5px;letter-spacing:1.6px;text-transform:uppercase;color:var(--glow)}
.cp-et b{font-family:var(--serif);font-weight:400;font-size:18px}.cp-et span{font-size:12.5px;color:var(--mut2);line-height:1.4}.cp-go{margin-left:auto;color:var(--mut2);font-size:22px;flex:none}
.cp-ring{flex:none;border-radius:50%;background:conic-gradient(var(--glow) 0 var(--p),rgba(255,255,255,.12) 0);display:grid;place-items:center}.cp-ring i{width:78%;height:78%;border-radius:50%;background:#1f2638;display:grid;place-items:center;font-style:normal;font-size:12px}
.cp-list{padding:6px 18px}.cp-li{display:flex;gap:12px;align-items:center;width:100%;text-align:left;padding:13px 0;border-bottom:1px solid var(--line)}.cp-li:last-child{border:0}
.cp-lm{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}.cp-lm b{font-size:15px;font-weight:500}.cp-lm em{font-style:normal;color:var(--mut2);font-weight:400}.cp-lm small{font-size:12px;color:var(--mut2)}
.cp-empty h2{margin-bottom:6px}.cp-empty p{font-size:14px;line-height:1.6;color:var(--mut2);margin:0 0 12px}
.cp-more{margin-top:14px}.cp-more h3,.cp-trend h3{font-family:var(--serif);font-weight:400;font-size:17px;margin:0 0 8px;display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap}
.cp-mp{display:flex;gap:12px;align-items:center;justify-content:space-between;width:100%;text-align:left;padding:9px 0;border-top:1px solid var(--line);font-size:13px}.cp-mp small{display:block;color:var(--mut2);font-size:11.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:60vw}.cp-mp b{text-align:right;font-weight:400}
.cp-fn{font-size:11.5px;color:var(--mut2);text-align:center;margin-top:26px;line-height:1.6}
.cp-tap{transition:transform .12s ease,background .12s}.cp-tap.cp-pressed,.cp-tap:active{transform:scale(.985);background-color:rgba(255,255,255,.06)}
.t-cp{background:linear-gradient(150deg,#2a2236,#7a5a6a 55%,#f3d9a4)}.cb.cp{color:var(--glow)}.cp-tc{border-color:color-mix(in srgb,var(--glow) 45%,var(--line))!important}.cp-tcs{font-size:11.5px;color:var(--mut2);margin-top:6px;line-height:1.4}
.evtag.cp{color:var(--glow)}.cp-vh{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.srev.cp{margin:10px 0}.srev .cpbtns{display:flex;gap:6px;flex-wrap:wrap}
.srev.cp{flex-wrap:wrap}.srev.cp .t{flex:1 1 200px}.srev.cp .cpbtns{margin-left:auto}@media(max-width:560px){.srev.cp .cpbtns{flex-basis:100%;padding-left:26px}}
.cp-top{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:16px}.cp-v .cp-top .hback{margin-top:0}
.cp-prbtn{display:inline-flex;align-items:center;gap:7px}.cp-prbtn.cp-busy{opacity:.75;pointer-events:none}
.cp-ph{background:var(--card);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-color:rgba(255,255,255,.16)}.cp-pst{color:rgba(238,241,246,.82)}.cp-pd{color:var(--txt)}.cp-pn{color:rgba(238,241,246,.86)}
.cp-ph.nextp{background:color-mix(in srgb,var(--glow) 12%,var(--card))}
.a4.cpA4{--cpw:#1f9e85;--cpt:#7b5cd6;--cps:#c77d12;--cppre:#c9ced8;--cpmu:#5b6478;--cpax:#cfd4de;--cpacc:#c8102e;--cpmb:#fff6e3;--cpmbd:#f0d9a8;--cpmt:#9a5a07;--cptr:#e8ebf1;--cpok:#16803f;--cpsch:#a8650b;padding:10mm 10mm 13mm}
.a4.cpA4.st-navy{--cpacc:#f0363b}
.a4.cpA4.st-dusk{--cpw:#9ee6d2;--cpt:#d8c2ff;--cps:#f3d9a4;--cppre:rgba(255,255,255,.28);--cpmu:rgba(238,241,246,.66);--cpax:rgba(255,255,255,.25);--cpacc:#f3d9a4;--cpmb:rgba(243,217,164,.12);--cpmbd:rgba(243,217,164,.35);--cpmt:#f3d9a4;--cptr:rgba(255,255,255,.12);--cpok:#9ee6b4;--cpsch:#f3d9a4}
.a4.cpA4 .hd{padding-bottom:3mm}.a4.cpA4 .hd b{font-size:12.5pt}.a4.cpA4 .hd span{font-size:8pt;padding:1.4mm 4.5mm;max-width:120mm;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.a4.cpA4 .ttl{font-size:27pt;margin:4mm 0 .5mm;line-height:1.1}.a4.cpA4 .st{margin-bottom:2.5mm;font-size:8pt}
.cpA4 .cppl{display:flex;gap:2mm;justify-content:center;flex-wrap:wrap}.cpA4 .cppl span{font-size:7.2pt;padding:.9mm 3mm;border-radius:999px;border:1px solid var(--rule);color:var(--sub)}.cpA4 .cppl span.on{border-color:var(--cpacc);color:var(--fg);font-weight:700}
.cpA4 .cppg{max-width:150mm;margin:2.5mm auto 0}.cpA4 .cpbar{height:1.6mm;border-radius:2mm;background:var(--rule);overflow:hidden}.cpA4 .cpbar i{display:block;height:100%;background:var(--cpacc);border-radius:2mm}
.cpA4 .cplb{display:flex;justify-content:space-between;gap:3mm;font-size:6.6pt;color:var(--sub);margin-top:1mm}.cpA4 .cpnx{color:var(--fg);font-weight:600;text-align:center}
.cpA4 .cpasof{text-align:center;font-size:6.8pt;color:var(--sub);margin:2mm 0 0;line-height:1.45}.cpA4 .scope.cpscope{margin:1mm auto 0;font-size:6.3pt}
.cpA4 .cpsec{margin-top:3.2mm}.cpA4 .cpst{font-family:"Iowan Old Style","Palatino Linotype",Georgia,serif;font-size:12pt;margin:3.2mm 0 1.6mm;display:flex;justify-content:space-between;align-items:baseline;gap:3mm}.cpA4 .cpsec>.cpst{margin-top:0}
.cpA4 .cpst small{font-family:Inter,"Helvetica Neue",Arial,sans-serif;font-size:6pt;letter-spacing:.8px;text-transform:uppercase;color:var(--sub)}
.cpA4 .cpk{display:grid;grid-template-columns:repeat(var(--k),minmax(0,1fr));gap:2.4mm}.cpA4 .cpk .wc{padding:2.6mm;text-align:center}.cpA4 .cpk .pill{min-width:0;width:auto;font-size:6.6pt;padding:1mm 2.5mm;margin-bottom:1.5mm;white-space:nowrap}
.cpA4 .cpk .bv{font-size:18pt;font-weight:800;margin:.5mm 0;font-variant-numeric:tabular-nums}.cpA4 .cpk .bv.na{font-size:11pt;color:var(--cpmu);margin:2.5mm 0}.cpA4 .cpk .bs{font-size:6pt;color:var(--cpmu);line-height:1.35}
.cpA4 .cpphs{display:grid;grid-template-columns:repeat(var(--k),minmax(0,1fr));gap:2.4mm}.cpA4 .cpph{padding:2.4mm 2.8mm;border-radius:9px}.cpA4 .cpps{font-size:6pt;letter-spacing:.8px;text-transform:uppercase;color:var(--cpmu);font-weight:700}
.cpA4 .cpph.done .cpps{color:var(--cpok)}.cpA4 .cpph.nextp{border:1.5px solid var(--cpacc)}.cpA4 .cpph.nextp .cpps{color:var(--cpacc)}.cpA4 .cpph.rev{border-style:dashed}
.cpA4 .cppd{font-family:"Iowan Old Style","Palatino Linotype",Georgia,serif;font-size:10pt;margin:.8mm 0 .4mm}.cpA4 .cppn{font-size:6.8pt;line-height:1.35}
.cpA4 .cpg2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:3mm;margin-top:3mm;align-items:start}.cpA4 .cpg2.one{grid-template-columns:minmax(0,1fr)}.cpA4 .cpst+.cpg2,.cpA4 .cpst+.cpg1{margin-top:0}.cpA4 .cpg1{margin-top:3mm}
.cpA4 .cpbody>.cpgap,.cpA4 .cpbody>.wc{margin-top:3mm}
.cpA4 .cpc{padding:3mm;display:flex;flex-direction:column;gap:2mm;border-radius:10px}.cpA4 .cph{display:flex;gap:2.5mm;align-items:flex-start}
.cpA4 .cpth{width:13mm;height:13mm;flex:none;border-radius:2.4mm;display:grid;place-items:center;color:#fff;font-size:6.5pt;font-weight:700;letter-spacing:.6px;background-size:cover;background-position:center;-webkit-print-color-adjust:exact;print-color-adjust:exact}.cpA4 .cpth.img span{display:none}
.cpA4 .cphm{min-width:0;flex:1}.cpA4 .cptag{display:inline-block;font-size:5.6pt;letter-spacing:.6px;text-transform:uppercase;padding:.3mm 1.6mm;border-radius:999px;border:1px solid;margin-right:1.2mm;font-weight:700}
.cpA4 .cptag.fb{color:var(--cfb)}.cpA4 .cptag.ig{color:var(--cig)}.cpA4 .cptag.web{color:var(--cpw)}.cpA4 .cptag.tv{color:var(--cpt)}.cpA4 .cptag.pin{color:var(--cpmu)}
.cpA4.st-light .cptag.web,.cpA4.st-navy .cptag.web{color:#137a66}
.cpA4 .cpt{font-family:"Iowan Old Style","Palatino Linotype",Georgia,serif;font-size:9.6pt;line-height:1.2;margin-top:.8mm;overflow-wrap:anywhere}.cpA4 .cpsm{font-family:Inter,"Helvetica Neue",Arial,sans-serif;font-size:6pt;color:var(--cpmu);margin-left:2mm}
.cpA4 .cpm{font-size:6pt;color:var(--cpmu);line-height:1.4;margin-top:.6mm;overflow-wrap:anywhere}
.cpA4 .cpmr{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:1.5mm;border-top:1px solid var(--cline);padding-top:1.8mm}.cpA4 .cpmr b{display:block;font-size:11.5pt;font-weight:700;font-variant-numeric:tabular-nums}
.cpA4 .cpmr small{display:block;font-size:5.4pt;letter-spacing:.4px;text-transform:uppercase;color:var(--cpmu);line-height:1.25;margin-top:.3mm}
.cpA4 .cpcmp{font-size:6.4pt}.cpA4 .cprw{display:flex;justify-content:space-between;gap:2mm;color:var(--cpmu)}.cpA4 .cprw b{color:var(--cfg)}.cpA4 .cprw.sm{font-size:6pt;margin-top:.6mm}
.cpA4 .cphb{height:1.7mm;border-radius:1mm;background:var(--cptr);margin-top:.8mm;overflow:hidden}.cpA4 .cphb i{display:block;height:100%;border-radius:1mm;background:var(--cppre)}.cpA4 .cphb i.fb{background:var(--cfb)}.cpA4 .cphb i.ig{background:var(--cig)}
.cpA4 .cpmean{font-size:6.8pt;line-height:1.42;padding:1.8mm 2.4mm;border-radius:2.4mm;background:var(--cpmb);border:1px solid var(--cpmbd)}.cpA4 .cpmean b{color:var(--cpmt)}
.cpA4 .cpch svg{display:block;width:100%;height:auto;overflow:visible}.cpA4 .cpcap{font-size:5.8pt;color:var(--cpmu);line-height:1.4;margin:.8mm 0 0}.cpA4 .cpoff{margin:0}
.cpA4 table.cpsl{font-size:6.6pt}.cpA4 table.cpsl th{font-size:6pt;padding:1mm 1.4mm}.cpA4 table.cpsl td{padding:1mm 1.4mm;vertical-align:top;color:var(--cfg)}.cpA4 table.cpsl small{font-size:5.6pt;color:var(--cpmu)}
.cpA4 table.cpsl td:first-child{max-width:0;width:54%;overflow-wrap:anywhere}.cpA4 .cpss.live{color:var(--cpok);font-weight:700}.cpA4 .cpss.sched{color:var(--cpsch);font-weight:600}.cpA4 .cpss.wait,.cpA4 .cpss.none{color:var(--cpmu)}
.cpA4 .cpgap{font-size:6.6pt;line-height:1.45;padding:2mm 2.6mm;border-radius:2.4mm;border:1px dashed var(--rule);color:var(--sub)}.cpA4 .cpgap b{color:var(--fg)}
.cpA4 .cpc .cpgap{border-color:var(--cline);color:var(--cpmu)}.cpA4 .cpc .cpgap b{color:var(--cfg)}
.cpA4 .ft{display:flex;justify-content:space-between;gap:4mm;bottom:5mm;left:10mm;right:10mm;font-size:5.6pt;line-height:1.4}.cpA4 .ft .cpfpn{white-space:nowrap;flex:none}
@media print{.a4.cpA4 .cpth,.a4.cpA4 svg,.a4.cpA4 .wc,.a4.cpA4 .cpbar i,.a4.cpA4 .cphb i{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
`;document.head.appendChild(st)})();
