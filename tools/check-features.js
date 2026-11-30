// 功能檢查：把感情線、出軌、當兵、咖啡廳、自己開業、孩子長大這些「平衡測試不一定會走到」的路線，每個選項都實際跑一次。
// 用法（在專案資料夾的終端機）：node tools/check-features.js
// 檢查：程式不出錯、文字沒有 undefined／NaN／沒替換的代號、金額和狀態的變化合理。有問題會列出來，並以錯誤碼結束。
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const files = [...fs.readFileSync(path.join(root, 'index.html'), 'utf8').matchAll(/<script src="(js\/[^"?]+)/g)].map(m => m[1]);
const el = () => ({ innerHTML: '', style: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, value: '', querySelector: () => null, querySelectorAll: () => [], appendChild() {}, remove() {}, isConnected: false });
global.document = { addEventListener() {}, getElementById: el, querySelectorAll: () => [], querySelector: el, createElement: el, documentElement: el(), body: { classList: { toggle() {}, add() {}, remove() {} }, contains: () => true, appendChild() {} } };
global.window = { scrollTo() {}, matchMedia: () => ({ matches: true }), innerWidth: 1200 }; global.navigator = {};
global.location = { search: '', origin: '', pathname: '/' }; global.localStorage = { getItem: () => null, setItem() {} };
global.matchMedia = global.window.matchMedia; global.requestAnimationFrame = f => f(); global.addEventListener = () => {};
for (const f of files) new vm.Script(fs.readFileSync(path.join(root, f), 'utf8'), { filename: path.join(root, f) }).runInThisContext();
const run = s => new vm.Script(s, { filename: 'check-bridge' }).runInThisContext();

const problems = []; let count = 0;
const BAD = /undefined|NaN|\{[a-z]+\}/;
const check = (label, txt) => { count++; const m = String(txt).match(BAD); if (m) problems.push(`${label}：「${m[0]}」 ${String(txt).slice(0, 80)}`); };
const expect = (label, ok) => { count++; if (!ok) problems.push(`${label}：結果不對`); };
run(`render=()=>{};ui.seed='check';ui.trait=Object.keys(TRAITS)[0];ui.gender='m';newGame();`);
/* 每次測試前，把人生設成 32 歲、上班中、有存款 */
run(`function fresh(job,extra){S.phase='work';S.age=32;S.year=2043;S.cash=500;S.perf=60;S.lifeQ=[];S.ledger=[];S.titles=[];S.flags={};S.kids=0;S.kidY=[];
  S.job={key:job||'big4',lvl:1,yrs:2,special:!!(job&&JOBS[job].special)};S.clients=10;S.fans=20;S.certs={CPA:1};S.lv=null;Object.assign(S,extra||{});}`);

/* 0. 所有一般事件和突發事件：每個選項的成功和失敗都跑一次（文字要替換乾淨、後續效果不能出錯） */
{
  const all = run(`[...EVENTS.filter(e=>!e.track).map(e=>['E',e.id]),...SUDDEN.map(e=>['S',e.id])]`);
  for (const [src, id] of all) {
    const list = src === 'E' ? 'EVENTS' : 'SUDDEN';
    const n = run(`${list}.find(e=>e.id==='${id}').c.length`);
    for (let i = 0; i < n; i++) for (const ok of [true, false]) {
      let out;
      try {
        out = run(`(()=>{fresh('big4',{kids:1,kidY:[2030],married:true,house:true,mortgage:10,loan:500});const L=loveState();L.st='married';L.aff=60;syncLove();
          const ev=variant(${list}.find(e=>e.id==='${id}'),1),c=ev.c[${i}];const br=c.d?(${ok}?c.ok:c.ng):c;
          applyEff(br.e,[],ev.t);const xt=br.fx?br.fx(S):'';return [ev.t,ev.x,c.t,br.r,typeof xt==='string'?xt:''].join(' ')})()`);
      } catch (e) { problems.push(`${id} 選項 ${i + 1}：程式出錯 ${e.message}`); continue; }
      check(`${id} 選項 ${i + 1}${ok ? '成功' : '失敗'}`, out);
    }
  }
}

/* 1. 一般格式的新事件（咖啡廳、自己開業、孩子長大）：在對的工作底下，每個選項的成功和失敗都跑一次 */
for (const [list, job] of [['EVENTS_CAFE', 'cafe'], ['EVENTS_SELF', null], ['EVENTS_KIDS', 'big4']]) {
  const ids = run(`${list}.map(e=>e.id)`);
  for (const id of ids) for (let i = 0; i < 3; i++) for (const ok of [true, false]) {
    const out = run(`(()=>{const id='${id}';const j=${JSON.stringify(job)}||(id.startsWith('sp_')?'selfcpa':id.startsWith('bk_')?'selfbook':'creator');
      fresh(j,{kids:1,kidY:[2013]});const ev=variant(EVENTS.find(e=>e.id===id),1);const c=ev.c[${i}];const br=${ok}?c.ok:c.ng;
      applyEff(br.e,[],ev.t);const xt=br.fx?br.fx(S):'';return [ev.t,ev.x,c.t,br.r,xt||''].join(' ')})()`);
    check(`${id} 選項 ${i + 1}${ok ? '成功' : '失敗'}`, out);
  }
}

/* 2. 感情線：每一種日常相處的每個選項 */
const scenes = run(`SCENES.map(s=>s.id)`);
for (const id of scenes) for (let i = 0; i < 3; i++) {
  const out = run(`(()=>{const sc=SCENES.find(s=>s.id==='${id}');fresh('big4',{kids:1,kidY:[2040]});const L=loveState();L.st=sc.w[sc.w.length-1];L.aff=50;syncLove();
    const ev=sceneEv(sc),c=ev.c[${i}],a0=L.aff,o=c.run();return {t:[ev.t,ev.x,ev.sub,c.t,c.sub,o.r,...S.ledger.map(l=>l[0])].join(' '),d:L.aff-a0,want:sc.o[${i}][1]}})()`);
  check(`相處 ${id} 選項 ${i + 1}`, out.t); expect(`相處 ${id} 選項 ${i + 1} 的感情值`, out.d === Math.max(-50, Math.min(50, out.want)));
}

/* 3. 感情線：重要的時刻 */
const milestone = run(`(()=>{const r={};
  fresh();meetEv().c[0].run();r.meet=S.lv.st;
  fresh();S.lv=null;loveState().st='crush';S.lv.aff=45;dateEv(S.lv).c[0].run();r.date=S.lv.st;
  fresh();loveState().st='dating';S.lv.aff=70;S.lv.yrs=3;const c0=S.cash;marryEv(S.lv).c[0].run();r.marry=S.lv.st+' '+(c0-S.cash);
  fresh();loveState().st='dating';S.lv.aff=70;marryEv(S.lv).c[2].run();r.wait=S.lv.st+' '+S.lv.aff;
  fresh();loveState().st='married';S.lv.aff=70;syncLove();babyEv(S.lv).c[0].run();r.baby=S.kids;
  fresh();loveState().st='married';S.lv.aff=70;syncLove();babyEv(S.lv).c[1].run();r.nobaby=S.kids;
  fresh();r.boost=(loveBoost(1),S.lv.st);loveBoost(1);r.boost2=S.lv.aff;
  return r})()`);
expect('遇見一個人 → 曖昧', milestone.meet === 'crush');
expect('告白 → 交往', milestone.date === 'dating');
expect('風光婚禮 → 結婚、淨花 35 萬', milestone.marry === 'married 35');
expect('再等等 → 還在交往、感情 −8', milestone.wait === 'dating 62');
expect('生小孩 → 1 個孩子', milestone.baby === 1);
expect('先不要 → 沒有孩子', milestone.nobaby === 0);
expect('顧感情：單身時開始曖昧，之後感情 +10', milestone.boost === 'crush' && milestone.boost2 === 30);

/* 4. 感情值掉到 0：曖昧淡掉、交往分手、婚後離婚（財產分一半） */
for (const st of ['crush', 'dating', 'married']) {
  const out = run(`(()=>{fresh();const L=loveState();L.st='${st}';L.aff=1;syncLove();const n=[];loveYearEnd(n);return {st:L.st,cash:S.cash,t:n.map(x=>x[1]).join(' ')}})()`);
  check(`感情值歸零（${st}）`, out.t);
  expect(`感情值歸零（${st}）→ 單身`, st === 'crush' ? out.st === 'crush' || out.st === 'single' : out.st === 'single');
  if (st === 'married') expect('離婚 → 財產分一半', out.cash === 250);
}

/* 5. 出軌：每一組工作的暗示、升遷加速、沒被發現、被發現（被告、被開除、分手或離婚） */
const groups = run(`Object.keys(AFFAIR_SET)`);
for (const g of groups) for (const st of ['dating', 'married']) {
  const out = run(`(()=>{const job=AFFAIR_SET['${g}'].jobs[0];fresh(job);const L=loveState();L.st='${st}';L.aff=60;syncLove();
    const ev=affairEv(),txt=[ev.t,ev.x,ev.sub,...ev.c.map(c=>c.t+c.sub)].join(' ');ev.c[0].run();const promo=affairPromo();
    const go=affairGoEv();const t2=[go.t,go.x,...go.c.map(c=>c.t+c.sub)].join(' ');
    const r0=rand;rand=()=>.99;let n=[];loveYearEnd(n);const safe=n.map(x=>x[1]).join(' ');
    rand=()=>0;n=[];loveYearEnd(n);rand=r0;
    return {txt:txt+' '+t2+' '+safe+' '+n.map(x=>x[1]).join(' ')+' '+AFFAIR_SET['${g}'].help(lover()),promo,job:S.job,st:L.st,cash:S.cash,title:S.titles.join(',')}})()`);
  check(`出軌 ${g}（${st}）`, out.txt);
  expect(`出軌 ${g}：升遷加速`, out.promo === true);
  expect(`出軌 ${g}：被發現 → 被開除`, out.job === null);
  expect(`出軌 ${g}：被發現 → ${st === 'married' ? '離婚' : '分手'}`, out.st === 'single');
  expect(`出軌 ${g}：被發現 → 人設崩壞`, out.title.includes('scandal'));
  if (st === 'married') expect(`出軌 ${g}：婚後被發現會留下離婚的紀錄`, run(`S.flags.affairDivorce===1`));
}
const decline = run(`(()=>{fresh('corp');const L=loveState();L.st='married';L.aff=50;syncLove();const ev=affairEv();ev.c[1].run();const a=S.flags.affair;ev.c[2].run();
  const go=affairGoEv();S.flags.affair=1;go.c[1].run();return {a:a||0,aff:L.aff,end:S.flags.affair}})()`);
expect('出軌：裝作沒聽懂 → 沒有出軌', decline.a === 0);
expect('出軌：跟另一半說 → 感情 +8', decline.aff === 58);
expect('出軌：結束這段關係', decline.end === 0);

/* 6. 當兵：兩種服役方式都會退伍、晚一年找工作、存下 15 萬 */
for (const k of run(`Object.keys(ARMY)`)) {
  const out = run(`(()=>{fresh();S.job=null;S.gender='m';const a0=S.age,c0=S.cash;serveArmy('${k}');return {age:S.age-a0,cash:S.cash-c0,stage:S.stage,flag:S.flags.army}})()`);
  expect(`當兵 ${k}`, out.age === 1 && out.cash === 15 && out.stage === 'jobhunt' && out.flag === k);
}

/* 8. 年末結算的機制：過勞後遺症、債務協商、更生、法拍、年金改革、人脈和心態的效果 */
{
  const ye = (setup) => run(`(()=>{fresh('corp');S.stage='yearend';S.yearEvs=[];S.yearTitles=[];S.acts=[];S.st={aca:60,skill:60,eng:50,hp:60,mind:50,net:50};${setup};
    const r0=rand;try{yearEnd()}finally{rand=r0}return {notes:(S.report&&S.report.notes||[]).map(n=>n[1]).join(' '),L:(S.report&&S.report.L||[]).map(l=>l[0]).join(' '),cash:S.cash,flags:S.flags,dead:S.dead,house:S.house,pen:S.pen,perf:S.perf,hp:S.st.hp}})()`);
  let o = ye(`S.st.hp=-40;rand=()=>.9`); check('過勞後遺症', o.notes); expect('過勞：被救回來、留下後遺症', !o.dead && o.flags.sequela === 1);
  o = ye(`S.st.hp=-40;S.flags.sequela=1`); expect('過勞第二次：救不回來', o.dead === '過勞');
  o = ye(`S.cash=-150;S.flags.debtY=2`); check('債務協商', o.notes + o.L); expect('債務協商', o.flags.negotiate === 1);
  o = ye(`S.cash=-1200;S.flags.debtY=3`); check('更生', o.notes + o.L); expect('更生：免掉一部分債務、6 年', o.flags.renew === 1 && o.flags.renewY === 6 && o.cash > -1000);
  o = ye(`S.house=true;S.mortgage=20;S.loan=900;S.cash=-200`); check('法拍', o.notes + o.L); expect('法拍：房子沒了', o.house === false);
  o = ye(`S.job={key:'gov',lvl:2,yrs:5};S.age=62;S.pen=500`); check('年金改革', o.notes); expect('年金改革：退撫少 15%', o.flags.penCut === 1);
  o = ye(`S.st.mind=20`); check('心態太低', o.notes + o.L); expect('心態太低：報復性消費', o.L.includes('報復性消費'));
  o = ye(`S.st.mind=80`); expect('心態好：體力恢復比較快', o.notes.includes('心態 80'));
  o = ye(`S.st.net=80`); expect('人脈 80：多一筆業績', o.L.includes('人脈帶來'));
  o = ye(`S.cash=-50;S.lastCash=-20`); expect('負債預測', o.notes.includes('65 歲時你會欠'));
}

/* 9. 人生里程碑：每一種、每一個版本的文字都要替換乾淨 */
{
  const all = run(`(()=>{fresh('big4');S.job={key:'big4',lvl:2,yrs:3};const out=[];const T=l=>l.map(x=>storyTok(x.replace('{title}','經理'))).join(' ');
    for(const k in MS_CERT)for(const v of MS_CERT[k])out.push(['證照 '+k,T(v)]);
    MS_CERT_GENERIC.forEach((f,i)=>out.push(['證照通用 '+i,T(f('記帳士'))]));
    for(const k in MS_TOP)for(const v of MS_TOP[k])out.push(['爬到頂 '+k,T(v)]);
    MS_WED.forEach((v,i)=>out.push(['結婚 '+i,T(v)]));
    for(const [nm,arr] of [['孩子',MS_KID],['買房',MS_HOUSE],['千萬',MS_K1000],['一億',MS_K10000]])arr.forEach((v,i)=>out.push([nm+' '+i,T(v)]));
    for(const [,key,vs] of MS_LIFE)vs.forEach((v,i)=>out.push([key+' '+i,T(v)]));
    return out})()`);
  for (const [label, txt] of all) check(`里程碑 ${label}`, txt);
  const fired = run(`(()=>{fresh('big4');S.workYears=3;S.job={key:'big4',lvl:1,yrs:2};S.flags={army:'field',wasDebt:1,sequela:1};S.cash=10;S.ms={};AUTO.on=false;
    const ids=[];for(const [ok,key] of MS_LIFE){try{if(ok(S))ids.push(key)}catch(e){}}return ids.join(',')})()`);
  expect('里程碑會觸發：第一份薪水、升遷、退伍、還清債務、從鬼門關回來', ['pay','promo','army','debtfree','sequela'].every(k => fired.split(',').includes(k)));
}

/* 7. 一整年的流程：三個事件 → 感情事件 → 年末結算（含升遷），男女各跑幾年 */
for (const g of ['m', 'f']) {
  const out = run(`(()=>{ui.gender='${g}';ui.seed='year${g}';newGame();AUTO.on=true;AUTO.strat='life';let guard=0;
    while(S.stage!=='end'&&guard++<8000){autoStep();if(S.phase==='work'&&S.age>=40)break}
    const t=[S.ev&&S.ev.t,famText(),(S.log||[]).map(l=>l.h).join(' ')].join(' ');return {t,age:S.age,lv:S.lv&&S.lv.st}})()`);
  check(`一整段人生（${g}）`, out.t); expect(`一整段人生（${g}）跑到 40 歲`, out.age >= 40);
}

console.log(`功能檢查：跑了 ${count} 項`);
if (problems.length) { console.log(`有 ${problems.length} 個問題：\n` + problems.join('\n')); process.exit(1); }
console.log('全部通過');
