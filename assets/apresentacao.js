// Página estática. O navegador mantém a navegação na URL e o cálculo apenas na memória.
(() => {
  "use strict";
  const { pages, routes, strings, sources, repository } = window.CAPE;
  const languageNames = { pt: "Português", es: "Español", en: "English" };
  const locales = { pt: "pt-BR", es: "es-ES", en: "en" };
  const previousEdition = ["capa", "analise", "dados", "servicos", "limites", "canais", "custos", "privacidade", "plano", "fontes", "missao"];
  const files = { report: "revisao-integral-2026-12-18.md", manual: "manual-operacional.md", forms: "instrumentos-do-piloto.md" };
  const el = id => document.getElementById(id);
  const pad = n => String(n).padStart(2, "0");
  const nums = n => Array.from({length:n}, (_, i) => i);
  const range = (n, render) => nums(n).map(render).join("");
  const letter = n => String.fromCharCode(65 + n);
  const iconPaths = {
    right: "M4 12h16m-7-7 7 7-7 7",
    left: "M20 12H4m7 7-7-7 7-7",
    out: "M6 18 18 6M7 6h11v11",
    print: "M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6zM17 11h1",
    download: "M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4",
    document: "M5 3h10l4 4v14H5zM14 3v6h5M9 13h6m-6 4h6",
    arrow: "M9 5l7 7-7 7",
    scale: "M12 3v18M6 21h12M3 7l9-2 9 2M5 7l-4 8h8L5 7m14 0-4 8h8l-4-8M1 15q4 5 8 0m6 0q4 5 8 0",
    social: "M3 4h13v10H8l-5 4V4zm6 10v4h7l5 3V9h-5M7 8h5",
    list: "M9 5H5v16h14V5h-4M9 3h6v4H9zM9 11h6m-6 4h4",
    pin: "M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0zm-4 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0z"
  };
  const icon = k => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${iconPaths[k]}"/></svg>`;
  let lang, current, page, route, t;
  let scenario = 0;
  const presets = [[4800,260,100,90,2], [4800,260,100,90,3.5], [4800,260,180,90,2]];
  let values = presets[0].map(String);
  const groups = ["capa", "equipe", "custos"];
  const heading = i => t["group_" + groups.findLast(slug => pages.indexOf(slug) <= i)];
  const openAgents = new Set();
  const pageUrl = (slug, id = -1, lng = lang) => `#/${lng}/${slug}${slug === "processos" && routes[id] ? "/" + routes[id] : ""}`;
  const guideUrl = () => `guia-reuniao-${lang}.pdf`;
  const summaryUrl = "resumo-executivo-cape-guarulhos-pt.pdf";
  const fileUrl = k => `${repository}/blob/main/${files[k]}`;
  const external = (url, name, cls = "external") => `<a href="${url}" class="${cls}" target="_blank" rel="noopener noreferrer" title="${t.openNew}">${name}${icon("out")}</a>`;
  const references = keys => `<div class="references">${keys.map(k => external(sources[k][1], sources[k][0])).join("")}</div>`;
  const jump = (slug, text, cls = "link") => `<a class="${cls}" href="${pageUrl(slug)}">${text}${icon("right")}</a>`;
  const note = (title, copy, cls = "") => `<aside class="note ${cls}"><strong>${title}</strong><p>${copy}</p></aside>`;
  const series = (title, copy, offset = 0) => `<div class="series">${range(3, i => `<section>
    <div class="ordinal">${pad(i+1)}</div><h2>${t[title+(i+offset)]}</h2><p>${t[copy+(i+offset)+(offset?"d":"")]}</p>
  </section>`)}</div>`;
  const printableHeader = () => `<div class="print-head">CAPE &nbsp; / &nbsp; Guarulhos &nbsp; · &nbsp; ${t.edition}<span>${pad(current+1)} / ${pages.length}</span></div>`;
  const sectionHead = () => `<header class="section-head">
    <p class="eyebrow">${heading(current)} &nbsp; / &nbsp; ${t["nav_"+page]}</p>
    <h1>${t["title_"+page]}</h1>
    ${t["intro_"+page] ? `<p class="lead">${t["intro_"+page]}</p>` : ""}
  </header>`;
  function cover() {
    return `<div class="hero">
      <div class="intro">
        <div class="eyebrow">${t.coverK}</div>
        <h1>${t.coverA} <em>${t.coverB}<b>.</b></em></h1>
        <p class="lead">${t.intro_capa}</p>
        <div class="actions">${jump("analise",t.start,"primary")}${jump("fluxo",t.toFlow,"link")}</div>
        <a class="link summary" href="${summaryUrl}" target="_blank" rel="noopener noreferrer" title="${t.openNew}">${icon("document")}${t.summary}</a>
        <p class="caption">${t.coverCaption}</p>
      </div>
      <figure class="hero-art"><img src="assets/familias.webp" width="1122" height="1402" alt="${t.illust}" fetchpriority="high"></figure>
    </div>`;
  }
  function dataPage() {
    const names = ["CDP I", "CDP II", "Penitenciária I + ARSA", "Penitenciária II"];
    const nf = val => val.toLocaleString(lang === "en" ? "en-US" : "pt-BR");
    return `<div class="evidence">
      <section class="big-stat"><span class="value">${nf(1132)}</span><h2>${t.subtotal}</h2>
        <p>${t.dataLead}</p><p class="small">${t.dataNote}</p>
      </section>
      <div>
        <table class="data-table"><thead><tr><th>${t.facility}</th><th>${t.allCount}</th><th>${t.foreignCount}</th></tr></thead>
          <tbody>${range(4,i => `<tr><th scope="row">${names[i]}</th><td>${nf([1087,756,2582,1278][i])}</td><td>${i===3? `<i>${t.blank}</i>` : nf([1087,0,45][i])}</td></tr>`)}</tbody>
        </table>
        <div class="language-bar"><h3>70 ${t.nationalities}</h3><div class="meter" aria-hidden="true"><span style="width:69.1%"></span></div><p>${t.langLead}</p></div>
      </div>
    </div>${external(sources.data[1],t.dataSrc)}`;
  }
  function team() {
    return `<div class="roles">${range(3,i => `<section class="role">
      <div class="role-icon">${icon(["list","social","scale"][i])}</div>
      <header><h2>${t["role"+(i+1)]}</h2><span>${t["badge"+(i+1)]}</span></header>
      <p>${t["task"+(i+1)]}</p>
      <div class="outcome"><b>${t.deliverFirst}</b>${t["work"+(i+1)]}</div>
    </section>`)}</div>${note(t.independence,t.independenceText)}
    <div class="inline-actions">${jump("agentes",t.toAgents)}</div>`;
  }
  function agents() {
    const phases = [["A1","A3","A5","A8"], ["A2","A4","A6","A7"]];
    const row = id => {
      const {name, task, check} = t.agents[id];
      return `<li>
        <button type="button" data-agent="${id}" aria-expanded="${openAgents.has(id)}" aria-controls="review-${id}">
          <span class="agent-id">${id}</span><span><b>${name}</b><span class="agent-task">${task}</span></span>${icon("arrow")}
        </button>
        <p id="review-${id}"><strong>${t.reviewCheck}</strong> ${check}</p>
      </li>`;
    };
    return `<div class="agent-phases">${phases.map((ids,i) => `<section>
      <h2>${i ? t.laterTests : t.firstTest}</h2>
      <ul>${ids.map(row).join("")}</ul>
    </section>`).join("")}</div>${note(t.decisionSheet,t.sheetText)}`;
  }
  function services() {
    return `<div class="offer">${range(2, group=> `<section><h2>${group ? t.free : t.own}</h2>
      ${[0,1,2].map(n=>group*3+n).map(i=>`<a class="route-link" href="${pageUrl("processos",i)}">
        <span class="letter">${letter(i)}</span><span><b>${t["r"+i]}</b><small>${t["out"+i]}</small></span>${icon("arrow")}
      </a>`).join("")}</section>`)}</div><p class="caption">${t.svcNote}</p>`;
  }
  function flow() {
    return `<ol class="steps">${range(7,i=>`<li>
      <span class="step-no">${i+1}</span><h2>${t["step"+i]}</h2><p>${t["do"+i]}</p><span class="step-owner">${t["who"+i]}</span>
    </li>`)}</ol>${note(t.pace,t.paceText)}<div class="inline-actions">${jump("processos",t.toProcesses)}${external(fileUrl("manual"),t.manual)}</div>`;
  }
  function processDetail(i) {
    return `<section class="case ${route===i ? "chosen" : ""}" id="case-${i}">
      <div class="case-name">${letter(i)} &nbsp; / &nbsp; ${t["r"+i]}</div>
      <h2>“${t["q"+i]}”</h2><p class="owner"><strong>${t.owner}</strong> · ${t["owner"+i]}</p>
      <ol>${range(3,j=>`<li>${t["p"+i+j]}</li>`)}</ol>
      <dl><div><dt>${t.deliver}</dt><dd>${t["out"+i]}</dd></div><div><dt>${t.stop}</dt><dd>${t["halt"+i]}</dd></div></dl>
    </section>`;
  }
  function processes() {
    return `<div class="processes">
      <div class="selector"><nav aria-label="${t.processList}">${range(6,i=>`<a href="${pageUrl("processos",i)}" ${i===route ? 'aria-current="true"' : ""}>
        <span>${letter(i)}</span>${t["r"+i]}</a>`)}</nav>${external(fileUrl("manual"),t.manual)}</div>
      <div class="cases" aria-live="polite">${range(6,processDetail)}</div>
    </div>`;
  }
  function channels() {
    const groups = [["find","unit","complex","faq"],["caef","cras","creas"],["dpe","dpu","viol"],["res","port"]];
    return `<div class="channels">${range(4,i=>`<section><h2>${t["ch"+i]}</h2><p>${t["ch"+i+"d"]}</p>${references(groups[i])}</section>`)}</div>${note(t.urgent,t.urgText,"care")}`;
  }
  function grid(headers, cells) {
    return `<table class="comparison"><thead><tr>${headers.map(h => `<th scope="col">${h}</th>`).join("")}</tr></thead>
    <tbody>${range(4, i=>`<tr>${cells(i).map((v,j)=>j===0 ? `<th scope="row">${v}</th>` : `<td data-label="${headers[j]}">${v}</td>`).join("")}</tr>`)}</tbody></table>`;
  }
  function costs() {
    return `<div class="scenarios" role="group" aria-label="${t.scenario}">${range(3,i=>`<button type="button" data-preset="${i}" aria-pressed="${scenario===i}">${t["sc"+i]}</button>`)}</div>
      <div class="calculator">
        <div class="fields">${range(5,i=>`<label>${t["in"+i]}<input data-field="${i}" type="text" inputmode="decimal" maxlength="12" autocomplete="off" spellcheck="false" aria-describedby="calculation" required></label>`)}
        <small>${t.costNoPrice}</small></div>
        <section class="calculation" id="calculation" aria-live="polite" aria-atomic="true"></section>
      </div>
      <details class="math"><summary>${t.howCost}</summary><p>${t.formula}</p><p>${t.basis}</p>${references(["atp","cnb","nfe"])}</details>`;
  }
  // Centavos e centésimos de hora evitam erros de arredondamento na divisão.
  function cents(raw) {
    const s = raw.trim().replace(",",".");
    if(!/^\d{1,9}(?:\.\d{1,2})?$/.test(s)) return NaN;
    return Math.round(Number(s)*100);
  }
  function refreshCalculator() {
    const numbers = values.map(cents);
    const invalid = numbers.map((n,i) => !Number.isFinite(n) || (i===4 && !n));
    document.querySelectorAll("[data-field]").forEach((input,i) => input.setAttribute("aria-invalid", String(invalid[i])));
    document.querySelectorAll("[data-preset]").forEach((b,i) => b.setAttribute("aria-pressed", String(i===scenario)));
    const output = el("calculation");
    if (invalid.some(Boolean)) {
      output.innerHTML = `<p class="calc-error">${t.invalid}</p>`;
      return;
    }
    const [fixed,price,cost,hours,duration] = numbers;
    const margin = price-cost;
    const needed = margin>0 ? Math.ceil(fixed/margin) : null;
    const possible = Math.floor(hours/duration);
    const message = margin<=0 ? t.noMargin : needed>possible ? t.noFit : t.fit;
    const currency = (margin/100).toLocaleString(locales[lang],{style:"currency",currency:"BRL"});
    const metric = (label,n) => `<div><dt>${label}</dt><dd>${n}</dd></div>`;
    output.innerHTML = `<dl>${metric(t.margin,currency)}${metric(t.even,needed===null?"—":needed.toLocaleString(locales[lang]))}${metric(t.capacity,possible.toLocaleString(locales[lang]))}</dl><p class="${message===t.fit?"ok":"warning"}">${message}</p>`;
  }
  function fillCalculator() {
    document.querySelectorAll("[data-field]").forEach((input,i)=>{ input.value=values[i].replace(".",lang==="en"?".":","); });
    refreshCalculator();
  }
  function plan() {
    return `<ol class="roadmap">${range(5,i=>`<li>
      <span class="date">${t["date"+i]}</span><span class="mark"></span>
      <div><h2>${t["plan"+i]}</h2><p>${t["pland"+i]}</p></div>
    </li>`)}</ol>${external(fileUrl("forms"),t.templates)}`;
  }
  function library() {
    const docs = [[summaryUrl,t.summary,t.summaryDesc],[guideUrl(),t.brief,t.pdfdesc],[fileUrl("report"),t.report,t.reviewdesc],[fileUrl("manual"),t.procedures,t.prodesc],[fileUrl("forms"),t.forms,t.formdesc]];
    const groups = [["data","csv","unit","complex","faq","res","port"],["oab","prov","cress","social","conf"],["lgpd","international","incident","reg","vie","mj","cnj"],["translator","atp","apost","cnb"],["mat","nfe","tax"]];
    return `<div class="library">
      <section><h2>${t.records}</h2>
        ${docs.map(([url,name,desc]) => `<a class="doc" target="_blank" rel="noopener noreferrer" href="${url}">
          ${icon("document")}<span><b>${name}</b><small>${desc}</small></span>${icon("out")}</a>`).join("")}
        ${external(repository,t.archive)}
      </section>
      <section class="official"><h2>${t.refs}</h2>${groups.map((keys,i)=>`<div><h3>${t["ref"+i]}</h3>${references(keys)}</div>`).join("")}</section>
    </div><p class="caption">${t.sourceNote}</p>`;
  }
  const slides = {
    capa:cover,
    analise:() => `${series("a","a",1)}${note(t.decision,t.recommend)}${external(fileUrl("report"),t.readReview)}`,
    missao:() => `<div class="statement">${[t.mission,t.vision].map((label,i)=>`<section><h2>${label}</h2><p>${t["m"+(i+1)]}</p></section>`).join("")}</div>${note(t.practical,t.mnote)}`,
    dados:dataPage,
    equipe:team,
    agentes:agents,
    servicos:services,
    fluxo:flow,
    processos:processes,
    canais:channels,
    limites:() => grid([t.capelabel,t.otherlabel],i=>[t["lim"+i],t["oth"+i]]) + note(t.consular,t.consText,"care"),
    privacidade:() => series("pri","prid")+note(t.incident,t.incText,"care")+references(["lgpd","international","incident","reg"]),
    custos:costs,
    plano:plan,
    indicadores:() => grid([t.metName,t.metHow,t.metAct],i=>[t["met"+i],t["met"+i+"d"],t["met"+i+"a"]])+note(t.meeting,t.meetingText),
    fontes:library
  };
  function chrome() {
    document.documentElement.lang = locales[lang];
    document.title = `${t["nav_"+page]} · CAPE Guarulhos`;
    el("skip").textContent = t.skip;
    el("home").href = pageUrl("capa");
    el("home").setAttribute("aria-label","CAPE · "+t.homePage);
    el("place").innerHTML = `${icon("pin")}${t.location}`;
    el("state").textContent = t.status;
    el("langs").setAttribute("aria-label",t.language);
    el("langs").innerHTML = Object.keys(languageNames).map(lng=>`<a lang="${lng}" aria-label="${languageNames[lng]}" title="${languageNames[lng]}" ${lang===lng ? 'aria-current="true"' : ""} href="${pageUrl(page,route,lng)}">${lng.toUpperCase()}</a>`).join("");
    el("print").title = t.print;
    el("print").setAttribute("aria-label", t.print);
    el("print").innerHTML = icon("print");
    el("toc").setAttribute("aria-label", t.contents);
    el("toc").innerHTML = pages.map((slug,i)=>`
      ${groups.includes(slug) ? `<p>${heading(i)}</p>` : ""}
      <a href="${pageUrl(slug)}" ${i===current ? 'aria-current="page"' : ""}><span>${pad(i+1)}</span>${t["nav_"+slug]}</a>
    `).join("");
    el("guide").href = guideUrl();
    el("guide").innerHTML = `${icon("download")}<span>${t.brief}</span>`;
    el("mobileMenu").textContent = t.contents;
    el("choose").innerHTML = pages.map((slug,i)=>`<option value="${slug}" ${i===current?"selected":""}>${pad(i+1)} · ${t["nav_"+slug]}</option>`).join("");
    const end = current===pages.length-1;
    el("pager").setAttribute("aria-label",t.where);
    el("pager").innerHTML = `<div class="progress"><strong>${pad(current+1)}</strong><span> / ${pages.length}</span>
      <div class="meter" aria-hidden="true"><span style="width:${(current+1)*100/pages.length}%"></span></div></div>
      <span class="edition">${t.edition}</span>
      <div class="arrows">
        ${current ? `<a href="${pageUrl(pages[current-1])}" aria-label="${t.back}" title="${t.back}">${icon("left")}<span>${t.back}</span></a>` : ""}
        <a class="ahead" href="${pageUrl(end?"capa":pages[current+1])}" aria-label="${end?t.top:t.next}"><span>${end?t.top:t.next}</span>${icon("right")}</a>
      </div>`;
  }
  function render(fromNavigation=false) {
    const parts=location.hash.replace(/^#\/?/,"").split("/");
    const legacy=parts[0]!=="" && /^\d+$/.test(parts[0]) ? previousEdition[Number(parts[0])] : null;
    const oldPage=page;
    const oldLanguage=lang;
    lang=Object.hasOwn(languageNames,parts[0]) ? parts[0] : "pt";
    t=strings[lang];
    page=legacy || (pages.includes(parts[1]) ? parts[1] : "capa");
    current=pages.indexOf(page);
    route=page==="processos" ? Math.max(0,routes.indexOf(parts[2])) : -1;
    const switching=oldPage==="processos" && page===oldPage && lang===oldLanguage;
    chrome();
    el("stage").innerHTML=`<article class="slide ${page}">${printableHeader()}${page==="capa"?"":sectionHead()}${slides[page]()}</article>`;
    if(page==="custos") fillCalculator();
    if(fromNavigation) {
      const target=switching?document.querySelector(".selector [aria-current]"):el("stage");
      target.focus({preventScroll:true});
      if(!switching) window.scrollTo({top:0,behavior:"instant"});
      else if(window.matchMedia("(max-width: 720px)").matches) el("case-"+route).scrollIntoView({block:"start"});
      const toc=el("toc"), active=toc.querySelector("a[aria-current]");
      if(toc.clientHeight < toc.scrollHeight && active) {
        const box=toc.getBoundingClientRect(), here=active.getBoundingClientRect();
        if(here.bottom>box.bottom || here.top<box.top) toc.scrollTop+=here.top-box.top-box.height/2;
      }
    }
  }
  el("skip").addEventListener("click", e=>{ e.preventDefault(); el("stage").focus(); });
  el("choose").addEventListener("change", e=>{location.hash=pageUrl(e.target.value);});
  el("print").addEventListener("click",()=>window.print());
  el("stage").addEventListener("click",e=>{
    const agent=e.target.closest("[data-agent]");
    if(agent) {
      const id=agent.dataset.agent;
      if(openAgents.has(id)) openAgents.delete(id);
      else openAgents.add(id);
      agent.setAttribute("aria-expanded",String(openAgents.has(id)));
      return;
    }
    const preset=e.target.closest("[data-preset]");
    if(!preset) return;
    scenario=Number(preset.dataset.preset);
    values=presets[scenario].map(String);
    fillCalculator();
  });
  el("stage").addEventListener("input",e=>{
    if(!e.target.matches("[data-field]")) return;
    values[Number(e.target.dataset.field)]=e.target.value.replace(",",".");
    scenario=-1;
    refreshCalculator();
  });
  document.addEventListener("keydown", e=>{
    if(e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.target.closest("input,select,textarea,button,summary,[contenteditable]")) return;
    const delta={ArrowRight:1,PageDown:1,ArrowLeft:-1,PageUp:-1}[e.key];
    if(delta && pages[current+delta]){
      e.preventDefault();
      location.hash=pageUrl(pages[current+delta]);
    }
  });
  window.addEventListener("hashchange",()=>render(true));
  render();
})();
