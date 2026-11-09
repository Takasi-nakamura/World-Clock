(function(){
const $=s=>document.querySelector(s);
const LS={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const STRINGS={
  ja:{app:'世界時計',palette:'背景色',paletteTitle:'背景色を選択',reset:'標準に戻す',theme:'テーマ切り替え',selectedZone:'選択中のタイムゾーン',search:'都市・地域・UTC+9 で検索',time:'時刻を指定',reference:'この時刻の基準',live:'リアルタイム',returnNow:'いまに戻す',previousDay:'前の日',nextDay:'次の日',chooseTime:'時刻を選択',hour:'時',minute:'分',hourBack:'1時間戻す',hourForward:'1時間進める',minuteBack:'1分戻す',minuteForward:'1分進める',pin:'ピン留め',unpin:'ピン留めを解除',noResults:'見つかりませんでした',remove:'削除',reorder:'カードを長押ししてドラッグすると並べ替えできます',empty:'上のプルダウンからタイムゾーンを追加してください',toggle:'時刻を指定して比較',close:'時刻比較を閉じる',morning:'朝',day:'昼',night:'夜',today:'今日',tomorrow:'明日',yesterday:'昨日',sameDay:'同じ日',base:'基準',next:'翌日',previous:'前日',daysAfter:n=>`${n}日後`,daysBefore:n=>`${n}日前`,noon:'正午',dateYear:y=>`${y}年`,compareTitle:'時刻を比較',compareHint:'都市の現地時刻を確認',closePanel:'閉じる'},
  en:{app:'World Clock',palette:'Background color',paletteTitle:'Choose a background color',reset:'Reset',theme:'Toggle theme',selectedZone:'Selected time zone',search:'Search city, region, or UTC offset',time:'Choose a time',reference:'Time based on',live:'Live',returnNow:'Return to now',previousDay:'Previous day',nextDay:'Next day',chooseTime:'Choose a time',hour:'Hour',minute:'Minute',hourBack:'Back one hour',hourForward:'Forward one hour',minuteBack:'Back one minute',minuteForward:'Forward one minute',pin:'Pin time zone',unpin:'Unpin time zone',noResults:'No results found',remove:'Remove',reorder:'Press and drag a card to reorder',empty:'Add a time zone from the menu above',toggle:'Compare a chosen time',close:'Close time comparison',morning:'Morning',day:'Day',night:'Night',today:'Today',tomorrow:'Tomorrow',yesterday:'Yesterday',sameDay:'Same day',base:'Base',next:'Next day',previous:'Previous day',daysAfter:n=>`${n} days later`,daysBefore:n=>`${n} days earlier`,noon:'Noon',dateYear:y=>String(y),compareTitle:'Compare a time',compareHint:'See each city’s local time',closePanel:'Close'}
};
const detectLanguage=()=>{for(const value of [...(navigator.languages||[]),navigator.language||'']){const code=value.toLowerCase();if(code.startsWith('ja'))return'ja';if(code.startsWith('en'))return'en'}return'en'};
let language=LS.get('wc-language')==='ja'||LS.get('wc-language')==='en'?LS.get('wc-language'):detectLanguage();
const locale=()=>language==='ja'?'ja-JP':'en-US';
const t=(key,...args)=>{const value=STRINGS[language][key];return typeof value==='function'?value(...args):(value||STRINGS.en[key]||key)};
const ICON_X='<svg viewBox="0 0 24 24"><path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>';
const ICON_GRIP='<svg class="grip" viewBox="0 0 24 24"><path d="M11 18c0 1.1-.9 2-2 2s-2-.9-2-2 .9-2 2-2 2 .9 2 2zm-2-8c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0-6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm6 4c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/></svg>';

/* ---------- タイムゾーン ---------- */
let ALL;
try{ALL=Intl.supportedValuesOf('timeZone').slice()}catch(e){
  ALL=['Pacific/Honolulu','America/Anchorage','America/Los_Angeles','America/Denver','America/Chicago','America/New_York','America/Sao_Paulo','Atlantic/Azores','Europe/London','Europe/Paris','Europe/Moscow','Africa/Cairo','Africa/Johannesburg','Asia/Dubai','Asia/Kolkata','Asia/Bangkok','Asia/Shanghai','Asia/Tokyo','Australia/Sydney','Pacific/Auckland'];
}
if(!ALL.includes('UTC'))ALL.push('UTC');
// ブラウザ間のIANA別名・収録差を吸収し、代表的な地域は必ず候補に含める
const EXTRA_ZONES=['Asia/Kolkata','Asia/Calcutta','Asia/Singapore','Asia/Dubai','Asia/Bangkok','Asia/Jakarta','Asia/Manila','Asia/Kuala_Lumpur','Asia/Dhaka','Asia/Kathmandu','Asia/Colombo','Asia/Ho_Chi_Minh','Asia/Karachi','Europe/Amsterdam','Asia/Riyadh','Asia/Tokyo','Asia/Seoul','Asia/Shanghai','Asia/Taipei','Europe/London','Europe/Paris','Europe/Berlin','Europe/Rome','Europe/Madrid','Europe/Moscow','Europe/Istanbul','America/New_York','America/Chicago','America/Denver','America/Phoenix','America/Los_Angeles','America/Toronto','America/Vancouver','America/Mexico_City','America/Sao_Paulo','Africa/Cairo','Africa/Johannesburg','Africa/Lagos','Africa/Nairobi','Australia/Perth','Australia/Sydney','Australia/Melbourne','Pacific/Auckland'];
EXTRA_ZONES.forEach(id=>{try{new Intl.DateTimeFormat('en',{timeZone:id});if(!ALL.includes(id))ALL.push(id)}catch(e){}});
const JA={Calcutta:'チェンナイ',Kolkata:'チェンナイ',Tokyo:'東京',Seoul:'ソウル',Shanghai:'上海',Hong_Kong:'香港',Taipei:'台北',Singapore:'シンガポール',Bangkok:'バンコク',Dubai:'ドバイ',Moscow:'モスクワ',London:'ロンドン',Paris:'パリ',Berlin:'ミュンヘン',Rome:'ローマ',Madrid:'マドリード',Cairo:'カイロ',Johannesburg:'ヨハネスブルグ',New_York:'ニューヨーク',Chicago:'オースティン',Denver:'デンバー',Phoenix:'フェニックス',Los_Angeles:'サンフランシスコ',Karachi:'イスラマバード',Honolulu:'ホノルル',Anchorage:'アンカレッジ',Sao_Paulo:'サンパウロ',Sydney:'シドニー',Auckland:'オークランド',Toronto:'トロント',Mexico_City:'メキシコシティ',Istanbul:'イスタンブール',Jakarta:'ジャカルタ',Manila:'マニラ',Tehran:'テヘラン',Lagos:'ラゴス',Nairobi:'ナイロビ',Vancouver:'バンクーバー',Delhi:'デリー',Mumbai:'ムンバイ',Ho_Chi_Minh:'ホーチミン',Kuala_Lumpur:'クアラルンプール',Riyadh:'リヤド',Doha:'ドーハ',Jerusalem:'エルサレム',Athens:'アテネ',Amsterdam:'アムステルダム',Stockholm:'ストックホルム',Zurich:'チューリッヒ',Brussels:'ブリュッセル',Lisbon:'リスボン',Dublin:'ダブリン',Prague:'プラハ',Warsaw:'ワルシャワ',Helsinki:'ヘルシンキ',Bangui:'バンギ',Accra:'アクラ',Casablanca:'カサブランカ',Perth:'パース',Melbourne:'メルボルン',Brisbane:'ブリスベン',Adelaide:'アデレード',Auckland:'オークランド',Fiji:'フィジー',UTC:'協定世界時'};
const COUNTRY={ 'Asia/Kolkata':['インド','India','インド標準時','ニューデリー','ムンバイ'], 'Asia/Calcutta':['インド','India','インド標準時','ニューデリー','ムンバイ'], 'Asia/Singapore':['シンガポール','Singapore'], 'Asia/Tokyo':['日本','Japan'], 'Asia/Seoul':['韓国','大韓民国','South Korea'], 'Asia/Shanghai':['中国','China'], 'Asia/Hong_Kong':['香港','Hong Kong'], 'Asia/Taipei':['台湾','Taiwan'], 'Asia/Bangkok':['タイ','Thailand'], 'Asia/Jakarta':['インドネシア','Indonesia'], 'Asia/Manila':['フィリピン','Philippines'], 'Asia/Kuala_Lumpur':['マレーシア','Malaysia'], 'Asia/Dubai':['アラブ首長国連邦','UAE','ドバイ'], 'Asia/Karachi':['パキスタン','Pakistan'], 'Asia/Dhaka':['バングラデシュ','Bangladesh'], 'Asia/Kathmandu':['ネパール','Nepal'], 'Asia/Colombo':['スリランカ','Sri Lanka'], 'Asia/Ho_Chi_Minh':['ベトナム','Vietnam'], 'Asia/Riyadh':['サウジアラビア','Saudi Arabia'], 'Asia/Jerusalem':['イスラエル','Israel'], 'Europe/London':['イギリス','英国','UK','United Kingdom'], 'Europe/Paris':['フランス','France'], 'Europe/Berlin':['ドイツ','Germany'], 'Europe/Rome':['イタリア','Italy'], 'Europe/Madrid':['スペイン','Spain'], 'Europe/Amsterdam':['オランダ','Netherlands'], 'Europe/Moscow':['ロシア','Russia'], 'Europe/Istanbul':['トルコ','Türkiye','Turkey'], 'Europe/Dublin':['アイルランド','Ireland'], 'Europe/Zurich':['スイス','Switzerland'], 'Europe/Stockholm':['スウェーデン','Sweden'], 'Europe/Athens':['ギリシャ','Greece'], 'Europe/Lisbon':['ポルトガル','Portugal'], 'America/New_York':['アメリカ','米国','USA','United States','ニューヨーク'], 'America/Los_Angeles':['アメリカ','米国','USA','United States','ロサンゼルス'], 'America/Chicago':['アメリカ','米国','USA','United States','シカゴ'], 'America/Toronto':['カナダ','Canada'], 'America/Vancouver':['カナダ','Canada','バンクーバー'], 'America/Mexico_City':['メキシコ','Mexico'], 'America/Sao_Paulo':['ブラジル','Brazil'], 'Australia/Sydney':['オーストラリア','豪州','Australia'], 'Australia/Perth':['オーストラリア','豪州','Australia'], 'Pacific/Auckland':['ニュージーランド','New Zealand'], 'Africa/Cairo':['エジプト','Egypt'], 'Africa/Johannesburg':['南アフリカ','South Africa'], 'Africa/Lagos':['ナイジェリア','Nigeria'], 'Africa/Nairobi':['ケニア','Kenya'] };
const cityOf=id=>id.split('/').pop();
const nameOf=id=>language==='ja'?(JA[cityOf(id)]||cityOf(id).replace(/_/g,' ')):cityOf(id).replace(/_/g,' ');
const countryAliases=id=>COUNTRY[id]||[];
const placeName=id=>countryAliases(id).length?nameOf(id)+' · '+countryAliases(id)[0]:nameOf(id);
const LOCAL=Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
if(!ALL.includes(LOCAL))ALL.push(LOCAL);

const fc={};
function F(id){
  return fc[id]||(fc[id]={
    t:new Intl.DateTimeFormat(locale(),{timeZone:id,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',weekday:'long',hour:'2-digit',minute:'2-digit',second:'2-digit'}),
    o:new Intl.DateTimeFormat('en-US',{timeZone:id,timeZoneName:'shortOffset'}),
    n:new Intl.DateTimeFormat(locale(),{timeZone:id,timeZoneName:'long'})});
}
const part=(ps,t)=>(ps.find(p=>p.type===t)||{}).value||'';
function offset(id,d){
  try{const v=part(F(id).o.formatToParts(d),'timeZoneName').replace('GMT','UTC');return v==='UTC'?'UTC±0':v}catch(e){return ''}
}
function longName(id){try{return part(F(id).n.formatToParts(new Date()),'timeZoneName')}catch(e){return ''}}
function read(id,d){
  const ps=F(id).t.formatToParts(d);
  const y=+part(ps,'year'),m=+part(ps,'month'),da=+part(ps,'day');
  return{hm:part(ps,'hour')+':'+part(ps,'minute'),ss:':'+part(ps,'second'),
    date:new Intl.DateTimeFormat(locale(),{timeZone:id,year:'numeric',month:'short',day:'numeric',weekday:'long'}).format(d),day:Date.UTC(y,m-1,da)/864e5};
}

/* ---------- 状態 ---------- */
const indiaZone=ALL.includes('Asia/Kolkata')?'Asia/Kolkata':ALL.includes('Asia/Calcutta')?'Asia/Calcutta':null;
// 指定された都市セットへ一度だけ移行し、その後のユーザー編集は保持する
const requestedZones=['America/New_York','America/Chicago','America/Denver','America/Phoenix','America/Los_Angeles','Asia/Taipei','Asia/Singapore','Asia/Shanghai',indiaZone,'Asia/Karachi','Europe/Berlin','Europe/Amsterdam'].filter(Boolean);
let zones=(LS.get('wc-zones')||[]).filter(z=>ALL.includes(z));
if(LS.get('wc-city-set-v1')!==true){
  zones=requestedZones.filter((z,i,a)=>ALL.includes(z)&&a.indexOf(z)===i);
  LS.set('wc-city-set-v1',true);
}
if(!zones.length)zones=requestedZones.filter(z=>ALL.includes(z));
let selected=LS.get('wc-sel');if(!zones.includes(selected))selected=zones[0];
let base=LS.get('wc-base');if(!ALL.includes(base))base=ALL.includes('Asia/Tokyo')?'Asia/Tokyo':LOCAL;
let inst=LS.get("wc-instant");if(!Number.isFinite(inst))inst=null; /* null=リアルタイム / 数値=指定した瞬間(ms) */
// Hourora APIを基準時計に使用。通信失敗時は端末時計へ自動フォールバック
let apiClockOffset=0,apiClockAt=0,apiClockBusy=false;
const getNow=()=>inst==null
  ?new Date(Date.now()+(apiClockAt&&Date.now()-apiClockAt<600000?apiClockOffset:0))
  :new Date(inst);
async function syncApiClock(){
  if(apiClockBusy||!navigator.onLine)return;
  apiClockBusy=true;
  const started=Date.now();
  try{
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),8000);
    let response;
    try{
      response=await fetch('https://hourora.app/api/v1/time?tz=UTC',{cache:'no-store',signal:controller.signal});
    }finally{clearTimeout(timeout)}
    if(!response.ok)throw new Error('Time API: '+response.status);
    const data=await response.json();
    if(!Number.isFinite(data.unixMs))throw new Error('Invalid time response');
    const received=Date.now();
    apiClockOffset=data.unixMs-(started+received)/2;
    apiClockAt=received;
    refresh();
  }catch(error){
    console.warn('Time API unavailable; using device clock.',error);
  }finally{apiClockBusy=false}
}
const save=()=>{LS.set('wc-zones',zones);LS.set('wc-sel',selected);LS.set('wc-base',base);LS.set('wc-instant',inst)};
const list=$('#list');

/* ---------- カード背景色 ---------- */
const cardColors=[
  ['チェリー','#b71c1c'],['ルビー','#c2185b'],['ベリー','#ad1457'],['パープル','#7b1fa2'],
  ['インディゴ','#512da8'],['ブルー','#283593'],['コバルト','#1565c0'],['スカイ','#0277bd'],
  ['ターコイズ','#00838f'],['ティール','#00695c'],['グリーン','#2e7d32'],['オリーブ','#558b2f'],
  ['アンバー','#9a6700'],['オレンジ','#e65100'],['テラコッタ','#bf360c'],['ココア','#6d4c41'],
  ['スレート','#455a64'],['グラファイト','#30343b']
];
let cardColor=LS.get('wc-app-background')||LS.get('wc-card-color');
if(!/^#[0-9a-f]{6}$/i.test(cardColor||''))cardColor=null;
const paletteToggle=$('#paletteToggle'),palettePanel=$('#palettePanel'),paletteGrid=$('#paletteGrid'),paletteReset=$('#paletteReset');
function applyAppBackground(){
  const root=document.documentElement;
  if(!cardColor){root.style.removeProperty('--app-background');root.style.removeProperty('--app-foreground');return}
  const hex=cardColor.slice(1),rgb=[0,2,4].map(i=>parseInt(hex.slice(i,i+2),16)/255);
  const luminance=rgb.map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
  const whiteContrast=1.05/(luminance+.05),darkContrast=(luminance+.05)/.05;
  root.style.setProperty('--app-background',cardColor);
  root.style.setProperty('--app-foreground',whiteContrast>=darkContrast?'#ffffff':'#111318');
}
applyAppBackground();
function renderPalette(){
  paletteGrid.innerHTML='';
  cardColors.forEach(([name,color])=>{
    const button=document.createElement('button');button.type='button';button.className='palette-swatch';
    const englishColors=['Cherry','Ruby','Berry','Purple','Indigo','Blue','Cobalt','Sky','Turquoise','Teal','Green','Olive','Amber','Orange','Terracotta','Cocoa','Slate','Graphite'];const label=language==='ja'?name:englishColors[cardColors.findIndex(item=>item[1]===color)];button.style.setProperty('--swatch',color);button.title=label;button.setAttribute('aria-label',label);button.setAttribute('aria-pressed',String(cardColor===color));
    button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>';
    paletteGrid.appendChild(button);
  });
  paletteReset.setAttribute('aria-pressed',String(!cardColor));
  paletteReset.classList.toggle('active',!cardColor);
}
function setCardColor(color){
  cardColor=color;LS.set('wc-app-background',color);LS.set('wc-card-color',null);applyAppBackground();renderPalette();
  updateThemeMeta();
}
renderPalette();
paletteToggle.addEventListener('click',()=>{
  const open=!palettePanel.classList.contains('open');palettePanel.classList.toggle('open',open);
  palettePanel.setAttribute('aria-hidden',String(!open));paletteToggle.setAttribute('aria-expanded',String(open));
});
paletteGrid.addEventListener('click',e=>{
  const swatch=e.target.closest('.palette-swatch');if(!swatch)return;
  setCardColor(swatch.style.getPropertyValue('--swatch'));palettePanel.classList.remove('open');palettePanel.setAttribute('aria-hidden','true');paletteToggle.setAttribute('aria-expanded','false');
});
$('#paletteReset').addEventListener('click',()=>setCardColor(null));
document.addEventListener('pointerdown',e=>{
  if(!e.target.closest('.palette-wrap')){palettePanel.classList.remove('open');palettePanel.setAttribute('aria-hidden','true');paletteToggle.setAttribute('aria-expanded','false')}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&palettePanel.classList.contains('open')){palettePanel.classList.remove('open');palettePanel.setAttribute('aria-hidden','true');paletteToggle.setAttribute('aria-expanded','false');paletteToggle.focus()}});

/* ---------- カード ---------- */
function makeCard(id){
  const el=document.createElement('div');
  el.className='card';el.dataset.id=id;
  el.innerHTML=`<div class="top"><div class="ttl"><h2></h2><p></p></div><span class="chip"></span><button class="rm" aria-label="${t('remove')}">${ICON_X}</button></div>
  <div class="time"><span class="hm"></span><span class="ss"></span></div>
  <div class="bot"><span class="date"></span><span class="phase-label" aria-hidden="true"></span><span class="rel"></span><span class="grip-wrap" aria-hidden="true">${ICON_GRIP}</span></div>`;
  el.querySelector('h2').textContent=nameOf(id);
  el.querySelector('p').textContent=id+(longName(id)?(language==='ja'?' ・ ':' · ')+longName(id):'');
  return el;
}
function updateCard(el,now,lday){
  const id=el.dataset.id,r=read(id,now);
  const localHour=wall(id,now).h;
  const phase=localHour>=5&&localHour<11?'morning':localHour>=11&&localHour<17?'day':'night';
  el.dataset.phase=phase;
  const q=s=>el.querySelector(s);
  const phaseUI={
    morning:{label:t('morning'),icon:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18h18M5 14a7 7 0 0 1 14 0M12 2v3M4.93 4.93l2.12 2.12M19.07 4.93l-2.12 2.12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>'},
    day:{label:t('day'),icon:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>'},
    night:{label:t('night'),icon:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 15.2A8.5 8.5 0 0 1 8.8 3.8 8.5 8.5 0 1 0 20.2 15.2Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="m17 3 .6 1.4L19 5l-1.4.6L17 7l-.6-1.4L15 5l1.4-.6L17 3Z" fill="currentColor"/></svg>'}
  }[phase];
  q('.phase-label').innerHTML=phaseUI.icon+'<span>'+phaseUI.label+'</span>';
  q('.phase-label').setAttribute('aria-label',phaseUI.label);
  if(q('.hm').textContent!==r.hm)q('.hm').textContent=r.hm;
  const ss=inst==null?r.ss:'';if(q('.ss').textContent!==ss)q('.ss').textContent=ss;
  if(q('.date').textContent!==r.date)q('.date').textContent=r.date;
  const diff=r.day-lday;
  const rl=inst==null?(diff===0?t('today'):diff===1?t('tomorrow'):diff===-1?t('yesterday'):diff>0?t('daysAfter',diff):t('daysBefore',-diff))
    :(id===base?t('base'):diff===0?t('sameDay'):diff===1?t('next'):diff===-1?t('previous'):diff>0?t('daysAfter',diff):t('daysBefore',-diff));
  if(q('.rel').textContent!==rl)q('.rel').textContent=rl;
  const o=offset(id,now);if(q('.chip').textContent!==o)q('.chip').textContent=o;
}
function refresh(){
  const d=getNow(),lday=read(inst==null?LOCAL:base,d).day;
  list.querySelectorAll('.card').forEach(c=>updateCard(c,d,lday));
  syncTP(d);
}
function tick(){refresh();setTimeout(tick,1000-Date.now()%1000+4)}
function mark(){
  list.querySelectorAll('.card').forEach(c=>c.classList.toggle('sel',c.dataset.id===selected));
  $('#pdv').textContent=`${nameOf(selected)}  (${selected})`;
}
function render(){
  list.innerHTML='';zones.forEach(z=>list.appendChild(makeCard(z)));mark();
  if(!zones.length)list.innerHTML=`<div class="none">${t('empty')}</div>`;
  refresh();
}

/* FLIP: DOM変更を「ぬるっ」と補間 */
function flip(fn,skip){
  const before=new Map([...list.children].map(c=>[c,c.getBoundingClientRect().top]));
  fn();
  const kids=[...list.children];
  kids.forEach(c=>{if(c===skip)return;c.style.transition='none';c.style.transform=''});
  const moves=[];
  kids.forEach(c=>{if(c===skip||!before.has(c))return;const d=before.get(c)-c.getBoundingClientRect().top;if(d)moves.push([c,d])});
  moves.forEach(([c,d])=>{c.style.transform=`translateY(${d}px)`});
  void list.offsetHeight;
  kids.forEach(c=>{if(c===skip)return;c.style.transition='';c.style.transform=''});
}
function addZone(id){
  selected=id;
  if(zones.includes(id)){
    mark();const el=list.querySelector(`[data-id="${CSS.escape(id)}"]`);
    if(el){el.scrollIntoView({behavior:'smooth',block:'center'});}
  }else{
    zones.unshift(id);
    const empty=list.querySelector('.none');if(empty)empty.remove();
    flip(()=>{const c=makeCard(id);c.classList.add('enter');list.prepend(c);
      refresh()});
    mark();window.scrollTo({top:0,behavior:'smooth'});
  }
  save();
}
function removeZone(el){
  const id=el.dataset.id;zones=zones.filter(z=>z!==id);
  if(selected===id)selected=zones[0]||LOCAL;
  el.classList.add('leaving');
  setTimeout(()=>{flip(()=>el.remove());mark();
    if(!zones.length)list.innerHTML=`<div class="none">${t('empty')}</div>`;save()},230);
}
list.addEventListener('click',e=>{
  const rm=e.target.closest('.rm');if(rm){removeZone(rm.closest('.card'));return}
  const c=e.target.closest('.card');if(c&&!justDragged){selected=c.dataset.id;mark();save()}
});

/* ---------- ドラッグ並べ替え ---------- */
let drag=null,justDragged=false;
list.addEventListener('contextmenu',e=>e.preventDefault());
list.addEventListener('pointerdown',e=>{
  const el=e.target.closest('.card');
  if(!el||e.target.closest('.rm')||(e.pointerType==='mouse'&&e.button!==0))return;
  drag={el,pid:e.pointerId,sx:e.clientX,sy:e.clientY,y:e.clientY,active:false,touch:e.pointerType!=='mouse',off:0,raf:0};
  if(drag.touch)drag.timer=setTimeout(activate,320);
});
window.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.pid)return;
  drag.y=e.clientY;
  if(!drag.active){
    if(Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>(drag.touch?8:4)){
      if(drag.touch){clearTimeout(drag.timer);drag=null}else activate();
    }
  }
});
window.addEventListener('touchmove',e=>{if(drag&&drag.active)e.preventDefault()},{passive:false});
['pointerup','pointercancel'].forEach(t=>window.addEventListener(t,e=>{
  if(!drag||e.pointerId!==drag.pid)return;
  clearTimeout(drag.timer);
  if(drag.active){
    const el=drag.el;cancelAnimationFrame(drag.raf);
    el.classList.remove('dragging');el.style.transform='';
    zones=[...list.querySelectorAll('.card')].map(c=>c.dataset.id);save();
    justDragged=true;setTimeout(()=>justDragged=false,50);
  }
  drag=null;
}));
function activate(){
  if(!drag)return;
  const el=drag.el;drag.active=true;
  drag.off=drag.y-el.getBoundingClientRect().top;
  el.classList.add('dragging');
  el.style.transform='scale(1.03)';
  if(navigator.vibrate)try{navigator.vibrate(12)}catch(e){}
  const loop=()=>{
    if(!drag||!drag.active)return;
    const y=drag.y,h=innerHeight;
    if(y<170)scrollBy(0,-Math.min(18,(170-y)/6));
    else if(y>h-90)scrollBy(0,Math.min(18,(y-(h-90))/4));
    place();drag.raf=requestAnimationFrame(loop);
  };
  loop();
}
function place(){
  const el=drag.el,lt=list.getBoundingClientRect().top;
  const want=drag.y-drag.off-lt;
  const center=want+el.offsetHeight/2;
  const cards=[...list.querySelectorAll('.card')];
  const others=cards.filter(c=>c!==el);
  const idx=others.filter(c=>c.offsetTop+c.offsetHeight/2<center).length;
  if(idx!==cards.indexOf(el)){
    flip(()=>{others[idx]?list.insertBefore(el,others[idx]):list.appendChild(el)},el);
  }
  el.style.transform=`translateY(${want-el.offsetTop}px) scale(1.03)`;
}

/* ---------- プルダウン(共通) ---------- */
let built=null;
// ピン留めは全タイムゾーン選択プルダウンで共有し、端末内に保存
let pinnedZones=(LS.get('wc-pinned-zones')||[]).filter((id,i,a)=>ALL.includes(id)&&a.indexOf(id)===i);
function savePinned(){LS.set('wc-pinned-zones',pinnedZones)}
function build(){
  const now=new Date();
  built=ALL.map(id=>{const off=offset(id,now);
    return{id,off,key:(id+' '+nameOf(id)+' '+placeName(id)+' '+countryAliases(id).join(' ')+' '+off+' '+off.replace('UTC','GMT')+' '+id.replace(/[_/]/g,' ')).toLowerCase()}})
    .sort((a,b)=>{const n=s=>{const m=s.match(/([+-])(\d+)(?::(\d+))?/);return m?(m[1]==='-'?-1:1)*(+m[2]*60+(+m[3]||0)):0};return n(a.off)-n(b.off)||a.id.localeCompare(b.id)});
}
function picker(c){
  const btn=$(c.btn),panel=$(c.panel),opts=$(c.opts),q=$(c.q),wrap=btn.closest('.pd-wrap');
  function fill(){
    const s=q.value.trim().toLowerCase();
    const rows=built.filter(b=>!s||b.key.includes(s)).sort((a,b)=>{const ai=pinnedZones.indexOf(a.id),bi=pinnedZones.indexOf(b.id);if(ai>=0&&bi>=0)return ai-bi;if(ai>=0)return -1;if(bi>=0)return 1;return 0});
    opts.innerHTML='';
    if(!rows.length){opts.innerHTML=`<div class="empty">${t('noResults')}</div>`;return}
    const frag=document.createDocumentFragment();
    rows.forEach(b=>{
      const o=document.createElement('div');o.className='opt'+(c.isOn(b.id)?' on':'');o.setAttribute('role','option');o.tabIndex=0;o.dataset.id=b.id;
      o.innerHTML=`<span class="t"><b></b><span></span></span><span class="o"></span><button type="button" class="pin-btn" aria-label="${t('pin')}"></button>`;
      const pin=o.querySelector('.pin-btn');
      const pinned=pinnedZones.includes(b.id);
      pin.classList.toggle('pinned',pinned);pin.setAttribute('aria-pressed',String(pinned));
      pin.setAttribute('aria-label',pinned?t('unpin'):t('pin'));pin.textContent=pinned?'★':'☆';
      o.querySelector('b').textContent=placeName(b.id);
      o.querySelector('.t span').textContent=b.id;
      o.querySelector('.o').textContent=b.off;
      frag.appendChild(o);
    });
    opts.appendChild(frag);
  }
  function open(){
    if(!built)build();q.value='';fill();
    panel.classList.add('open');btn.setAttribute('aria-expanded','true');
    if(c.center){const on=opts.querySelector('.on');if(on)opts.scrollTop=on.offsetTop-opts.offsetTop-opts.clientHeight/2+28}
    setTimeout(()=>{if(!matchMedia('(pointer:coarse)').matches)q.focus()},50);
  }
  function close(){panel.classList.remove('open');btn.setAttribute('aria-expanded','false');q.blur()}
  btn.addEventListener('click',()=>panel.classList.contains('open')?close():open());
  q.addEventListener('input',fill);
  opts.addEventListener('keydown',e=>{if(e.target.closest('.pin-btn'))return;if(e.key!=='Enter'&&e.key!==' ')return;const o=e.target.closest('.opt');if(!o)return;e.preventDefault();c.onPick(o.dataset.id);close()});
  opts.addEventListener('click',e=>{const pin=e.target.closest('.pin-btn');if(pin){e.stopPropagation();const o=pin.closest('.opt'),id=o&&o.dataset.id;if(!id)return;const i=pinnedZones.indexOf(id);if(i>=0)pinnedZones.splice(i,1);else pinnedZones.push(id);savePinned();fill();return}const o=e.target.closest('.opt');if(!o)return;c.onPick(o.dataset.id);close()});
  document.addEventListener('pointerdown',e=>{if(panel.classList.contains('open')&&e.target.closest('.pd-wrap')!==wrap)close()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
}
picker({btn:'#pd',panel:'#panel',opts:'#opts',q:'#q',isOn:id=>zones.includes(id),onPick:addZone});
picker({btn:'#pd2',panel:'#panel2',opts:'#opts2',q:'#q2',center:true,isOn:id=>id===base,onPick:id=>{
  base=id;save();refresh(); /* 指定中なら「瞬間」はそのまま、基準の壁時計だけ切り替わる */
}});

/* ---------- 時刻指定 ---------- */
const WD='日月火水木金土';
const tp=$('#tp'),hourInput=$('#hourInput'),minuteInput=$('#minuteInput'),liveBtn=$('#live'),presets=$('#presets'),timeToggle=$('#timeToggle');
function wall(id,d){
  const ps=F(id).t.formatToParts(d);
  return{y:+part(ps,'year'),mo:+part(ps,'month'),d:+part(ps,'day'),h:+part(ps,'hour')%24,mi:+part(ps,'minute'),s:+part(ps,'second')};
}
/* あるタイムゾーンの「壁時計の時刻」から正しい瞬間(ms)を求める(夏時間対応) */
function offsetAt(id,d){
  const value=part(F(id).o.formatToParts(d),'timeZoneName').replace(/^GMT/,'');
  if(!value)return 0;
  const m=value.match(/^([+-])(\d{1,2})(?::?(\d{2}))?$/);
  return m?(m[1]==='-'?-1:1)*(+m[2]*60+(+m[3]||0))*60000:0;
}
/* DSTの通常時刻・重複時刻・存在しない時刻を判定して瞬間へ変換 */
function toInstant(id,y,mo,d,h,mi){
  const target=Date.UTC(y,mo-1,d,h,mi),offsets=new Set();
  for(let hours=-36;hours<=36;hours+=3)offsets.add(offsetAt(id,new Date(target+hours*3600000)));
  const candidates=[...offsets].map(off=>target-off).map(t=>{
    const w=wall(id,new Date(t));
    return{t,local:Date.UTC(w.y,w.mo-1,w.d,w.h,w.mi,w.s)};
  });
  // 秋の重複時間は先に現れる方を採用
  const exact=candidates.filter(x=>x.local===target);
  if(exact.length)return Math.min(...exact.map(x=>x.t));
  // 春の欠落時間は同じ分を保って次に有効な時刻へ進める
  const after=candidates.filter(x=>x.local>target).sort((a,b)=>a.local-b.local||a.t-b.t);
  if(after.length)return after[0].t;
  // Intlの実装差に備えた最終フォールバック
  let t=target;
  for(let i=0;i<4;i++){
    const w=wall(id,new Date(t));
    t-=Date.UTC(w.y,w.mo-1,w.d,w.h,w.mi,w.s)-target;
  }
  return t;
}
function setFixed(o){
  const w=wall(base,inst==null?getNow():new Date(inst));
  const day=new Date(Date.UTC(w.y,w.mo-1,w.d+(o.dd||0)));
  inst=toInstant(base,day.getUTCFullYear(),day.getUTCMonth()+1,day.getUTCDate(),o.h==null?w.h:o.h,o.mi==null?w.mi:o.mi);
  LS.set("wc-instant",inst);
  refresh();
}
function commitTimeInput(input,field){
  const max=field==='h'?23:59;
  if(input.value==='')return;
  const value=Math.max(0,Math.min(max,Math.trunc(Number(input.value))));
  input.value=String(value).padStart(2,'0');
  const current=wall(base,inst==null?getNow():new Date(inst));
  setFixed(field==='h'?{h:value,mi:current.mi}:{h:current.h,mi:value});
}
[hourInput,minuteInput].forEach((input,i)=>{
  const field=i===0?'h':'mi';
  input.addEventListener('change',()=>commitTimeInput(input,field));
  input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();commitTimeInput(input,field);input.blur()}});
});
tp.addEventListener('click',e=>{
  const button=e.target.closest('[data-time][data-step]');if(!button)return;
  const current=wall(base,inst==null?getNow():new Date(inst));
  const field=button.dataset.time,step=Number(button.dataset.step);
  const amount=field==='hour'?step*60:step,total=(current.h*60+current.mi+amount+1440)%1440;
  const day=current.h*60+current.mi+amount<0?-1:current.h*60+current.mi+amount>=1440?1:0;
  setFixed({dd:day,h:Math.floor(total/60),mi:total%60});
});timeToggle.addEventListener('click',()=>{
  const open=!tp.classList.contains('open');
  tp.classList.toggle('open',open);
  timeToggle.setAttribute('aria-expanded',String(open));
  document.body.classList.toggle('time-open',open);
  $('#toggleLabel').textContent=open?t('close'):t('toggle');
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&tp.classList.contains('open')){
  tp.classList.remove('open');timeToggle.setAttribute('aria-expanded','false');
  document.body.classList.remove('time-open');$('#toggleLabel').textContent=t('toggle');
}});
document.addEventListener('pointerdown',e=>{
  if(tp.classList.contains('open')&&!tp.contains(e.target)&&!timeToggle.contains(e.target)){
    tp.classList.remove('open');timeToggle.setAttribute('aria-expanded','false');
    document.body.classList.remove('time-open');$('#toggleLabel').textContent=t('toggle');
  }
});
[6,9,12,15,18,21].forEach(h=>{
  const b=document.createElement('button');b.className='pre';b.textContent=h+':00';b.dataset.h=h;presets.appendChild(b);
});
presets.addEventListener('click',e=>{const b=e.target.closest('.pre');if(b)setFixed({h:+b.dataset.h,mi:0})});
$('#dprev').addEventListener('click',()=>setFixed({dd:-1}));
$('#dnext').addEventListener('click',()=>setFixed({dd:1}));
liveBtn.addEventListener('click',()=>{inst=null;LS.set("wc-instant",null);refresh()});
function setText(el,t){if(el.textContent!==t)el.textContent=t}
function syncTP(d){
  const w=wall(base,d),fixed=inst!=null;
  tp.classList.toggle('fixed',fixed);
  liveBtn.classList.toggle('on',!fixed);
  setText(liveBtn,fixed?t('returnNow'):t('live'));
  setText($('#pd2v'),nameOf(base)+'  '+offset(base,d));
  if(document.activeElement!==hourInput)hourInput.value=String(w.h).padStart(2,'0');
  if(document.activeElement!==minuteInput)minuteInput.value=String(w.mi).padStart(2,'0');
  const wd=new Date(Date.UTC(w.y,w.mo-1,w.d)).getUTCDay();
  setText($('#dl'),new Intl.DateTimeFormat(locale(),{timeZone:base,month:'short',day:'numeric',weekday:'short'}).format(d));
  const todayWall=wall(base,new Date()),dd=Math.round((Date.UTC(w.y,w.mo-1,w.d)-Date.UTC(todayWall.y,todayWall.mo-1,todayWall.d))/864e5);
  setText($('#dls'),dd===0?t('today'):dd===1?t('tomorrow'):dd===-1?t('yesterday'):t('dateYear',w.y));
  presets.querySelectorAll('.pre').forEach(b=>b.classList.toggle('on',fixed&&w.mi===0&&w.h===+b.dataset.h));
}

/* ---------- 朝・昼・夜の背景 ---------- */
const root=document.documentElement;
const th=LS.get('wc-theme');if(th)root.dataset.theme=th;
function updateThemeMeta(){
  const dark=root.dataset.theme?root.dataset.theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches;
  document.querySelector('meta[name="theme-color"]').content=cardColor|| (dark?'#111318':'#f5f6fa');
}
const systemTheme=matchMedia('(prefers-color-scheme: dark)');
if(systemTheme.addEventListener)systemTheme.addEventListener('change',()=>{if(!root.dataset.theme)updateThemeMeta()});
else if(systemTheme.addListener)systemTheme.addListener(()=>{if(!root.dataset.theme)updateThemeMeta()});
function applyLanguage(){
  $('#language').value=language;root.lang=language==='ja'?'ja':'en';document.title=t('app');
  $('.h1').textContent=t('app');$('#paletteToggle').setAttribute('aria-label',t('palette'));$('#palettePanel').setAttribute('aria-label',t('palette'));$('#paletteGrid').setAttribute('aria-label',language==='ja'?'色の候補':'Color options');document.querySelector('.language-wrap').setAttribute('aria-label',language==='ja'?'表示言語':'Display language');$('#language').setAttribute('aria-label',language==='ja'?'表示言語':'Display language');
  $('.palette-heading b').textContent=t('paletteTitle');$('#paletteReset').textContent=t('reset');$('#theme').setAttribute('aria-label',t('theme'));$('#tpTitle').textContent=t('compareTitle');$('#tpSubtitle').textContent=t('compareHint');$('#tpClose').setAttribute('aria-label',t('closePanel'));
  $('#pd .lbl small').textContent=t('selectedZone');$('#q').placeholder=t('search');$('#tp').setAttribute('aria-label',t('time'));
  $('#pd2 .lbl small').textContent=t('reference');$('#q2').placeholder=t('search');$('#live').textContent=inst==null?t('live'):t('returnNow');
  $('#dprev').setAttribute('aria-label',t('previousDay'));$('#dnext').setAttribute('aria-label',t('nextDay'));$('.time-chooser').setAttribute('aria-label',t('chooseTime'));
  $('#hourInput').setAttribute('aria-label',t('hour'));$('#minuteInput').setAttribute('aria-label',t('minute'));
  document.querySelector('[data-time="hour"][data-step="-1"]').setAttribute('aria-label',t('hourBack'));document.querySelector('[data-time="hour"][data-step="1"]').setAttribute('aria-label',t('hourForward'));
  document.querySelector('[data-time="minute"][data-step="-1"]').setAttribute('aria-label',t('minuteBack'));document.querySelector('[data-time="minute"][data-step="1"]').setAttribute('aria-label',t('minuteForward'));
  document.querySelector('label[for="hourInput"]').textContent=t('hour');document.querySelector('label[for="minuteInput"]').textContent=t('minute');
  $('#toggleLabel').textContent=tp.classList.contains('open')?t('close'):t('toggle');$('.hint').textContent=t('reorder');
  document.querySelectorAll('.panel.open').forEach(p=>{p.classList.remove('open');p.previousElementSibling?.setAttribute('aria-expanded','false')});
  Object.keys(fc).forEach(k=>delete fc[k]);built=null;renderPalette();render();
}
$('#tpClose').addEventListener('click',()=>{if(tp.classList.contains('open'))timeToggle.click()});
$('#language').addEventListener('change',e=>{language=e.target.value==='ja'?'ja':'en';LS.set('wc-language',language);applyLanguage()});
$('#theme').addEventListener('click',()=>{
  const cur=root.dataset.theme||(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark');
  const next=cur==='dark'?'light':'dark';root.dataset.theme=next;LS.set('wc-theme',next);updateThemeMeta();
});

applyLanguage();updateThemeMeta();tick();
syncApiClock();
setInterval(syncApiClock,300000);
window.addEventListener('online',syncApiClock);
requestAnimationFrame(()=>{refresh()});
})();

/* 強制アップデート: SWスクリプト自体もバージョン付きURLで取得 */
if ("serviceWorker" in navigator) {
  let refreshing = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (refreshing) return;
    refreshing = true;
    window.location.reload();
  });
  window.addEventListener("load", async () => {
    try {
      const registration = await navigator.serviceWorker.register("./sw.js?v=24", {
        scope: "./",
        updateViaCache: "none"
      });
      await registration.update();
    } catch (error) {
      console.error("Service worker update failed:", error);
    }
  });
}
