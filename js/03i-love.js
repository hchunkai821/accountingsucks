/* 03i-love.js — 感情線
   20 歲起，每年在三個事件之後有感情事件（不佔三個事件的名額）。對方沒有名字、也不用知道對方做什麼。
   ・只有一個數字：感情值（0～100）。生活裡的各種情境（出去玩、對方心情不好、生日、吵架、加班……）都是三選一，
     沒有成功率：花越多錢、時間、體力，感情值加越多；敷衍或冷處理，感情值會下降。
   ・交往、結婚、生小孩要感情值到一定程度才會問你，到了以後由你決定。
   ・日常相處：畢業後到 45 歲，每年一次。這段期間感情值每年自然下降（交往 −2、婚後 −4）；掉到 0，對方會離開（婚後就是離婚）。
   ・出軌是為了升遷：Ingrid（男生玩家）／Jarvis（女生玩家）是公司的高層。答應的話升遷比較快；
     但每年都可能被發現，被發現就會被告、被公司開除。 */
"use strict";
const LOVE_NEED={date:40,marry:65,baby:60};   /* 交往、結婚、生小孩需要的感情值 */
const LOVE_DECAY={dating:2,married:4},MEET_P=.6,SCENE_AGE=45,AFFAIR_ASK_P=.08,AFFAIR_CAUGHT_P=.25;

function loveState(){if(!S.lv)S.lv={st:'single',aff:0,yrs:0,met:0,sc:{}};return S.lv}
/* 舊的欄位（married、love）跟著感情線同步，其他系統照舊讀它們 */
function syncLove(){const L=loveState();S.married=L.st==='married';S.love=L.st==='dating'?1:0;S.partner=null}
const addAff=d=>{const L=loveState();L.aff=clamp(L.aff+d,0,100);return L.aff};
const affTxt=(a,b)=>`感情值 ${a} → ${b}`;
/* 其他事件的「戀愛」加分、每年的「顧感情／顧家庭」：有對象時感情值 +10；單身時，開始和一個人曖昧 */
function loveBoost(v){
  const L=loveState();
  if(L.st==='single'){if(S.age<20)return;/* 感情線 20 歲才開始：之前不會冒出一個沒見過的「對方」，相遇事件也不會被跳過 */
    L.st='crush';L.aff=20*v;L.met++;syncLove();return}
  addAff(10*v);
}
const sp=()=>S.married?'另一半':'對方';
const fill=t=>storyTok(t.replace(/\{sp\}/g,sp())).replace(/\{(\w+)\}/g,(m,k)=>POOL[k]?POOL[k][Math.floor(rand()*POOL[k].length)]:m);

/* ---------- 事件外框 ---------- */
/* 一個感情事件：raw＝不走一般事件的隨機變化；kind＝畫面上的分類；auto＝自動模擬怎麼選 */
const loveEv=(id,kind,t,x,sub,c,auto)=>({id,kind,t:fill(t),x:fill(x),sub,c,raw:1,life:1,auto});
/* 情境選項：[選項, 感情值變化, 其他效果, 結果文字]；沒有成功率，選了就是這個結果 */
function effTxt(d,e){
  const p=[`感情 ${d>=0?'+':'−'}${Math.abs(d)}`];
  for(const k in e){const v=e[k];if(k==='cash')p.push(`存款 ${v>=0?'+':'−'}${fmt(Math.abs(v))} 萬`);else if(k==='perf')p.push(`績效 ${v>=0?'+':'−'}${Math.abs(v)}`);else p.push(`${STATN[k]} ${v>=0?'+':'−'}${Math.abs(v)}`)}
  return p.join('・');
}
function sceneEv(sc){
  return loveEv('lv_'+sc.id,sc.kind||'感情',sc.t,sc.x,`感情值 ${loveState().aff}／100`,sc.o.map(([t,d,e,r])=>({t:fill(t),sub:effTxt(d,e),warn:d<0,run:()=>{
    const chips=[],a0=loveState().aff;applyEff(e,chips,fill(sc.t));/* 帳本上的項目名稱也要換掉 {sp} */const a1=addAff(d);
    return {chips,r:fill(r)+` ${affTxt(a0,a1)}。`}}})),()=>autoScene(sc));
}
/* 自動模擬：生活派最願意花錢花時間，其他策略多半選中間 */
function autoScene(sc){const r=rnd(),big=AUTO.strat==='life'?.5:.2;if(r<big)return 0;return r<.9?1:2}

/* ---------- 培養感情的各種情境 ----------
   w：什麼時候會出現（crush 曖昧／dating 交往／married 婚後；job 要有工作；kids 要有小孩） */
const SCENES=[
 {id:'trip',t:'{sp}約你出去玩',x:'{sp}傳訊息：「下個連假，要不要一起出去玩？」',w:['crush','dating','married'],o:[
  ['出國玩五天','20',{cash:-8,hp:-3,mind:3},'你們在京都走了五天，每天都走兩萬步。回程的飛機上，{sp}靠著你睡著了。'],
  ['去{trip}玩兩天','12',{cash:-3,hp:-1,mind:2},'兩天一夜，吃了很多，也聊了很多。'],
  ['在家附近看一場電影','6',{cash:-.05},'電影普普通通，但散場後一起吃的那碗麵很好吃。']]},
 {id:'sad',t:'{sp}心情不好',x:'{sp}傳來一則訊息：「今天好累，什麼都不順。」',w:['crush','dating','married'],o:[
  ['約{sp}出去走走，吃點好吃的','12',{cash:-1,hp:-1},'你們沿著河堤走了一個小時，{sp}說：「謝謝你，我好多了。」'],
  ['用手機陪{sp}聊到半夜','8',{hp:-2},'你們聊到凌晨兩點。隔天上班你一直打呵欠，但值得。'],
  ['說自己也很累，改天再聊','-8',{hp:2},'你早早就睡了。隔天早上，{sp}只回了你一個「嗯」。']]},
 {id:'bday',t:'{sp}的生日',x:'下週是{sp}的生日。',w:['crush','dating','married'],o:[
  ['買一份精品禮物','15',{cash:-5},'{sp}打開盒子的時候，愣了好幾秒。'],
  ['訂一家好餐廳，一起慶祝','10',{cash:-1},'餐廳的甜點上寫著{sp}的名字，{sp}拍了好多張照片。'],
  ['寫一張手寫卡片','6',{},'{sp}把卡片夾在手機殼裡，說要一直帶著。']]},
 {id:'ot',t:'加班的晚上',x:'晚上九點，你還在公司。{sp}傳訊息：「今天會早點回來嗎？」',w:['dating','married'],job:1,o:[
  ['把工作帶回家，先回去陪{sp}','10',{perf:-8},'你們一起吃了晚餐。工作做到半夜，但{sp}一直陪在旁邊。'],
  ['打電話報平安，說會晚一點','3',{},'{sp}說：「好，我幫你留宵夜。」'],
  ['忙到忘了回訊息','-10',{perf:5},'你回到家已經十二點，{sp}背對著你睡了，桌上的飯已經涼了。']]},
 {id:'fight',t:'吵架了',x:'為了一件小事，你們吵得很兇。{sp}說：「你每次都這樣。」',w:['dating','married'],o:[
  ['先低頭道歉','8',{mind:-2},'你先說了對不起。{sp}嘆了一口氣：「我也有不對。」'],
  ['冷靜下來，好好把話講清楚','5',{mind:1},'你們聊到半夜，才發現吵的根本不是同一件事。'],
  ['冷戰，等{sp}先開口','-12',{mind:-1},'冷戰了一個禮拜。家裡安靜得只剩下冰箱的聲音。']]},
 {id:'valentine',t:'情人節',x:'情人節快到了，餐廳的訂位都滿了一半。',w:['crush','dating','married'],o:[
  ['訂一家高級餐廳','12',{cash:-1.5},'燭光、小提琴、套餐。帳單有點痛，但{sp}笑得很開心。'],
  ['送一束花，晚上在家吃飯','6',{cash:-.3},'花放在餐桌上，整個家都香香的。'],
  ['當作平常日，照常上班','-5',{perf:3},'那天下班，你才看到{sp}傳來的愛心貼圖，已經是三個小時前了。']]},
 {id:'parents',t:'見家長',x:'{sp}說：「我爸媽想見你。」約在週日中午，一家很正式的餐廳。',w:['dating'],once:1,o:[
  ['穿得整整齊齊，帶{rel}店裡的伴手禮','12',{cash:-.5,mind:-1},'{sp}的媽媽吃了一口伴手禮，就問：「這是哪裡買的？」氣氛一下子熱絡起來。'],
  ['輕鬆赴約，當作一般吃飯','5',{},'吃完飯，{sp}的爸爸拍拍你的肩：「下次再來。」'],
  ['臨時說要加班，改天再約','-12',{perf:3},'{sp}在電話那頭沉默了很久：「我爸媽等了你一個禮拜。」']]},
 {id:'sick',t:'{sp}生病了',x:'{sp}發燒到 39 度，一個人躺在家裡。',w:['crush','dating','married'],o:[
  ['請假去照顧{sp}','12',{perf:-6,hp:-1},'你煮了一鍋粥，在床邊守了一整天。{sp}醒來的時候，第一眼看到的是你。'],
  ['下班帶藥和粥過去','8',{hp:-1},'你在{sp}家門口按了電鈴，{sp}開門的時候眼眶紅了。'],
  ['叫一份外送給{sp}','3',{cash:-.05},'{sp}傳了一張外送的照片：「謝謝。」'],]},
 {id:'cat',t:'{sp}想養貓',x:'{sp}傳來一張收容所小貓的照片：「我們可以養牠嗎？」',w:['dating','married'],once:1,o:[
  ['一起去領養','8',{cash:-2,mind:2},'小貓第一天就霸佔了你的鍵盤。你們每天都在比誰比較受寵。'],
  ['先討論誰負責照顧，再決定','3',{},'你們做了一張「養貓責任表」，{sp}笑你連養貓都要做表。'],
  ['說家裡太小，不適合','-6',{},'{sp}把照片存了起來，沒有再提。']]},
 {id:'weekend',t:'難得的週末',x:'難得兩個人都放假。',w:['dating','married'],o:[
  ['一起下廚，做一桌菜','6',{mind:2,cash:-.3},'你負責切菜，{sp}負責調味。菜有點鹹，但你們都吃光了。'],
  ['一起去運動','5',{hp:2},'你們去爬了象山，在山頂看了一下午的台北。'],
  ['各自滑手機，耍廢一天','-3',{mind:2},'你們各自在沙發的兩端滑了一整天手機，一句話也沒說。']]},
 {id:'newyear',t:'跨年夜',x:'今年的跨年要怎麼過？',w:['crush','dating','married'],o:[
  ['一起去看煙火','8',{hp:-2,cash:-.2},'倒數的時候人擠人，你們緊緊牽著手，一起看了今年的第一道煙火。'],
  ['在家煮火鍋，看跨年晚會','6',{cash:-.2},'火鍋煮到最後都是你們最愛的料，十二點的時候一起舉杯。'],
  ['各自跟朋友過','-4',{net:1},'你在朋友的派對上收到{sp}傳來的「新年快樂」，突然有點想念。']]},
 {id:'anniv',t:'結婚紀念日',x:'今天是結婚紀念日。',w:['married'],o:[
  ['回到第一次約會的那家店','10',{cash:-1},'老闆還記得你們。另一半說：「明年換我挑地方，你不准偷看。」'],
  ['在家吃頓飯，聊聊這一年','5',{},'你們聊起這一年發生的事，聊著聊著就笑了。'],
  ['差點忘了，臨時買個蛋糕','-6',{cash:-.1},'另一半看著蛋糕上「生日快樂」四個字，沉默了很久。']]},
 {id:'chores',t:'家事分配',x:'另一半說：「最近家裡的事好像都是我在做。」',w:['married'],o:[
  ['主動多做一點','8',{hp:-2},'你開始負責倒垃圾和洗碗。另一半說：「你最近好帥。」'],
  ['一起排一張家事值日表','5',{},'你做了一張家事值日表，貼在冰箱上。'],
  ['請一位清潔阿姨','4',{cash:-3},'每週兩次的清潔，讓家裡和你們的心情都乾淨了。']]},
 {id:'family',t:'全家的週末',x:'孩子說：「我們好久沒有一起出去玩了。」',w:['married'],kids:1,o:[
  ['帶全家出遊兩天','10',{cash:-3,hp:-2,mind:3},'孩子在後座睡著了，另一半握著你的手，說：「這樣真好。」'],
  ['陪孩子寫功課、吃晚餐','5',{},'孩子拿著考卷問你一題數學，你們一起算出來的時候，全家都在歡呼。'],
  ['加班沒回家','-8',{perf:5},'你回到家的時候，孩子已經睡了。桌上有一張畫，畫的是全家去公園，你的位置空著。']]},
];
for(const sc of SCENES)sc.o=sc.o.map(([t,d,e,r])=>[t,+d,e,r]);
const sceneOK=(sc,L)=>sc.w.includes(L.st)&&(!sc.job||(S.job&&S.phase==='work'))&&(!sc.kids||kidAge(S)>=4)&&!(sc.once&&L.sc[sc.id]);
function pickScene(L){
  const ok=SCENES.filter(sc=>sceneOK(sc,L));if(!ok.length)return null;
  /* 很久沒出現的情境優先 */
  ok.sort((a,b)=>(L.sc[a.id]||0)-(L.sc[b.id]||0));const fresh=ok.filter(sc=>(L.sc[sc.id]||0)===(L.sc[ok[0].id]||0));
  const sc=fresh[Math.floor(rand()*fresh.length)];L.sc[sc.id]=S.year;return sc;
}

/* ---------- 重要的時刻：感情值到了才會問 ---------- */
function meetEv(){
  return loveEv('lv_meet','感情','遇見一個人','在 Kevin 的生日聚會上，你認識了一個人。你們聊了一整晚，散場的時候，對方問你要不要加 LINE。','',[
    {t:'加 LINE，開始聊天',sub:'開始曖昧・感情 20',run:()=>{const L=loveState();L.st='crush';L.aff=20;L.met++;syncLove();return {r:'你們每天都會聊一點。有時候聊工作，有時候只是一張貓的照片。'}}},
    {t:'先專心在自己的事情上',sub:'不影響任何數值',run:()=>({r:'你把時間留給自己。緣分的事，以後再說。'})}],()=>0);
}
function dateEv(L){
  return loveEv('lv_date','感情','要不要在一起？',`你們已經曖昧好一陣子了。今晚送{sp}回家的路上，{sp}停下腳步，看著你。`,`感情值 ${L.aff}／100（交往需要 ${LOVE_NEED.date}）`,[
    {t:'告白，正式交往',sub:'開始交往・每年多一筆約會開銷',run:()=>{L.st='dating';L.yrs=0;syncLove();const chips=[];applyEff({mind:3},chips,'交往');return {chips,r:'你說出口的那一刻，{sp}笑了：「我等你這句話好久了。」你們開始交往了。'.replace(/\{sp\}/g,'對方')}}},
    {t:'再當一陣子朋友',sub:'感情 −5',warn:true,run:()=>{const a0=L.aff;addAff(-5);return {r:`你什麼都沒說，只是揮手說晚安。${affTxt(a0,L.aff)}。`}}}],
    ()=>rnd()<.9?0:1);
}
function marryEv(L){
  return loveEv('lv_marry','感情','要不要結婚？',`你們交往第 ${L.yrs} 年了。某天晚餐後，{sp}放下筷子，認真地問：「我們，要不要結婚？」`,`感情值 ${L.aff}／100（結婚需要 ${LOVE_NEED.marry}）｜結婚後，每年生活費 +12 萬、房租 +8 萬`,[
    {t:'結！辦一場風光的婚禮',sub:'婚禮 90 萬、紅包收回 55 萬・淨花 35 萬・感情 +10・人脈 +3',run:()=>wed(L,35,10,{net:3},'婚禮辦了 30 桌，花了 90 萬，紅包收回 55 萬。你在婚禮上，把求婚那天的財務規劃簡報又放了一次。')},
    {t:'結！登記，請雙方家人吃頓飯',sub:'花 8 萬・感情 +5',run:()=>wed(L,8,5,{},'你們去戶政事務所登記，晚上兩家人吃了一頓飯，花了 8 萬。簡單，但很幸福。')},
    {t:'再等等',sub:'感情 −8',warn:true,run:()=>{const a0=L.aff;addAff(-8);return {r:`你說：「再等等，好嗎？」{sp}點點頭，但那天晚上很安靜。${affTxt(a0,L.aff)}。`.replace(/\{sp\}/g,'對方')}}}],
    ()=>{const yes={life:.9,balanced:.75,career:.6,cert:.6}[AUTO.strat]||.7;if(rnd()>=yes)return 2;return rnd()<.4?0:1});
}
function wed(L,cost,d,e,txt){
  const chips=[],a0=L.aff;S.cash=money(S.cash-cost);applyEff({mind:3,...e},chips,'結婚');addAff(d);
  L.st='married';L.yrs=0;S.flags.wedY=S.year;syncLove();
  return {chips,r:`${txt} ${affTxt(a0,L.aff)}。`};
}
function babyEv(L){
  return loveEv('lv_baby','感情','要不要生小孩？','另一半把一雙嬰兒的襪子放在你的桌上：「我們要不要生一個？」',`感情值 ${L.aff}／100（生小孩需要 ${LOVE_NEED.baby}）｜已經有 ${S.kids} 個孩子`,[
    {t:'生！',sub:'生產加坐月子淨花 15 萬・之後每年 20 萬（你和另一半各出一半，到 22 歲）',run:()=>{const chips=[];applyEff({mind:3,hp:-3},chips,'新生命');S.flags.kidAsk=S.year;return {chips,r:'孩子平安出生了。'+haveKid(S)}}},
    {t:'先不要',sub:'不影響感情值',run:()=>{S.flags.kidAsk=S.year;return {r:'另一半說：「好，那我們先存點錢。」'}}}],
    ()=>{const yes={life:.8,balanced:.6,career:.45,cert:.45}[AUTO.strat]||.5;return rnd()<yes*([1,.5,.2][S.kids]||0)?0:1});
}
const haveKid=s=>{
  s.kids++;(s.kidY=s.kidY||[]).push(s.year);
  /* 生產＋坐月子約 25 萬，中央生育補助每胎 10 萬（2025 年起） */
  s.cash=money(s.cash-15);s.ledger.push(['生產與坐月子（已扣生育補助 10 萬）',-15]);
  return ' 生產和坐月子花了 25 萬，生育補助拿回 10 萬。之後每年養小孩要 20 萬，你和另一半各出一半，直到孩子 22 歲。';
};

/* ---------- 分開 ---------- */
function endRelation(){
  const L=loveState(),married=L.st==='married';let t='';
  if(married){
    S.flags.divorced=1;S.flags.divorceY=S.year;
    const half=Math.round(Math.max(0,S.cash)*.5);S.cash=money(S.cash-half);S.ledger.push(['離婚：剩餘財產分配',-half]);
    t=`剩餘財產分配，你分出了 ${half} 萬。${S.kids?'孩子的監護權歸另一半，你每年要付全額的扶養費。':''}`;
  }
  Object.assign(L,{st:'single',aff:0,yrs:0});syncLove();
  return t;
}

/* ---------- 出軌：為了升遷 ----------
   依工作分成 6 組，每組有自己的場景：who 對方的身分、x 被暗示的場景、help 升遷時對方怎麼幫你、fired 被發現時怎麼丟掉工作 */
const lover=()=>S.gender==='f'?'Jarvis':'Ingrid';
const AFFAIR_SET={
  firm:{jobs:['big4','tax','local','fas','itaudit','lawyer'],who:'帶你的合夥人',
    x:(n,t)=>`${n}是帶你的合夥人，升遷名單由${n}決定。忙季的最後一天，大家都走了，${n}還留在會議室：「我很欣賞你。如果我們……更親近一點，${t}的位子，我會幫你留著。」`,
    help:n=>`${n}在合夥人會議上替你說了話。`,fired:'事情傳遍了整個事務所，連客戶都知道了。事務所請你「另謀高就」。'},
  gov:{jobs:['gov','forensic','fsc','customs'],who:'你的長官',
    x:(n,t)=>`${n}是你的長官，每年的考績由${n}打。科室聚餐結束後，${n}說：「今年的甲等只有一個名額。如果我們……更親近一點，${t}的缺，我會優先考慮你。」`,
    help:n=>`${n}在考績會議上替你說了話。`,fired:'有人向政風室檢舉。你被記了一支大過、調離原職，最後只能自己遞出辭呈。'},
  corp:{jobs:['corp','inaudit','legal','semi','esg','erp','npo'],who:'公司的財務長',
    x:(n,t)=>`${n}是公司的財務長，下一輪的升遷名單由${n}決定。尾牙結束後，${n}留住你：「我很欣賞你。如果我們……更親近一點，${t}的位子，我會幫你留著。」`,
    help:n=>`${n}在升遷會議上替你說了話。`,fired:'事情鬧上了新聞，公司說你「嚴重影響公司形象」，當天就請你收拾東西。'},
  fin:{jobs:['bank','wealth','ib','fund','vc','fintech','credit','twse'],who:'你的頂頭上司',
    x:(n,t)=>`${n}是你的頂頭上司，手上握著今年的升遷和獎金。跟客戶的飯局結束後，${n}在車上說：「如果我們……更親近一點，${t}的位子，我會幫你留著。」`,
    help:n=>`${n}在人評會上替你說了話。`,fired:'事情在業界傳開了。公司以「違反行為準則」開除你。金融圈很小，大家都知道這件事。'},
  tech:{jobs:['startup','swe','pm','data','fpa'],who:'部門的 VP',
    x:(n,t)=>`${n}是部門的 VP，下一輪的升遷由${n}拍板。產品上線的慶功宴後，${n}傳訊息給你：「我很欣賞你。如果我們……更親近一點，${t}的位子，我會幫你留著。」`,
    help:n=>`${n}在升遷評議上替你說了話。`,fired:'有人把你們的對話截圖貼到公司的匿名論壇。人資約談完，你當天就被請走了。'},
  tutor:{jobs:['tutor'],who:'補習班老闆',
    x:(n,t)=>`${n}是補習班的老闆，哪位老師排黃金時段、開幾個班，都是${n}決定的。下課後，${n}在櫃台等你：「如果我們……更親近一點，明年最好的時段都給你，${t}也是遲早的事。」`,
    help:n=>`${n}把明年最好的時段都排給了你。`,fired:'家長群組炸開了，補習班跟你解約。'},
  abroad:{jobs:['abroad'],who:'區域總監',
    x:(n,t)=>`${n}是新加坡總部的區域總監，你的升遷要經過${n}點頭。在濱海灣的酒吧，${n}說：「如果我們……更親近一點，${t}的位子，我會幫你留著。」`,
    help:n=>`${n}在區域會議上替你說了話。`,fired:'總部的合規部門介入調查，你被解除外派職務，提前結束合約回台灣。'},
};
const affairSet=()=>S.job&&Object.values(AFFAIR_SET).find(g=>g.jobs.includes(S.job.key));
function affairEv(){
  const n=lover(),G=affairSet(),lad=JOBS[S.job.key].lad,title=lad[Math.min(S.job.lvl+2,lad.length-1)][0];
  return loveEv('lv_affair','誘惑',`${n}的暗示`,G.x(n,title),`${n}是${G.who}｜你現在${S.married?'已婚':'在交往中'}`,[
    {t:'答應，開始祕密交往',sub:`下一次升遷比較容易：名單一定有你，資格也會放寬・每年有 ${Math.round(AFFAIR_CAUGHT_P*100)}% 會被發現`,warn:true,run:()=>{
      S.flags.affair=1;S.flags.affairJob=S.job.key;S.flags.affairY=S.year;const a0=loveState().aff;addAff(-10);
      return {r:`那一晚之後，你的行事曆上多了一些不能被看到的行程。${affTxt(a0,loveState().aff)}。`}}},
    {t:'裝作沒聽懂，專心工作',sub:'不影響任何數值',run:()=>({r:`你笑著說：「謝謝主管的照顧。」然後先離開了。${n}沒有再提這件事。`})},
    {t:`婉拒，並跟${sp()}說這件事`,sub:'感情 +8・績效 −5',run:()=>{const chips=[],a0=loveState().aff;applyEff({perf:-5},chips,'婉拒');addAff(8);
      return {chips,r:`${sp()}聽完，緊緊抱住你：「謝謝你告訴我。」${affTxt(a0,loveState().aff)}。`}}}],
    ()=>rnd()<(AUTO.strat==='life'?.15:.05)?0:1);
}
function affairGoEv(){
  const n=lover();
  return loveEv('lv_affair2','誘惑',`${n}又約你了`,`${n}傳來訊息：「這週末，老地方？」`,'',[
    {t:'赴約',sub:`繼續祕密交往：升遷比較容易，但每年有 ${Math.round(AFFAIR_CAUGHT_P*100)}% 會被發現`,warn:true,run:()=>({r:'你跟家裡說要去出差。'})},
    {t:'結束這段關係',sub:'升遷回到正常的速度，也不會再有被發現的風險',run:()=>{S.flags.affair=0;S.flags.affairEnd=1;return {r:`${n}看了你很久，最後說：「你會後悔的。」從此在公司裡，你們只是點頭之交。`}}}],
    ()=>rnd()<.5?0:1);
}
/* 年底：出軌有沒有被發現。被發現 → 被告、被公司開除、交往的分手／結婚的離婚 */
function affairYearEnd(L,notes){
  if(!S.flags.affair)return;
  if(!S.job||S.job.key!==S.flags.affairJob){S.flags.affair=0;return}  /* 換了工作，這段關係也就結束了 */
  const p=AFFAIR_CAUGHT_P+(unluckyNow()?.1:0);
  if(rand()>=p){
    notes.push(['',`🤫 這一年，你和${lover()}的事沒有被發現。（每年有 ${Math.round(p*100)}% 會被發現）`]);
    if(!S.titles.includes('timemgr')){const t=giveTitle('timemgr','出軌一年沒被發現');if(t)notes.push(['good',t])}
    return;
  }
  const G=affairSet();
  const n=lover(),married=L.st==='married',lawyer=25,comfort=60;
  S.cash=money(S.cash-lawyer-comfort);notes.push(['bad',`💥 ${n}的另一半發現了你們的事，向你提告：律師費 ${lawyer} 萬、精神慰撫金 ${comfort} 萬。`]);
  S.ledger.push(['外遇官司：律師費',-lawyer],['外遇官司：精神慰撫金',-comfort]);
  S.job=null;notes.push(['bad',`${G?G.fired:'你被公司開除了。'}你失去了這份工作。`]);
  S.flags.affair=0;S.flags.affairEnd=1;S.flags.affairCaught=1;
  if(married){S.flags.affairDivorce=1;const t=endRelation();notes.push(['bad',`另一半提出離婚。${t}`])}
  else{endRelation();notes.push(['bad','對方把你送的東西整理成一箱寄了回來，你們分手了。'])}
  const tt=giveTitle('scandal','出軌被抓到');if(tt)notes.push(['bad',tt]);
}
/* 升遷：出軌中的那一家公司，年資少 1 年、能力門檻 −10、名單一定有你 */
const affairPromo=()=>!!(S.flags.affair&&S.job&&S.job.key===S.flags.affairJob);

/* ---------- 每年 ---------- */
const sceneYears=()=>S.phase==='work'&&S.age<=SCENE_AGE;
function loveTurn(){
  if(S.age<20||!['uni','work'].includes(S.phase))return [];
  const L=loveState(),out=[];
  if(L.st==='single'){if(rand()<MEET_P)out.push(meetEv());return out}
  /* 重要的時刻 */
  if(L.st==='crush'&&L.aff>=LOVE_NEED.date)out.push(dateEv(L));
  else if(L.st==='dating'&&L.aff>=LOVE_NEED.marry&&L.yrs>=2&&S.age>=24)out.push(marryEv(L));
  else if(L.st==='married'&&L.aff>=LOVE_NEED.baby&&S.kids<3&&S.age<=45&&S.year-(S.flags.kidAsk||0)>=2)out.push(babyEv(L));
  /* 出軌：為了升遷 */
  const canAffair=S.phase==='work'&&S.job&&!JOBS[S.job.key].special&&affairSet()&&S.job.lvl+1<JOBS[S.job.key].lad.length&&(L.st==='dating'||L.st==='married');
  if(affairPromo())out.push(affairGoEv());
  else if(canAffair&&!S.flags.affairEnd&&(S.flags.affairAsk||0)<3&&rand()<AFFAIR_ASK_P){S.flags.affairAsk=(S.flags.affairAsk||0)+1;out.push(affairEv())}
  /* 平常的相處 */
  /* 日常相處：畢業後到 45 歲，每年一次 */
  if(sceneYears()){const sc=pickScene(L);if(sc)out.push(sceneEv(sc))}
  return out;
}
/* 年底：交往年數、感情值自然下降；掉到 0 對方會離開 */
function loveYearEnd(notes){
  const L=loveState();
  if(L.st==='single')return;
  affairYearEnd(L,notes);
  if(L.st==='single')return;
  L.yrs++;if(LOVE_DECAY[L.st]&&sceneYears())addAff(-LOVE_DECAY[L.st]);/* 45 歲以後沒有日常相處，感情值也不再自然下降 */
  if(L.aff<=0){
    if(L.st==='crush'){Object.assign(L,{st:'single',aff:0});syncLove();notes.push(['','你們越來越少聊天，最後對話停在一張貼圖。這段曖昧，就這樣淡掉了。']);return}
    const married=L.st==='married',t=endRelation();
    notes.push(['bad',married?`沒有爭吵，也沒有誰做錯了什麼。另一半把簽好名的離婚協議書放在餐桌上：「我們已經很久沒有好好看過對方了。」${t}`:'對方說：「我們已經很久沒有好好說話了。」你們分手了。']);
  }else if(L.aff<=15)notes.push(['bad',`感情值只剩 ${L.aff}。再這樣下去，${L.st==='married'?'另一半':'對方'}可能會離開。`]);
}
