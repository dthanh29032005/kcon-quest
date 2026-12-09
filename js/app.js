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
/* Icon SVG (nét 2px, kiểu Lucide) */
const I={
quiz:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
tf:'<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>',
match:'<path d="M9 17H7A5 5 0 0 1 7 7h2M15 7h2a5 5 0 0 1 0 10h-2M8 12h8"/>',
study:'<path d="M2 4h6a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h7z"/>',
review:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
arrow:'<path d="M5 12h14M13 5l7 7-7 7"/>',
x:'<path d="M18 6 6 18M6 6l12 12"/>',
trophy:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>'
};
const ic=(k,c="ic")=>`<svg class="${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[k]}</svg>`;
// Chế độ tập trung: ẩn chủ đề, bảng xếp hạng khi đang chơi
const playing=on=>{document.body.classList.toggle("playing",on);window.scrollTo(0,0)};
function home(){
  stop();playing(false);
  const d={quiz:"10 câu · 20 giây mỗi câu. Đúng liên tiếp được thưởng điểm.",tf:"60 giây, trả lời càng nhiều càng tốt. Sai là mất chuỗi.",match:"Ghép 6 cặp thuật ngữ Hàn–Việt, nhanh và ít sai thì điểm cao."};
  const wc=wrongCount();
  $("#stage").innerHTML=`<div class="hero">
    <button class="feature study" data-m="study"><span class="chip-ic">${ic("study")}</span><span class="txt"><span class="h">Ôn bài trước khi chơi</span><span class="p">Rút gọn 10 phút · bảng phải thuộc · 9 đề tự luận có dàn ý</span></span>${ic("arrow","go")}</button>
    <button class="feature review${wc?"":" empty"}" data-m="review"${wc?"":" disabled"}><span class="chip-ic">${ic("review")}</span><span class="txt"><span class="h">Ôn câu sai ${wc?`<span class="count">${wc}</span>`:""}</span><span class="p">${wc?"Làm lại đến khi đúng hết":"Chưa có câu sai nào"}</span></span>${wc?ic("arrow","go"):""}</button>
  </div>
  <h2 class="sec">Chọn chế độ chơi</h2>
  <div class="modes">${MODES.map(([k,n])=>`<button class="mode m-${k}" data-m="${k}"><span class="chip-ic">${ic(k)}</span><span class="h">${n}</span><span class="p">${d[k]}</span><span class="foot"><span class="best">${ic("trophy","ic sm")} ${best[k]||0}</span><span class="go-txt">Chơi ${ic("arrow","ic sm")}</span></span></button>`).join("")}</div>`;
}
$("#stage").addEventListener("click",e=>{if(e.target.closest("[data-quit]")){home();return}const m=e.target.closest("[data-m]");if(m&&!m.disabled)GAMES[m.dataset.m]()});

/* ---------- Ôn bài ---------- */
const STUDY_TABS=[["quick","Rút gọn 10 phút"],["tables","Bảng phải thuộc"],["essay","Dàn ý tự luận"]];
function study(tab){
  stop();playing(true);
  tab=tab||store.get("studyTab","quick");store.set("studyTab",tab);
  const body=tab==="essay"
    ?`<p class="lead">Đọc đề, tự nghĩ dàn ý 1–2 phút, rồi bấm để so với dàn ý gợi ý.</p>${ESSAY.map((e,i)=>`<details class="essay"><summary><b>Đề ${i+1}.</b> ${tx(e[0])}</summary><ol>${e[1].map(p=>`<li>${tx(p)}</li>`).join("")}</ol></details>`).join("")}`
    :NOTES[tab];
  $("#stage").innerHTML=`<div class="hud"><button class="btn ghost" id="bk">${ic("arrow","ic flip")} Trang chủ</button></div>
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
  stop();playing(true);
  mode=mode||"quiz";
  const qs=(list||shuf(pool(Q,6)).slice(0,10)).map(q=>{const o=q[2].map((t,i)=>({t,c:i===q[3]}));return{tp:q[0],q:q[1],o:shuf(o),e:q[4]}});
  let i=0,score=0,streak=0,wrong=[],t0;
  const show=()=>{
    const q=qs[i];t0=Date.now();
    $("#stage").innerHTML=`<div class="hud"><button class="quit" data-quit aria-label="Thoát về trang chủ">${ic("x")}</button><span class="pill">Câu ${i+1}/${qs.length}</span><span class="pill">Chuỗi ×${streak}</span><b>${score} điểm</b></div><div class="bar"><i id="tb"></i></div>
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
  stop();playing(true);
  const qs=shuf(pool(TF,8));let i=0,score=0,streak=0,right=0,wrong=[],end=Date.now()+60000,lock=false;
  $("#stage").innerHTML=`<div class="hud"><button class="quit" data-quit aria-label="Thoát về trang chủ">${ic("x")}</button><span class="pill" id="tl">60 giây</span><span class="pill" id="st">Chuỗi ×0</span><b id="sc">0 điểm</b></div><div class="bar"><i id="tb"></i></div><div class="card" id="cd"><span class="tag" id="tg"></span><p class="qtext" id="qt"></p><div id="fb" class="kbd">Phím ← Đúng, → Sai</div><div class="tf"><button class="t" data-a="1">Đúng</button><button class="f" data-a="0">Sai</button></div></div>`;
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
  stop();playing(true);
  const ps=shuf(pool(M,6)).slice(0,6).map((p,k)=>({id:k,ko:p[1],vi:p[2]}));
  const L=shuf(ps),R=shuf(ps);let sel=null,done=0,miss=0,t0=Date.now();
  $("#stage").innerHTML=`<div class="hud"><button class="quit" data-quit aria-label="Thoát về trang chủ">${ic("x")}</button><span class="pill" id="tm">0 giây</span><span class="pill" id="ms">Sai 0</span><b id="dn">0/6 cặp</b></div>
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
  stop();playing(false);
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

/* ---------- Đổi nền sáng / tối ---------- */
$("#theme").addEventListener("click",()=>{
  const root=document.documentElement;
  const dark=root.dataset.theme?root.dataset.theme==="dark":matchMedia("(prefers-color-scheme: dark)").matches;
  root.dataset.theme=dark?"light":"dark";store.set("theme",root.dataset.theme);
});

topics();home();drawLb();
})();
