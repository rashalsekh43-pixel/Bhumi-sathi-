"use strict";
const $ = s => document.querySelector(s);
const native = location.hostname === "appassets.androidplatform.net";
const portal = "https://banglarbhumi.gov.in/";
const dialog = $("dialog");
let page = "home", tab = "all", promptInstall, current, timer;
function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem("bhumi-"+key)) ?? fallback; }
  catch { return fallback; }
}
function store(key, value) {
  try { localStorage.setItem("bhumi-"+key,JSON.stringify(value)); }
  catch { notice(t("Storage unavailable. Changes last until you leave.","সংরক্ষণ করা যাচ্ছে না।")); }
}
let bn = load("bn",new URLSearchParams(location.search).get("lang")==="bn");
const saved = new Set(load("saved",[]));
const checks = load("checks",{});
const t = (en, bengali) => bn ? bengali : en;
const icon = name => '<i data-lucide="'+name+'"></i>';
const paint = () => lucide.createIcons();
const format = n => n.toLocaleString(bn?"bn-IN":"en-IN",{maximumSignificantDigits:8});
const services = [
  ["property","map-pin","records","Know Your Property","আপনার জমি জানুন","Look up a plot or khatian","দাগ বা খতিয়ান খুঁজুন","location number","Choose Know Your Property. Select the location and search by plot or khatian number.","Know Your Property বেছে নিন। এলাকা বেছে দাগ বা খতিয়ান নম্বর দিয়ে খুঁজুন।"],
  ["ror","book-open","records","ROR / Khatian","স্বত্বলিপি / খতিয়ান","Request a Record of Rights","স্বত্বলিপির আবেদন","location khatian","Find ROR Request under Citizen Services. Check the khatian and select the copy you need.","Citizen Services-এ ROR Request খুঁজুন। খতিয়ান মিলিয়ে প্রয়োজনীয় কপি বেছে নিন।"],
  ["map","map","records","Plot & Mouza Map","দাগ ও মৌজা মানচিত্র","Find a map for your land","জমির মানচিত্র খুঁজুন","location plot","Look for Plot Map Request or Mouza Map Request. Confirm the mouza, sheet and plot where applicable.","Plot Map Request বা Mouza Map Request খুঁজুন। মৌজা, শিট ও প্রযোজ্য দাগ মিলিয়ে নিন।"],
  ["mutation","arrow-right-left","apply","Mutation","মিউটেশন","Update ownership records","মালিকানার রেকর্ড পরিবর্তন","location number deed","Look for Mutation Application. Review the required documents for your transfer and keep the acknowledgement.","Mutation Application খুঁজুন। হস্তান্তরের নথির তালিকা মিলিয়ে প্রাপ্তিস্বীকার রাখুন।"],
  ["conversion","layers","apply","Land Conversion","জমির শ্রেণি পরিবর্তন","Apply for a change of land use","জমির ব্যবহার বদলের আবেদন","location plot deed use","Find Conversion Application. Check the present and proposed land classification before submitting.","Conversion Application খুঁজুন। জমির বর্তমান ও প্রস্তাবিত শ্রেণি যাচাই করুন।"],
  ["revenue","indian-rupee","apply","Land Revenue","ভূমি রাজস্ব","Pay khajna and keep receipts","খাজনা দিন ও রসিদ রাখুন","location khatian receipt","Find Land Revenue or Khajna. Check the period and outstanding amount. Save the official receipt after payment.","Land Revenue বা Khajna খুঁজুন। সময়কাল ও বকেয়া যাচাই করে সরকারি রসিদ রাখুন।"],
  ["status","list-checks","track","Application Status","আবেদনের অবস্থা","Track a submitted request","আবেদন অনুসরণ করুন","reference date","Find the status option matching your application type. Use the acknowledgement number from your receipt.","আবেদনের ধরন অনুযায়ী স্ট্যাটাস বেছে নিন। রসিদের নম্বর ব্যবহার করুন।"],
  ["warish","users","apply","Warish Application","ওয়ারিশ আবেদন","Prepare an inheritance request","উত্তরাধিকার আবেদন","location number heirs","Find Warish Application. Check heir details and the official list of supporting documents.","Warish Application খুঁজুন। উত্তরাধিকারীর বিবরণ ও প্রয়োজনীয় নথি মিলিয়ে নিন।"],
  ["dues","file-check","records","No Due Certificate","বকেয়া নেই শংসাপত্র","Find the certificate service","শংসাপত্রের পরিষেবা","location khatian receipt","Check the No Due Certificate service and confirm all applicable revenue payments are recorded.","No Due Certificate পরিষেবায় সব প্রযোজ্য রাজস্ব জমা হয়েছে কি না দেখুন।"],
  ["grievance","message-square","track","Public Grievance","জনঅভিযোগ","Raise or follow up on an issue","অভিযোগ ও তার অবস্থা","issue date","Open Public Grievance. Describe the issue clearly or use the grievance number for an existing complaint.","Public Grievance খুলুন। সমস্যা জানান বা আগের অভিযোগের নম্বর ব্যবহার করুন।"],
  ["mouza","compass","records","Mouza Information","মৌজার তথ্য","Check mouza details","মৌজার বিবরণ দেখুন","location","Look for Mouza Information or Mouza Availability and confirm the correct block and mouza.","Mouza Information বা Mouza Availability খুঁজে ব্লক ও মৌজা মিলিয়ে নিন।"],
  ["index","files","records","Plot Index","প্লট ইনডেক্স","Find plot index services","প্লট ইনডেক্স পরিষেবা","location plot","Look for Plot Index or PI Request in Citizen Services and confirm the plot details.","Citizen Services-এ Plot Index বা PI Request খুঁজে দাগের বিবরণ মিলিয়ে নিন।"]
];
const items = {
  location:["District, block and mouza","জেলা, ব্লক ও মৌজা"],number:["Plot or khatian number","দাগ বা খতিয়ান নম্বর"],
  khatian:["Khatian number","খতিয়ান নম্বর"],plot:["Plot (dag) number","দাগ নম্বর"],deed:["Deed or ownership documents","দলিল বা মালিকানার নথি"],
  use:["Proposed land use","প্রস্তাবিত ব্যবহার"],receipt:["Previous receipt, if available","আগের রসিদ থাকলে"],
  reference:["Application number","আবেদন নম্বর"],date:["Relevant dates","প্রাসঙ্গিক তারিখ"],heirs:["Heir details and supporting documents","উত্তরাধিকারীর বিবরণ ও নথি"],
  issue:["Issue details and references","সমস্যার বিবরণ ও প্রাসঙ্গিক নম্বর"]
};
const labels = () => ({
  home:["house",t("Home","হোম")], services:["layout-grid",t("Services","পরিষেবা")],
  tools:["calculator",t("Land tools","জমির হিসাব")],saved:["bookmark",t("Saved","সংরক্ষিত")]
});
function notice(message) {
  clearTimeout(timer);
  $("#notice").textContent=message;
  timer=setTimeout(()=>$("#notice").textContent="",3000);
}
let links={};
async function discover() {
  try {
    const url=native?"https://bhumi-sathi.pages.dev/api/portal":"/api/portal";
    const response=await fetch(url,{credentials:"omit",referrerPolicy:"no-referrer"});
    if(!response.ok) return;
    const data=await response.json();
    for(const [key,path] of Object.entries(data.links)) {
      if(/^\/BanglarBhumi\/[A-Za-z]+\.action$/.test(path)) links[key]=new URL(path,portal).href;
    }
  } catch { /* Offline guides remain usable. */ }
}
function portalLink(id) {
  return '<a class="primary" href="'+(links[id]||portal)+'" '+(native?"":'target="_blank" rel="noopener noreferrer"')+'>'+t("Open Banglarbhumi","বাংলারভূমি খুলুন")+icon("arrow-up-right")+'</a>';
}
const districts = [
 ["Alipurduar","আলিপুরদুয়ার"],["Bankura","বাঁকুড়া"],["Birbhum","বীরভূম"],
 ["Cooch Behar","কোচবিহার"],["Dakshin Dinajpur","দক্ষিণ দিনাজপুর"],["Darjeeling","দার্জিলিং"],
 ["Hooghly","হুগলি"],["Howrah","হাওড়া"],["Jalpaiguri","জলপাইগুড়ি"],["Jhargram","ঝাড়গ্রাম"],
 ["Kalimpong","কালিম্পং"],["Kolkata","কলকাতা"],["Malda","মালদা"],["Murshidabad","মুর্শিদাবাদ"],
 ["Nadia","নদিয়া"],["North 24 Parganas","উত্তর ২৪ পরগনা"],["Paschim Bardhaman","পশ্চিম বর্ধমান"],
 ["Paschim Medinipur","পশ্চিম মেদিনীপুর"],["Purba Bardhaman","পূর্ব বর্ধমান"],["Purba Medinipur","পূর্ব মেদিনীপুর"],
 ["Purulia","পুরুলিয়া"],["South 24 Parganas","দক্ষিণ ২৪ পরগনা"],["Uttar Dinajpur","উত্তর দিনাজপুর"]
];
// The draft only lives in this tab. No identifiers are sent to the link service.
let draft = {};
let step = 0;
function landing() {
  return `<section class="hero">
    <div class="copy">
      <div class="eyebrow">${icon("map-pin")}${t("West Bengal · Land services","পশ্চিমবঙ্গ · ভূমি পরিষেবা")}</div>
      <h1>${t("Your land, <br>made <em>simple.</em>","জমির কাজ, <br><em>এখন সহজ।</em>")}</h1>
      <p>${t("Prepare your plot or khatian search in a few simple steps.","কয়েকটি সহজ ধাপে দাগ বা খতিয়ান খোঁজার প্রস্তুতি নিন।")}</p>
      <button class="primary" data-desk="property">${icon("map-pinned")}${step?t("Resume search prep","আবার শুরু করুন"):t("Prepare a search","অনুসন্ধানের প্রস্তুতি")}${icon("arrow-right")}</button>
    </div>
    <div class="land-badge">${icon("layers")}${t("Plot & khatian","দাগ ও খতিয়ান")}</div>
  </section>`;
}
function drawDesk() {
  const titles=[t("Location","এলাকা"),t("Reference","নম্বর"),t("Review","যাচাই")];
  const input = (key,label,placeholder) => `<label>${label}<input name="${key}" maxlength="70" required pattern=".*\\S.*" placeholder="${placeholder}"></label>`;
  const kind=draft.type==="khatian"?t("Khatian number","খতিয়ান নম্বর"):t("Plot (dag) number","দাগ নম্বর");
  const first=`<h2>${t("Where is the land?","জমি কোথায়?")}</h2>
    <label>${t("District","জেলা")}<select name="district" required><option value="">${t("Choose district","জেলা বেছে নিন")}</option>
    ${districts.map(([en,b])=>'<option value="'+en+'">'+t(en,b)+'</option>').join("")}</select></label>
    ${input("block",t("Block or municipality","ব্লক বা পুরসভা"),t("Enter the local area","এলাকার নাম লিখুন"))}
    ${input("mouza",t("Mouza","মৌজা"),t("As shown on your deed","দলিল অনুযায়ী নাম"))}`;
  const second=`<h2>${t("Which number do you have?","কোন নম্বরটি আছে?")}</h2>
    <div class="modes">${["plot","khatian"].map((k,i)=>`<button type="button" aria-pressed="${draft.type===k}" data-kind="${k}">${icon(i?"book-open":"map")}${i?t("Khatian","খতিয়ান"):t("Plot / Dag","দাগ")}</button>`).join("")}</div>
    ${input("number",kind,t("Include any slash or sub-number","প্রযোজ্য হলে বাটা নম্বর দিন"))}
    <p class="hint">${t("Use a number from your own documents. You’ll check it on Banglarbhumi after reviewing your entries.","নিজের নথির নম্বর লিখুন। পরের ধাপে দেখে নিয়ে বাংলারভূমিতে যাচাই করুন।")}</p>`;
  const review=`<h2>${t("Your search details","আপনার অনুসন্ধানের তথ্য")}</h2>
    <small>${t("Entered by you · Not a verified record","আপনার দেওয়া তথ্য · সরকারি রেকর্ড নয়")}</small>
    <div class="slip"></div>
    <p class="hint">${t("Select Know Your Property on Banglarbhumi. Choose the same location and enter your number there. No details transfer automatically.","বাংলারভূমিতে Know Your Property বেছে নিন। একই এলাকা ও নম্বর দিন। কোনো তথ্য নিজে থেকে পাঠানো হয় না।")}</p>
    ${portalLink("property")}`;
  $("main").innerHTML=`<div class="heading"><button data-page="home">${icon("arrow-left")}${t("Home","হোম")}</button>
    <button id="reset">${icon("rotate-ccw")}${t("Clear details","তথ্য মুছুন")}</button></div>
    <section class="desk"><aside><h2>${t("Land search","জমির অনুসন্ধান")}</h2>
    <ol>${titles.map((v,i)=>`<li class="${step>=i+1?"done":""}"><b>${step>i+1?icon("check"):format(i+1)}</b>${v}</li>`).join("")}</ol></aside>
    <form class="box" autocomplete="off" id="details">
     ${[first,second,review][step-1]}
     <div class="flow">${step>1?'<button type="button" id="back">'+icon("arrow-left")+t("Back","পিছনে")+'</button>':""}
     ${step<3?'<button class="primary">'+t("Continue","এগিয়ে যান")+icon("arrow-right")+'</button>':"<button type='button' data-help>"+t("Need help?","সাহায্য")+"</button>"}</div>
     <small>${icon("lock-keyhole")}${t("Temporary draft on this device. Clear it when finished.","শুধু এই ডিভাইসে অস্থায়ী খসড়া। কাজ শেষে মুছে দিন।")}</small>
    </form></section>`;
  const form=$("#details");
  form.querySelectorAll("[name]").forEach(el=>{
    el.value=draft[el.name]||"";
    el.oninput=()=>draft[el.name]=el.value;
  });
  form.querySelectorAll("[data-kind]").forEach(el=>el.onclick=()=>{
    if(draft.type===el.dataset.kind) return;
    draft.type=el.dataset.kind;
    draft.number="";
    drawDesk();
  });
  if(step===3) {
    const fields=[[t("District","জেলা"),draft.district],[t("Block","ব্লক"),draft.block],[t("Mouza","মৌজা"),draft.mouza],[kind,draft.number]];
    for(const [label,value] of fields) {
      const row=document.createElement("button");
      row.type="button";
      row.innerHTML='<span>'+label+'<strong></strong></span>'+icon("copy");
      row.querySelector("strong").textContent=value;
      row.onclick=async()=>{
        try {
          await navigator.clipboard.writeText(value);
          notice(t("Copied","কপি হয়েছে"));
        } catch {
          const range=document.createRange();
          range.selectNodeContents(row.querySelector("strong"));
          getSelection().removeAllRanges();
          getSelection().addRange(range);
          notice(t("Select Copy on your device","ডিভাইসে কপি বেছে নিন"));
        }
      };
      $(".slip").append(row);
    }
  }
  $("#reset").onclick=()=>{draft={};step=0;go("home");};
  if(step>1) $("#back").onclick=()=>{step--;render();window.scrollTo(0,0);};
  form.onsubmit=event=>{
    event.preventDefault();
    if(step>=3) return;
    for(const [key,value] of new FormData(form)) draft[key]=value.trim();
    step++;
    render();
    window.scrollTo(0,0);
  };
  paint();
}

function render() {
  document.documentElement.lang=bn?"bn":"en";
  $("#brand strong").textContent=t("Bhumi Sathi","ভূমি সাথী");
  $("nav").innerHTML=Object.entries(labels()).map(([key,[i,title]])=>
    '<button data-page="'+key+'" '+(key===page?'aria-current="page"':'')+'>'+icon(i)+title+'</button>').join("");
  $("#language").innerHTML=icon("languages")+t("বাংলা","English");
  $("#install").hidden=native || matchMedia("(display-mode: standalone)").matches || navigator.standalone===true;
  $("#install").innerHTML=icon("download")+t("Install app","ইনস্টল");
  $("footer").innerHTML='<span>'+icon("shield-check")+t("Independent guide · Not a government app","স্বতন্ত্র সহায়িকা · সরকারি অ্যাপ নয়")+'</span><button data-help>'+t("Help & privacy","সহায়তা ও গোপনীয়তা")+icon("circle-help")+'</button>';
  const home=page==="home";
  if(page==="desk") drawDesk();
  else if(page==="tools") renderTools();
  else {
    $("main").innerHTML = (home ? landing() : "") +
      `<div class="heading"><h2>${home?t("Popular services","জনপ্রিয় পরিষেবা"):page==="saved"?t("Saved services","সংরক্ষিত পরিষেবা"):t("All services","সব পরিষেবা")}</h2>
       ${home?'<button data-page="services">'+t("View all","সব দেখুন")+icon("arrow-right")+'</button>':""}</div>
       <div class="filters"><label class="search">${icon("search")}<input type="search" id="query" aria-label="${t("Search services","পরিষেবা খুঁজুন")}" placeholder="${t("Search by service or keyword","পরিষেবা খুঁজুন")}"></label>
       <div id="tabs"></div></div><div class="grid" id="cards"></div>
       <button class="tool-link" data-page="tools">${icon("ruler")}<span>${t("Convert land area","জমির একক বদলান")}<small>${t("Bigha, katha, decimal, acre and more","বিঘা, কাঠা, শতক, একর ও আরও অনেক")}</small></span>${icon("arrow-right")}</button>`;
    $("#query").oninput=cards;
    cards();
  }
  paint();
}
function cards() {
  const query=$("#query").value.toLowerCase().trim();
  $("#tabs").innerHTML=Object.entries({all:t("All","সব"),records:t("Records","রেকর্ড"),apply:t("Apply & pay","আবেদন ও খাজনা"),track:t("Track","স্থিতি")}).map(([key,label])=>`<button data-tab="${key}" aria-pressed="${key===tab}">${label}</button>`).join("");
  let results=services.filter(s=>(tab==="all"||tab===s[2]) && (page!=="saved"||saved.has(s[0])) && s.join(" ").toLowerCase().includes(query));
  if(page==="home" && !query && tab==="all") results=results.slice(0,6);
  $("#cards").innerHTML=results.map(([id,i,type,en,bengali,a,b])=>`
    <article><button class="service" data-service="${id}">
      <span class="tile ${id}">${icon(i)}</span><span>${t(en,bengali)}<small>${t(a,b)}</small></span>
    </button><button class="save" aria-label="${t("Save","সংরক্ষণ")} ${t(en,bengali)}" aria-pressed="${saved.has(id)}" data-save="${id}">${icon("bookmark")}</button></article>`).join("") ||
    '<div class="empty">'+icon("bookmark")+ (page==="saved"&&!saved.size?t("Tap a bookmark to save a service here.","বুকমার্ক চাপলে পরিষেবা এখানে থাকবে।"):t("No matches. Try another search.","অন্য শব্দ দিয়ে খুঁজুন।"))+'<button data-page="services">'+t("Browse all services","সব পরিষেবা")+'</button></div>';
  paint();
}
function modal(title,content) {
  $("#panel").innerHTML=`<div class="heading"><h2 id="title">${title}</h2><button id="close" aria-label="${t("Close","বন্ধ")}">${icon("x")}</button></div>`+content;
  $("#close").onclick=()=>dialog.close();
  paint();
  if(!dialog.open) dialog.showModal();
  dialog.scrollTop=0;
}
function guide(s) {
  current=s[0];
  const list=s[7].split(" ");
  modal(t(s[3],s[4]),`<p>${t(s[8],s[9])}</p><div class="heading"><h3>${t("Keep ready","প্রস্তুত রাখুন")}</h3><strong id="progress"></strong></div>
    ${list.map(key=>`<label class="check"><input type="checkbox" value="${key}" ${checks[current+"-"+key]?"checked":""}>${t(...items[key])}</label>`).join("")}
    <p class="hint">${t("This checklist stays on this device. Confirm requirements on the official portal. Enter passwords, OTPs and payment details only there.","চেকলিস্ট এই ডিভাইসেই থাকে। সরকারি পোর্টালে নিয়ম যাচাই করুন। পাসওয়ার্ড, ওটিপি ও পেমেন্টের তথ্য শুধু সেখানেই দিন।")}</p>
    ${["property","ror","map","index"].includes(current)?'<button class="primary" data-desk="'+current+'">'+t("Prepare search details","অনুসন্ধানের তথ্য তৈরি করুন")+icon("arrow-right")+'</button>':""}
    ${portalLink(current)}<small>banglarbhumi.gov.in · ${links[current]?t("Official service","সরকারি পরিষেবা"):t("Opens the official homepage","সরকারি হোমপেজ খুলবে")}</small>
    <button data-help>${t("Portal not opening?","পোর্টাল খুলছে না?")}</button>`);
  function count() { $("#progress").textContent=format(list.filter(k=>checks[current+"-"+k]).length)+" / "+format(list.length); }
  count();
  dialog.querySelectorAll("input").forEach(input=>input.onchange=()=>{
    checks[current+"-"+input.value]=input.checked;
    store("checks",checks);
    count();
  });
}
function help() {
  modal(t("Help & privacy","সহায়তা ও গোপনীয়তা"),`
    <h3>${t("Where are my records?","রেকর্ড কোথায় পাব?")}</h3>
    <p>${t("Bhumi Sathi is an independent guide. Official records, applications, login and payments are handled by the West Bengal government on Banglarbhumi. This app does not fetch or certify records.","ভূমি সাথী একটি স্বতন্ত্র সহায়িকা। সরকারি রেকর্ড, আবেদন, লগইন ও পেমেন্ট বাংলারভূমিতে হয়। এই অ্যাপ রেকর্ড আনে না বা প্রত্যয়ন করে না।")}</p>
    <h3>${t("If the portal is unavailable","পোর্টাল না খুললে")}</h3>
    <p>${t("Check your connection and try banglarbhumi.gov.in again later. If a payment is interrupted, verify its status before retrying. For urgent help contact your local BL&LRO office.","ইন্টারনেট পরীক্ষা করুন ও পরে banglarbhumi.gov.in আবার খুলুন। টাকা দেওয়ার সময় সমস্যা হলে আবার দেওয়ার আগে স্ট্যাটাস দেখুন। জরুরি প্রয়োজনে স্থানীয় ভূমি ও ভূমি সংস্কার দপ্তরে যোগাযোগ করুন।")}</p>
    <h3>${t("Your device","আপনার ডিভাইস")}</h3>
    <p>${t("Language, bookmarks and ticks are saved locally. Search drafts are temporary and stay on this device. We never ask for passwords or payments.","ভাষা, বুকমার্ক ও টিক এই ডিভাইসে থাকে। অনুসন্ধানের খসড়া সাময়িকভাবে এই ডিভাইসেই থাকে। আমরা পাসওয়ার্ড বা টাকা চাই না।")}</p>
    ${portalLink()}`);
}

const units = [
  ["Bigha","বিঘা",14400],["Katha","কাঠা",720],["Chhatak","ছটাক",45],["Decimal","শতক",435.6],
  ["Acre","একর",43560],["Square feet","বর্গফুট",1],["Square metres","বর্গমিটার",1/0.09290304],["Hectare","হেক্টর",10000/0.09290304]
];
function renderTools() {
  $("main").innerHTML=`<div class="heading"><h2>${t("Land area calculator","জমির ক্ষেত্রফল হিসাব")}</h2></div>
    <div class="tool-grid"><section class="box"><h3>${t("Convert & divide","রূপান্তর ও ভাগ")}</h3>
      <label>${t("Land area","জমির পরিমাণ")}<input id="amount" value="1" type="number" min="0" step="any"></label>
      <label>${t("Unit","একক")}<select id="unit">${units.map(([en,b],n)=>'<option value="'+n+'">'+t(en,b)+'</option>').join("")}</select></label>
      <label>${t("Equal shares","সমান ভাগের সংখ্যা")}<input id="shares" type="number" value="1" min="1" max="10000" step="1"></label>
      <p class="hint">${t("Uses the common West Bengal measure of 1 bigha = 20 katha = 14,400 sq ft. Local conventions may differ. Estimates only.","প্রচলিত হিসাবে ১ বিঘা = ২০ কাঠা = ১৪,৪০০ বর্গফুট। স্থানীয় মাপে পার্থক্য থাকতে পারে। আনুমানিক হিসাব।")}</p>
    </section><section class="box"><h3>${t("Area per share","প্রতি ভাগের পরিমাণ")}</h3><div id="answer" aria-live="polite"></div></section></div>`;
  function calculate() {
    const amount=$("#amount").valueAsNumber, shares=$("#shares").valueAsNumber;
    const feet=amount*units[$("#unit").value][2]/shares;
    $("#answer").innerHTML=Number.isFinite(feet)&&amount>=0&&Number.isInteger(shares)&&shares>=1&&shares<=10000?
      units.map(([en,b,factor])=>'<div class="result"><span>'+t(en,b)+'</span><b>'+format(feet/factor)+'</b></div>').join(""):
      t("Enter a valid area and 1–10,000 whole shares.","সঠিক পরিমাণ এবং ১ থেকে ১০,০০০-এর মধ্যে পূর্ণসংখ্যায় ভাগ লিখুন।");
  }
  document.querySelectorAll(".box input,.box select").forEach(el=>el.oninput=calculate);
  calculate();
}
function install() {
  modal(t("Install Bhumi Sathi","ভূমি সাথী ইনস্টল করুন"),`
    <p>${t("Keep the guides and calculator on your device. Government services still need an internet connection.","সহায়িকা ও হিসাব অফলাইনে ব্যবহার করুন। সরকারি পরিষেবায় ইন্টারনেট লাগবে।")}</p>
    <h3>Android</h3>
    <a class="primary" href="./Bhumi-Sathi.apk" download>${icon("download")}${t("Download Android APK","অ্যান্ড্রয়েড APK ডাউনলোড")}</a>
    <small>${t("Version 2.1 · Android 6 or newer · Independent release","সংস্করণ ২.১ · অ্যান্ড্রয়েড ৬ বা নতুন · স্বতন্ত্র অ্যাপ")}</small>
    <p>${t("Open the downloaded APK and follow Android’s installation prompts. Only install software you trust.","ডাউনলোড করা APK খুলে নির্দেশ অনুসরণ করুন। শুধু বিশ্বস্ত অ্যাপ ইনস্টল করুন।")}</p>
    <h3>${t("Install from your browser","ব্রাউজার থেকে ইনস্টল")}</h3>
    ${promptInstall?'<button class="primary" id="web-install">'+t("Install web app","ওয়েব অ্যাপ ইনস্টল")+'</button>':""}
    <p>${t("On iPhone or iPad, open in Safari and choose Share → Add to Home Screen. In Chrome or Edge, choose Install app or Add to Home screen from the menu if available.","আইফোন বা আইপ্যাডে Safari-তে Share → Add to Home Screen বেছে নিন। Chrome বা Edge মেনুতে থাকলে Install app বা Add to Home screen চাপুন।")}</p>`);
  if($("#web-install")) $("#web-install").onclick=async()=>{
    const event=promptInstall;
    promptInstall=null;
    dialog.close();
    await event.prompt();
  };
}
function go(next) {
  page=next;
  tab="all";
  render();
  window.scrollTo(0,0);
}
window.bhumiBack=()=>{
  if(dialog.open) dialog.close();
  else if(page==="desk" && step>1) {step--;render();}
  else if(page!=="home") go("home");
  else return false;
  return true;
};
document.addEventListener("click",event=>{
  const button=event.target.closest("button");
  if(!button) return;
  const {page:next,tab:category,service,save,help:info}=button.dataset;
  if(button.dataset.desk) {
    if(dialog.open) dialog.close();
    if(!step){ step=1; draft.type=button.dataset.desk==="ror"?"khatian":"plot"; }
    go("desk");
  }
  if(next) go(next);
  if(category){tab=category;cards();}
  if(service) guide(services.find(s=>s[0]===service));
  if(info!==undefined) help();
  if(save) {
    if(saved.has(save)) saved.delete(save); else saved.add(save);
    store("saved",Array.from(saved));
    cards();
    notice(saved.has(save)?t("Saved on this device","সংরক্ষিত হয়েছে"):t("Bookmark removed","বুকমার্ক সরানো হয়েছে"));
  }
});
$("#language").onclick=()=>{
  bn=!bn;
  store("bn",bn);
  render();
};
$("#brand").onclick=()=>go("home");
$("#install").onclick=install;
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();promptInstall=e;});
window.addEventListener("appinstalled",()=>{$("#install").hidden=true;});
if(!native && "serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(()=>notice(t("Offline access unavailable","অফলাইন সুবিধা নেই")));
render();
discover();
