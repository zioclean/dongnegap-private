// 청소·이사 분야 시·도별 업체 목록(앞 30곳) 뽑기 — 2026-12-28 가격 없는 업체 목록 화면 기준
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:900}});
await p.goto('file://'+process.env.G+'/index.html#home');await p.waitForTimeout(2500);const res=[];
const cats=await p.evaluate(()=>[...document.querySelectorAll('#catTabs [data-c]')].map(b=>[b.dataset.c,b.innerText.trim()]));
const grab=()=>p.evaluate(()=>{const t=document.querySelector('#bld table');const hd=[...t.rows[0].cells].map(c=>c.innerText.trim());const cut=hd.indexOf('홈페이지');const rows=[];
 for(let k=0;k<3;k++){ rows.push(...[...t.rows].slice(1).filter(r=>r.cells.length>2).map(r=>[...r.cells].map(c=>c.innerText.replace(/\s+/g,' ').trim()).slice(0,cut)));
  const cur=document.querySelector('#bPaging [aria-current]'), nx=cur&&cur.nextElementSibling; if(!nx||nx.disabled||k===2) break; nx.click(); }
 return {hd:hd.slice(0,cut),rows};});
for(const [c,cn] of cats){ await p.evaluate(c=>document.querySelector(`#catTabs [data-c="${c}"]`).click(),c); await p.waitForTimeout(500);
 const opts=await p.evaluate(()=>[...document.getElementById('rgSido').options].map(o=>[o.value,o.text]));
 for(const [sv,st] of opts){ if(sv==='') continue; await p.selectOption('#rgSido',sv); await p.waitForTimeout(200); let G={hd:[],rows:[]};
  for(const gp of ['a','b','c']){ if(G.rows.length>=30) break; const bt=await p.$(`#bGrp:not([hidden]) [data-gp="${gp}"]`); if(!bt&&gp!=='a') continue; if(bt){ await bt.click(); await p.waitForTimeout(gp==='c'?400:80); } const x=await grab(); if(x.hd.length) G.hd=x.hd; G.rows.push(...x.rows); }
  G.rows=G.rows.slice(0,30); res.push({c,cn,sd:st.replace(/\([\d,]+\)/,'').trim(),gu:'',...G}); await p.evaluate(()=>{const b=document.querySelector('#bGrp:not([hidden]) [data-gp="a"]'); if(b) b.click();}); }
 console.error(c,res.length);
}
fs.writeFileSync(process.argv[2],JSON.stringify(res));await b.close()})()
