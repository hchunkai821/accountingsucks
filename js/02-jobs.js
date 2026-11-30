/* 02-jobs.js — 職業 JOBS（職級、薪水、升遷條件、進入門檻）、證照考試 EXAMS、每年可選的行動 ACTS_* */
"use strict";
/* ================= JOBS ================= */
const deg=s=>!!s.edu.deg;
const ex=(s,...k)=>k.reduce((a,x)=>a+((s.exp||{})[x]||0),0);
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pres=s=>s.edu.pres||0;
const GOVJ=['gov','forensic','fsc','customs'];
const JOBS={
  big4:{name:'四大事務所・審計',stress:13,lad:[['審計員',60],['資深審計員',82],['審計副理',115],['審計經理',150],['協理',210],['合夥人',480]],
    req:[null,{y:2,skill:38},{y:2,skill:50},{y:2,skill:60,cert:'CPA'},{y:3,skill:70,net:50,cert:'CPA'},{y:4,skill:80,net:68,cert:'CPA'}],
    entry:s=>deg(s)&&(s.st.skill>=35||s.flags.intern||pres(s)>=4||s.flags.gA),flavor:'凌晨兩點的盤點、吃不完的晚餐便當，一年後你就是業界搶手的人才。'},
  tax:{name:'四大事務所・稅務',stress:11,lad:[['稅務專員',58],['資深稅務專員',78],['稅務副理',108],['稅務經理',140],['稅務協理',195],['稅務合夥人',420]],
    req:[null,{y:2,skill:38},{y:2,skill:50},{y:2,skill:60},{y:3,skill:70,net:50,cert:'CPA'},{y:4,skill:80,net:68,cert:'CPA'}],
    entry:s=>deg(s)&&(s.st.skill>=35||s.flags.gC||s.flags.taxm),flavor:'移轉訂價、跨境租稅、每年五月的營所稅申報季。'},
  local:{name:'中小型會計師事務所',stress:8,lad:[['記帳助理',36],['查帳員',48],['主任',62],['經理',85]],
    req:[null,{y:1},{y:3,skill:42},{y:4,skill:56}],entry:s=>true,flavor:'一個人扛五十家客戶的帳，老闆娘會送你自己種的芭樂。'},
  corp:{name:'上市櫃公司財會部',stress:7,lad:[['會計專員',48],['資深會計',62],['會計課長',85],['財會經理',125],['財務長',300]],
    req:[null,{y:2,skill:38},{y:3,skill:52},{y:3,skill:64,net:40},{y:5,skill:76,net:65}],entry:s=>deg(s)||s.st.skill>=45,flavor:'每月五號結帳，年底跟事務所的學弟妹互相折磨。'},
  gov:{name:'公務員（國稅局／審計部）',stress:4,lad:[['薦任六職等',56],['薦任八職等',70],['科長',90],['簡任專門委員',120],['主任秘書',145]],
    req:[null,{y:3},{y:4,skill:45},{y:5,skill:58,net:32},{y:5,skill:68,net:48}],entry:s=>s.certs['高考'],flavor:'鐵飯碗。準時下班，但公文會旅行。'},
  bank:{name:'銀行・企業授信',stress:8,lad:[['授信專員',55],['襄理',78],['副理',100],['經理',135],['協理',200]],
    req:[null,{y:2,skill:40,net:28},{y:3,skill:50,net:38},{y:3,skill:60,net:50},{y:4,skill:68,net:64}],entry:s=>deg(s)&&s.st.skill>=30&&(s.st.net>=18||s.flags.fin),flavor:'看懂財報才敢借錢出去。業績壓力也是真的。'},
  ib:{name:'券商・IPO 承銷',stress:17,lad:[['承銷專員',95],['副理',140],['VP',200],['董事總經理',450]],
    req:[null,{y:2,skill:62},{y:3,skill:70,net:50},{y:4,skill:80,net:72}],entry:s=>deg(s)&&s.st.skill>=52&&(pres(s)>=4||s.flags.gF)&&(s.st.eng>=40||s.flags.fin||s.flags.gF||s.certs['證券高業']),flavor:'敲鐘那天最風光，敲鐘前三個月最想死。'},
  inaudit:{name:'企業內部稽核',stress:5,lad:[['稽核專員',58],['資深稽核',75],['稽核主管',105],['稽核長',165]],
    req:[null,{y:2,skill:46},{y:3,skill:57,net:34},{y:4,skill:68,net:50}],entry:s=>deg(s)&&(s.st.skill>=44||s.certs.CIA),flavor:'公司裡最不受歡迎、但大家都怕你的人。'},
  startup:{name:'新創公司財務',stress:12,lad:[['財會一人部門',62],['財務主管',95],['新創 CFO',150]],
    req:[null,{y:2,skill:46,net:38},{y:2,skill:60,net:54}],entry:s=>(s.st.net>=30&&s.st.skill>=34)||s.flags.startupInvite,flavor:'薪水普通、選擇權很多。可能財富自由，也可能下個月公司就收掉。'},
  forensic:{name:'調查局・鑑識會計',stress:11,lad:[['調查官',72],['調查專員',90],['組長',115],['處長',150]],
    req:[null,{y:3,skill:46},{y:4,skill:60,net:32},{y:5,skill:72,net:48}],entry:s=>s.certs['調查特考'],flavor:'追金流、破大案。會計界的柯南。'},
  abroad:{name:'新加坡・區域財務',stress:10,lad:[['Regional Accountant',115],['Finance Manager',180],['Regional Controller',280],['APAC CFO',450]],
    req:[null,{y:2,skill:60,eng:66},{y:3,skill:70,eng:74,net:48},{y:4,skill:80,eng:80,net:68}],entry:s=>deg(s)&&((s.st.eng>=75&&s.st.skill>=58)||(s.certs.USCPA&&s.st.eng>=62)||(s.flags.intl&&s.st.eng>=68&&s.st.skill>=55)||s.flags.abroadInvite),flavor:'薪水漂亮、房租更漂亮。每年只回台灣過年。'},
  data:{name:'轉職・資料分析',stress:9,lad:[['資料分析師',70],['資深分析師',100],['數據主管',150],['數據長',230]],
    req:[null,{y:2,skill:48},{y:3,skill:60,net:34},{y:4,skill:72,net:52}],entry:s=>s.certs['資料分析學程']||s.flags.gI||(s.flags.cs&&s.st.skill>=48),flavor:'從 Excel 進化到 Python。原來 VLOOKUP 是一切的起點。'},
  esg:{name:'ESG 永續顧問',stress:9,lad:[['永續顧問',62],['資深顧問',85],['永續經理',120],['永續總監',180]],
    req:[null,{y:2,skill:44},{y:3,skill:56,net:38},{y:4,skill:67,net:56}],entry:s=>deg(s)&&(s.certs['永續管理師']||s.st.skill>=54||s.flags.esgexp),flavor:'碳盤查、永續報告書、氣候揭露。最近全世界都在找你。'},
  tutor:{name:'補習班・會計名師',stress:9,lad:[['助教',40],['講師',85],['人氣講師',150],['補教天王',320]],
    req:[null,{y:2,mind:52},{y:3,net:48,mind:56},{y:4,net:66,mind:62}],entry:s=>s.certs.CPA||s.certs['高考'],flavor:'上課講笑話、下課改考卷。學生上榜就是你的業績。'},
  semi:{name:'半導體大廠・財會',stress:9,bonusMul:2.2,lad:[['財會工程師',72],['資深財會',92],['財會課長',125],['財會處長',190],['財務副總',340]],
    req:[null,{y:2,skill:46},{y:3,skill:56,net:34},{y:4,skill:68,net:50},{y:5,skill:78,net:66}],entry:s=>deg(s)&&s.st.skill>=45&&(pres(s)>=3||s.flags.master||ex(s,'big4','corp','inaudit')>=3),flavor:'員工分紅很香，但晶圓廠不睡覺，結帳也不睡覺。'},
  fpa:{name:'外商科技公司・FP&A',stress:9,lad:[['Financial Analyst',85],['Senior Analyst',118],['FP&A Manager',170],['Finance Director',260]],
    req:[null,{y:2,skill:52,eng:58},{y:3,skill:62,eng:65,net:40},{y:4,skill:72,eng:72,net:58}],entry:s=>deg(s)&&s.st.skill>=48&&(s.st.eng>=55||(s.certs.CMA&&s.st.eng>=45)||(s.flags.intl&&s.st.eng>=48)),flavor:'預算、預測、跟美國總部的凌晨視訊會議。'},
  swe:{name:'科技公司・軟體工程師',stress:10,lad:[['軟體工程師',80],['資深工程師',120],['技術主管',170],['技術長',280]],
    req:[null,{y:2,skill:55},{y:3,skill:65,net:30},{y:4,skill:76,net:50}],entry:s=>s.flags.cs&&s.st.skill>=50&&(s.edu.major==='cs'||s.flags.gI||ex(s,'data','fintech')>=2||(s.flags.codeY||0)>=3),flavor:'從借貸到 Bug。懂財務的工程師，在帳務系統團隊特別吃香。'},
  pm:{name:'科技公司・產品經理',stress:11,lad:[['產品經理',78],['資深 PM',112],['產品總監',170],['產品長',270]],
    req:[null,{y:2,net:45},{y:3,net:55,skill:55},{y:4,net:68,skill:65}],entry:s=>(s.st.net>=40&&ex(s,'data','swe','fintech','startup')>=2)||(s.flags.biz&&s.st.net>=40&&s.st.skill>=45),flavor:'工程師覺得你不懂技術，業務覺得你不懂客戶。你懂的是：數字。'},
  fund:{name:'投信・研究員／基金經理',stress:13,lad:[['研究員',82],['資深研究員',118],['基金經理',210],['投資長',380]],
    req:[null,{y:2,skill:60},{y:3,skill:68,net:40,cert:'CFA'},{y:5,skill:80,net:60,cert:'CFA'}],entry:s=>deg(s)&&s.st.skill>=55&&(s.certs.CFA||s.cfa>=1||s.flags.fin||s.flags.gF||ex(s,'ib','bank')>=3),flavor:'每天早上七點晨會，績效每天都攤在網路上。'},
  wealth:{name:'銀行・理財專員',stress:11,bonusMul:3,lad:[['理財專員',48],['資深理專',75],['理財經理',115],['分行經理',165]],
    req:[null,{y:2,net:45},{y:3,net:58,mind:50},{y:4,net:70,skill:55}],entry:s=>deg(s)&&(s.st.net>=35||s.certs['信託業務員']||s.certs['證券高業']),flavor:'底薪普通、獎金看業績。客戶的人生，有時候就在你的一句建議裡。'},
  fintech:{name:'金融科技公司・風控',stress:11,lad:[['風控專員',68],['風控主管',105],['營運長',190]],
    req:[null,{y:2,skill:55,net:35},{y:3,skill:66,net:52}],entry:s=>s.flags.cs&&(s.flags.fin||ex(s,'bank','wealth','ib')>=2||s.st.skill>=60),flavor:'行動支付、虛擬帳戶、反洗錢模型。法規和程式碼一樣重要。'},
  vc:{name:'創投・投資經理',stress:12,lad:[['投資經理',125],['投資副總',210],['創投合夥人',420]],
    req:[null,{y:3,net:65,skill:68},{y:4,net:78,skill:76}],entry:s=>s.st.net>=55&&(ex(s,'ib','fund')>=3||ex(s,'big4','tax')>=5||ex(s,'startup')>=3),flavor:'每週看二十個 pitch，投一家。看財報的眼光就是你的武器。'},
  lawyer:{name:'商務律師事務所・公司法／併購',stress:14,lad:[['受雇律師',90],['資深律師',135],['協同主持律師',200],['合夥律師',420]],
    req:[null,{y:3,skill:55,aca:60},{y:3,skill:66,net:50},{y:4,skill:76,net:68}],entry:s=>s.certs['律師'],flavor:'看得懂財報的律師，是併購案裡最搶手的人。公司法、證交法、契約，加上你的借貸。'},
  legal:{name:'上市公司法務・法遵',stress:7,lad:[['法務專員',58],['資深法務',78],['法務經理',110],['法遵長',170]],
    req:[null,{y:2,skill:44},{y:3,skill:56,net:36},{y:4,skill:66,net:52}],entry:s=>deg(s)&&(s.flags.law||s.certs['律師']||s.certs.CIA),flavor:'股東會、董事會議事錄、洗錢防制。公司每一個簽名，都先經過你。'},
  fsc:{name:'金管會・金融檢查',stress:6,lad:[['檢查員',62],['資深檢查員',78],['檢查科長',98],['檢查局副局長',140]],
    req:[null,{y:3,skill:48},{y:4,skill:60,net:34},{y:5,skill:70,net:50}],entry:s=>s.certs['高考']&&s.st.skill>=48,flavor:'銀行、保險、證券公司最怕的那通電話：「下週我們要去實地檢查。」'},
  fas:{name:'四大・併購顧問（財務盡職調查）',stress:15,lad:[['顧問',85],['資深顧問',120],['協理',175],['併購顧問合夥人',460]],
    req:[null,{y:2,skill:58},{y:3,skill:68,net:48},{y:4,skill:78,net:70}],entry:s=>deg(s)&&s.st.skill>=55&&(ex(s,'big4','tax')>=2||s.certs.CPA||s.certs.CFA),flavor:'買一家公司之前，先由你把它的帳翻過來看。你一句「這裡有問題」，價格就少十億。'},
  twse:{name:'證交所・上市審查',stress:8,lad:[['審查專員',66],['資深審查員',86],['審查組長',115],['上市審查部經理',160]],
    req:[null,{y:3,skill:52},{y:3,skill:62,net:40},{y:4,skill:72,net:55}],entry:s=>deg(s)&&s.st.skill>=52&&(s.certs.CPA||ex(s,'big4','ib','fas')>=3),flavor:'每一家想敲鐘的公司，都要先過你這一關。'},
  itaudit:{name:'四大・資訊系統稽核（IT 稽核）',stress:11,lad:[['IT 稽核員',68],['資深 IT 稽核',92],['IT 稽核經理',135],['風險諮詢合夥人',400]],
    req:[null,{y:2,skill:48},{y:3,skill:60,net:40},{y:4,skill:74,net:62}],entry:s=>deg(s)&&(s.certs.CISA||(s.flags.cs&&s.st.skill>=48)),flavor:'查的不是傳票，是系統權限和程式邏輯。會計懂、系統也懂的人，全台灣都在搶。'},
  erp:{name:'ERP 系統導入顧問',stress:10,lad:[['導入顧問',62],['資深顧問',88],['專案經理',125],['顧問總監',185]],
    req:[null,{y:2,skill:46},{y:3,skill:58,net:40},{y:4,skill:68,net:56}],entry:s=>deg(s)&&s.st.skill>=44&&(s.flags.cs||ex(s,'corp','big4','semi')>=2),flavor:'幫企業把整套帳搬進新系統。上線那天，全公司的財會都在看你。'},
  credit:{name:'信用評等分析師',stress:9,lad:[['評等分析師',75],['資深分析師',100],['評等董事',145],['評等總監',210]],
    req:[null,{y:2,skill:54},{y:3,skill:64,net:40},{y:4,skill:74,net:55}],entry:s=>deg(s)&&s.st.skill>=50&&(s.flags.econ||s.flags.stat||s.flags.fin||s.certs.CFA),flavor:'一個英文字母的評等，決定一家公司要多付幾億利息。'},
  customs:{name:'關務署・關務人員',stress:5,lad:[['關務員',55],['高級關務員',68],['課長',85],['關務署副署長',135]],
    req:[null,{y:3},{y:4,skill:45},{y:5,skill:60,net:40}],entry:s=>s.certs['關務特考'],flavor:'貨櫃裡裝的是什麼、發票上寫的是多少，都要對得起來。'},
  npo:{name:'非營利組織・財務長',stress:5,lad:[['會計專員',42],['財務主管',58],['財務長',80],['執行長',110]],
    req:[null,{y:2,skill:40},{y:3,skill:52,net:45},{y:4,skill:60,net:62,mind:60}],entry:s=>deg(s)&&s.st.skill>=38&&(s.flags.biz||s.st.mind>=55),flavor:'每一筆捐款都要交代得清清楚楚。薪水不高，但你知道錢去了哪裡。'},
  selfbook:{name:'自營記帳士事務所',special:true,stress:9,title:'記帳士老闆',entry:s=>s.certs['記帳士']&&s.cash>=30,cost:30,flavor:'自己當老闆。客戶越多賺越多，但每個客戶都覺得你應該隨傳隨到。'},
  selfcpa:{name:'自營會計師事務所',special:true,stress:12,title:'執業會計師',entry:s=>s.certs.CPA&&((s.exp.big4||0)+(s.exp.local||0)>=2||s.flags.cpaTrain)&&s.cash>=100,cost:100,flavor:'掛上自己名字的招牌。簽證、稅務、顧問一手包。'},
  creator:{name:'全職財會 YouTuber',special:true,stress:8,title:'財會網紅',entry:s=>s.fans>=8,flavor:'「今天來聊聊為什麼你的薪水存不了錢」——演算法是你的新老闆。'},
  cafe:{name:'轉行開咖啡廳',special:true,stress:10,title:'咖啡廳老闆',entry:s=>s.cash>=150,cost:150,flavor:'受夠了數字，想聞咖啡香。至少你的店帳會是全台最漂亮的。'},
  grad:{name:'研究所',special:true,stress:5,title:'研究生',entry:s=>false,flavor:''},
};
const accOK=s=>['acc','accinfo'].includes(s.edu.major)||s.flags.accCredits;
const degOK=s=>deg(s)||(s.phase==='uni'&&!s.job&&s.sy>=4);
/* 考試難度：以「標準考生」（相關能力平均 60、有認真準備，擲骰修正 +2）為基準。
   門檻 = 23 − 20 × 標準考生的及格機率。實際機率會隨玩家能力上下浮動。
   排序：記帳士 45% ＞ 高考、US CPA 每科、CFA 每級、CMA、CIA、CISA 30% ＞ 關務、會計師每科 25% ＞ 調查局筆試 20%（推估，查無官方資料）＞ 律師 10%
   US CPA、CFA 都比台灣會計師簡單一級 */
/* 報名費（萬元，記到小數第二位；1 美元約 32 元）
   公務人員考試規費收費標準（2025/9/1 施行）：高考三級、特考三等筆試 1,800 元；體能測驗 1,000 元；口試比照高考三級 1,500 元
   專門職業及技術人員考試規費收費標準（2025/9/1 施行）：高等考試（會計師）2,300 元；律師第一試 1,000 元、第二試 2,300 元；普通考試（記帳士）2,000 元
   證券商高級業務員：2026 年場次 250 元（104 學習整理）；信託業務人員：筆試 565 元（2017 年報導，之後未查到調整）
   US CPA 每科 $268.59＋國際考場費 $390，4 科約 9 萬；CFA 每級 $1,490 約 5 萬；CMA 約 $1,325、CIA 約 $1,250 各約 4 萬；CISA $760 約 2 萬
   分關卡的考試（律師、調查局）依 stageFee 每考一關收一次 */
const EXAMS={
  CPA:{name:'會計師考試',subj:7,info:'7 科：國文（作文）＋專業 6 科（中級會計學、高等會計學、成本會計與管理會計、審計學、公司法證交法商會法、稅務法規）｜科別及格，及格科目保留 3 年｜年紀越大越難抽出時間準備',dc:18,st:['aca','skill'],cost:0.23,diff:'地獄',ok:s=>degOK(s)&&accOK(s),why:'需大學學歷＋會計學分'},
  '記帳士':{name:'記帳士考試',info:'5 科：國文＋會計學概要、記帳相關法規概要、稅務相關法規概要、租稅申報實務｜看總成績',dc:14,st:['aca','skill'],cost:0.2,diff:'普通',ok:s=>!s.certs.CPA&&(degOK(s)||(s.edu.hsKind==='voc'&&s.phase!=='hs')),why:'需高職商科或大學學歷（已是會計師就不必考）'},
  '高考':{name:'高考三級（會計）',info:'8 科：國文、法學知識與英文＋財政學、會計審計法規、中級會計學、成本與管理會計、政府會計、審計學｜看總成績',dc:17,st:['aca','skill'],cost:0.18,diff:'困難',ok:degOK,why:'需大學學歷'},
  '調查特考':{name:'調查局特考三等（財經實務組）',stages:[['筆試',null],['體能測驗','hp'],['口試','mind']],stageFee:[0.18,0.1,0.15],info:'三關：筆試 6 科（共同 2＋專業 4）→ 體能測驗 → 口試，要一路過關',dc:19,st:['aca','hp'],cost:0,diff:'困難',ok:degOK,why:'需大學學歷'},
  USCPA:{name:'美國會計師 US CPA',subj:4,info:'4 科：AUD、FAR、REG 三科核心＋1 科選考｜可以一科一科考，及格科目保留 30 個月',dc:17,st:['eng','skill'],cost:9,diff:'中等・很貴',ok:s=>degOK(s)&&accOK(s)&&s.st.eng>=30,why:'需學歷、會計學分、英文 30'},
  CFA:{name:'CFA 特許金融分析師',subj:3,info:'三個級別（Level I～III），要一級一級往上考',dc:17,st:['skill','eng'],cost:5,diff:'困難・很貴',ok:s=>degOK(s),why:'需大學學歷'},
  CIA:{name:'國際內部稽核師 CIA',subj:3,info:'3 科（Part 1～3）｜可以一科一科考，第一次報考起 3 年內要考完',dc:17,st:['skill','aca'],cost:4,diff:'中等',ok:degOK,why:'需大學學歷'},
  '永續管理師':{name:'永續管理師（民間證照）',info:'不是國家考試，由民間機構發證，上課後一次測驗',dc:7,st:['skill','aca'],cost:2,diff:'簡單',ok:s=>s.phase!=='hs',why:''},
  '律師':{name:'律師考試',stages:[['第一試',null],['第二試',null]],stageFee:[0.1,0.23],info:'兩試：第一試綜合法學（一）（二）→ 第二試 5 科必考＋1 科選考（申論）',dc:21,st:['aca','mind'],cost:0,diff:'地獄',ok:s=>degOK(s)&&s.flags.law,why:'需修滿法律學分（大學修法律輔系，或下班讀法律學分班）'},
  '證券高業':{name:'證券商高級業務員',info:'3 科：法規、投資學、財務分析',dc:9,st:['skill','aca'],cost:0.03,diff:'普通',ok:s=>s.phase!=='hs',why:''},
  '信託業務員':{name:'信託業務人員',info:'2 科：信託法規、信託實務',dc:7,st:['skill','aca'],cost:0.06,diff:'簡單',ok:s=>s.phase!=='hs',why:''},
  CMA:{name:'美國管理會計師 CMA',subj:2,info:'2 科（Part 1、Part 2）｜可以一科一科考，第一次報考起 3 年內要考完',dc:17,st:['skill','eng'],cost:4,diff:'中等・很貴',ok:s=>degOK(s)&&s.st.eng>=35,why:'需大學學歷、英文 35'},
  CISA:{name:'國際電腦稽核師 CISA',info:'1 次考試，涵蓋資訊系統稽核五大領域',dc:17,st:['skill','aca'],cost:2,diff:'中等・很貴',ok:degOK,why:'需大學學歷'},
  '關務特考':{name:'關務特考三等（關稅會計）',info:'筆試：共同科目＋專業科目（含中級會計學、審計學）',dc:18,st:['aca','eng'],cost:0.18,diff:'困難',ok:degOK,why:'需大學學歷'},
  '資料分析學程':{name:'Python 資料分析學程',info:'修課＋期末專題，不是國家考試',dc:12,st:['skill','aca'],cost:6,diff:'中等',ok:s=>s.phase==='work'||s.flags.cs,why:'大學需修資工課'},
};

/* ================= ACTIONS ================= */
const isVoc=s=>s.edu.hsKind==='voc';
const ACTS_HS=[
  {id:'study',n:'認真念書',fx:'校排大幅提升 ・ 學力 +2 ・ 心態 -3',e:{aca:2,mind:-3}},
  {id:'cram',n:'去補習班',fx:'學力 +3 ・ 校排提升 ・ 升學考試 +1',e:{aca:3,mind:-3,hp:-2}},
  {id:'club',n:'社團活動',fx:'人脈 +3 ・ 心態 +3 ・ 學習歷程 +1',e:{net:3,mind:3,port:1}},
  {id:'comp',n:'參加競賽／專題',fx:'學習歷程 +1 ・ 專業 +2',e:{port:1,skill:2,hp:-2}},
  {id:'license',n:'考技能檢定',fx:'挑戰丙級→乙級，乙級可走技優',e:{skill:2,mind:-2},voc:1},
  {id:'volunteer',n:'志工服務',fx:'學習歷程 +1 ・ 心態 +3',e:{port:1,mind:3,net:1}},
  {id:'part',n:'打工',fx:'存款 +6 萬 ・ 體力 -3 ・ 校排下降',e:{cash:6,hp:-3}},
  {id:'sport',n:'運動／校隊',fx:'體力 +6 ・ 心態 +2',e:{hp:6,mind:2}},
  {id:'love',n:'談戀愛',fx:'心態 +6 ・ ？',e:{mind:6}},
  {id:'chill',n:'打電動耍廢',fx:'心態 +8 ・ 體力 +3 ・ 校排下降',e:{mind:8,hp:3}},
];
const ACTS_UNI=[
  {id:'study',n:'認真讀書顧 GPA',fx:'系排大幅提升 ・ 學力 +2',e:{aca:2,mind:-2}},
  {id:'cpacram',n:'補習會計師',fx:'專業 +3 ・ 會計師考試 +1（永久）・ -6 萬',e:{skill:3,cash:-6,mind:-2}},
  {id:'club',n:'社團／系學會',fx:'人脈 +4 ・ 心態 +4',e:{net:4,mind:4}},
  {id:'intern',n:'事務所寒暑假實習',fx:'專業 +3 ・ 有機會拿實習經歷',e:{skill:3,hp:-5},min:2},
  {id:'research',n:'跟教授做專題',fx:'研究所推甄大加分 ・ 學力 +2',e:{aca:2,hp:-3},min:3},
  {id:'exch',n:'出國交換',fx:'英文 +10 ・ 心態 +6 ・ -20 萬',e:{eng:10,mind:6,cash:-20}},
  {id:'part',n:'打工／家教',fx:'存款 +8 萬 ・ 體力 -4',e:{cash:8,hp:-4}},
  {id:'love',n:'談戀愛',fx:'心態 +8 ・ ？',e:{mind:8}},
  {id:'chill',n:'打電動耍廢',fx:'心態 +10 ・ 體力 +5',e:{mind:10,hp:5}},
  {id:'exam',n:'準備考試',fx:'選一張證照，年底應考',e:{hp:-4,mind:-5},min:4},
];
const ACTS_GRAD=[
  {id:'thesis',n:'認真寫論文',fx:'學力 +3 ・ 專業 +2',e:{aca:3,skill:2,hp:-3}},
  {id:'ta',n:'當助教／接計畫',fx:'存款 +6 萬 ・ 人脈 +2',e:{cash:6,net:2,hp:-2}},
  {id:'intern',n:'企業實習',fx:'專業 +3 ・ 實習經歷',e:{skill:3,hp:-4}},
  {id:'cpacram',n:'補習會計師',fx:'專業 +3 ・ 會計師考試 +1・ -6 萬',e:{skill:3,cash:-6,mind:-2}},
  {id:'exch',n:'出國交換',fx:'英文 +10 ・ -20 萬',e:{eng:10,mind:6,cash:-20}},
  {id:'code',n:'修程式課',fx:'專業 +2 ・ 解鎖資料分析',e:{skill:2}},
  {id:'love',n:'談戀愛',fx:'心態 +8 ・ ？',e:{mind:8}},
  {id:'chill',n:'耍廢',fx:'心態 +10 ・ 體力 +5',e:{mind:10,hp:5}},
  {id:'exam',n:'準備考試',fx:'選一張證照，年底應考',e:{hp:-4,mind:-5}},
];
const ACTS_WORK=[
  {id:'grind',n:'埋頭苦幹',fx:'績效 +18 ・ 專業 +2 ・ 體力 -8',e:{perf:18,skill:2,hp:-8,mind:-4}},
  {id:'exam',n:'下班準備考試',fx:'選一張證照，年底應考',e:{hp:-6,mind:-6}},
  {id:'network',n:'經營人脈',fx:'人脈 +4 ・ 績效 +4 ・ -3 萬',e:{net:4,perf:4,cash:-3}},
  {id:'learn',n:'進修英文',fx:'英文 +5 ・ -5 萬',e:{eng:5,cash:-5}},
  {id:'night',n:'讀進修部（拿學位）',fx:'讀滿 4 年拿大學學歷 ・ -6 萬',e:{aca:2,hp:-5,cash:-6},cond:s=>!deg(s)},
  {id:'cpatrain',n:'參加會計師職前訓練',fx:'沒在事務所待滿 2 年也能開業 ・ -3 萬',e:{skill:1,mind:-2,cash:-3},cond:s=>s.certs.CPA&&!s.flags.cpaTrain&&(s.exp.big4||0)+(s.exp.local||0)<2},
  {id:'credits',n:'補修會計學分',fx:'修完就能考會計師 ・ -4 萬',e:{skill:2,cash:-4},cond:s=>deg(s)&&!accOK(s)},
  {id:'lawnight',n:'下班讀法律學分班',fx:'修滿 2 年可考律師 ・ -5 萬',e:{aca:2,hp:-4,cash:-5},cond:s=>deg(s)&&!s.flags.law},
  {id:'code',n:'下班學程式',fx:'專業 +2 ・ 學滿 3 年可轉工程師',e:{skill:2,hp:-4,mind:-2}},
  {id:'rest',n:'好好休息',fx:'體力 +14 ・ 心態 +10',e:{hp:14,mind:10}},
  {id:'travel',n:'出國旅遊',fx:'心態 +18 ・ 體力 +6 ・ -10 萬',e:{mind:18,hp:6,cash:-10,eng:1}},
  {id:'invest',n:'投資理財',fx:'年底擲骰決定存款漲跌',e:{}},
  {id:'side',n:'經營財會自媒體',fx:'粉絲 + ？ ・ 體力 -5',e:{hp:-5}},
  {id:'love',n:'顧感情／顧家庭',fx:'心態 +10 ・ ？',e:{mind:10}},
  {id:'hunt',n:'積極投履歷',fx:'年底多拿到職缺',e:{mind:-2}},
  /* 安靜離職（quiet quitting）：不是真的辭職，是人還在、心已經離職，只做分內的事 */
  {id:'quiet',n:'安靜離職（只做分內的事）',fx:'不是真的辭職：不加班、不爭取表現 ・ 績效 -12 ・ 心態 +10 ・ 體力 +8',e:{perf:-12,mind:10,hp:8}},
];
