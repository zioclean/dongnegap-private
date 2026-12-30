/* 동네값 도우미 (2026-12-29)
   질문을 분야·지역·조건으로 바꿔서 이미 있는 목록 화면을 대신 눌러 준다. 답에 나오는 숫자와 이름은 전부 화면에서 읽은 것이다.
   (지금 꺼 둠, AI_ON) 규칙으로 못 알아들은 질문만 /api/ask (Cloudflare Workers AI)로 보내 분야·지역·조건을 받는다. AI가 쓴 문장은 보여주지 않는다. */
(()=>{
const $$=s=>document.querySelector(s), E=s=>esc(s), wait=ms=>new Promise(r=>setTimeout(r,ms));
// ── 분야: k 이름, h 주소, n 표시 이름, p 화면 앞글자, w 알아듣는 말
const W=[
 ['pharm','pharm','약국','ph',/약국|약\s?(사|살|파)/],
 ['vpharm','vpharm','동물약국','vt',/동물\s?약국|(강아지|고양이|반려).{0,6}약(국|\s|$)|심장사상충/],
 ['vgroom','vgroom','애견미용','vt',/(애견|강아지|고양이|반려견?|개)\s?(미용|털)|펫\s?미용/],
 ['vhotel','vhotel','애견호텔·유치원','vt',/(애견|강아지|고양이|반려견?|펫)\s?(호텔|유치원|맡)|(강아지|고양이|(^|\s)개)\s?(를|좀)?\s?.{0,6}맡/],
 ['vet','vet','동물병원','vt',/동물\s?병원|수의사|(강아지|고양이|반려견|반려묘|멍멍이|댕댕이|냥이).{0,14}(병원|아파|아픈|토해|다쳤|진료|접종|수술|중성화|건강\s?검진|설사|스케일링)/],
 ['dent','dent','치과병원','dn',/치과|임플란트|이빨|치통|틀니|스케일링|충치|사랑니|잇몸|크라운|교정|이빨|(^|\s)이가\s?(아|시|빠)/],
 ['ped','ped','소아과','pd',/소아과|소아청소년|(아기|애기|아이|애|아들|딸)[가이는도]?\s?.{0,8}(아파|아픈|열|기침|병원|진료|콧물|설사|토|배\s?아|감기|예방\s?접종|두드러기|발진)/],
 ['ent','ent','이비인후과','en',/이비인후과|축농증|비염|중이염|코막|콧물|편도|(^|\s)(목|귀|코)(이|가|에서|에|안이|속이)?\s?.{0,4}(아프|아파|아픈|막|소리|먹먹|붓|부었|물이|피|간지)|코피|이명/],
 ['helper','helper','산후도우미','h',/산후\s?도우미|산모\s?도우미|산후\s?관리사/],
 ['birth','birth','산후조리원','b',/조리원|산후\s?조리/],
 ['obgy','obgy','산부인과','ob',/산부인과|분만|출산\s?병원|아기\s?낳|임신/],
 ['im','im','내과','im',/내과|감기|몸살|독감|배탈|배가?\s?아|체했|장염|속이\s?(쓰|안)|혈압|당뇨/],
 ['kinder','kinder','유치원','kd',/유치원/],
 ['kids','kids','어린이집','k',/어린이집|보육|놀이방|(애|아이|아기|애기|꼬마|아들|딸|손주|손자|손녀)[를을]?\s?.{0,4}(돌봐|봐\s?줄|맡)|(애|아이|아기|애기)\s?(를|좀)?\s?(맡|보내)/],
 ['univ','univ','대학교','un',/대학교?(?!로|병원)|전문대|등록금/],
 ['elem','elem','초등학교','s',/초등\s?학교|초등|초교/],
 ['mid','mid','중학교','s',/중학교|중학/],
 ['high','high','고등학교','s',/고등\s?학교|고교|특목고|자사고|특성화고|마이스터/],
 ['study','study','스터디카페·독서실','st',/스터디\s?카페|독서실|스카(\s|$|있|추)|공부할/],
 ['tutor','tutor','교습소','a',/교습소|과외/],
 ['aca','aca','학원','a',/학원|보습|(영어|수학|피아노|미술|국어|코딩|논술)\s?(배|가르|다닐)/],
 ['dojo','dojo','태권도·도장','d',/태권도|합기도|유도(?!분)|검도|복싱|권투|도장(?!깨)|주짓수/],
 ['swim','swim','수영장','sp',/수영/],
 ['gym','gym','헬스장','sp',/헬스|피트니스|운동할|근력|피티|(^|\s)짐(\s|$)|pt(?![a-z])/i],
 ['pila','pila','필라테스·요가','y',/필라테스|요가/],
 ['golf','golf','골프연습장','gf',/골프/],
 ['care','care','주야간보호센터','sv',/주야간|주간\s?보호|데이\s?케어|노치원|노인\s?유치원|낮.{0,6}(어르신|부모님|어머니|아버지|엄마|아빠|할머니|할아버지|노인)|(어르신|부모님|어머니|아버지|할머니|할아버지|노인).{0,4}낮/],
 ['visit','visit','방문요양','sv',/방문\s?요양|요양\s?보호사|재가|(부모님?|어머니|엄마|아버지|아빠|할머니|할아버지)\s?.{0,6}집(으로|에)\s?.{0,4}(오|와)/],
 ['nhome','nhome','요양원','sv',/요양원|요양\s?병원|(부모님?|어머니|엄마|아버지|아빠|할머니|할아버지|치매|노인)[을를은는이가]?\s?.{0,8}(모실|모시|맡|요양|시설)/],
 ['funeral','funeral','장례식장','sv',/장례|빈소|상을\s?당/],
 ['camp','camp','자연휴양림','cp',/휴양림/],
 ['campg','campg','캠핑장','cg',/캠핑|글램핑|카라반|야영|차박/],
 ['oil','oil','주유소','ol',/주유|기름|휘발유|경유|알뜰/],
 ['sdm','sdm','스드메','',/스드메|웨딩\s?드레스|드레스|스튜디오/],
 ['wed','wed','결혼식장','wd',/예식장|결혼식|웨딩|결혼/],
 ['fair','fair','박람회','',/박람회|전시회|베이비\s?페어/],
 ['apt','apt','아파트','ap',/아파트|관리비/],
 ['isa','isa','이사업체','',/이사(?!\s?청소)|용달|이삿짐/],
 ['pest','clean','소독·방역 업체','',/소독|방역|바퀴|개미|빈대|진드기|해충|벌레|(^|\s)쥐/],
 ['tan','clean','탄성코트 업체','',/탄성/],
 ['grout','clean','줄눈 업체','',/줄눈/],
 ['ac','clean','에어컨청소 업체','',/에어컨/],
 ['wash','clean','세탁기청소 업체','',/세탁기|통돌이|드럼/],
 ['mat','clean','매트리스청소 업체','',/매트리스|침대\s?청소|소파\s?청소/],
 ['move','clean','청소업체','',/청소|준공|미화|쓰레기집|곰팡이|집\s?치워|치워\s?줄/],
 ['shop','shop','쇼핑비교','',/쇼핑|최저가\s?비교|물건\s?(사|살)/]
];
const C=Object.fromEntries(W.map(([k,h,n,p,w])=>[k,{k,h,n,p,w}]));
const MEDK=new Set(['pharm','dent','ped','ent','obgy','im']), CLN9=new Set(['pest','tan','grout','ac','wash','mat','move','isa']);
// 우선순위: 더 구체적인 말이 먼저. 순서가 뒤집히면 안 되는 것만 앞으로
const ORD=['vpharm','vgroom','vhotel','vet','pest','tan','grout','ac','wash','mat','helper','birth','camp','campg','visit','nhome','care','funeral','study','kinder','kids','ped','dent','ent','obgy','im','pharm','oil','swim','gym','pila','golf','dojo','tutor','aca','univ','elem','mid','high','sdm','wed','fair','move','isa','apt','shop'];
function cat(q){ if(/청소기|청소\s?(도구|용품|솔)|세제/.test(q)) return 'shop'; if(/(이사|입주|거주|준공|특수|화재|계단|사무실|건물)\s?청소/.test(q)&&!/에어컨|세탁기|매트리스|줄눈/.test(q)) return 'move';
  if(/약\s?(을|를|좀)?\s?(사|살|파는|구할)/.test(q)&&!/동물|강아지|고양이|반려|치약/.test(q)) return 'pharm';
  if(/청소|미화/.test(q)&&!/에어컨|세탁기|통돌이|드럼|매트리스|침대|소파|줄눈|탄성|소독|방역|청소기/.test(q)) return 'move';
  for(const k of ORD) if(C[k].w.test(q)) return k; return ''; }
const NOHAVE=/식당|맛집|카페(?!.*스터디)|피부과|안과|정형외과|한의원|성형|미용실|네일|호텔|펜션|모텔|부동산|중고차|세차|정비|은행|편의점|피시방|pc방|노래방|영화|도서관|주차장|택배|인테리어|도배|수리|변호사|세무사/i;
// ── 조건
function opts(q,k){ const o={};
  if(/지금|현재|이\s?시간|문\s?연|열려|열린|영업\s?중|진료\s?중/.test(q)) o.now=1;
  if(/토요일|토욜|주말/.test(q)) o.sat=1;
  if(/일요일|일욜|휴일|주말/.test(q)) o.sun=1;
  if(/공휴일/.test(q)){ delete o.sun; o.sun=1; }
  if(/야간|밤|저녁|늦게|심야|퇴근/.test(q)) o.night=1;
  if(/응급실/.test(q)) o.em=1;
  if(/싼|저렴|낮은|최저|싸게|가성비/.test(q)) o.cheap=1;
  if(/추천|믿을|믿음|안전|괜찮|좋은|잘\s?하는|신뢰|검증|제대로/.test(q)) o.good=1;
  if(/후기|리뷰|평점|별점|평판/.test(q)) o.rev=1;
  if(/가까운|근처|주변|내\s?위치|우리\s?동네|집\s?앞/.test(q)) o.near=1;
  if(CLN9.has(k)){ let f=0; if(k==='move'){ if(/입주/.test(q)) f|=64; if(/거주|이사\s?청소|살고/.test(q)) f|=128; if(/준공|인테리어|공사|신축/.test(q)) f|=256; if(/특수|화재|쓰레기|고독사|유품/.test(q)) f|=512; if(/정기|사무실|건물|빌딩|계단|상가/.test(q)) f|=1024; }
    if(/사업자/.test(q)&&!/개인\s?사업자|법인\s?사업자/.test(q)) f|=1; if(/신고|허가|등록/.test(q)) f|=2; if(/홈페이지/.test(q)) f|=4; if(/법인|주식회사/.test(q)) f|=8; else if(/개인/.test(q)) f|=16; if(/오래|5년/.test(q)&&k!=='isa') f|=32; if(o.good) f|=7; o.fx=f; }
  if(/자리|빈자리|입소\s?가능|바로/.test(q)) o.seat=1; if(/대기\s?없/.test(q)) o.nowait=1; if(/버스|차량|셔틀/.test(q)) o.bus=1;
  const a=q.match(/(?:만\s?)?([0-5])\s?(?:세|살)/); if(a) o.age=a[1];
  if(/(애견|강아지|반려).{0,6}(동반|같이|데리고|함께)/.test(q)) o.pet=1; if(/글램핑/.test(q)) o.cg='2'; else if(/카라반/.test(q)) o.cg='4';
  if(/경유|디젤/.test(q)) o.dies=1; if(/알뜰/.test(q)) o.alt=1;
  if(/국공립|국립|공립/.test(q)) o.pub=1; else if(/사립/.test(q)) o.pri=1;
  if(/a\s?등급|에이\s?등급/i.test(q)) o.gA=1;
  if(/임플란트/.test(q)) o.dn='0'; else if(/크라운/.test(q)) o.dn='2'; else if(/스케일링/.test(q)) o.dn='6'; else if(/충치|레진/.test(q)) o.dn='5';
  if(/분만|낳/.test(q)) o.bir=1; if(/특실/.test(q)) o.vip=1;
  const s=q.match(/태권도|합기도|유도|검도|복싱|권투/); if(s) o.dojo=s[0]==='복싱'?'권투':s[0];
  if(/요가/.test(q)&&!/필라/.test(q)) o.y='1'; else if(/필라/.test(q)&&!/요가/.test(q)) o.y='0'; if(/스크린/.test(q)) o.gf='0'; if(/독서실/.test(q)) o.st='1'; else if(/스터디/.test(q)) o.st='0';
  if(/영어|중국어|일본어|외국어/.test(q)) o.rl='1'; else if(/피아노|미술|음악|무용|발레/.test(q)) o.rl='2'; else if(/수학|국어|논술|보습|입시/.test(q)) o.rl='0';
  return o; }
// ── 지역
const SHORT={서울:0,부산:1,대구:2,인천:3,대전:4,울산:5,세종:6,경기:7,충북:8,충남:9,경북:10,경남:11,강원:12,전북:13,광주:14,전남:14,제주:15,충청북도:8,충청남도:9,경상북도:10,경상남도:11,전라북도:13,전라남도:14};
const OLDGU={서해구:'서구',검단구:'서구',제물포구:'중구',영종구:'중구'};
const KJ=new Set(['동구','서구','남구','북구','광산구']);
const sdOf=(si,gu)=>+si===14?(KJ.has(gu)?'광주':'전남'):SDS(KIDS.sido[si]);
const ALIAS={일산:[[7,'고양시 일산동구'],[7,'고양시 일산서구']],홍대:[[0,'마포구']],건대:[[0,'광진구']],신촌:[[0,'서대문구']],이태원:[[0,'용산구']],노량진:[[0,'동작구']],여의도:[[0,'영등포구']],판교:[[7,'성남시 분당구']],평촌:[[7,'안양시 동안구']],산본:[[7,'군포시']],송도:[[3,'연수구']],청라:[[3,'서해구']],위례:[[0,'송파구'],[7,'성남시 수정구'],[7,'하남시']],광교:[[7,'수원시 영통구'],[7,'용인시 수지구']],구로:[[0,'구로구']],남동:[[3,'남동구']],화성:[[7,'화성시']],용산:[[0,'용산구']]};
const STOPS=new Set('지금 내일 상가 수영 상당 서원 사상 연수 기장 고령 장수 예산 음성 중원 계룡 정선 인제 영동 단원 의성 진도 완도 장성 남동 가정 신당 신사 도화 구로 고성 화성 대신 중앙 신흥 용산 부산진 정자 이동 상동 하동 노은 보정 미아 성인 방화 교육 개포 학교 청소 시장 주안 사직 안정 태평 평화 신정 오류'.split(' '));
const JOSA=/(에서는|에서|에는|에도|으로|에|로|의|은|는|이|가|을|를|도|쪽|역|근처|주변|인근|사는|살아|지역|동네|요)+$/;
let GX=null, ctx={};
function gix(){ if(GX) return GX; GX={gu:{},st:{},do:{},ds:{}}; const add=(m,k,v)=>{(m[k]=m[k]||[]).push(v);};
  for(const [si,G] of Object.entries(AREAS)) for(const [gu,a] of Object.entries(G)){ if(/출장소/.test(gu)) continue; if(+si===3&&/^(중구|동구|남구)$/.test(gu)) continue; const t=gu.split(' '); 
    t.forEach((x,i)=>{ const v=i<t.length-1||(t.length===1)? {si:+si,gu:x} : {si:+si,gu}; if(i===0&&t.length>1) v.city=1; const L=GX.gu[x]||[]; if(!L.some(z=>z.si===v.si&&z.gu===v.gu)) add(GX.gu,x,v); const s=x.replace(/(특별자치시|시|군|구)$/,''); if(s.length>1&&!STOPS.has(s)&&!(GX.st[s]||[]).some(z=>z.si===v.si&&z.gu===v.gu)) add(GX.st,s,v); });
    for(const d of Object.keys(a[3]||{})){ if(d.length<2||STOPS.has(d)) continue; add(GX.do,d,{si:+si,gu,dong:d}); const s=d.replace(/(\d*가|동|읍|면|리)$/,''); if(s.length>1&&!STOPS.has(s)) add(GX.ds,s,{si:+si,gu,dong:d}); } }
  return GX; }
const uniq=L=>{const s=new Set(); return L.filter(x=>{const k=x.si+x.gu+(x.dong||''); if(s.has(k)) return false; s.add(k); return true;});};
function region(q){ const X=gix(), words=q.replace(/[?!.,~"']/g,' ').split(/\s+/).filter(Boolean); let si=null, kj='', G=[], D=[], n='';
  const W2=[]; words.forEach(w=>{ if(/^고양이/.test(w)) return; W2.push(w); const h=w.replace(/^(서울특별시|서울시|서울|부산|대구|인천|광주|대전|울산|경기도|경기)(?=[가-힣]{2,}(구|시|군|동))/,m=>{ W2.push(m); return ''; }); for(let n=Math.min(6,h.length);n>1;n--){ const a=h.slice(0,n); if((n<w.length)&&/[구시군동읍면]$/.test(a)&&(X.gu[a]||X.do[a])){ W2.push(a); break; } } let b=w; while(JOSA.test(b)&&b.replace(JOSA,'').length>1){ b=b.replace(JOSA,''); W2.push(b); } });
  const used=new Set();
  for(const w of W2){ const m=w.replace(/(특별자치도|특별자치시|특별시|광역시|통합특별시|도|시)$/,''); if(w in SHORT||(m in SHORT&&!(w in X.gu))){ const s=w in SHORT?w:m; if(s==='광주'&&/경기/.test(q)) continue; si=SHORT[s]; used.add(w); if(s==='광주'||s==='전남'||s==='전라남도') kj=s==='광주'?'광주':'전남'; } }
  if(si===null) for(const s of Object.keys(SHORT)) if(q.startsWith(s)&&q.length>s.length){ const r=q.slice(s.length); if(/^[가-힣]{1,4}(구|시|군)/.test(r)){ si=SHORT[s]; W2.push(r.match(/^[가-힣]{1,5}?(구|시|군)/)[0]); break; } }
  const f=L=>L.filter(x=>(si===null||x.si===si)&&(!kj||(kj==='광주')===KJ.has(x.gu)));
  for(const w of W2){ if(X.gu[w]&&f(X.gu[w]).length){ const L=f(X.gu[w]); G=G.length?(L.filter(x=>G.some(g=>g.si===x.si&&x.gu.startsWith(g.gu))).length?L.filter(x=>G.some(g=>g.si===x.si&&x.gu.startsWith(g.gu))):G):L; n=w; } }
  if(!G.length&&!W2.some(w=>X.do[w])) for(const w of W2) if(ALIAS[w]){ const L=f(ALIAS[w].map(([si,gu])=>({si,gu}))); if(L.length){ G=L; n=w; break; } }
  if(!G.length) for(const w of W2) if(!used.has(w)&&X.st[w]&&f(X.st[w]).length){ G=f(X.st[w]); n=w; break; }
  const g2=L=>G.length?L.filter(x=>G.some(g=>g.si===x.si&&(x.gu===g.gu||x.gu.startsWith(g.gu+' ')))):L;
  for(const w of W2) if(X.do[w]&&w!==n){ const L=g2(f(X.do[w])); if(L.length){ D=L; n=w; break; } }
  if(!D.length&&!G.length) for(const w of W2) if(!used.has(w)&&X.ds[w]&&!cat(w)){ const L=f(X.ds[w]); if(L.length&&L.length<=8){ D=L; n=w; break; } }
  const mine=L=>{ for(const a of [ctx.r,AREA]) if(a&&L.length>1){ const m=L.filter(x=>x.si===+a.si&&a.gu&&(x.gu===a.gu)); if(m.length===1) return m; } return L; };
  D=mine(D); G=mine(G);
  if(D.length){ D=uniq(D); return D.length===1?{ok:{...D[0],n},n}:{ask:D,n}; }
  if(G.length){ G=uniq(G); return G.length===1?{ok:{...G[0],n},n}:{ask:G,n}; }
  if(si!==null) return {ok:{si,gu:'',kj}};
  return {}; }
const rName=r=>r.all?'전국':[r.gu?sdOf(r.si,r.gu.split(' ')[0]):(r.kj||SDS(KIDS.sido[r.si])),r.gu==='세종특별자치시'?'':r.gu,r.dong].filter(Boolean).join(' ');
const NMS=/^([가-힣a-z0-9]{2,14}?)(초등학교|여자중학교|중학교|여자고등학교|고등학교|대학교|유치원|어린이집)(은|는|이|가|을|를|의|에|요)?$/i;
function byName(q){ for(const w of q.replace(/[?!.,]/g,' ').split(/\s+/)){ const m=w.match(NMS); if(!m||/^(국립|공립|사립|국공립|좋은|우리)$/.test(m[1])||m[2]!=='대학교'&&/^(국립|공립|사립|시립|구립|도립|국공립|전문|병설|단설|우리|근처|동네|직장|가정|민간|특성화|남자|여자|좋은|전국|영어|숲|서울|부산|대구|인천|광주|대전|울산|세종|경기|강원|제주|충북|충남|전북|전남|경북|경남)$/.test(m[1])||/[구시군동읍면]$/.test(m[1])&&(gix().gu[m[1]]||gix().do[m[1]])) continue; return m[1]+m[2]; } return ''; }
// ── 화면 움직이기
const fire=el=>el.dispatchEvent(new Event('change',{bubbles:true}));
const txt=o=>o.textContent.replace(/\s*\([\d,]+\)\s*$/,'').trim();
function pick(el,f){ const o=[...el.options].find(f); if(!o) return false; el.value=o.value; fire(el); return true; }
function chk(id,v){ const e=document.getElementById(id); if(!e||e.checked===!!v) return !!e; e.checked=!!v; fire(e); return true; }
function seg(id,k){ const b=document.querySelector(`#${id} [data-k="${k}"]`); if(!b||b.style.display==='none') return false; if(b.getAttribute('aria-pressed')!=='true') b.click(); return true; }
const until=async(f,ms)=>{const t=Date.now(); while(Date.now()-t<ms){ try{ if(f()) return true; }catch(e){} await wait(60); } return false;};
async function go(k,r,o){ const c=C[k], used=[], miss=[];
  if(['shop','fair','sdm'].includes(k)){ location.hash='#'+c.h; return {n:null,used,miss,list:[]}; }
  if(CLN9.has(k)){ location.hash='#'+(k==='isa'?'isa':'clean'); await until(()=>!$$('#v-main').hidden,3000); FX.clear(); goCat(k); 
    if(k==='move'&&!CLDIR.rows.length) clLoad(), await until(()=>CLDIR.rows.length,15000);
    let s='전체',g=''; if(!r.all){ s=r.gu?sdOf(r.si,r.gu.split(' ')[0]):(r.kj||SDS(KIDS.sido[r.si])); g=(r.gu||'').split(' ')[0]; if(g&&!(ADMIN_GU[s]||[]).includes(g)) g=(ADMIN_GU[s]||[]).includes(OLDGU[g])&&s==='인천'?OLDGU[g]:''; if(s==='세종') g=''; }
    FX.clear(); setRegion(s,g); const tn={1:k==='isa'?'사업자 확인됨':'사업자번호 공개',2:k==='isa'?'이사 허가 있음':'영업신고 있음',4:'홈페이지 있음',8:'법인',16:'개인',32:'신고 5년 이상',64:'입주청소',128:'거주·이사청소',256:'준공·인테리어 후',512:'특수·화재·쓰레기집',1024:'사무실·건물 정기'};
    let f=o.fx||0; if(k==='isa') f&=31; const good=(f&7)===7; Object.keys(tn).forEach(b=>{ b=+b; if(f&b){ FX.add(b); if(!(good&&b<=4)) used.push(tn[b]); } }); if(good) used.unshift('안전 확인 업체'); bPage=0; renderAll(); await wait(80);
    const n=+$$('#bCnt').textContent.replace(/\D/g,'')||0;
    let N=grpRows(k).filter(inLic).length; const list=[...document.querySelectorAll('#bRows tr')].map(t=>{ const td=[...t.querySelectorAll('td')].find(d=>d.querySelector('.badge,a,b')&&/[가-힣A-Za-z]/.test(d.textContent))||t.querySelectorAll('td')[0]; if(!td) return {}; const y=td.cloneNode(true), tg=[...y.querySelectorAll('.badge')].map(e=>e.textContent.trim()).filter(x=>/안전 확인|운영사|법인|개인/.test(x)); const sv=[...y.querySelectorAll('small,.svs,.svc,div,p')].map(e=>{const s=e.textContent.trim(); e.remove(); return s;}).filter(s=>/·/.test(s)).pop()||''; y.querySelectorAll('.badge,.ext').forEach(e=>e.remove()); let nm=(y.querySelector('b,a,strong')||y).textContent.trim(), rest=y.textContent.trim().slice(nm.length).trim(); return {b:nm,s:sv||(/·/.test(rest)?rest:''),t:tg}; }).filter(x=>x.b).slice(0,5);
    return {n:N,used,miss,list,rg:s==='전체'?'전국':(s+' '+g).trim(),dongOff:!!r.dong}; }
  const P=c.p; if(location.hash!=='#'+c.h) location.hash='#'+c.h; const S=P==='cp'?'cpReg':P==='wd'?'wdRg':P+'Sido';
  const ok=await until(()=>{const e=document.getElementById(S), l=document.getElementById(P+'List'); return e&&e.options.length>1&&l&&(P==='ol'||(l.children.length&&!/불러오는 중/.test(l.textContent)));},25000);
  if(!ok) return {err:1};
  await wait(60);
  // 앞서 누른 조건 지우기
  const V=$$('#v-'+VIEW); V.querySelectorAll('.bctl input[type=checkbox],input[type=checkbox]').forEach(e=>{ if(e.checked&&e.id!=='kWithKd'){ e.checked=false; fire(e); } });
  const qe=V.querySelector('input[type=search],input[id$="Q"]'); if(qe&&qe.value){ qe.value=''; qe.dispatchEvent(new Event('input',{bubbles:true})); }
  V.querySelectorAll('.seg').forEach(g=>{ const b=g.querySelector('[data-k]'); if(b&&b.dataset.k===''&&b.getAttribute('aria-pressed')!=='true') b.click(); });
  // 지역
  const sel=document.getElementById(S); let rg='전국', dongOff=false, merged=false;
  if(r.all){ if(sel.value!=='') pick(sel,x=>x.value===''); }
  else { const full=KIDS.sido[r.si], sh=r.gu?sdOf(r.si,r.gu.split(' ')[0]):(r.kj||SDS(full));
    if(r.kj==='광주'&&!r.gu&&![...sel.options].some(x=>txt(x)==='광주')&&[...sel.options].some(x=>txt(x)===full)) return {askGu:[...KJ].map(g=>({si:14,gu:g})),n0:'광주'}; if(r.kj==='전남'&&!r.gu&&![...sel.options].some(x=>txt(x)==='전남')) merged=true;
    const got=P==='wd'&&r.si===0?pick(sel,x=>txt(x)===(/^(강남|서초)구/.test(r.gu||'')?'서울(강남)':'서울(강남외)')):pick(sel,x=>txt(x)===full)||pick(sel,x=>txt(x)===sh)||pick(sel,x=>x.value&&txt(x).split(/[\/(]/).includes(sh)); if(!got) return {n:0,used,miss,list:[],rg:rName(r),none:1};
    rg=[...sel.selectedOptions].map(txt)[0]; const ge=document.getElementById(P+'Gu');
    
    if(r.gu&&ge){ await wait(40); const L=[...ge.options].filter(x=>x.value); const last=r.gu.split(' ').pop(), first=r.gu.split(' ')[0];
      const nm=x=>txt(x).replace(/^(광주|전남)\s/,''); let m=L.filter(x=>nm(x)===r.gu); if(!m.length) m=L.filter(x=>nm(x).endsWith(' '+r.gu)||nm(x)===last&&last!==first||nm(x)===first); const city=L.filter(x=>nm(x).startsWith(first+' ')); if((r.gu===first)&&city.length>=1&&(!m.length||city.length>1)) { return {askGu:city.map(x=>({si:r.si,gu:nm(x)})),n0:first}; }
      if(!m.length&&L.length===1&&+r.si===6) m=L; if(!m.length&&+r.si===3&&OLDGU[r.gu]) m=L.filter(x=>nm(x)===OLDGU[r.gu]); if(!m.length) return {n:0,used,miss,list:[],rg:rName(r),none:1};
      ge.value=m[0].value; fire(ge); rg+=' '+txt(m[0]);
      if(r.dong){ await wait(40); const de=document.getElementById(P+'Dong'); if(!(de&&pick(de,x=>x.value===r.dong))) dongOff=true; else rg+=' '+r.dong; } } }
  // 조건
  const A=(v,id,l)=>{ if(!v) return; if(document.getElementById(P+id)){ chk(P+id,1); used.push(l); } else miss.push(l); };
  A(o.now,'Now',MEDK.has(k)?(k==='pharm'?'지금 문 연 곳':'지금 진료 중'):'지금 문 연 곳'); if(o.sat&&o.sun&&!document.getElementById(P+'Sat')) miss.push('주말'); else { A(o.sat,'Sat','토요일'); A(o.sun,'Sun','일요일'); } A(o.night,'Night','야간'); if(o.em) A(1,'Em','응급실');
  const B=(v,id,key,l)=>{ if(v&&seg(id,key)) used.push(l); };
  if(k==='kids'||k==='kinder'){ if(o.seat){ chk(P+'Seat',1); used.push('자리 있는 곳'); } if(o.nowait&&k==='kids'){ if(o.age) seg('kAge',o.age); chk('kNoWait',1); used.push('대기 0명'); } if(o.bus){ chk(P+'Bus',1); used.push('통학차량'); }
    if(o.age) { if(k==='kids') B(1,'kAge',o.age,'만 '+o.age+'세'); else if(+o.age>=3) B(1,'kdAge',String(+o.age-3),'만 '+o.age+'세'); } if(k==='kids') B(o.pub,'kType','국공립','국공립'); else B(o.pri,'kdType','사립','사립'); }
  if(k==='dent'&&o.dn){ if(pick($$('#dnSort'),x=>x.value===o.dn)) used.push(txt($$('#dnSort').selectedOptions[0])); } else if(k==='dent'&&$$('#dnSort').value) pick($$('#dnSort'),x=>x.value==='');
  if(k==='obgy') B(o.bir,'obKind',o.night?'2':'1',o.night?'야간 분만':'분만 가능');
  if(P==='sv'){ B(o.gA||(o.good&&k!=='funeral'),'svF','A','평가 A등급'); if(!o.gA&&!o.good) B(o.seat,'svF','E','빈자리 있음'); if(k==='funeral') B(o.cheap,'svSort','bin','빈소 사용료 낮은 순'); }
  if(k==='campg'){ B(o.cg,'cgKind',o.cg,o.cg==='2'?'글램핑':'카라반'); if(o.pet){ chk('cgPet',1); used.push('반려동물 동반'); } }
  if(k==='oil'){ seg('olP',o.dies?'D047':'B027'); used.push(o.dies?'경유':'휘발유'); B(o.alt,'olB','알뜰','알뜰주유소'); }
  if(k==='dojo') B(o.dojo,'dKind',o.dojo,o.dojo); if(k==='pila') B(o.y,'yKind',o.y,o.y==='1'?'요가':'필라테스'); if(k==='golf') B(o.gf,'gfKind',o.gf,'스크린골프'); if(k==='study') B(o.st,'stKind',o.st,o.st==='1'?'독서실':'스터디카페');
  if(P==='a') B(o.rl,'aRealm',o.rl,{0:'보습',1:'외국어',2:'예능'}[o.rl]); if(P==='s'||k==='univ'){ B(o.pub,P==='s'?'sFond':'unEst',P==='s'?'공립':'국공립','공립'); B(o.pri,P==='s'?'sFond':'unEst','사립','사립'); } if(k==='univ') B(o.cheap,'unSort','fee','등록금 낮은 순');
  if(k==='birth') { B(o.vip,'bRoom','s','특실'); B(1,'bSort','lo','낮은 가격순'); } if(k==='helper') B(o.cheap,'hSort','lo','낮은 가격순');
  if(o.name&&qe){ qe.value=o.name; qe.dispatchEvent(new Event('input',{bubbles:true})); used.push('이름에 '+o.name); }
  await wait(80);
  const box=document.getElementById(P+'Sum'), list=[...document.querySelectorAll('#'+P+'List>li')].filter(l=>l.querySelector('.nm')).slice(0,5).map(l=>{ const x=l.querySelector('.nm').cloneNode(true), tags=[...x.querySelectorAll('.kty,.gr')].map(e=>e.textContent); x.querySelectorAll('.kty,.gr,.ext').forEach(e=>e.remove()); const pr=l.querySelector('.pr b'); return {b:x.textContent.trim(),s:(l.querySelector('.ad')||{}).textContent||'',t:tags.slice(0,3),p:pr?pr.textContent.trim():''}; });
  let n=null; if(P==='ol') n=document.querySelectorAll('#olList .nm').length; else if(box&&box.querySelector('b')) n=+box.querySelector('b').textContent.replace(/\D/g,'')||0;
  return {n,used,miss,list,rg,dongOff,merged,noGu:!!r.gu&&!document.getElementById(P+'Gu'),avg:P==='ol'&&box?[...box.querySelectorAll('div')].slice(o.dies?1:0,o.dies?2:1).map(d=>d.textContent.trim())[0]:''}; }
// ── 화면
const css=`.akb{position:fixed;right:16px;bottom:20px;z-index:40;display:inline-flex;align-items:center;gap:7px;height:48px;padding:0 18px;border:0;border-radius:24px;background:var(--main-dk);color:#fff;font:700 15px var(--f);letter-spacing:-.02em;box-shadow:0 4px 16px rgba(0,0,0,.22);cursor:pointer}.akb[hidden],.akw[hidden],body[data-view="hub"] .akb{display:none!important}
.akw{position:fixed;right:16px;bottom:16px;z-index:70;width:400px;max-width:calc(100vw - 32px);height:min(620px,calc(100dvh - 32px));display:flex;flex-direction:column;background:var(--bg);color:var(--fg);border:1px solid var(--line2);border-radius:14px;box-shadow:0 12px 40px rgba(0,0,0,.25);overflow:hidden}
.akh{display:flex;align-items:center;gap:8px;padding:6px 6px 6px 16px;border-bottom:1px solid var(--line)}.akh b{font-size:16px;flex:1}.akh button{width:44px;height:44px;border:0;background:none;color:var(--sub);font-size:22px;cursor:pointer}
.akl{flex:1;overflow-y:auto;padding:14px 14px 6px;display:flex;flex-direction:column;gap:10px;overscroll-behavior:contain}.akm{max-width:92%;font-size:15px;line-height:1.55;word-break:keep-all;overflow-wrap:anywhere}.akm.u{align-self:flex-end;background:var(--main-dk);color:#fff;padding:9px 13px;border-radius:14px 14px 3px 14px}.akm.a{align-self:flex-start;width:92%;background:var(--bg2);padding:11px 13px;border-radius:14px 14px 14px 3px}.akm p{margin:0 0 6px}.akm p:last-child{margin:0}.akm small{color:var(--sub);font-size:13px}.akm .n{font-size:16.5px;font-weight:700}
.akm ol{list-style:none;margin:8px 0;padding:0;border-top:1px solid var(--line2)}.akm li{padding:8px 0;border-bottom:1px solid var(--line);font-size:14.5px}.akm li b{display:inline}.akm li i{font-style:normal;float:right;font-weight:700;color:var(--main-dk);margin-left:8px}.akm li span{display:block;font-size:13px;color:var(--sub)}
.akc{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.akc button,.akc a{min-height:40px;padding:0 13px;display:inline-flex;align-items:center;border:1px solid var(--line2);border-radius:20px;background:var(--bg);color:var(--fg);font:600 14px var(--f);cursor:pointer}.akc .go{background:var(--main-dk);border-color:var(--main-dk);color:#fff}
.akf{display:flex;gap:8px;padding:10px 12px;border-top:1px solid var(--line)}.akf input{flex:1;min-width:0;height:46px;padding:0 13px;border:1px solid var(--line2);border-radius:10px;background:var(--bg);color:var(--fg);font:16px var(--f)}.akf button{height:46px;padding:0 16px;border:0;border-radius:10px;background:var(--main-dk);color:#fff;font:700 15px var(--f);cursor:pointer}.akn{margin:0;padding:0 14px 10px;font-size:12.5px;color:var(--sub);line-height:1.45}
.akhome{display:flex;gap:8px;margin:14px 0 4px;padding:6px;border:2px solid var(--main-dk);border-radius:12px;background:var(--bg)}.akhome input{flex:1;min-width:0;height:44px;border:0;padding:0 10px;background:none;color:var(--fg);font:16px var(--f)}.akhome input:focus{outline:0}.akhome:focus-within{box-shadow:0 0 0 3px var(--main-bg)}.akhome button{height:44px;padding:0 16px;border:0;border-radius:8px;background:var(--main-dk);color:#fff;font:700 15px var(--f);cursor:pointer}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) :is(.akb,.akm.u,.akc .go,.akf button,.akhome button){color:#10281B}}:root[data-theme="dark"] :is(.akb,.akm.u,.akc .go,.akf button,.akhome button){color:#10281B}
@media(max-width:700px){.akb{bottom:70px}.akw{right:0;left:0;bottom:0;width:auto;max-width:none;height:min(86dvh,680px);border-radius:16px 16px 0 0}}`;
document.head.insertAdjacentHTML('beforeend','<style>'+css+'</style>');
document.body.insertAdjacentHTML('beforeend',`<button type="button" class="akb" id="akB">말로 찾기</button><div class="akw" id="akW" role="dialog" aria-label="동네값 도우미" hidden><div class="akh"><b>동네값 도우미</b><button type="button" id="akX" aria-label="닫기">×</button></div><div class="akl" id="akL" aria-live="polite"></div><form class="akf" id="akF"><input id="akQ" maxlength="100" autocomplete="off" enterkeyhint="search" aria-label="물어보기" placeholder="예: 강서구 일요일 여는 약국"><button type="submit">찾기</button></form><p class="akn">동네값에 실린 공개 정보에서만 찾습니다. 이름·전화번호 같은 개인정보는 적지 마세요.</p></div>`);
const L=$$('#akL'); let busy=false;
function msg(h,u){ const d=document.createElement('div'); d.className='akm '+(u?'u':'a'); if(u) d.textContent=h; else d.innerHTML=h; L.appendChild(d); L.scrollTop=u?L.scrollHeight:Math.max(0,((d.previousElementSibling&&d.previousElementSibling.classList.contains('u')&&d.previousElementSibling)||d).offsetTop-L.offsetTop-10); return d; }
const EX=['강서구 일요일 여는 약국','화곡동 어린이집 자리 있는 곳','강남구 믿을 만한 입주청소','수원 휘발유 싼 주유소'];
const chips=(A)=>`<div class="akc">${A.map(([l,q,g])=>`<button type="button" class="${g?'go':''}" data-q="${E(q)}">${E(l)}</button>`).join('')}</div>`;
function hello(){ if(L.children.length) return; msg(`<p>어느 동네에서 무엇을 찾으세요? 말하듯이 적어 주세요.</p>${chips(EX.map(x=>[x,x]))}`); }
function open(q){ $$('#akW').hidden=false; $$('#akB').hidden=true; hello(); if(q) ask(q); else if(matchMedia('(hover:hover)').matches) $$('#akQ').focus(); }
function close(){ $$('#akW').hidden=true; $$('#akB').hidden=false; if(held){ held=false; ckOpen(); } }
$$('#akB').addEventListener('click',()=>open()); $$('#akX').addEventListener('click',close);
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&!$$('#akW').hidden) close(); });
$$('#akF').addEventListener('submit',e=>{ e.preventDefault(); const v=$$('#akQ').value.trim(); if(!v||busy) return; $$('#akQ').value=''; ask(v); });
L.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b||busy) return; if(b.dataset.loc){ close(); locOpen(); } else if(b.dataset.rg){ const r=JSON.parse(b.dataset.rg); msg(b.textContent,1); run(ctx.k,r,ctx.o); } else if(b.dataset.q) ask(b.dataset.q); else if(b.dataset.see){ close(); const v=$$('#v-'+VIEW), t=CLN9.has(ctx.k)?$$('.lst-h,#bLcnt'):document.getElementById((C[ctx.k].p||'')+'Sum'); (t||v).scrollIntoView({block:'start'}); if(t) scrollBy(0,-12); } });
// ── 진짜 AI: 규칙으로 못 알아들은 질문만
const AI_ON=false; // 2026-12-29 명석: AI 없이 게시. 켜려면 functions/api/ask.js 와 Workers AI 연결 후 true, 개인정보 문구도 고칠 것
async function ai(q){ if(!AI_ON&&!window.ASK_AI_TEST) return null; try{ const c=new AbortController(), t=setTimeout(()=>c.abort(),12000); const r=await fetch('/api/ask',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({q:q.replace(/\d[\d\- ]{6,}\d/g,'')}),signal:c.signal}); clearTimeout(t); if(!r.ok) return null; const j=await r.json(); return j&&typeof j==='object'?j:null; }catch(e){ return null; } }
const areas=()=>new Promise((r,x)=>{ if(AREAS) return r(); withAreas(r); setTimeout(x,20000); });
async function ask(q){ if(busy) return; busy=true; msg(q,1); try{
  if(/죽고\s?싶|자살|극단적/.test(q)) return msg('<p>많이 힘드신 것 같습니다. 지금 바로 이야기할 수 있는 곳이 있습니다.</p><p><b>자살예방상담전화 109</b> (24시간), 위급하면 <b>119</b></p>');
  if(/숨을?\s?(못|안)|의식|쓰러|경련|발작|피가\s?(안|많)|가슴이?\s?(아|조)|삼켰|119/.test(q)) return msg('<p><b>위급하면 먼저 119에 전화하세요.</b></p><p>119에서 지금 진료 가능한 병원과 약국도 24시간 안내합니다.</p>');
  if(/^(안녕|하이|헬로|반가|ㅎㅇ|hello|hi)/i.test(q)&&q.length<9) return msg(`<p>안녕하세요. 어느 동네에서 무엇을 찾으세요?</p>${chips(EX.map(x=>[x,x]))}`);
  if(/응급실/.test(q)&&!/소아과|내과|이비인후과/.test(q)) return msg('<p><b>응급실은 119에 전화하시면 지금 받을 수 있는 가까운 곳을 바로 안내합니다.</b></p><p>동네값의 병원 정보는 실시간이 아니라서 응급실 찾기에는 맞지 않습니다.</p>');
  await areas(); let k=cat(q), R=region(q), viaAI=false, qq=q;
  const left=q.replace(/[^가-힣a-z0-9\s]/gi,' ').split(/\s+/).filter(w=>w&&!(w in SHORT)&&!(R.n&&w.startsWith(R.n))&&!(R.ok&&[R.ok.gu,R.ok.dong].some(g=>g&&g.split(' ').some(x=>w.startsWith(x)||(x.length>2&&w.startsWith(x.slice(0,-1)))))&&true)).join(' ').replace(/지금|현재|문\s?연|토요일|일요일|주말|공휴일|야간|저녁|응급실|저렴|추천|안전|믿을|만한|괜찮|좋은|후기|리뷰|근처|주변|가까운|우리|동네|입주|거주|준공|특수|사무실|정기|법인|개인|사업자|신고|허가|홈페이지|자리|대기|없는|있는|여는|버스|차량|국공립|공립|사립|경유|휘발유|알뜰|등급|만?\s?\d\s?[세살]|싼|곳|데|업체|그럼|그러면|거기|여기|다시|말고|전국|전체|찾아|보여|알려|해|줘|주세요|있어|어때|에서|으로|까지|에는|[는은도만요로에의]/g,'').replace(/\s/g,'');
  if(!k&&!(ctx.k&&left.length<2&&(R.ok||R.ask||/전국/.test(q)||Object.keys(opts(q,ctx.k)).some(x=>x!=='fx'||opts(q,ctx.k).fx)))){
    if(NOHAVE.test(q)) return none(q.match(NOHAVE)[0]);
    const w=msg('<p>찾는 중입니다…</p>'), j=await ai(q); w.remove();
    if(j&&C[j.c]){ k=j.c; viaAI=true; qq=q+' '+(Array.isArray(j.o)?j.o.filter(x=>typeof x==='string').slice(0,5).join(' ').slice(0,60):''); if(!R.ok&&!R.ask&&typeof j.r==='string') R=region(j.r.slice(0,30)); }
    else return none(''); }
  const same=!k||k===ctx.k; const o=opts(qq,k||ctx.k); if(!k){ k=ctx.k; const p=ctx.o||{}; for(const x in p) if(x!=='rev'&&!(x in o)) o[x]=p[x]; if(CLN9.has(k)) o.fx=(p.fx||0)|(o.fx||0); }
  ctx={k,o,r:ctx.r,ai:viaAI};
  if(/전국/.test(q)) return await run(k,{all:1},o);
  const nm=['elem','mid','high','univ','kinder','kids'].includes(k)?byName(q):''; if(nm){ delete o.good; const x=R.ok&&R.ok.n&&!nm.startsWith(R.ok.n)?R.ok:{all:1}; return await run(k,x,{name:nm}); }
  if(R.ask){ const n=R.ask.length; return msg(`<p>'${E(R.n)}' 어디인가요? 같은 이름이 여러 곳에 있습니다.</p><div class="akc">${R.ask.slice(0,12).map(r=>`<button type="button" data-rg="${E(JSON.stringify(r))}">${E(rName(r))}</button>`).join('')}</div>${n>12?'<p><small>구 이름까지 적어 주시면 바로 찾습니다.</small></p>':''}`); }
  let r=R.ok; if(!r&&AREA&&(o.near||!ctx.r)) r={si:AREA.si,gu:AREA.gu,dong:o.near&&AREA.dong||'',mine:1}; if(!r&&ctx.r&&!o.near) r=ctx.r;
  if(!r&&['shop','fair','sdm','wed','univ','camp'].includes(k)) r={all:1};
  if(!r) return msg(`<p><b>${E(C[k].n)}</b>, 어느 동네에서 찾을까요?</p><p><small>"강서구", "화곡동", "수원"처럼 적어 주세요.</small></p><div class="akc"><button type="button" data-loc="1">우리 동네 설정하기</button></div>`);
  await run(k,r,o);
 }catch(e){ console.error(e); msg('<p>자료를 불러오지 못했습니다. 잠시 뒤 다시 물어봐 주세요.</p>'); } finally{ busy=false; } }
function none(w){ msg(`<p>${w?`<b>${E(w)}</b> 정보는 아직 동네값에 없습니다.`:'무엇을 찾으시는지 알아듣지 못했습니다.'}</p><p>지금은 병원·약국, 어린이집·학교·학원, 운동, 반려동물, 청소·이사, 요양, 주유소, 캠핑장, 결혼, 아파트를 찾을 수 있습니다.</p>${chips(EX.slice(0,3).map(x=>[x,x]))}`); }
async function run(k,r,o){ busy=true; const w=msg('<p>찾는 중입니다…</p>'); try{ const c=C[k], x=await go(k,r,o); w.remove(); ctx.k=k; ctx.o=o;
  if(x.err) return msg('<p>자료를 불러오지 못했습니다. 잠시 뒤 다시 물어봐 주세요.</p>');
  if(x.askGu) return msg(`<p>${E(x.n0)} 어느 구인가요?</p><div class="akc">${x.askGu.map(g=>`<button type="button" data-rg="${E(JSON.stringify(g))}">${E(g.gu.split(' ').pop())}</button>`).join('')}</div>`);
  ctx.r=r.all?null:r;
  if(x.n===null&&!x.list.length) return msg(`<p><b>${E(c.n)}</b> 화면을 열었습니다.</p><div class="akc"><button type="button" class="go" data-see="1">보러 가기</button></div>`);
  const no=[]; if(ctx.ai) no.push('AI가 질문을 이렇게 알아들었습니다. 다르면 다시 적어 주세요.'); if(r.mine) no.push('위에서 설정하신 우리 동네 기준입니다.');
  if(r.up) no.push(r.up+'에는 없어 시·군·구 전체로 넓혀 찾았습니다.'); if(x.merged) no.push('시·도 통합으로 광주도 함께 나옵니다.'); if(x.noGu) no.push('이 분야는 시·군·구로 나누지 않아 넓은 지역으로 찾았습니다.');
  if(x.dongOff) no.push('동 단위로는 나누지 못해 시·군·구 전체로 찾았습니다.'); if(x.miss.length) no.push(x.miss.join(', ')+' 조건은 이 분야 자료에 없어 빼고 찾았습니다.');
  if(MEDK.has(k)&&o.good) no.push('병원·약국은 추천하지 않고 공개된 정보만 보여 드립니다.'); if(CLN9.has(k)&&(o.fx&7)===7) no.push('추천 대신 사업자번호, '+(k==='isa'?'이사 허가':'영업신고')+', 홈페이지 3가지가 확인된 곳만 골랐습니다. 작업 품질을 보증하지는 않습니다.'); if(CLN9.has(k)&&o.cheap) no.push('청소·이사는 가격을 싣지 않습니다. 업체에 직접 견적을 받아 보세요.');
  if(MEDK.has(k)&&(o.now||o.night||o.sat||o.sun)) no.push('진료시간은 바뀔 수 있으니 가기 전에 전화로 확인하세요.'); if(k==='dent') no.push('가격을 공개한 치과병원만 있습니다. 동네 치과의원은 아직 없습니다.');
  const head=`<p class="n">${E(x.rg)} ${E(c.n)} ${x.n==null?'':(+x.n).toLocaleString()+'곳'}</p>${x.used.length?`<p><small>조건: ${E(x.used.join(' · '))}</small></p>`:''}${x.avg?`<p><small>${E(x.avg.replace(/원.*$/,'원'))}</small></p>`:''}`;
  const NV='https://search.naver.com/search.naver?query='+encodeURIComponent(x.rg+' '+c.n+' 후기');
  if(!x.n&&r.dong&&!x.none){ const y={...r,dong:'',up:r.dong}; return await run(k,y,o); }
  if(!x.n) return msg(`${head}<p>조건에 맞는 곳이 없습니다. 조건을 줄이거나 옆 동네로 찾아보세요.</p>${no.map(t=>`<p><small>${E(t)}</small></p>`).join('')}${x.used.length?chips([['조건 없이 보기',rName(r)+' '+c.n]]):''}`);
  msg(`${head}<ol>${x.list.map(i=>`<li>${i.p?`<i>${E(i.p)}</i>`:''}<b>${E(i.b)}</b><span>${E([i.s,...(i.t||[])].filter(Boolean).join(' · '))}</span></li>`).join('')}</ol>${o.rev?`<p>동네값에는 후기가 없습니다. 네이버에서 찾아보실 수 있습니다.</p>`:''}${no.map(t=>`<p><small>${E(t)}</small></p>`).join('')}<div class="akc"><button type="button" class="go" data-see="1">${x.n>5?`${(+x.n).toLocaleString()}곳 모두 보기`:'목록에서 보기'}</button>${o.rev?`<a href="${E(NV)}" target="_blank" rel="noopener">네이버 후기 찾기</a>`:''}</div>`);
 }catch(e){ console.error(e); w.remove(); msg('<p>자료를 불러오지 못했습니다. 잠시 뒤 다시 물어봐 주세요.</p>'); } finally{ busy=false; } }
// 도우미가 열려 있으면 '꼭 확인하세요' 창을 미뤘다가 닫을 때 띄운다
let held=false; const ckp=$$('#ckPop'); if(ckp) new MutationObserver(()=>{ if(!ckp.hidden&&!$$('#akW').hidden){ ckp.hidden=true; held=true; } }).observe(ckp,{attributes:true,attributeFilter:['hidden']});
// 첫 화면 입력창
function home(){ const b=$$('#hBan'); if(!b||$$('#akHome')) return; b.insertAdjacentHTML('beforebegin','<form class="akhome" id="akHome"><input id="akHQ" maxlength="100" autocomplete="off" enterkeyhint="search" aria-label="말로 찾기" placeholder="예: 강서구 일요일 여는 약국"><button type="submit">말로 찾기</button></form>'); $$('#akHome').addEventListener('submit',e=>{ e.preventDefault(); const v=$$('#akHQ').value.trim(); $$('#akHQ').value=''; $$('#akHQ').blur(); open(v); }); }
home();
window.DNG_ASK={ask,open,cat,region:q=>new Promise(r=>withAreas(()=>r(region(q)))),opts,C};
})();
