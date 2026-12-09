/* Logic game K-Con Quest. Dữ liệu câu hỏi nằm ở js/data.js. */
(function(){
"use strict";

const MODES=[["quiz","Trắc nghiệm"],["tf","Đúng / Sai"],["match","Ghép cặp"]];

/* ---------- Tiện ích ---------- */
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const hasKo=s=>/[가-힣]/.test(s);
// Bọc chữ Hàn trong <span class="ko"> để dùng font Noto Sans KR
const tx=s=>hasKo(s)?esc(s).replace(/([가-힣][가-힣\s·]*)/g,'<span class="ko">$1</span>'):esc(s);
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const store={
  get(k,d){try{const v=localStorage.getItem("kcq_"+k);return v==null?d:JSON.parse(v)}catch(e){return d}},
  set(k,v){try{localStorage.setItem("kcq_"+k,JSON.stringify(v))}catch(e){}}
};

/* ---------- Trạng thái ---------- */
let topic=store.get("topic","all"), timer=null, keyH=null;
const best=store.get("best",{quiz:0,tf:0,match:0});
// Sổ câu sai: { "nội dung câu": true }. Trả lời đúng ở bất kỳ chế độ nào thì câu được xoá khỏi sổ.
const wrongs=store.get("wrongs",{});
const addWrong=t=>{wrongs[t]=true;store.set("wrongs",wrongs)};
const delWrong=t=>{if(wrongs[t]){delete wrongs[t];store.set("wrongs",wrongs)}};
const wrongCount=()=>Q.filter(q=>wrongs[q[1]]).length+TF.filter(q=>wrongs[q[1]]).length;
// Chuyển câu đúng/sai thành câu trắc nghiệm 2 lựa chọn
const tfAsQ=q=>[q[0],q[1],["Đúng","Sai"],q[2]?0:1,q[3]];
const nickEl=$("#nick"); nickEl.value=store.get("nick","");
nickEl.addEventListener("input",()=>{store.set("nick",nickEl.value.trim());drawLb()});

// Lọc theo chủ đề; nếu chủ đề quá ít câu thì dùng toàn bộ
const pool=(arr,min)=>{const p=topic==="all"?arr:arr.filter(x=>x[0]===topic);return p.length>=min?p:arr};
function stop(){clearInterval(timer);timer=null;if(keyH){document.removeEventListener("keydown",keyH);keyH=null}}
function onKey(f){if(keyH)document.removeEventListener("keydown",keyH);keyH=e=>{if(e.target===nickEl)return;f(e)};document.addEventListener("keydown",keyH)}

/* ---------- Chủ đề ---------- */
function topics(){
  $("#topics").innerHTML=TOP.map(([k,n])=>`<button class="chip" data-t="${k}" aria-pressed="${k===topic}">${esc(n)}</button>`).join("");
}
$("#topics").addEventListener("click",e=>{const b=e.target.closest("[data-t]");if(!b)return;topic=b.dataset.t;store.set("topic",topic);topics();home()});

/* ---------- Trang chủ ---------- */
const ART={
quiz:`<svg class="art" viewBox="0 0 300 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="300" height="150" fill="#e0263f"/><circle cx="240" cy="30" r="70" fill="#ff4d63" opacity=".55"/><g transform="translate(118 18)"><rect x="24" y="52" width="16" height="72" rx="6" fill="#14161c"/><rect x="21" y="44" width="22" height="14" rx="4" fill="#2a2f3c"/><circle cx="32" cy="28" r="28" fill="#ffcf33"/><circle cx="32" cy="28" r="28" fill="url(#g1)"/><circle cx="24" cy="18" r="8" fill="#fff" opacity=".7"/></g><defs><radialGradient id="g1"><stop offset=".55" stop-color="#ffcf33" stop-opacity="0"/><stop offset="1" stop-color="#d99a00"/></radialGradient></defs><text x="22" y="56" font-size="44" font-weight="800" fill="#fff" font-family="Be Vietnam Pro">A B</text><text x="22" y="106" font-size="44" font-weight="800" fill="#fff" opacity=".55" font-family="Be Vietnam Pro">C D</text></svg>`,
tf:`<svg class="art" viewBox="0 0 300 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="300" height="150" fill="#1d4fb8"/><rect x="0" y="0" width="150" height="150" fill="#12865a"/><path d="M150 0h150v150H150z" fill="#c8243a"/><path d="M52 78l20 20 40-46" stroke="#fff" stroke-width="16" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M198 52l48 48M246 52l-48 48" stroke="#fff" stroke-width="16" stroke-linecap="round"/><path d="M160 20l-26 52h22l-14 58 40-70h-24l18-40z" fill="#ffcf33" stroke="#14161c" stroke-width="3" stroke-linejoin="round"/></svg>`,
match:`<svg class="art" viewBox="0 0 300 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="300" height="150" fill="#ffcf33"/><g font-family="Noto Sans KR" font-weight="800"><rect x="26" y="26" width="104" height="40" rx="10" fill="#fff" stroke="#14161c" stroke-width="3"/><text x="78" y="53" font-size="20" text-anchor="middle" fill="#14161c">한류</text><rect x="26" y="84" width="104" height="40" rx="10" fill="#fff" stroke="#14161c" stroke-width="3"/><text x="78" y="111" font-size="20" text-anchor="middle" fill="#14161c">매체</text></g><g font-family="Be Vietnam Pro" font-weight="800"><rect x="170" y="26" width="104" height="40" rx="10" fill="#1d4fb8"/><text x="222" y="52" font-size="15" text-anchor="middle" fill="#fff">Media</text><rect x="170" y="84" width="104" height="40" rx="10" fill="#e0263f"/><text x="222" y="110" font-size="15" text-anchor="middle" fill="#fff">Hallyu</text></g><path d="M130 46C150 46 150 104 170 104M130 104C150 104 150 46 170 46" stroke="#14161c" stroke-width="3" fill="none" stroke-dasharray="5 5"/></svg>`
};
function home(){
  stop();
  const d={quiz:"10 câu, 20 giây mỗi câu. Trả lời nhanh và đúng liên tiếp để được điểm thưởng.",tf:"60 giây, trả lời càng nhiều câu càng tốt. Sai thì mất chuỗi.",match:"Ghép 6 cặp thuật ngữ Hàn–Việt càng nhanh càng tốt, sai ít thì điểm cao."};
  const wc=wrongCount();
  $("#stage").innerHTML=`<div class="study-row">
    <button class="study" data-m="study"><span class="h">Ôn bài</span><p>Bản rút gọn 10 phút, bảng phải thuộc, dàn ý tự luận. Đọc trước rồi hãy chơi.</p><span class="go">Mở tài liệu →</span></button>
    <button class="study alt" data-m="review"><span class="h">Ôn câu sai <span class="count">${wc}</span></span><p>${wc?"Làm lại những câu bạn từng sai. Trả lời đúng thì câu được gạch khỏi sổ.":"Chưa có câu sai nào. Chơi trắc nghiệm hoặc đúng/sai trước nhé."}</p><span class="go">${wc?"Ôn ngay →":"Chưa có gì để ôn"}</span></button>
  </div>
  <div class="modes">${MODES.map(([k,n])=>`<button class="ticket" data-m="${k}">${ART[k]}<span class="body"><span class="h">${n}</span><p>${d[k]}</p><span class="best">Kỷ lục của bạn: ${best[k]||0}</span><span class="go">Chơi ngay →</span></span></button>`).join("")}</div>`;
}
$("#stage").addEventListener("click",e=>{const m=e.target.closest("[data-m]");if(m)GAMES[m.dataset.m]()});

/* ---------- Ôn bài ---------- */
const STUDY_TABS=[["quick","Rút gọn 10 phút"],["tables","Bảng phải thuộc"],["essay","Dàn ý tự luận"]];
function study(tab){
  stop();
  tab=tab||store.get("studyTab","quick");store.set("studyTab",tab);
  const body=tab==="essay"
    ?`<p class="lead">Đọc đề, tự nghĩ dàn ý 1–2 phút, rồi bấm để so với dàn ý gợi ý.</p>${ESSAY.map((e,i)=>`<details class="essay"><summary><b>Đề ${i+1}.</b> ${tx(e[0])}</summary><ol>${e[1].map(p=>`<li>${tx(p)}</li>`).join("")}</ol></details>`).join("")}`
    :NOTES[tab];
  $("#stage").innerHTML=`<div class="hud"><button class="btn alt" id="bk">← Về trang chủ</button></div>
  <div class="stabs" role="tablist">${STUDY_TABS.map(([k,n])=>`<button role="tab" data-st="${k}" aria-selected="${k===tab}">${n}</button>`).join("")}</div>
  <article class="notes card">${body}</article>
  <div class="row"><button class="btn" id="go">Đọc xong, chơi trắc nghiệm →</button></div>`;
  // Bọc chữ Hàn trong tài liệu để dùng đúng font
  $("#stage .notes").querySelectorAll("li,p,td,th,h3,summary").forEach(n=>{if(!n.querySelector("span.ko"))n.innerHTML=n.innerHTML.replace(/([가-힣][가-힣\s·]*[가-힣]|[가-힣])/g,'<span class="ko">$1</span>')});
  $("#bk").onclick=home;$("#go").onclick=()=>quiz();
  $("#stage .stabs").addEventListener("click",e=>{const b=e.target.closest("[data-st]");if(b){study(b.dataset.st);$("#stage").scrollIntoView({block:"start"})}});
}

/* ---------- Ôn câu sai ---------- */
function review(){
  const list=[...Q.filter(q=>wrongs[q[1]]),...TF.filter(q=>wrongs[q[1]]).map(tfAsQ)];
  if(!list.length){home();return}
  quiz(shuf(list).slice(0,15),"review");
}

/* ---------- Chế độ 1: Trắc nghiệm ---------- */
function quiz(list,mode){
  stop();
  mode=mode||"quiz";
  const qs=(list||shuf(pool(Q,6)).slice(0,10)).map(q=>{const o=q[2].map((t,i)=>({t,c:i===q[3]}));return{tp:q[0],q:q[1],o:shuf(o),e:q[4]}});
  let i=0,score=0,streak=0,wrong=[],t0;
  const show=()=>{
    const q=qs[i];t0=Date.now();
    $("#stage").innerHTML=`<div class="hud"><span class="pill">Câu ${i+1}/${qs.length}</span><span class="pill">Chuỗi ×${streak}</span><b>${score} điểm</b></div><div class="bar"><i id="tb"></i></div>
    <div class="card flash"><span class="tag">${TN[q.tp]}</span><p class="qtext">${tx(q.q)}</p><div class="opts">${q.o.map((o,k)=>`<button class="opt" data-k="${k}"><span class="k">${"ABCD"[k]}</span><span>${tx(o.t)}</span></button>`).join("")}</div><div id="ex"></div></div>`;
    $("#stage .opts").addEventListener("click",e=>{const b=e.target.closest(".opt");if(b&&!b.disabled)pick(+b.dataset.k)});
    timer=setInterval(()=>{const r=Math.max(0,20-(Date.now()-t0)/1000);const b=$("#tb");if(b){b.style.width=(r/20*100)+"%";b.classList.toggle("low",r<6)}if(r<=0)pick(-1)},100);
    onKey(e=>{const n="1234".indexOf(e.key);if(n>=0&&n<q.o.length)pick(n);else if(e.key==="Enter"&&$("#nx"))$("#nx").click()});
  };
  const pick=k=>{
    if(timer===null)return;clearInterval(timer);timer=null;
    const q=qs[i],r=Math.max(0,20-(Date.now()-t0)/1000),ok=k>=0&&q.o[k].c;
    document.querySelectorAll(".opt").forEach((b,j)=>{b.disabled=true;if(q.o[j].c)b.classList.add("ok");else if(j===k)b.classList.add("bad")});
    if(ok){streak++;score+=100+Math.round(r*5)+(streak>1?(streak-1)*20:0);delWrong(q.q)}else{streak=0;wrong.push([q.q,q.o.find(o=>o.c).t,q.e]);addWrong(q.q)}
    $("#ex").innerHTML=`<div class="exp ${ok?"ok":"bad"}"><b>${ok?"Chính xác!":k<0?"Hết giờ!":"Chưa đúng."}</b> ${tx(q.e)}</div><div class="row"><button class="btn" id="nx">${i<qs.length-1?"Câu tiếp →":"Xem kết quả"}</button></div>`;
    $("#nx").onclick=()=>{i++;i<qs.length?show():result(mode,score,wrong,`${qs.length-wrong.length}/${qs.length} câu đúng`)};
    $("#nx").focus();
  };
  show();
}

/* ---------- Chế độ 2: Đúng / Sai 60 giây ---------- */
function tf(){
  stop();
  const qs=shuf(pool(TF,8));let i=0,score=0,streak=0,right=0,wrong=[],end=Date.now()+60000,lock=false;
  $("#stage").innerHTML=`<div class="hud"><span class="pill" id="tl">60 giây</span><span class="pill" id="st">Chuỗi ×0</span><b id="sc">0 điểm</b></div><div class="bar"><i id="tb"></i></div><div class="card" id="cd"><span class="tag" id="tg"></span><p class="qtext" id="qt"></p><div id="fb" class="kbd">Phím ← Đúng, → Sai</div><div class="tf"><button class="t" data-a="1">Đúng</button><button class="f" data-a="0">Sai</button></div></div>`;
  const show=()=>{const q=qs[i%qs.length];$("#tg").textContent=TN[q[0]];$("#qt").innerHTML=tx(q[1]);const c=$("#cd");c.classList.remove("flash","shake");void c.offsetWidth;c.classList.add("flash")};
  const ans=a=>{if(lock||timer===null)return;const q=qs[i%qs.length],ok=a===q[2];
    if(ok){right++;streak++;score+=10+Math.min(streak-1,10)*2;delWrong(q[1])}else{streak=0;wrong.push([q[1],q[2]?"Đúng":"Sai",q[3]]);addWrong(q[1]);const c=$("#cd");c.classList.remove("shake");void c.offsetWidth;c.classList.add("shake")}
    $("#fb").innerHTML=ok?`<b style="color:var(--ok)">Đúng rồi!</b>`:`<b style="color:var(--bad)">Sai.</b> ${tx(q[3])}`;
    $("#sc").textContent=score+" điểm";$("#st").textContent="Chuỗi ×"+streak;i++;
    if(i>=qs.length*2){finish();return}
    lock=true;setTimeout(()=>{lock=false;if(timer!==null)show()},ok?250:900)};
  const finish=()=>{stop();result("tf",score,wrong,`${right} câu đúng`)};
  $("#cd").addEventListener("click",e=>{const b=e.target.closest("[data-a]");if(b)ans(b.dataset.a==="1")});
  timer=setInterval(()=>{const r=Math.max(0,(end-Date.now())/1000);$("#tl").textContent=Math.ceil(r)+" giây";const b=$("#tb");b.style.width=(r/60*100)+"%";b.classList.toggle("low",r<10);if(r<=0)finish()},100);
  onKey(e=>{if(e.key==="ArrowLeft"||e.key==="d"||e.key==="D")ans(true);if(e.key==="ArrowRight"||e.key==="s"||e.key==="S")ans(false)});
  show();
}

/* ---------- Chế độ 3: Ghép cặp ---------- */
function match(){
  stop();
  const ps=shuf(pool(M,6)).slice(0,6).map((p,k)=>({id:k,ko:p[1],vi:p[2]}));
  const L=shuf(ps),R=shuf(ps);let sel=null,done=0,miss=0,t0=Date.now();
  $("#stage").innerHTML=`<div class="hud"><span class="pill" id="tm">0 giây</span><span class="pill" id="ms">Sai 0</span><b id="dn">0/6 cặp</b></div>
  <div class="card"><p class="qtext" style="font-size:18px">Bấm một thuật ngữ tiếng Hàn rồi bấm nghĩa tiếng Việt của nó.</p><div class="match"><div class="col">${L.map(p=>`<button class="tile ko" data-s="L" data-id="${p.id}">${esc(p.ko)}</button>`).join("")}</div><div class="col">${R.map(p=>`<button class="tile" data-s="R" data-id="${p.id}">${esc(p.vi)}</button>`).join("")}</div></div></div>`;
  timer=setInterval(()=>{$("#tm").textContent=Math.floor((Date.now()-t0)/1000)+" giây"},250);
  $("#stage").querySelector(".match").addEventListener("click",e=>{
    const b=e.target.closest(".tile");if(!b||b.classList.contains("done"))return;
    if(!sel||sel.dataset.s===b.dataset.s){if(sel)sel.classList.remove("sel");sel=b;b.classList.add("sel");return}
    if(sel.dataset.id===b.dataset.id){[sel,b].forEach(x=>{x.classList.remove("sel");x.classList.add("done");x.disabled=true});done++;$("#dn").textContent=done+"/6 cặp";
      if(done===6){const s=(Date.now()-t0)/1000;stop();const score=Math.max(50,Math.round(1000-s*12-miss*40));result("match",score,[],`${Math.round(s)} giây, sai ${miss} lần`)}}
    else{miss++;$("#ms").textContent="Sai "+miss;[sel,b].forEach(x=>{x.classList.remove("shake");void x.offsetWidth;x.classList.add("shake")});sel.classList.remove("sel")}
    sel=null;
  });
}

const GAMES={quiz:()=>quiz(),tf,match,study:()=>study(),review};

/* ---------- Kết quả ---------- */
function result(mode,score,wrong,line){
  stop();
  if(mode==="review"){
    const left=wrongCount();
    $("#stage").innerHTML=`<div class="card"><span class="tag">Ôn câu sai</span><div class="big sm">${esc(line)}</div><p style="margin:6px 0 0;font-weight:600">${left?`Còn ${left} câu trong sổ câu sai.`:"Sổ câu sai đã trống. Giỏi lắm!"}</p>
    <div class="row">${left?`<button class="btn" id="again">Ôn tiếp</button>`:""}<button class="btn alt" id="hm">Về trang chủ</button></div>
    ${wrong.length?`<div class="wrong"><h3 style="font-size:20px;margin-bottom:10px">Vẫn còn sai</h3><ol>${wrong.map(w=>`<li>${tx(w[0])}<small>Đáp án: <b>${tx(w[1])}</b> · ${tx(w[2])}</small></li>`).join("")}</ol></div>`:""}</div>`;
    if($("#again"))$("#again").onclick=review;$("#hm").onclick=home;($("#again")||$("#hm")).focus();
    return;
  }
  const rec=score>(best[mode]||0);if(rec){best[mode]=score;store.set("best",best)}
  const nm=MODES.find(m=>m[0]===mode)[1];
  $("#stage").innerHTML=`<div class="card"><span class="tag">${nm} · ${esc(topic==="all"?"Tất cả chủ đề":TN[topic])}</span><div class="big">${score}</div><p style="margin:6px 0 0;font-weight:600">${esc(line)}${rec?" · Kỷ lục mới!":` · Kỷ lục của bạn: ${best[mode]}`}</p><p id="sv" class="kbd"></p>
  <div class="row"><button class="btn" id="again">Chơi lại</button><button class="btn alt" id="hm">Đổi chế độ</button></div>
  ${wrong.length?`<div class="wrong"><h3 style="font-size:20px;margin-bottom:10px">Ôn lại câu sai</h3><ol>${wrong.map(w=>`<li>${tx(w[0])}<small>Đáp án: <b>${tx(w[1])}</b> · ${tx(w[2])}</small></li>`).join("")}</ol></div>`:""}</div>`;
  $("#again").onclick=()=>GAMES[mode]();$("#hm").onclick=home;$("#again").focus();
  save(mode,score);
}

/* ---------- Bảng xếp hạng (lưu trên máy) ----------
   Dạng lưu: kcq_lb = { "tên": {nick, quiz, tf, match, at} }
   Muốn bảng xếp hạng chung cho cả nhóm: thay save()/loadLb() bằng gọi Supabase. */
let lbMode="quiz";
const loadLb=()=>store.get("lb",{});
$("#lbtabs").innerHTML=MODES.map(([k,n])=>`<button data-l="${k}" aria-pressed="${k===lbMode}">${n}</button>`).join("");
$("#lbtabs").addEventListener("click",e=>{const b=e.target.closest("[data-l]");if(!b)return;lbMode=b.dataset.l;document.querySelectorAll("#lbtabs button").forEach(x=>x.setAttribute("aria-pressed",x.dataset.l===lbMode));drawLb()});
function drawLb(){
  const me=nickEl.value.trim();
  const r=Object.values(loadLb()).filter(x=>x[lbMode]>0).sort((a,b)=>b[lbMode]-a[lbMode]).slice(0,10);
  const ol=$("#lbl");
  if(!r.length){ol.innerHTML=`<li><span class="nm">Chưa có ai. Hãy là người đầu tiên!</span></li>`;return}
  ol.innerHTML=r.map((x,k)=>`<li class="${x.nick===me?"me":""}"><span class="rk">${k+1}</span><span class="nm">${esc(x.nick)}</span><span class="sc">${Number(x[lbMode])||0}</span></li>`).join("");
}
function save(mode,score){
  const sv=$("#sv"),nick=nickEl.value.trim();
  if(!nick){sv.textContent="Nhập tên ở góc trên để điểm của bạn lên bảng xếp hạng.";return}
  const lb=loadLb(),cur=lb[nick]||{nick,quiz:0,tf:0,match:0,at:0};
  if(score<=(cur[mode]||0)){sv.textContent="Chưa vượt điểm cao nhất của bạn trên bảng xếp hạng.";return}
  cur[mode]=score;cur.at=Date.now();lb[nick]=cur;store.set("lb",lb);
  sv.textContent="Đã cập nhật bảng xếp hạng.";
  drawLb();
}

topics();home();drawLb();
})();
