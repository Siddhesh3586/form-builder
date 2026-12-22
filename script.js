"use strict";
/* FormCraft — in-browser form & survey builder. No backend: form + responses in localStorage. */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const uid=()=> "f"+Math.random().toString(36).slice(2,9);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

const TYPES={
  text:{icon:"Aa",name:"Short text",hint:"Naam, sheher…"},
  email:{icon:"✉️",name:"Email",hint:"name@mail.com"},
  phone:{icon:"📱",name:"Phone",hint:"10-digit mobile"},
  number:{icon:"🔢",name:"Number",hint:"Age, guests…"},
  textarea:{icon:"📝",name:"Long text",hint:"Feedback, notes"},
  select:{icon:"▾",name:"Dropdown",hint:"Ek option chuno"},
  radio:{icon:"◉",name:"Single choice",hint:"Radio buttons"},
  checkbox:{icon:"☑️",name:"Multi choice",hint:"Kai options"},
  rating:{icon:"★",name:"Star rating",hint:"1–5 stars"},
  date:{icon:"📅",name:"Date",hint:"Calendar picker"}
};
const CHOICE=["select","radio","checkbox"];
const ACCENTS=[["#E85D2F","#FDECE4","Terracotta"],["#5B7553","#EAF0E6","Sage"],["#B7791F","#FFF3D6","Marigold"],["#8E3B63","#F9E8F0","Plum"],["#1F6F78","#E2F2F3","Teal"]];

function field(type,label,extra={}){return Object.assign({id:uid(),type,label,help:"",required:false,options:CHOICE.includes(type)?["Option 1","Option 2","Option 3"]:[]},extra);}
const TEMPLATES={
  "🎉 Event RSVP":()=>({title:"Diwali Party RSVP 🪔",desc:"Aap aa rahe ho? Neeche bata do, taaki khana-peena aur seating ka intezaam pakka ho jaye.",fields:[
    field("text","Aapka naam",{required:true,help:"Jaise: Aarav Sharma"}),
    field("phone","Mobile number",{required:true}),
    field("radio","Aa rahe ho?",{required:true,options:["Haan, pakka! 🎉","Shayad","Nahi aa paunga/paungi"]}),
    field("number","Kitne log aaoge (aap samet)?",{help:"1 se 10 ke beech"}),
    field("checkbox","Khane mein kya chalega?",{options:["Veg","Non-veg","Jain","Sirf mithaas 🍬"]}),
    field("textarea","Koi khaas farmaish?",{help:"Gaana, khana, kuch bhi…"})]}),
  "⭐ Customer Feedback":()=>({title:"Kaisa laga aapko? ⭐",desc:"Do minute ka feedback — aapki raay se hum aur behtar honge.",fields:[
    field("text","Aapka naam",{required:true}),
    field("rating","Overall experience",{required:true}),
    field("radio","Dobara aaoge?",{required:true,options:["Pakka haan","Shayad","Mushkil hai"]}),
    field("checkbox","Sabse accha kya laga?",{options:["Quality","Price","Service","Speed","Ambience"]}),
    field("textarea","Kuch aur kehna hai?")]}),
  "💼 Job Application":()=>({title:"Web Developer — Apply Karo 💼",desc:"Apni details bharo, hum 3 din ke andar reply karenge.",fields:[
    field("text","Poora naam",{required:true}),
    field("email","Email",{required:true}),
    field("phone","Mobile number",{required:true}),
    field("select","Experience",{required:true,options:["Fresher","0–1 saal","1–3 saal","3+ saal"]}),
    field("checkbox","Skills",{options:["HTML/CSS","JavaScript","React","Node.js","SQL","Python"]}),
    field("date","Kab se join kar sakte ho?"),
    field("textarea","Apne baare mein 2 line",{help:"Portfolio link bhi daal sakte ho"})]}),
  "📊 Quick Survey":()=>({title:"Quick Survey 📊",desc:"Sirf 4 sawaal, ek minute lagega.",fields:[
    field("text","Naam (optional)"),
    field("radio","Aap kis sheher se ho?",{required:true,options:["Mumbai","Pune","Delhi","Bengaluru","Koi aur"]}),
    field("rating","Humari service ko kitne star doge?",{required:true}),
    field("textarea","Ek suggestion do")]})
};

let state=load();
let shared=false;

function seed(){
  const form=TEMPLATES["🎉 Event RSVP"]();
  const byLabel=l=>form.fields.find(f=>f.label===l).id;
  const mk=(answers,sample,daysAgo)=>({id:uid(),at:Date.now()-daysAgo*864e5,sample:!!sample,answers});
  return {form,accent:0,responses:[
    mk({[byLabel("Aapka naam")]:"Priya Nair",[byLabel("Mobile number")]:"98XXXXXX21",[byLabel("Aa rahe ho?")]:"Haan, pakka! 🎉",[byLabel("Kitne log aaoge (aap samet)?")]:"3",[byLabel("Khane mein kya chalega?")]:["Veg","Sirf mithaas 🍬"],[byLabel("Koi khaas farmaish?")]:"Purane gaane chalana please!"},true,1),
    mk({[byLabel("Aapka naam")]:"Rohan Mehta",[byLabel("Mobile number")]:"97XXXXXX08",[byLabel("Aa rahe ho?")]:"Haan, pakka! 🎉",[byLabel("Kitne log aaoge (aap samet)?")]:"2",[byLabel("Khane mein kya chalega?")]:["Non-veg"]},true,1),
    mk({[byLabel("Aapka naam")]:"Sana Khan",[byLabel("Mobile number")]:"99XXXXXX55",[byLabel("Aa rahe ho?")]:"Shayad",[byLabel("Kitne log aaoge (aap samet)?")]:"1",[byLabel("Khane mein kya chalega?")]:["Jain"]},true,0)
  ]};
}
function load(){
  try{const raw=localStorage.getItem("formcraft.v1");if(raw){const s=JSON.parse(raw);if(s&&s.form&&Array.isArray(s.form.fields))return s;}}catch(e){}
  return seed();
}
function save(){try{localStorage.setItem("formcraft.v1",JSON.stringify(state));}catch(e){}}
function toast(msg){const t=$("#toast");t.textContent=msg;t.hidden=false;clearTimeout(t._h);t._h=setTimeout(()=>t.hidden=true,3200);}

/* ---------- accent ---------- */
function applyAccent(){
  const [a,soft]=ACCENTS[state.accent]||ACCENTS[0];
  document.documentElement.style.setProperty("--accent",a);
  document.documentElement.style.setProperty("--accent-soft",soft);
  $$("#swatches .swatch").forEach((b,i)=>b.setAttribute("aria-pressed",String(i===state.accent)));
}
function renderSwatches(){
  $("#swatches").innerHTML=ACCENTS.map(([c,,name],i)=>`<button type="button" class="swatch" style="background:${c}" data-accent="${i}" aria-label="${name} accent" aria-pressed="${i===state.accent}"></button>`).join("");
  $$("#swatches .swatch").forEach(b=>b.onclick=()=>{state.accent=+b.dataset.accent;save();applyAccent();});
}

/* ---------- stats ---------- */
function countUp(el,target,decimals=0){
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(reduced){el.textContent=target.toFixed(decimals);return;}
  const start=performance.now(),from=parseFloat(el.textContent)||0;
  (function tick(now){const p=Math.min(1,(now-start)/750),e=1-Math.pow(1-p,3);
    el.textContent=(from+(target-from)*e).toFixed(decimals);
    if(p<1)requestAnimationFrame(tick);})(start);
}
function ratingValues(){
  const ratingIds=state.form.fields.filter(f=>f.type==="rating").map(f=>f.id);
  const vals=[];
  state.responses.forEach(r=>ratingIds.forEach(id=>{const v=parseFloat(r.answers[id]);if(v>=1&&v<=5)vals.push(v);}));
  return vals;
}
function renderStats(){
  countUp($("#statFields"),state.form.fields.length);
  countUp($("#statResponses"),state.responses.length);
  countUp($("#statRequired"),state.form.fields.filter(f=>f.required).length);
  const vals=ratingValues();
  countUp($("#statRating"),vals.length?vals.reduce((a,b)=>a+b,0)/vals.length:0,1);
  $("#respPill").textContent=state.responses.length;
}

/* ---------- build tab ---------- */
function renderPalette(){
  $("#palette").innerHTML=Object.entries(TYPES).map(([type,t])=>
    `<button type="button" class="pal" data-add="${type}"><span class="ic" aria-hidden="true">${t.icon}</span><b>${t.name}</b><small>${t.hint}</small></button>`).join("");
  $$("#palette [data-add]").forEach(b=>b.onclick=()=>{
    const type=b.dataset.add;
    state.form.fields.push(field(type,TYPES[type].name==="Short text"?"Naya sawaal":TYPES[type].name));
    save();renderAll();toast(`${TYPES[type].icon} ${TYPES[type].name} field add ho gaya`);
    const cards=$$(".field-card");if(cards.length)cards[cards.length-1].scrollIntoView({behavior:"smooth",block:"center"});
  });
}
function renderTemplates(){
  $("#templates").innerHTML=Object.keys(TEMPLATES).map(name=>`<button type="button" class="chip" data-template="${esc(name)}">${esc(name)}</button>`).join("");
  $$("#templates [data-template]").forEach(b=>b.onclick=()=>{
    state.form=TEMPLATES[b.dataset.template]();save();renderAll();
    toast(`${b.dataset.template} template lag gaya ✓`);
  });
}
function renderFields(){
  const list=$("#fieldList"),fields=state.form.fields;
  $("#fieldEmpty").hidden=fields.length>0;
  $("#fieldCountHint").textContent=fields.length?`${fields.length} field${fields.length>1?"s":""} · upar-neeche karke order badlo`:"";
  list.innerHTML=fields.map((f,i)=>`
  <article class="field-card" data-id="${f.id}" style="animation-delay:${Math.min(i*60,360)}ms">
    <div class="field-head">
      <span class="badge">${TYPES[f.type].icon} ${TYPES[f.type].name}</span>
      <span class="spacer"></span>
      <button type="button" class="icon-btn" data-act="up" ${i===0?"disabled":""} aria-label="Move up" title="Upar">↑</button>
      <button type="button" class="icon-btn" data-act="down" ${i===fields.length-1?"disabled":""} aria-label="Move down" title="Neeche">↓</button>
      <button type="button" class="icon-btn" data-act="dup" aria-label="Duplicate" title="Copy banao">⧉</button>
      <button type="button" class="icon-btn" data-act="del" aria-label="Delete" title="Hatao">🗑</button>
    </div>
    <div class="grid2">
      <label class="fld"><span>Sawaal / label</span><input type="text" data-key="label" value="${esc(f.label)}" maxlength="120"></label>
      <label class="fld"><span>Help text (optional)</span><input type="text" data-key="help" value="${esc(f.help)}" maxlength="120" placeholder="Chhoti si hint…"></label>
    </div>
    ${CHOICE.includes(f.type)?`<label class="fld"><span>Options — har line mein ek</span><textarea data-key="options" rows="${Math.max(2,f.options.length)}">${esc(f.options.join("\n"))}</textarea></label>`:""}
    <label class="switch"><input type="checkbox" data-key="required" ${f.required?"checked":""}> Jawab zaroori hai (required)</label>
  </article>`).join("");
  $$(".field-card").forEach(card=>{
    const f=fields.find(x=>x.id===card.dataset.id),i=fields.indexOf(f);
    card.querySelectorAll("[data-key]").forEach(inp=>{
      inp.addEventListener("input",()=>{
        const key=inp.dataset.key;
        if(key==="required")f.required=inp.checked;
        else if(key==="options")f.options=inp.value.split("\n").map(s=>s.trim()).filter(Boolean);
        else f[key]=inp.value;
        save();renderStats();renderPreview();
      });
    });
    card.querySelectorAll("[data-act]").forEach(btn=>btn.onclick=()=>{
      const act=btn.dataset.act;
      if(act==="del"){fields.splice(i,1);toast("Field hata diya 🗑");}
      if(act==="dup"){const copy=JSON.parse(JSON.stringify(f));copy.id=uid();copy.label=f.label+" (copy)";fields.splice(i+1,0,copy);toast("Field copy ho gaya ⧉");}
      if(act==="up"&&i>0)[fields[i-1],fields[i]]=[fields[i],fields[i-1]];
      if(act==="down"&&i<fields.length-1)[fields[i+1],fields[i]]=[fields[i],fields[i+1]];
      save();renderAll();
    });
  });
}

/* ---------- preview / fill ---------- */
function fieldInput(f){
  const name=`q_${f.id}`;
  switch(f.type){
    case "textarea":return `<textarea name="${name}" rows="3" placeholder="${esc(f.help||"Yahan likho…")}"></textarea>`;
    case "select":return `<select name="${name}"><option value="">— Chuno —</option>${f.options.map(o=>`<option value="${esc(o)}">${esc(o)}</option>`).join("")}</select>`;
    case "radio":return `<div class="choices">${f.options.map(o=>`<label class="choice"><input type="radio" name="${name}" value="${esc(o)}"><span>${esc(o)}</span></label>`).join("")}</div>`;
    case "checkbox":return `<div class="choices">${f.options.map(o=>`<label class="choice"><input type="checkbox" name="${name}" value="${esc(o)}"><span>${esc(o)}</span></label>`).join("")}</div>`;
    case "rating":return `<div class="stars" data-rating="${f.id}" role="radiogroup" aria-label="${esc(f.label)}">${[1,2,3,4,5].map(n=>`<button type="button" class="star" data-star="${n}" aria-label="${n} star">★</button>`).join("")}</div><input type="hidden" name="${name}" value="">`;
    case "email":return `<input type="email" name="${name}" placeholder="name@mail.com" autocomplete="email">`;
    case "phone":return `<input type="tel" name="${name}" placeholder="98XXXXXXXX" autocomplete="tel" inputmode="tel">`;
    case "number":return `<input type="number" name="${name}" placeholder="0" inputmode="numeric">`;
    case "date":return `<input type="date" name="${name}">`;
    default:return `<input type="text" name="${name}" placeholder="${esc(f.help||"Yahan likho…")}">`;
  }
}
function renderPreview(){
  $("#previewTitle").textContent=state.form.title||"Bina naam ka form";
  $("#previewDesc").textContent=state.form.desc||"";
  $("#previewFields").innerHTML=state.form.fields.length
    ? state.form.fields.map(f=>`<div class="fld"><span>${esc(f.label)}${f.required?' <span class="req" aria-hidden="true">*</span>':""}</span>${f.help&&!["text","textarea"].includes(f.type)?`<small class="hint" style="display:block;margin:-2px 0 7px">${esc(f.help)}</small>`:""}${fieldInput(f)}</div>`).join("")
    : `<div class="empty"><div class="empty-icon">🧾</div><p><strong>Form khaali hai.</strong></p><p>Build tab mein fields add karo, preview yahan dikhega.</p></div>`;
  $$("#previewFields .stars").forEach(group=>{
    const hidden=group.parentElement.querySelector('input[type=hidden]');
    group.querySelectorAll(".star").forEach(star=>star.onclick=()=>{
      hidden.value=star.dataset.star;
      group.querySelectorAll(".star").forEach(s=>s.classList.toggle("on",+s.dataset.star<=+star.dataset.star));
      updateProgress();
    });
  });
  $$("#previewFields input,#previewFields textarea,#previewFields select").forEach(el=>{
    el.addEventListener("input",updateProgress);el.addEventListener("change",updateProgress);
  });
  updateProgress();
}
function collectAnswers(){
  const form=$("#fillForm"),answers={};
  state.form.fields.forEach(f=>{
    const els=[...form.querySelectorAll(`[name="q_${f.id}"]`)];
    if(f.type==="checkbox")answers[f.id]=els.filter(e=>e.checked).map(e=>e.value);
    else if(f.type==="radio"){const c=els.find(e=>e.checked);answers[f.id]=c?c.value:"";}
    else answers[f.id]=els.length?els[0].value.trim():"";
  });
  return answers;
}
function isFilled(v){return Array.isArray(v)?v.length>0:String(v||"").trim()!=="";}
function updateProgress(){
  const fields=state.form.fields;
  if(!fields.length){$("#progressFill").style.width="0%";$("#progressText").textContent="0%";$("#progressTrack").setAttribute("aria-valuenow","0");return;}
  const answers=collectAnswers();
  const done=fields.filter(f=>isFilled(answers[f.id])).length;
  const pct=Math.round(done/fields.length*100);
  $("#progressFill").style.width=pct+"%";
  $("#progressText").textContent=`${done}/${fields.length} bhare · ${pct}%`;
  $("#progressTrack").setAttribute("aria-valuenow",String(pct));
}
function validate(answers){
  for(const f of state.form.fields){
    const v=answers[f.id];
    if(f.required&&!isFilled(v))return `"${f.label}" ka jawab zaroori hai.`;
    if(f.type==="email"&&isFilled(v)&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))return `"${f.label}" mein sahi email daalo.`;
    if(f.type==="phone"&&isFilled(v)&&v.replace(/\D/g,"").length<10)return `"${f.label}" mein kam se kam 10 digit ka number daalo.`;
    if(f.type==="number"&&isFilled(v)&&isNaN(Number(v)))return `"${f.label}" mein sirf number daalo.`;
  }
  return "";
}

/* ---------- responses ---------- */
function fmtAnswer(v){
  if(Array.isArray(v))return v.length?v.join(", "):"—";
  return isFilled(v)?String(v):"—";
}
function renderResponses(){
  const q=($("#respSearch").value||"").trim().toLowerCase();
  const fields=state.form.fields;
  const list=state.responses.filter(r=>!q||fields.some(f=>fmtAnswer(r.answers[f.id]).toLowerCase().includes(q)));
  $("#respEmpty").hidden=list.length>0;
  if(!list.length&&state.responses.length)$("#respEmpty").querySelector("p").innerHTML="<strong>Is search mein kuch nahi mila.</strong>";
  else if(!state.responses.length)$("#respEmpty").querySelector("p").innerHTML="<strong>Abhi koi jawab nahi aaya.</strong>";
  /* rating summary */
  const vals=ratingValues();
  $("#ratingSummary").innerHTML=vals.length?`<div class="rating-bars" aria-label="Rating summary">${
    [5,4,3,2,1].map(n=>{const c=vals.filter(v=>Math.round(v)===n).length;
      return `<div class="rbar"><span>${n}★</span><div class="track"><div class="fill" style="width:${Math.round(c/vals.length*100)}%"></div></div><span>${c}</span></div>`;}).join("")
  }</div>`:"";
  $("#respList").innerHTML=list.map((r,i)=>{
    const firstText=fields.find(f=>["text","email"].includes(f.type)&&isFilled(r.answers[f.id]));
    const name=firstText?r.answers[firstText.id]:`Jawab #${state.responses.length-i}`;
    const when=new Date(r.at).toLocaleString("en-IN",{day:"numeric",month:"short",hour:"numeric",minute:"2-digit"});
    return `<article class="resp" style="animation-delay:${Math.min(i*60,360)}ms">
      <div class="resp-head"><b>${esc(name)}</b>
        ${r.sample?'<span class="tag sample">Sample</span>':'<span class="tag">Live jawab</span>'}
        <span class="hint">${esc(when)}</span><span class="spacer" style="flex:1"></span>
        <button type="button" class="icon-btn" data-del-resp="${r.id}" aria-label="Delete response" title="Hatao">🗑</button>
      </div>
      <dl>${fields.map(f=>`<dt>${esc(f.label)}</dt><dd>${f.type==="rating"&&isFilled(r.answers[f.id])?"★".repeat(+r.answers[f.id])+"☆".repeat(5-+r.answers[f.id]):esc(fmtAnswer(r.answers[f.id]))}</dd>`).join("")}</dl>
    </article>`;
  }).join("");
  $$("[data-del-resp]").forEach(b=>b.onclick=()=>{
    state.responses=state.responses.filter(r=>r.id!==b.dataset.delResp);
    save();renderStats();renderResponses();toast("Jawab hata diya 🗑");
  });
}
function download(name,content,type){
  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1500);
}
function exportCSV(){
  if(!state.responses.length)return toast("Export ke liye pehle ek jawab chahiye 📭");
  const fields=state.form.fields;
  const cell=v=>`"${fmtAnswer(v).replace(/"/g,'""')}"`;
  const rows=[["Time","Sample?",...fields.map(f=>f.label)].map(cell).join(",")];
  state.responses.forEach(r=>rows.push([new Date(r.at).toISOString(),r.sample?"yes":"no",...fields.map(f=>r.answers[f.id])].map(cell).join(",")));
  download("formcraft-responses.csv",rows.join("\n"),"text/csv");
  toast("CSV download ho gaya ⬇");
}
function exportJSON(){
  if(!state.responses.length)return toast("Export ke liye pehle ek jawab chahiye 📭");
  download("formcraft-responses.json",JSON.stringify({form:state.form.title,responses:state.responses},null,2),"application/json");
  toast("JSON download ho gaya ⬇");
}

/* ---------- share link (form encoded in URL hash) ---------- */
function encodeForm(){
  const json=JSON.stringify({form:state.form,accent:state.accent});
  return btoa(unescape(encodeURIComponent(json))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
}
function decodeForm(code){
  const b64=code.replace(/-/g,"+").replace(/_/g,"/");
  return JSON.parse(decodeURIComponent(escape(atob(b64))));
}
async function shareLink(){
  const url=location.origin+location.pathname+"#f="+encodeForm();
  try{await navigator.clipboard.writeText(url);toast("🔗 Share link copy ho gaya — bhej do!");}
  catch(e){prompt("Ye link copy karke bhej do:",url);}
}

/* ---------- tabs ---------- */
function showTab(name){
  $$("#tabs .tab").forEach(t=>t.setAttribute("aria-pressed",String(t.dataset.tab===name)));
  ["build","preview","responses"].forEach(n=>$("#panel-"+n).hidden=n!==name);
  if(name==="responses")renderResponses();
  if(name==="preview")updateProgress();
}

/* ---------- init ---------- */
function renderAll(){
  $("#formTitle").value=state.form.title||"";
  $("#formDesc").value=state.form.desc||"";
  applyAccent();renderStats();renderFields();renderPreview();renderResponses();
}
function init(){
  /* shared form in hash? */
  if(location.hash.startsWith("#f=")){
    try{
      const data=decodeForm(location.hash.slice(3));
      if(data&&data.form&&Array.isArray(data.form.fields)){
        state={form:data.form,accent:data.accent||0,responses:state.responses.filter(r=>!r.sample)};
        shared=true;
      }
    }catch(e){/* bad hash: ignore, load own form */}
  }
  renderSwatches();renderPalette();renderTemplates();renderAll();
  if(shared){
    $("#sharedBanner").hidden=false;
    $("#tabs").hidden=true;$("#shareBtn").hidden=true;
    showTab("preview");
  }
  $("#formTitle").addEventListener("input",e=>{state.form.title=e.target.value;save();renderPreview();});
  $("#formDesc").addEventListener("input",e=>{state.form.desc=e.target.value;save();renderPreview();});
  $$("#tabs .tab").forEach(t=>t.onclick=()=>showTab(t.dataset.tab));
  $("#shareBtn").onclick=shareLink;
  $("#makeOwnBtn").onclick=()=>{location.hash="";location.reload();};
  $("#respSearch").addEventListener("input",renderResponses);
  $("#csvBtn").onclick=exportCSV;
  $("#jsonBtn").onclick=exportJSON;
  $("#clearRespBtn").onclick=()=>{
    if(!state.responses.length)return toast("Saaf karne ko kuch hai hi nahi 📭");
    if(confirm("Saare jawab hata dun? Ye wapas nahi aayenge.")){
      state.responses=[];save();renderStats();renderResponses();toast("Saare jawab saaf ho gaye 🧹");
    }
  };
  $("#fillForm").addEventListener("submit",e=>{
    e.preventDefault();
    if(!state.form.fields.length)return toast("Pehle Build tab mein fields add karo 🧾");
    const answers=collectAnswers(),err=validate(answers);
    const errBox=$("#formError");
    if(err){errBox.textContent="⚠️ "+err;errBox.hidden=false;errBox.scrollIntoView({behavior:"smooth",block:"center"});return;}
    errBox.hidden=true;
    state.responses.unshift({id:uid(),at:Date.now(),sample:false,answers});
    save();renderStats();renderResponses();
    $("#fillForm").hidden=true;
    const card=$("#successCard");card.hidden=false;
    $("#successText").textContent=`"${state.form.title}" mein ab kul ${state.responses.length} jawab ho gaye. Dhanyavaad!`;
    card.scrollIntoView({behavior:"smooth",block:"center"});
    toast("Jawab save ho gaya 🎉");
  });
  $("#againBtn").onclick=()=>{
    $("#successCard").hidden=true;
    const form=$("#fillForm");form.reset();form.hidden=false;
    $$("#previewFields .star").forEach(s=>s.classList.remove("on"));
    updateProgress();form.scrollIntoView({behavior:"smooth"});
  };
  $("#viewRespBtn").onclick=()=>{
    if(shared){toast("Jawab isi browser mein save hai — Build mode ke liye 'Make my own form' dabao");return;}
    showTab("responses");
  };
  /* reveal on scroll */
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(reduced||!("IntersectionObserver" in window))$$(".reveal").forEach(el=>el.classList.add("in"));
  else{
    const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add("in");io.unobserve(en.target);}}),{threshold:.08});
    $$(".reveal").forEach((el,i)=>{el.style.transitionDelay=Math.min(i*70,350)+"ms";io.observe(el);});
  }
}
document.addEventListener("DOMContentLoaded",init);
