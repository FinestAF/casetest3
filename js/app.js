const CL_KEY = "caseLeagueWorldCup2026V4";

const FLAGS = {
  England:"🏴", France:"🇫🇷", Argentina:"🇦🇷", Brazil:"🇧🇷", Portugal:"🇵🇹",
  Germany:"🇩🇪", Spain:"🇪🇸", Morocco:"🇲🇦", Ghana:"🇬🇭", Scotland:"🏴",
  Nigeria:"🇳🇬", USA:"🇺🇸", Mexico:"🇲🇽", Canada:"🇨🇦", Japan:"🇯🇵",
  Netherlands:"🇳🇱", Croatia:"🇭🇷", Senegal:"🇸🇳", Uruguay:"🇺🇾", Italy:"🇮🇹"
};

const PLAYER_POOL = [
  {n:"K. Mbappe", c:"France", p:"ST", r:"diamond", a:96,d:42,e:90,f:98},
  {n:"L. Messi", c:"Argentina", p:"RW", r:"diamond", a:94,d:38,e:99,f:100},
  {n:"J. Bellingham", c:"England", p:"CM", r:"gold", a:88,d:82,e:84,f:87},
  {n:"V. Junior", c:"Brazil", p:"LW", r:"gold", a:91,d:36,e:76,f:96},
  {n:"B. Saka", c:"England", p:"RW", r:"gold", a:87,d:60,e:79,f:89},
  {n:"P. Foden", c:"England", p:"AM", r:"gold", a:86,d:55,e:78,f:91},
  {n:"J. Musiala", c:"Germany", p:"AM", r:"gold", a:86,d:50,e:75,f:94},
  {n:"R. Leao", c:"Portugal", p:"LW", r:"silver", a:83,d:36,e:70,f:90},
  {n:"A. Hakimi", c:"Morocco", p:"RB", r:"silver", a:74,d:84,e:81,f:82},
  {n:"M. Kudus", c:"Ghana", p:"AM", r:"silver", a:81,d:58,e:69,f:86},
  {n:"C. Pulisic", c:"USA", p:"LW", r:"silver", a:80,d:48,e:76,f:84},
  {n:"S. Gimenez", c:"Mexico", p:"ST", r:"silver", a:80,d:42,e:70,f:74},
  {n:"A. Davies", c:"Canada", p:"LB", r:"silver", a:78,d:82,e:77,f:88},
  {n:"D. Maeda", c:"Japan", p:"FW", r:"common", a:73,d:62,e:69,f:75},
  {n:"T. Koopmeiners", c:"Netherlands", p:"CM", r:"common", a:71,d:72,e:75,f:70},
  {n:"J. David", c:"Canada", p:"ST", r:"common", a:76,d:35,e:70,f:73},
  {n:"S. McTominay", c:"Scotland", p:"CM", r:"common", a:72,d:78,e:75,f:68},
  {n:"T. Awoniyi", c:"Nigeria", p:"ST", r:"common", a:74,d:45,e:68,f:66},
  {n:"Y. En Nesyri", c:"Morocco", p:"ST", r:"common", a:75,d:46,e:75,f:68},
  {n:"F. Valverde", c:"Uruguay", p:"CM", r:"gold", a:84,d:84,e:85,f:83}
];

const TACTICS = {
  balanced:{label:"Balanced", atk:1, def:1, flair:1, risk:1, desc:"Stable shape, good for unknown opponents."},
  counter:{label:"Counter Attack", atk:1.08, def:.96, flair:1.16, risk:1.08, desc:"Lower control, faster breaks, high drama."},
  shoot:{label:"Shoot On Sight", atk:1.14, def:.90, flair:1.20, risk:1.18, desc:"More shots, more chaos, more turnovers."},
  deep:{label:"Deep Defence", atk:.82, def:1.22, flair:.92, risk:.82, desc:"Blocks space, lowers attacking output."},
  possession:{label:"Possession", atk:.98, def:1.05, flair:.94, risk:.86, desc:"Controls tempo, reduces wild moments."},
  attack:{label:"All Out Attack", atk:1.25, def:.76, flair:1.18, risk:1.28, desc:"Chase goals and accept danger."},
  bus:{label:"Park The Bus", atk:.68, def:1.36, flair:.82, risk:.72, desc:"Maximum survival mode."}
};

const RARITY_VALUE = {common:[18,55], silver:[80,260], gold:[450,1700], diamond:[3500,16000]};
const RARITY_ORDER = {common:1, silver:2, gold:3, diamond:4};

function uid(){ return "cl_" + Math.random().toString(16).slice(2) + Date.now().toString(16); }
function rand(min,max){ return Math.floor(Math.random()*(max-min+1))+min; }
function pick(arr){ return arr[Math.floor(Math.random()*arr.length)]; }
function clamp(n,min,max){ return Math.max(min, Math.min(max,n)); }
function money(n){ return Number(n||0).toLocaleString("en-GB"); }

function defaultState(){
  return {
    username:"",
    flag:"🇬🇧",
    lld:500,
    standardStarter:3,
    standardPacks:0,
    rarePacks:0,
    inventory:[],
    listings:[],
    quick:{points:0,w:0,d:0,l:0,gf:0,ga:0,streak:0},
    settings:{defaultTactic:"balanced"},
    normal:null,
    activity:[]
  };
}
function state(){
  let s;
  try{s = JSON.parse(localStorage.getItem(CL_KEY));}catch(e){}
  if(!s){ s = defaultState(); save(s); }
  if(!s.inventory) s.inventory=[];
  if(!s.listings) s.listings=[];
  if(!s.quick) s.quick={points:0,w:0,d:0,l:0,gf:0,ga:0,streak:0};
  if(!s.settings) s.settings={defaultTactic:"balanced"};
  if(!s.activity) s.activity=[];
  return s;
}
function save(s){ localStorage.setItem(CL_KEY, JSON.stringify(s)); }
function resetGame(){ localStorage.removeItem(CL_KEY); location.href="index.html"; }
function requireLogin(){
  const s = state();
  if(!s.username && !location.pathname.endsWith("index.html")) location.href="index.html";
}
function toast(msg){
  let box = document.querySelector(".toastbox");
  if(!box){ box=document.createElement("div"); box.className="toastbox"; document.body.appendChild(box); }
  const t=document.createElement("div"); t.className="toast"; t.textContent=msg; box.appendChild(t);
  setTimeout(()=>{t.style.opacity="0";t.style.transform="translateY(8px)";},2600);
  setTimeout(()=>t.remove(),3200);
}
function pageName(){
  let p = location.pathname.split("/").pop() || "index.html";
  return p.replace(".html","");
}
function renderNav(active){
  const s=state();
  const links = [
    ["hub","Hub"],["store","Store"],["open","Open"],["inventory","Inventory"],["quickplay","Quick Play"],
    ["normal","Normal Play"],["marketplace","Market"],["profile","Search"],["settings","Settings"],["odds","Odds"]
  ];
  return `
  <nav class="nav">
    <a class="brand" href="hub.html">
      <div class="brandmark">CL</div>
      <div><h1>Case League</h1><span>World Cup 2026 Promo Game</span></div>
    </a>
    <div class="navlinks">
      ${links.map(([id,label])=>`<a class="${active===id?"active":""}" href="${id}.html">${label}</a>`).join("")}
    </div>
    <div class="wallet">
      <div class="chip">${s.flag} <strong>${escapeHtml(s.username||"Guest")}</strong></div>
      <div class="chip">◈ <strong>${money(s.lld)}</strong> LLD</div>
      <div class="chip">Std <strong>${s.standardStarter+s.standardPacks}</strong></div>
      <div class="chip">Rare <strong>${s.rarePacks}</strong></div>
    </div>
  </nav>`;
}
function boot(active){
  requireLogin();
  const app=document.getElementById("app");
  if(app) app.insertAdjacentHTML("afterbegin", renderNav(active||pageName()));
}
function escapeHtml(str){
  return String(str).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]));
}
function rarityClass(r){ return ["common","silver","gold","diamond"].includes(r)?r:"common"; }
function rarityBadge(r){ return `<span class="badge">${escapeHtml(r)}</span>`; }
function cardTradeText(card){
  if(card.tradeable === false) return "UNTRADEABLE";
  if(card.loanUntil && card.loanUntil>Date.now()) return "ON LOAN";
  if(card.status==="injured") return "INJURED";
  if(card.status==="suspended") return "SUSPENDED";
  return "TRADEABLE";
}
function availableForMatch(card){
  return card.type==="player" && !(card.loanUntil && card.loanUntil>Date.now()) && !["injured","suspended"].includes(card.status);
}
function loanFinished(card){
  return card.loanUntil && card.loanUntil<=Date.now();
}
function playerValue(card){
  const base = RARITY_VALUE[card.rarity] || [20,50];
  const stats = (card.attack+card.defence+card.experience+card.flair)/4;
  const perf = (card.career?.goals||0)*12 + (card.career?.assists||0)*9 + (card.career?.tackles||0)*5 + (card.career?.wins||0)*10;
  const confidence = (card.confidence-50)*2;
  return Math.max(5, Math.round((base[0]+base[1])/2 + (stats-70)*8 + perf + confidence));
}
function renderPlayerCard(card, actions=""){
  if(card.type==="recovery"){
    return `<div class="player-card silver">
      <div class="flag">🩹</div>${rarityBadge("silver")}
      <div class="card-name">Recovery Card</div>
      <div class="country">Clears one injury or suspension</div>
      <div class="tagline"><span class="tag">${card.tradeable?"TRADEABLE":"UNTRADEABLE"}</span><span class="tag">ITEM</span></div>
      ${actions}
    </div>`;
  }
  const career = card.career || {};
  return `<div class="player-card ${rarityClass(card.rarity)} results-pop" data-id="${card.id}">
    <div class="flag">${FLAGS[card.country]||"🏳️"}</div>
    ${rarityBadge(card.rarity)}
    <div class="card-name">${escapeHtml(card.name)}</div>
    <div class="country">${escapeHtml(card.country)} · ${escapeHtml(card.position||"FW")}</div>
    <div class="stats">
      <div class="stat"><span>Attack</span><b>${card.attack}</b></div>
      <div class="stat"><span>Defence</span><b>${card.defence}</b></div>
      <div class="stat"><span>Experience</span><b>${card.experience}</b></div>
      <div class="stat"><span>Flair</span><b>${card.flair}</b></div>
      <div class="stat"><span>Confidence</span><b>${card.confidence}</b></div>
      <div class="stat"><span>Est Value</span><b>${money(playerValue(card))}</b></div>
    </div>
    <div class="tagline">
      <span class="tag">${cardTradeText(card)}</span>
      <span class="tag">${career.matches||0} apps</span>
      <span class="tag">${career.goals||0} goals</span>
      <span class="tag">${career.assists||0} assists</span>
    </div>
    ${actions}
  </div>`;
}
function makeCareer(){return {matches:0,goals:0,assists:0,tackles:0,saves:0,cleanSheets:0,wins:0,draws:0,losses:0,mvp:0};}
function makePlayer(poolItem, tradeable=true){
  const v = (n, spread=5)=>clamp(n + rand(-spread, spread), 35, 99);
  return {
    id:uid(), type:"player", name:poolItem.n, country:poolItem.c, position:poolItem.p, rarity:poolItem.r,
    attack:v(poolItem.a), defence:v(poolItem.d), experience:v(poolItem.e), flair:v(poolItem.f),
    confidence:50, tradeable, status:"fit", career:makeCareer(), acquiredAt:Date.now()
  };
}
function makeRecovery(tradeable=true){
  return {id:uid(), type:"recovery", name:"Injury Recovery Card", rarity:"silver", tradeable, acquiredAt:Date.now()};
}
function poolByRarity(r){ return PLAYER_POOL.filter(p=>p.r===r); }
function rollRarity(weights){
  const total=weights.reduce((a,b)=>a+b[1],0); let x=Math.random()*total;
  for(const [r,w] of weights){ if((x-=w)<=0) return r; }
  return weights[weights.length-1][0];
}
function silverPlus(){ return rollRarity([["silver",80],["gold",17],["diamond",3]]); }
function rareHigh(){ return rollRarity([["silver",60],["gold",33],["diamond",7]]); }
function openPack(kind, starter=false){
  const tradeable=!starter;
  const cards=[];
  const addR=(r)=>{
    if(!starter && Math.random()<.055 && cards.length>2){ cards.push(makeRecovery(true)); return; }
    cards.push(makePlayer(pick(poolByRarity(r)), tradeable));
  };
  if(kind==="standard"){
    addR("common"); addR("common"); addR("common"); addR(silverPlus());
    addR(rollRarity([["common",70],["silver",22],["gold",7],["diamond",1]]));
    addR(rollRarity([["common",70],["silver",22],["gold",7],["diamond",1]]));
  }else{
    addR("common"); addR("common"); addR("silver"); addR("silver");
    addR(rareHigh());
    addR(rollRarity([["silver",58],["gold",34],["diamond",8]]));
  }
  return cards;
}
function buyPack(kind, method){
  const s=state();
  if(method==="lld"){
    const cost = kind==="standard" ? 170 : 250;
    if(s.lld<cost){toast("Not enough LLD."); return;}
    s.lld-=cost;
  }else{
    toast("GBP checkout is mocked in this demo. Pack delivered instantly.");
  }
  if(kind==="standard") s.standardPacks++;
  else s.rarePacks++;
  s.activity.unshift(`${kind==="standard"?"Standard":"Rare"} pack purchased with ${method.toUpperCase()}.`);
  save(s); location.reload();
}
function claimLoans(){
  const s=state(); let total=0, count=0;
  s.inventory.forEach(c=>{
    if(c.type==="player" && loanFinished(c)){
      c.loanUntil=0;
      const range = c.rarity==="diamond"?[6,7]:c.rarity==="gold"?[4,5]:c.rarity==="silver"?[2,3]:[1,1];
      const pay=rand(range[0],range[1]); total+=pay; count++;
    }
  });
  if(total){ s.lld+=total; s.activity.unshift(`${count} loan return${count>1?"s":""} paid ${total} LLD.`); save(s); toast(`Loan returns paid ${total} LLD.`); }
}
function listPlayer(cardId, price){
  const s=state(); const c=s.inventory.find(x=>x.id===cardId);
  if(!c || c.type!=="player") return;
  if(c.tradeable===false){toast("Starter pack cards are untradeable.");return;}
  if(c.loanUntil && c.loanUntil>Date.now()){toast("Player is on loan.");return;}
  price=Math.max(1, Math.round(Number(price)||playerValue(c)));
  s.listings.push({id:uid(), card:c, price, seller:s.username, createdAt:Date.now()});
  s.inventory=s.inventory.filter(x=>x.id!==cardId);
  s.activity.unshift(`${c.name} listed for ${price} LLD.`);
  save(s); toast("Listed on marketplace.");
  setTimeout(()=>location.reload(),500);
}
function loanPlayer(cardId){
  const s=state(); const active=s.inventory.filter(c=>c.loanUntil && c.loanUntil>Date.now()).length;
  if(active>=5){toast("Maximum 5 active loans.");return;}
  const c=s.inventory.find(x=>x.id===cardId);
  if(!c || c.type!=="player") return;
  if(c.status==="injured" || c.status==="suspended"){toast("Unavailable players cannot be loaned.");return;}
  c.loanUntil=Date.now()+12*60*60*1000;
  s.activity.unshift(`${c.name} sent on 12 hour loan.`);
  save(s); location.reload();
}
function useRecovery(playerId, itemId){
  const s=state();
  const p=s.inventory.find(x=>x.id===playerId);
  const item=s.inventory.find(x=>x.id===itemId && x.type==="recovery");
  if(!p || !item) return;
  p.status="fit";
  s.inventory=s.inventory.filter(x=>x.id!==itemId);
  save(s); toast("Recovery card used."); setTimeout(()=>location.reload(),600);
}
function teamStats(players){
  const avg=k=>Math.round(players.reduce((a,p)=>a+(p[k]||0),0)/Math.max(1,players.length));
  return {attack:avg("attack"), defence:avg("defence"), experience:avg("experience"), flair:avg("flair"), confidence:avg("confidence")};
}
function generateBot(teamAvg=75){
  const candidates=[...PLAYER_POOL].sort(()=>Math.random()-.5).slice(0,3);
  return candidates.map(p=>{
    const bot = makePlayer(p,true);
    const delta = rand(-8,6);
    ["attack","defence","experience","flair"].forEach(k=>bot[k]=clamp(Math.round((bot[k]+teamAvg)/2)+delta,45,99));
    bot.confidence=clamp(50+rand(-12,18),1,200);
    return bot;
  });
}
function tacticOptions(selected="balanced"){
  return Object.entries(TACTICS).map(([id,t])=>`<option value="${id}" ${id===selected?"selected":""}>${t.label}</option>`).join("");
}
function simulateMatch(home, away, tacticId="balanced", botTacticId=null){
  botTacticId = botTacticId || pick(Object.keys(TACTICS));
  const ht=TACTICS[tacticId]||TACTICS.balanced, at=TACTICS[botTacticId]||TACTICS.balanced;
  const hs=teamStats(home), as=teamStats(away);
  let homeGoals=0, awayGoals=0, events=[], playerMatch={};
  [...home,...away].forEach(p=>playerMatch[p.id]={goals:0,assists:0,tackles:0,saves:0});
  const power=(s,t,side)=>{
    const confBoost=(s.confidence-50)/220;
    return (s.attack*t.atk*1.15 + s.flair*t.flair*(1+confBoost) + s.experience*.74 + Math.random()*22) -
           (side==="home" ? as.defence*at.def*.78 : hs.defence*ht.def*.78);
  };
  for(let m=4;m<=90;m+=rand(4,8)){
    const side = Math.random()<.5?"home":"away";
    const t = side==="home"?ht:at;
    const chance = side==="home"?power(hs,t,"home"):power(as,t,"away");
    const defending = side==="home"?away:home;
    const attacking = side==="home"?home:away;
    const tackler=pick(defending); playerMatch[tackler.id].tackles++;
    if(chance > rand(55,92)){
      const scorer = pick(attacking.sort((x,y)=>y.attack-x.attack).slice(0,2));
      const assister = pick(attacking.filter(x=>x.id!==scorer.id));
      playerMatch[scorer.id].goals++;
      if(assister) playerMatch[assister.id].assists++;
      if(side==="home") homeGoals++; else awayGoals++;
      events.push({m, type:"goal", side, text:`${m}' ${scorer.name} scores after a ${TACTICS[side==="home"?tacticId:botTacticId].label.toLowerCase()} move.`, scorer:scorer.name, assist:assister?.name});
    }else if(chance > rand(38,60)){
      events.push({m, type:"chance", side, text:`${m}' ${side==="home"?"You":"Bot"} create a dangerous chance, but the keeper reacts.`});
    }else if(Math.random()<.5){
      events.push({m, type:"tackle", side, text:`${m}' ${tackler.name} shuts the move down with a strong tackle.`});
    }
  }
  if(events.length<8){
    for(let m=10;m<90;m+=10) events.push({m,type:"tempo",side:Math.random()<.5?"home":"away",text:`${m}' Both sides fight for control in midfield.`});
  }
  events.sort((a,b)=>a.m-b.m);
  const winner = homeGoals>awayGoals ? "home" : homeGoals<awayGoals ? "away" : "draw";
  return {homeGoals,awayGoals,events,playerMatch,winner,botTacticId,hs,as};
}
function applyMatchResult(home, result, match){
  const s=state();
  const won=result.winner==="home", lost=result.winner==="away";
  const draw=result.winner==="draw";
  if(won){s.quick.w++;s.quick.points+=3;s.quick.streak=(s.quick.streak||0)+1;}
  else if(draw){s.quick.d++;s.quick.points+=1;s.quick.streak=0;}
  else{s.quick.l++;s.quick.streak=0;}
  s.quick.gf+=result.homeGoals; s.quick.ga+=result.awayGoals;
  let reward = 0;
  if(won) reward = 100 + result.homeGoals + (result.awayGoals===0 ? 1 : 0);
  s.lld += reward;
  const statMap=result.playerMatch;
  home.forEach(p=>{
    const real=s.inventory.find(c=>c.id===p.id);
    if(!real) return;
    const ms=statMap[p.id]||{};
    real.career.matches++;
    real.career.goals += ms.goals||0;
    real.career.assists += ms.assists||0;
    real.career.tackles += ms.tackles||0;
    if(result.awayGoals===0) real.career.cleanSheets++;
    if(won) real.career.wins++; else if(draw) real.career.draws++; else real.career.losses++;
    const streak=s.quick.streak||0;
    let change = won ? (2 + Math.floor(Math.pow(streak,1.35))) : draw ? (ms.goals?1:0) : -rand(2,6);
    if(result.homeGoals-result.awayGoals>=3) change += 2;
    real.confidence=clamp(real.confidence+change,1,200);
    if(Math.random()<0.055) real.status="injured";
    if(Math.random()<0.035) real.status="suspended";
  });
  s.activity.unshift(`Quick Play: ${won?"Won":draw?"Drew":"Lost"} ${result.homeGoals}-${result.awayGoals}. Reward ${reward} LLD.`);
  save(s);
  return reward;
}
function ensureNormal(){
  const s=state();
  if(s.normal) return s.normal;
  const names=["Ayo","Milan","Kairo","Niko","Zion","Rami","Theo","Luis","Noah","Amir","Kenji","Rafa","Jude","Enzo","Leo","Musa"];
  const flags=["🇳🇬","🇫🇷","🇧🇷","🇦🇷","🏴","🇲🇦","🇺🇸","🇯🇵","🇪🇸","🇵🇹","🇬🇭","🇲🇽","🇨🇦","🇩🇪","🇳🇱","🇸🇳"];
  const teams=[{nick:s.username, flag:s.flag, me:true,w:0,d:0,l:0,gf:0,ga:0,pts:0,form:""}];
  for(let i=0;i<15;i++) teams.push({nick:names[i]+" "+rand(10,99),flag:flags[i],w:rand(0,8),d:rand(0,5),l:rand(0,8),gf:rand(10,34),ga:rand(8,34),pts:0,form:["W","D","L","W","L"].sort(()=>Math.random()-.5).join(" ")});
  teams.forEach(t=>t.pts=t.w*3+t.d);
  const fixtures=[];
  for(let day=1;day<=30;day+=2){
    fixtures.push({day, opponent:pick(teams.filter(t=>!t.me)).nick, flag:pick(flags), status: day<6 ? pick(["win","draw","loss"]) : (day===7?"next":"upcoming"), score: day<6 ? `${rand(0,4)}-${rand(0,3)}` : ""});
  }
  s.normal={seasonDay:7, league:"Standard League 2", fixtures, teams};
  save(s);
  return s.normal;
}
function fakeProfiles(){
  return [
    {nick:"Ayo 91",flag:"🇳🇬",league:"Standard League 1",w:18,d:4,l:8,inv:"Gold striker core"},
    {nick:"Kairo FC",flag:"🇧🇷",league:"Pro Standard League",w:21,d:5,l:4,inv:"Diamond winger"},
    {nick:"South London Don",flag:"🏴",league:"Standard League 2",w:12,d:8,l:6,inv:"Counter attack squad"},
    {nick:"Milan Ghost",flag:"🇮🇹",league:"Standard League 1",w:15,d:6,l:9,inv:"Deep defence meta"}
  ];
}
window.CL = {state,save,resetGame,boot,toast,openPack,buyPack,renderPlayerCard,cardTradeText,availableForMatch,claimLoans,loanPlayer,listPlayer,useRecovery,playerValue,tacticOptions,generateBot,teamStats,simulateMatch,applyMatchResult,ensureNormal,fakeProfiles,FLAGS,TACTICS,money};