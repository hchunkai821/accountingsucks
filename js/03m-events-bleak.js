/* 03m-events-bleak.js — 更厭世的人生：照顧離職、會計師的連帶責任、孩子啃老、年金改革。
   （過勞的後遺症、房子被法拍、債務協商、更生在 06-game.js 的年末結算裡） */
"use strict";
const kidAgeOf=s=>s.kidY&&s.kidY.length?s.year-s.kidY[0]:-1;
const quitToCare=s=>{if(s.job){s.job=null;return '你辭掉了工作，回家照顧。'}return ''};
const EVENTS_BLEAK=[
 /* 長照開始之後：看護辭職了 */
 XF('bl_carequit',s=>work(s)&&s.job&&(s.flags.careY||0)>0&&!s.flags.careQuitAsk,'看護辭職了','{rel}的看護突然說要回國，下週就走。{rel}現在需要有人二十四小時照顧。',[
  ['辭職回家，自己照顧{rel}','mind',14,{mind:3,net:-3},'你陪{rel}走過了最後這段路。{rel}握著你的手說：「謝謝你回來。」',{mind:-3,hp:-3},'全天照顧比上班還累。你常常半夜醒來，確認{rel}還有呼吸。',s=>{s.flags.careQuitAsk=1;return quitToCare(s)},s=>{s.flags.careQuitAsk=1;return quitToCare(s)}],
  ['請一位新的外籍看護，自己下班接手','hp',11,{hp:2,cash:-8},'新看護很快就上手了。你每天下班就回家陪{rel}吃晚餐。',{hp:-2,cash:-8},'新看護等了三個月才來，那三個月你每天睡不到五小時。',s=>{s.flags.careQuitAsk=1;s.flags.careY=(s.flags.careY||0)+2;return '（長照費用多延長 2 年）'},s=>{s.flags.careQuitAsk=1;s.flags.careY=(s.flags.careY||0)+2;return '（長照費用多延長 2 年）'}],
  ['送{rel}去長照機構','mind',6,{mind:1,cash:-15},'機構的照顧很專業，你每個週末都去看{rel}。',{mind:-3,cash:-15},'{rel}在機構裡一直說想回家，你每次離開都很難受。',s=>{s.flags.careQuitAsk=1;return ''},s=>{s.flags.careQuitAsk=1;return ''}]]),
 /* 會計師的連帶責任：簽證過的客戶爆出財報不實 */
 XF('bl_liability',s=>work(s)&&s.certs.CPA&&s.age>=35&&(inJob(s,'selfcpa')||(inJob(s,'big4','local')&&s.job.lvl>=3)),'你簽過的客戶出事了','新聞快報：你三年前簽證的一家上市公司，被檢調查出財報不實，虛增營收十億。投資人求償的名單上，有你的名字。',[
  ['調出當年的工作底稿，證明自己已經盡了查核責任','skill',14,{skill:3},'你的底稿很完整，法院認定你已盡專業上的注意義務，不用賠償。',{mind:-3,cash:-60},'底稿裡有一個抽樣程序做得不夠，你被判連帶賠償 60 萬，還被會計師懲戒委員會申誡。'],
  ['跟投資人保護中心和解','net',11,{net:2,cash:-30},'你付了 30 萬和解，事情沒有鬧大。',{mind:-2,cash:-50},'和解金談到 50 萬，消息還是上了新聞。'],
  ['請事務所的律師全權處理','mind',6,{mind:1,cash:-10},'律師處理得很好，你只付了律師費。',{mind:-3,cash:-20},'官司拖了三年，你每次開庭都要請假。']],
  {once:1}),
 /* 孩子啃老 */
 XF('bl_kidhome',s=>work(s)&&kidAgeOf(s)>=23&&kidAgeOf(s)<=27,'孩子回家住了','孩子大學畢業兩年了，說：「我還在找自己想做的事，可以先回家住嗎？」',[
  ['讓孩子回家住，每個月給零用錢','mind',14,{mind:2,cash:-12},'孩子在家待了一年，最後找到了一份自己喜歡的工作，第一份薪水就請你吃飯。',{mind:-3,cash:-24},'一年變兩年，孩子每天睡到中午，零用錢越給越多。'],
  ['陪孩子一起找工作，幫忙改履歷','net',11,{net:2},'你幫孩子改了五次履歷，孩子拿到了三個面試。',{mind:-2},'孩子覺得你很煩：「我自己會找。」'],
  ['讓孩子回家住，但要付房租','mind',6,{mind:1,cash:2},'孩子每個月準時付房租，也更積極找工作了。',{mind:-1},'孩子說：「住家裡還要付錢？」那陣子你們很少說話。']],
  {once:1}),
];
for(const e of EVENTS_BLEAK)EVENTS.push(e);
