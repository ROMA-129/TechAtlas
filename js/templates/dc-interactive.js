
/* TechAtlas — Data Communication: LEC 2 visuals only.
   LEC 1 diagrams already live in learning.js.
   Old Chapter 4 simulators intentionally removed.
*/
(() => {
  "use strict";
  const params = new URLSearchParams(location.search);
  if (document.body.dataset.page !== "lesson" ||
      params.get("course") !== "data-communication" ||
      params.get("lesson") !== "lec-2") return;

  const root = document.getElementById("lesson-layout");
  const body = document.getElementById("lesson-body");
  if (!root || !body) return;

  const css = document.createElement("style");
  css.textContent = `
    .dc2-panel{box-sizing:border-box;width:100%;min-width:0;margin:12px 0 20px;
      padding:18px;border:1px solid var(--border,#ccc);border-radius:16px;
      background:var(--surface-secondary,#f6f3ff);direction:rtl}
    .dc2-panel h3{margin:0 0 12px;color:var(--primary,#7950c6);font-size:1.05rem}
    .dc2-panel p{margin:10px 0 0;line-height:1.8;color:var(--text-secondary,#666)}
    .dc2-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:9px}
    .dc2-card{min-width:0;border:1px solid var(--border,#ccc);border-radius:11px;
      padding:12px;background:var(--surface,#fff);overflow-wrap:anywhere}
    .dc2-card strong{display:block;color:var(--primary,#7950c6);margin-bottom:5px}
    .dc2-card small{color:var(--text-secondary,#666);line-height:1.6}
    .dc2-stack{display:grid;gap:5px;direction:ltr}
    .dc2-layer{display:grid;grid-template-columns:28px minmax(95px,1fr) minmax(0,1.8fr);
      gap:9px;align-items:center;border:1px solid var(--border,#ccc);
      background:var(--surface,#fff);padding:9px;border-radius:9px;font-size:.9rem}
    .dc2-num{font-weight:800;color:var(--primary,#7950c6)}
    .dc2-layer small{color:var(--text-secondary,#666)}
    .dc2-encap{display:grid;gap:8px;direction:ltr}
    .dc2-stage{display:flex;align-items:center;flex-wrap:wrap;gap:5px}
    .dc2-stage>strong{width:86px;flex-shrink:0}
    .dc2-tag{border:1px solid var(--border,#ccc);border-radius:7px;
      padding:6px 9px;background:var(--surface,#fff);font-size:.85rem}
    .dc2-tag.head{border-color:var(--primary,#7950c6);color:var(--primary,#7950c6);font-weight:700}
    .dc2-route{display:grid;grid-template-columns:1fr auto 1fr auto 1fr;
      gap:6px;align-items:center;direction:ltr;text-align:center}
    .dc2-route .dc2-card{padding:11px 5px}
    .dc2-hop{color:var(--primary,#7950c6);font-weight:700;font-size:.82rem}
    .dc2-ip{margin-top:12px;padding:12px;border-radius:10px;text-align:center;
      background:var(--surface,#fff);font-weight:700;direction:ltr}
    .dc2-models{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:repeat(7,39px);
      gap:5px 9px;direction:ltr}
    .dc2-model{display:grid;place-items:center;text-align:center;border:1px solid var(--border,#ccc);
      border-radius:7px;background:var(--surface,#fff);font-size:.88rem}
    .dc2-model.tcp{border-color:var(--primary,#7950c6);font-weight:700}
    .dc2-labels{display:grid;grid-template-columns:1fr 1fr;gap:9px;direction:ltr;
      text-align:center;font-weight:700;margin-bottom:8px}
    @media(max-width:620px){
      .dc2-panel{padding:12px}
      .dc2-layer{grid-template-columns:25px 1fr}
      .dc2-layer small{grid-column:2}
      .dc2-route{grid-template-columns:1fr;gap:4px}
      .dc2-hop{padding:4px}
      .dc2-hop:before{content:"↓";display:block;font-size:1.3rem}
      .dc2-stage>strong{width:100%}
    }
  `;
  document.head.appendChild(css);

  const el = (tag, cls = "", txt = "") => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (txt) node.textContent = txt;
    return node;
  };
  function card(name, detail = "") {
    const c = el("div", "dc2-card");
    c.append(el("strong", "", name), el("small", "", detail));
    return c;
  }
  function panel(id, title) {
    const p = el("section", "lesson-section dc2-panel");
    p.id = id;
    p.appendChild(el("h3", "", title));
    return p;
  }

  function osi() {
    const p = panel("dc2-osi", "OSI — 7 Layers");
    const s = el("div", "dc2-stack");
    const rows = [
      ["7","Application","Services"],
      ["6","Presentation","Encryption · Translation · Compression"],
      ["5","Session","Dialog · Synchronization"],
      ["4","Transport","Processes · Ports · Segments"],
      ["3","Network","Routing · IP · Packets"],
      ["2","Data Link","MAC · Frames"],
      ["1","Physical","Bits · Signals"]
    ];
    rows.forEach(([n,name,info]) => {
      const r=el("div","dc2-layer");
      r.append(el("b","dc2-num",n),el("strong","",name),el("small","",info));
      s.appendChild(r);
    });
    p.appendChild(s);
    return p;
  }

  function encap() {
    const p = panel("dc2-encap", "Encapsulation ↓ / Decapsulation ↑");
    const s = el("div", "dc2-encap");
    [
      ["Data",["DATA"]],
      ["Segment",["TH","DATA"]],
      ["Packet",["NH","TH","DATA"]],
      ["Frame",["DH","NH","TH","DATA","Trailer"]],
      ["Bits",["01011010..."]]
    ].forEach(([name,parts]) => {
      const row=el("div","dc2-stage");
      row.appendChild(el("strong","",name));
      parts.forEach(part=>row.appendChild(el("span",
        "dc2-tag"+(["TH","NH","DH","Trailer"].includes(part)?" head":""),part)));
      s.appendChild(row);
    });
    p.appendChild(s);
    const legend = el("div","dc2-grid");
    legend.style.marginTop="15px";
    [["TH","Transport Header"],["NH","Network Header"],
      ["DH","Data Link Header"]].forEach(([a,b])=>legend.appendChild(card(a,b)));
    p.appendChild(legend);
    p.appendChild(el("p","",
      "عند الإرسال بنضيف Headers، وعند الاستقبال بنزيل التغليف بالعكس. الـTrailer هنا تابع للـData Link."));
    return p;
  }

  function models() {
    const p=panel("dc2-models","OSI ↔ TCP/IP (5-Layer Teaching Model)");
    const headings=el("div","dc2-labels");
    headings.append(el("span","","OSI (7)"),el("span","","TCP/IP (5)"));
    p.appendChild(headings);
    const grid=el("div","dc2-models");
    ["Application","Presentation","Session","Transport","Network",
      "Data Link","Physical"].forEach((name,i)=>{
      const item=el("div","dc2-model",name);
      item.style.gridColumn="1";
      item.style.gridRow=String(i+1);
      grid.appendChild(item);
    });
    [["Application","1 / span 3"],["Transport","4"],["Network","5"],
      ["Data Link","6"],["Physical","7"]].forEach(([name,row])=>{
      const item=el("div","dc2-model tcp",name);
      item.style.gridColumn="2";
      item.style.gridRow=row;
      grid.appendChild(item);
    });
    p.appendChild(grid);
    p.appendChild(el("p","","مهم: نموذج TCP/IP التقليدي 4 طبقات؛ هنا عرضنا نسخة الـ5 طبقات للمقارنة."));
    return p;
  }

  function router() {
    const p=panel("dc2-router","Worked Example — MAC vs IP");
    p.appendChild(el("p","",
      "مثال افتراضي فقط: الأرقام المختصرة 40 و42 و82 و80 للتوضيح، وليست عناوين MAC حقيقية أو ثابتة."));
    const route=el("div","dc2-route");
    route.append(card("Computer A","MAC: 40"),
      el("div","dc2-hop","→ Hop 1\n40 → 42"),
      card("Router","Interface 1: 42\nInterface 2: 82"),
      el("div","dc2-hop","→ Hop 2\n82 → 80"),
      card("Computer D","MAC: 80"));
    route.querySelectorAll(".dc2-hop,.dc2-card small").forEach(node=>{
      node.style.whiteSpace="pre-line";
    });
    p.appendChild(route);
    p.appendChild(el("div","dc2-ip","Source IP: A  →  Destination IP: D"));
    p.appendChild(el("p","",
      "الخلاصة: كل Hop لها Source/Destination MAC مختلفان؛ الـIP ثابت في مثال Routing من غير NAT."));
    return p;
  }

  function addAfter(title,build) {
    const headings=[...body.querySelectorAll(".lesson-section > h2")];
    const h=headings.find(x=>x.textContent.trim()===title);
    if(!h) return false;
    const diagram=build();
    if(document.getElementById(diagram.id)) return true;
    let at=h.closest(".lesson-section");
    for(let next=at.nextElementSibling;next;next=next.nextElementSibling){
      if(next.querySelector(":scope > h2")) break;
      at=next;
    }
    at.insertAdjacentElement("afterend",diagram);
    return true;
  }

  function mount() {
    if(root.hidden || !body.querySelector(".lesson-section > h2")) return false;
    addAfter("OSI Model — 7 Layers",osi);
    addAfter("Encapsulation & Decapsulation",encap);
    addAfter("OSI vs TCP/IP",models);
    addAfter("MAC vs IP Through a Router — Worked Example",router);
    // Also supports an older version of the chapter-02 heading.
    addAfter("MAC vs IP Through a Router",router);
    return true;
  }
  if(!mount()){
    const observer=new MutationObserver(()=>{
      if(mount()) observer.disconnect();
    });
    observer.observe(root,{attributes:true,attributeFilter:["hidden"]});
  }
})();


/* ===========================================================
   Chapter 3 — Responsive diagrams + unified MathML presentation
   Works with existing lesson renderer and preserves LEC 2 code.
   =========================================================== */
(() => {
  "use strict";
  const params = new URLSearchParams(location.search);
  if (document.body.dataset.page !== "lesson" ||
      params.get("course") !== "data-communication" ||
      !/^lec-3-[1-6]$/.test(params.get("lesson") || "")) return;

  const root = document.getElementById("lesson-layout");
  const body = document.getElementById("lesson-body");
  if (!root || !body) return;

  const css = document.createElement("style");
  css.id = "dc3-styles";
  css.textContent = `
    #lesson-body .dc3-figure {
      box-sizing:border-box; margin:7px 0 17px; padding:16px 15px;
      border:1px solid var(--border,#c4bcdc); border-radius:17px;
      background:var(--surface-secondary,#241f36); width:100%; min-width:0;
    }
    .dc3-figure h3 { color:var(--primary,#ac8af5); font-size:1rem;
      margin:0 0 10px; text-align:start; }
    .dc3-figure .dc3-viewport { overflow-x:auto; border-radius:11px;
      background:var(--surface,#191627); }
    .dc3-figure svg { display:block; width:100%; min-width:480px;
      height:auto; color:var(--text,#eee); }
    .dc3-figure .dc3-caption { margin:10px 0 0; color:var(--text-secondary,#aaa);
      line-height:1.75; font-size:.86rem; direction:rtl; unicode-bidi:plaintext; text-align:start; }
    .dc3-figure svg .axis { stroke:var(--text-secondary,#aaa); stroke-width:1.4; }
    .dc3-figure svg .grid { stroke:var(--border,#555); stroke-width:1; stroke-dasharray:4 5; }
    .dc3-figure svg .wave { fill:none; stroke:var(--primary,#ac8af5);
      stroke-width:3; stroke-linecap:round; stroke-linejoin:round; }
    .dc3-figure svg .second { fill:none; stroke:#42a7bd;
      stroke-width:3; stroke-linecap:round; stroke-linejoin:round; }
    .dc3-figure svg .soft { fill:none; stroke:#c78a58;
      stroke-width:2.6; stroke-linecap:round; stroke-linejoin:round; }
    .dc3-figure svg .mark { stroke:var(--primary,#ac8af5); stroke-width:2; }
    .dc3-figure svg text { font:15px system-ui,Arial,sans-serif;
      fill:var(--text,#eee); }
    .dc3-figure svg .muted { fill:var(--text-secondary,#aaa); font-size:13px; }
    .dc3-figure svg .diagram-title { font-weight:700; font-size:16px;
      fill:var(--primary,#ac8af5); }
    .dc3-figure svg .panel { fill:none; stroke:var(--border,#666);
      stroke-width:1.3; }
    #lesson-body .dc3-keys {
      display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));
      gap:9px; margin-top:8px;
    }
    .dc3-key { display:grid; gap:6px; min-width:0; border:1px solid var(--border,#777);
      padding:10px 12px; border-radius:10px; background:var(--surface,#171525);
      direction:ltr; text-align:left; }
    .dc3-key .dc3-clue { font-size:.84rem; color:var(--text-secondary,#aaa);
      font-weight:500; line-height:1.6; }
    .dc3-key .dc3-answer { font-size:.94rem; color:var(--primary,#ac8af5);
      font-weight:750; line-height:1.5; }
    #lesson-body .dc3-example-steps { display:grid; gap:7px; margin-top:9px; }
    .dc3-step { padding:10px 12px; border:1px solid var(--border,#777);
      border-radius:9px; background:var(--surface,#171525);
      direction:ltr; text-align:left; font-size:.92rem; line-height:1.65;
      overflow-wrap:anywhere; }
    .dc3-step:last-child { border-color:var(--primary,#ac8af5); font-weight:750; }
    #lesson-body .lesson-section:has(> .formula-card[data-dc3-wide="true"]) {
      flex:0 0 100%; width:100%;
    }
    #lesson-body .formula-card math { font-size:clamp(1.15rem,2.4vw,1.55rem);
      width:max-content; max-width:100%; overflow-x:auto; }
    #lesson-body .lesson-note p { white-space:pre-line; }
    #lesson-body > .lesson-section > ul {
      padding:10px 24px; margin:3px 0 11px; border:1px solid var(--border,#777);
      border-radius:13px; background:var(--surface-secondary,#241f36);
      line-height:1.9;
    }
    @media (max-width:580px) {
      #lesson-body .dc3-figure { padding:11px; }
      #lesson-body .dc3-figure svg { min-width:510px; }
    }
  `;
  document.head.appendChild(css);

  const M = (tag, inner) => `<${tag}>${inner}</${tag}>`;
  const mi = x => M("mi", x);
  const mn = x => M("mn", x);
  const mo = x => M("mo", x);
  const mt = x => M("mtext", x);
  const row = (...xs) => M("mrow", xs.join(""));
  const frac = (x,y) => `<mfrac>${x}${y}</mfrac>`;
  const sub = (x,y) => `<msub>${x}${y}</msub>`;
  const sup = (x,y) => `<msup>${x}${y}</msup>`;
  const eq = (x,y) => row(x, mo("="), y);
  const mult = mo("×");
  const log = (b,x) => row(sub(mi("log"),mn(b)),mo("("),x,mo(")"));
  const snrDB = sub(mi("SNR"),mi("dB"));
  const p1 = sub(mi("P"),mn(1));
  const p2 = sub(mi("P"),mn(2));

  // One centralized mathematical notation, reused by all six pages.
  const formula = {
    "Frequency": eq(mi("f"),frac(mn(1),mi("T"))),
    "Period": eq(mi("T"),frac(mn(1),mi("f"))),
    "Phase Shift": eq(mi("φ"),row(mi("q"),mult,mn("360"),mo("°"))),
    "Wavelength": eq(mi("λ"),frac(mi("v"),mi("f"))),
    "Spectrum Bandwidth": eq(mi("B"),row(sub(mi("f"),mi("max")),mo("−"),sub(mi("f"),mi("min")))),
    "Bits per Element": eq(mi("n"),row(sub(mi("log"),mn(2)),mi("L"))),
    "Signal Levels": eq(mi("L"),sup(mn(2),mi("n"))),
    "Bit Rate": eq(mi("N"),frac(mt("Total Bits"),mt("Time"))),
    "Bit Duration": eq(sub(mi("T"),mi("b")),frac(mn(1),mi("N"))),
    "Bit Length": eq(mi("ℓ"),frac(mi("v"),mi("N"))),
    "dB Power Ratio": eq(mt("dB"),row(mn(10),sub(mi("log"),mn(10)),mo("("),frac(p2,p1),mo(")"))),
    "Power from dB": eq(p2,row(p1,mult,sup(mn(10),frac(mt("dB"),mn(10))))),
    "Total dB": eq(mt("Total dB"),row(sub(mt("dB"),mn(1)),mo("+"),sub(mt("dB"),mn(2)),mo("+"),mo("⋯"))),
    "dBm": eq(mt("dBm"),row(mn(10),sub(mi("log"),mn(10)),mo("("),sub(mi("P"),mt("mW")),mo(")"))),
    "Power from dBm": eq(sub(mi("P"),mt("mW")),sup(mn(10),frac(mt("dBm"),mn(10)))),
    "SNR": eq(mi("SNR"),frac(sub(mi("P"),mi("signal")),sub(mi("P"),mi("noise")))),
    "SNR in dB": eq(snrDB,row(mn(10),sub(mi("log"),mn(10)),mo("("),mi("SNR"),mo(")"))),
    "SNR from dB": eq(mi("SNR"),sup(mn(10),frac(snrDB,mn(10)))),
    "Nyquist": eq(mi("C"),row(mn(2),mi("B"),sub(mi("log"),mn(2)),mi("L"))),
    "Shannon": eq(mi("C"),row(mi("B"),sub(mi("log"),mn(2)),mo("("),mn(1),mo("+"),mi("SNR"),mo(")"))),
    "Shannon Approximation": row(mi("C"),mo("≈"),mi("B"),mult,frac(snrDB,mn(3))),
    "Throughput": eq(mi("R"),frac(mt("Successful Bits"),mt("Time"))),
    "Propagation Delay": eq(sub(mi("T"),mi("p")),frac(mt("Distance"),mt("Speed"))),
    "Transmission Delay": eq(sub(mi("T"),mi("t")),frac(mt("Message Bits"),mt("Bit Rate"))),
    "Latency": eq(mi("T"),row(sub(mi("T"),mi("p")),mo("+"),sub(mi("T"),mi("t")),mo("+"),sub(mi("T"),mi("q")),mo("+"),sub(mi("T"),mi("processing")))),
    "Bandwidth Delay Product": eq(mi("BDP"),row(mt("Bandwidth"),mult,sub(mi("T"),mi("p"))))
  };
  const wide = new Set([
    "dB Power Ratio", "Power from dB", "dBm", "SNR in dB",
    "Shannon", "Latency", "Bandwidth Delay Product"
  ]);

  const NS = "http://www.w3.org/2000/svg";
  const S = (tag, attrs = {}, content) => {
    const el = document.createElementNS(NS,tag);
    Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,String(v)));
    if(content != null) el.textContent=content;
    return el;
  };
  const svgBase = (name,w=720,h=260) => {
    const svg=S("svg",{viewBox:`0 0 ${w} ${h}`,role:"img","aria-label":name});
    return svg;
  };
  const line = (s,x1,y1,x2,y2,cl="axis") =>
    s.appendChild(S("line",{x1,y1,x2,y2,class:cl}));
  const path = (s,d,cl="wave") => s.appendChild(S("path",{d,class:cl}));
  const txt = (s,x,y,v,cl="",anchor="start") =>
    s.appendChild(S("text",{x,y,class:cl,"text-anchor":anchor},v));
  const rect = (s,x,y,w,h,cl="panel") =>
    s.appendChild(S("rect",{x,y,width:w,height:h,rx:11,class:cl}));
  const sin = (x0,y0,w,a,cycles=2,phase=0) => {
    const pts=[];
    for(let i=0;i<=190;i++){
      const x=x0+w*i/190, y=y0-a*Math.sin(2*Math.PI*cycles*i/190+phase);
      pts.push(`${i===0?"M":"L"}${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(" ");
  };
  const axis = (s,x,y,w) => {
    line(s,x,y,x+w,y);
    line(s,x,y-83,x,y+67);
  };
  const labelPoint=(s,x,y,text)=>{
    s.appendChild(S("circle",{cx:x,cy:y,r:5,fill:"var(--primary,#ac8af5)"}));
    txt(s,x+12,y-12,text,"muted");
  };

  function analogDigital(){
    const s=svgBase("Analog continuous wave compared with two-level digital waveform",720,262);
    txt(s,17,31,"ANALOG","diagram-title");
    axis(s,135,73,550);
    path(s,sin(145,73,520,34,3));
    txt(s,16,160,"DIGITAL","diagram-title");
    axis(s,135,203,550);
    let d="M145 180";
    for(let i=0;i<12;i++){
      const x=145+i*43, y=i%3===0||i%3===2?180:226;
      d+=` H${x} V${y} H${x+43}`;
    }
    path(s,d,"second");
    txt(s,620,30,"Continuous","muted");
    txt(s,610,162,"Discrete levels","muted");
    return s;
  }
  function periodic(){
    const s=svgBase("Periodic sine wave versus irregular nonperiodic waveform",720,270);
    txt(s,16,26,"PERIODIC","diagram-title"); axis(s,140,75,540);
    path(s,sin(150,75,515,32,3));
    for(let x of [150,322,494,665]) line(s,x,29,x,119,"grid");
    txt(s,303,132,"T","diagram-title");
    txt(s,16,161,"NONPERIODIC","diagram-title"); axis(s,140,206,540);
    const pts=[0,22,47,65,89,120,156,180,209,243,269,301,339,369,413,440,471,515];
    const d=pts.map((x,i)=>`${i?"L":"M"}${150+x} ${206-(22*Math.sin(i*1.41)+11*Math.cos(i*.36)).toFixed(1)}`).join(" ");
    path(s,d,"second");
    return s;
  }
  function sine(){
    const s=svgBase("Sine wave showing amplitude, a period, and phase shift",720,300);
    axis(s,88,160,594);
    path(s,sin(125,160,536,60,2,Math.PI/5));
    line(s,125,100,125,220,"grid"); line(s,393,100,393,220,"grid");
    line(s,125,245,393,245,"mark");line(s,125,237,125,253,"mark");line(s,393,237,393,253,"mark");
    txt(s,260,269,"One period (T)","diagram-title","middle");
    line(s,100,100,100,160,"mark");line(s,93,100,107,100,"mark");line(s,93,160,107,160,"mark");
    txt(s,17,113,"A","diagram-title");
    txt(s,17,137,"Amplitude","muted");
    txt(s,470,49,"Phase = horizontal shift","muted");
    txt(s,586,185,"Time →","muted");
    return s;
  }
  function domains(){
    const s=svgBase("Time domain sine wave and frequency domain spikes",720,268);
    rect(s,10,10,340,246);rect(s,369,10,340,246);
    txt(s,180,38,"TIME DOMAIN","diagram-title","middle");
    txt(s,540,38,"FREQUENCY DOMAIN","diagram-title","middle");
    axis(s,53,161,255); axis(s,408,206,257);
    path(s,sin(65,161,230,56,2));
    for(const [x,h] of [[478,55],[535,108],[615,78]]) line(s,x,206,x,206-h,"mark");
    txt(s,268,235,"Time →","muted");
    txt(s,635,235,"Frequency →","muted");
    return s;
  }
  function spectrum(){
    const s=svgBase("Five discrete frequency spikes from 100 to 900 Hertz",720,256);
    line(s,80,198,658,198);line(s,80,198,80,35);
    const values=[100,300,500,700,900];
    values.forEach((f,i)=>{
      const x=122+i*121;
      line(s,x,198,x,70,"mark");
      txt(s,x,216,`${f}`,"muted","middle");
    });
    txt(s,363,246,"Frequency (Hz)","muted","middle");
    txt(s,18,38,"Amplitude","muted");
    txt(s,380,42,"B = 900 − 100 = 800 Hz","diagram-title","middle");
    return s;
  }
  function levels(){
    const s=svgBase("Two voltage levels compared with four discrete levels",720,264);
    rect(s,10,10,340,238);rect(s,370,10,340,238);
    txt(s,180,36,"L = 2  →  1 bit","diagram-title","middle");
    txt(s,540,36,"L = 4  →  2 bits","diagram-title","middle");
    for(let i=0;i<2;i++){
      let y=100+i*90;line(s,55,y,305,y,"grid");txt(s,32,y+5,`${i}`,"muted");
    }
    for(let i=0;i<4;i++){
      let y=67+i*47;line(s,417,y,673,y,"grid");txt(s,392,y+5,`${i}`,"muted");
    }
    path(s,"M55 100 H100 V190 H150 V100 H230 V190 H305","wave");
    path(s,"M417 208 H470 V114 H515 V67 H555 V161 H610 V114 H673","second");
    return s;
  }
  function harmonics(){
    const s=svgBase("Digital square wave approximation using smooth harmonics",720,264);
    rect(s,10,10,340,240);rect(s,370,10,340,240);
    txt(s,180,35,"IDEAL DIGITAL","diagram-title","middle");
    txt(s,540,35,"LIMITED HARMONICS","diagram-title","middle");
    line(s,37,140,325,140); line(s,398,140,685,140);
    path(s,"M45 192 H112 V90 H190 V192 H265 V90 H320","wave");
    let d="";
    for(let i=0;i<=220;i++){
      let q=i/220, x=404+270*q, a=2*Math.PI*2*q;
      let sum=Math.sin(a)+Math.sin(3*a)/3+Math.sin(5*a)/5;
      d+=`${i?"L":"M"}${x.toFixed(1)},${(140-45*sum).toFixed(1)} `;
    }
    path(s,d,"second");
    txt(s,180,229,"Sharp edges","muted","middle");
    txt(s,540,229,"Approximation","muted","middle");
    return s;
  }
  function baseband(){
    const s=svgBase("Low pass channel includes zero frequency, bandpass channel starts above zero",720,260);
    rect(s,10,10,340,238); rect(s,370,10,340,238);
    txt(s,180,35,"LOW-PASS / BASEBAND","diagram-title","middle");
    txt(s,540,35,"BANDPASS / BROADBAND","diagram-title","middle");
    line(s,38,195,320,195);line(s,398,195,680,195);
    s.appendChild(S("rect",{x:47,y:75,width:152,height:120,rx:5,fill:"var(--primary,#ac8af5)",opacity:".28"}));
    s.appendChild(S("rect",{x:496,y:75,width:120,height:120,rx:5,fill:"#42a7bd",opacity:".28"}));
    txt(s,48,215,"0 Hz","muted");txt(s,184,215,"B","muted");
    txt(s,483,215,"f1","muted");txt(s,612,215,"f2","muted");
    txt(s,180,235,"Includes 0 Hz","muted","middle");
    txt(s,540,235,"Excludes 0 Hz","muted","middle");
    return s;
  }
  function impairments(){
    const s=svgBase("Attenuation distortion and noise change a transmitted waveform",720,255);
    const panels=[10,250,490];
    const titles=["ATTENUATION","DISTORTION","NOISE"];
    panels.forEach((x,i)=>{
      rect(s,x,10,220,232);
      txt(s,x+110,38,titles[i],"diagram-title","middle");
      line(s,x+17,142,x+207,142);
      const base=sin(x+24,142,179,45,2);
      path(s,base,"grid");
      if(i===0) path(s,sin(x+24,142,179,20,2),"wave");
      if(i===1){
        let d="";
        for(let j=0;j<=100;j++){
          let t=j/100,y=142-42*Math.sin(4*Math.PI*t)-10*Math.sin(8*Math.PI*t+.6);
          d+=`${j?"L":"M"}${(x+24+179*t).toFixed(1)},${y.toFixed(1)} `;
        }
        path(s,d,"second");
      }
      if(i===2){
        let d="";
        for(let j=0;j<=150;j++){
          let t=j/150,y=142-43*Math.sin(4*Math.PI*t)-12*Math.sin(49*t)*Math.cos(8*t);
          d+=`${j?"L":"M"}${(x+24+179*t).toFixed(1)},${y.toFixed(1)} `;
        }
        path(s,d,"soft");
      }
      txt(s,x+110,222,["Lower amplitude","Changed shape","Unwanted interference"][i],"muted","middle");
    });
    return s;
  }
  function capacity(){
    const s=svgBase("Rule selection: Nyquist for noiseless; Shannon for noisy channels",720,252);
    rect(s,22,17,315,220);rect(s,383,17,315,220);
    txt(s,180,47,"NYQUIST","diagram-title","middle");
    txt(s,540,47,"SHANNON","diagram-title","middle");
    txt(s,180,92,"Noiseless channel","", "middle");
    txt(s,180,125,"Bandwidth + Levels","muted","middle");
    txt(s,180,169,"C = 2B log₂(L)","diagram-title","middle");
    txt(s,540,92,"Noisy channel","", "middle");
    txt(s,540,125,"Bandwidth + SNR","muted","middle");
    txt(s,540,169,"C = B log₂(1 + SNR)","diagram-title","middle");
    txt(s,540,213,"SNR must be linear","muted","middle");
    return s;
  }
  function delays(){
    const s=svgBase("Transmission delay versus propagation delay in a communication link",720,278);
    rect(s,10,10,700,257);
    txt(s,360,38,"TWO DIFFERENT DELAYS","diagram-title","middle");
    txt(s,36,91,"Transmission","diagram-title");
    line(s,212,88,662,88);
    for(let i=0;i<8;i++) rect(s,224+i*47,65,32,44);
    txt(s,36,122,"Time to put all bits on the link","muted");
    txt(s,36,187,"Propagation","diagram-title");
    line(s,218,174,655,174,"mark");
    s.appendChild(S("circle",{cx:257,cy:174,r:9,fill:"var(--primary,#ac8af5)"}));
    s.appendChild(S("circle",{cx:617,cy:174,r:9,fill:"#42a7bd"}));
    txt(s,234,216,"Source","muted");
    txt(s,595,216,"Destination","muted");
    txt(s,36,245,"Travel time of a bit across distance","muted");
    return s;
  }
  function bdp(){
    const s=svgBase("Bits in flight filling a link between sender and receiver",720,243);
    rect(s,10,10,700,220);
    txt(s,360,40,"BITS IN FLIGHT","diagram-title","middle");
    rect(s,32,95,110,58);rect(s,578,95,110,58);
    txt(s,88,129,"Sender","", "middle");
    txt(s,634,129,"Receiver","", "middle");
    line(s,145,125,575,125,"mark");
    for(let i=0;i<12;i++){
      s.appendChild(S("circle",{cx:165+i*34,cy:125,r:8,fill:i%2?"#42a7bd":"var(--primary,#ac8af5)"}));
    }
    txt(s,360,194,"BDP = Bit Rate × Propagation Delay","diagram-title","middle");
    return s;
  }

  const diagrams = {
    "analog-digital":["Analog vs Digital Signals","الموجة المستمرة مقابل إشارة ذات مستويات منفصلة.",analogDigital],
    "periodic":["Periodic vs Nonperiodic","الإشارة الدورية بتكرر نفسها بعد كل Period.",periodic],
    "sine":["Sine Wave Properties","Amplitude هو الارتفاع؛ Period طول دورة زمنية؛ Phase يغيّر موضع الموجة.",sine],
    "domains":["Time & Frequency Domains","Time Domain يوضح شكل الموجة؛ Frequency Domain يوضح مكوناتها.",domains],
    "spectrum":["Discrete Frequency Spectrum","الأرقام في الرسم مثال تدريبي وليست ترددات ثابتة.",spectrum],
    "levels":["Digital Signal Levels","زيادة عدد المستويات تسمح بتمثيل عدد أكبر من الـBits لكل Signal Element.",levels],
    "harmonics":["Harmonics and Approximation","التقريب بالمكونات الترددية يتطلب Bandwidth أكبر كلما زادت الـHarmonics.",harmonics],
    "baseband":["Low-pass vs Bandpass Channels","Baseband مباشر عبر Low-pass؛ Broadband يعتمد على Modulation في نموذج المحاضرة.",baseband],
    "impairments":["Transmission Impairments","الخط المتقطع يرمز للإشارة الأصلية؛ الخط الملون يوضح التغير.",impairments],
    "capacity":["Choose the Capacity Formula","Nyquist يستخدم مستويات الإشارة؛ Shannon يستخدم نسبة الإشارة للتشويش.",capacity],
    "delays":["Propagation vs Transmission Delay","المسافة تؤثر في Propagation، وحجم الرسالة ومعدل الإرسال يؤثران في Transmission.",delays],
    "bdp":["Bandwidth-Delay Product","عدد الـBits الموجودة على الوصلة أثناء الانتقال، وليس معدل الإرسال نفسه.",bdp]
  };

  function figure(id) {
    const entry=diagrams[id];
    if(!entry) return null;
    const [title,caption,draw]=entry;
    const section=document.createElement("section");
    section.className="lesson-section dc3-figure";
    section.appendChild(Object.assign(document.createElement("h3"),{textContent:title}));
    const wrap=document.createElement("div");wrap.className="dc3-viewport";
    wrap.appendChild(draw());
    section.appendChild(wrap);
    const foot=document.createElement("p");foot.className="dc3-caption";
    foot.textContent=caption;section.appendChild(foot);
    return section;
  }

  function polishFormulas(){
    for(const card of body.querySelectorAll(".formula-card:not([data-dc3-ready])")){
      const title=card.querySelector("h3")?.textContent.trim();
      if(!title || !formula[title]) continue;
      const old=card.querySelector("math");
      if(!old) continue;
      const holder=document.createElement("div");
      holder.innerHTML=
        `<math xmlns="http://www.w3.org/1998/Math/MathML" display="block">`+
        formula[title]+`</math>`;
      const math=holder.querySelector("math");
      if(math) old.replaceWith(math);
      card.dataset.dc3Ready="1";
      if(wide.has(title)) card.dataset.dc3Wide="true";
    }
  }

  function polishKeywords(){
    for(const note of body.querySelectorAll(".lesson-note")){
      const heading=note.querySelector("strong");
      if(heading?.textContent.trim()!=="🎯 Exam Keywords") continue;
      if(note.querySelector(".dc3-keys")) continue;
      const p=note.querySelector("p");
      if(!p) continue;
      const grid=document.createElement("div");
      grid.className="dc3-keys";
      const lines=p.textContent.split("\n").map(x=>x.trim()).filter(Boolean);
      for(const entry of lines){
        const separator=entry.lastIndexOf("→");
        const box=document.createElement("div");box.className="dc3-key";
        const clue=document.createElement("span");clue.className="dc3-clue";
        const answer=document.createElement("span");answer.className="dc3-answer";
        clue.textContent=separator>=0?entry.slice(0,separator).trim():entry;
        answer.textContent=separator>=0?entry.slice(separator+1).trim():"";
        box.append(clue,answer);grid.appendChild(box);
      }
      p.replaceWith(grid);
    }
  }

  function polishExamples(){
    for(const p of body.querySelectorAll(".example-box > p")){
      if(p.dataset.dc3Ready) continue;
      const lines=p.textContent.split("\n").map(x=>x.trim()).filter(Boolean);
      const grid=document.createElement("div");grid.className="dc3-example-steps";
      for(const str of lines){
        const row=document.createElement("div");
        row.className="dc3-step";
        row.dir="auto";
        row.textContent=str;
        grid.appendChild(row);
      }
      p.replaceWith(grid);
    }
  }

  function mount(){
    if(root.hidden || !body.querySelector(".lesson-section > h2")) return false;
    for(const code of [...body.querySelectorAll("pre.code-block code")]){
      const m=/^\[DC3-DIAGRAM:([a-z-]+)\]$/.exec(code.textContent.trim());
      if(!m) continue;
      const section=code.closest(".lesson-section");
      const visual=figure(m[1]);
      if(section && visual) section.replaceWith(visual);
    }
    polishFormulas();
    polishKeywords();
    polishExamples();
    return true;
  }

  if(!mount()){
    const observer=new MutationObserver(()=>{
      if(mount()) observer.disconnect();
    });
    observer.observe(root,{attributes:true,attributeFilter:["hidden"]});
  }
})();



/* ============================================================
   TechAtlas — Chapter 4: Digital Transmission
   Works only on lec-4-1, lec-4-2, lec-4-3.
   Does NOT modify Chapters 1, 2, or 3.
   ============================================================ */
(() => {
  "use strict";

  const params = new URLSearchParams(location.search);

  if (
    document.body.dataset.page !== "lesson" ||
    params.get("course") !== "data-communication" ||
    !/^lec-4-[123]$/.test(params.get("lesson") || "")
  ) return;

  const root = document.getElementById("lesson-layout");
  const body = document.getElementById("lesson-body");

  if (!root || !body) return;

  const css = document.createElement("style");
  css.id = "dc4-styles";
  css.textContent = `
    #lesson-body .dc4-figure {
      width: 100%;
      min-width: 0;
      box-sizing: border-box;
      margin: 10px 0 19px;
      padding: 17px;
      border: 1px solid var(--border, #655e75);
      border-radius: 16px;
      background: var(--surface-secondary, #252035);
    }

    .dc4-figure h3 {
      color: var(--primary, #ab8df4);
      font-size: 1.03rem;
      margin: 0 0 13px;
    }

    .dc4-viewport {
      border: 1px solid var(--border, #655e75);
      border-radius: 12px;
      background: var(--surface, #191627);
      overflow-x: auto;
    }

    .dc4-figure svg {
      width: 100%;
      min-width: 550px;
      height: auto;
      display: block;
    }

    .dc4-figure svg .axis {
      stroke: var(--text-secondary, #aaa);
      stroke-width: 1.5;
    }

    .dc4-figure svg .grid {
      stroke: var(--border, #555);
      stroke-width: 1;
      stroke-dasharray: 5 5;
    }

    .dc4-figure svg .wave {
      stroke: var(--primary, #a98bf0);
      stroke-width: 3.3;
      fill: none;
      stroke-linejoin: round;
      stroke-linecap: round;
    }

    .dc4-figure svg .other {
      stroke: #39a4bd;
      stroke-width: 3;
      fill: none;
      stroke-linecap: round;
    }

    .dc4-figure svg .third {
      stroke: #d89b5b;
      stroke-width: 2.8;
      fill: none;
      stroke-linecap: round;
    }

    .dc4-figure svg .panel {
      stroke: var(--border, #666);
      stroke-width: 1.3;
      fill: var(--surface-secondary, #252035);
    }

    .dc4-figure svg .accent {
      stroke: var(--primary, #a98bf0);
      stroke-width: 2;
    }

    .dc4-figure svg text {
      font: 14px system-ui, Arial, sans-serif;
      fill: var(--text, #eee);
    }

    .dc4-figure svg .muted {
      fill: var(--text-secondary, #aaa);
      font-size: 12px;
    }

    .dc4-figure svg .tstrong {
      font-weight: 750;
      fill: var(--primary, #ab8df4);
    }

    .dc4-caption {
      color: var(--text-secondary, #bbb);
      font-size: .89rem;
      direction: rtl;
      text-align: start;
      line-height: 1.8;
      margin: 11px 0 0;
    }

    .dc4-controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px;
      margin: 0 0 12px;
      direction: rtl;
    }

    .dc4-controls label {
      display: grid;
      gap: 5px;
      font-size: .86rem;
      color: var(--text-secondary, #aaa);
      font-weight: 650;
    }

    .dc4-controls input,
    .dc4-controls select {
      background: var(--surface, #191627);
      color: var(--text, #eee);
      border: 1px solid var(--border, #666);
      border-radius: 9px;
      padding: 8px 10px;
      min-height: 38px;
      font: inherit;
    }

    .dc4-controls input[type=text] {
      direction: ltr;
      font-family: monospace;
      letter-spacing: .1em;
      width: min(290px, 80vw);
    }

    .dc4-controls input[type=range] {
      min-height: 25px;
      width: 175px;
    }

    .dc4-result {
      margin-top: 10px;
      padding: 11px 13px;
      border: 1px solid var(--border, #666);
      border-radius: 10px;
      background: var(--surface, #191627);
      direction: ltr;
      font: 700 1rem/1.55 ui-monospace, Consolas, monospace;
      overflow-wrap: anywhere;
    }

    #lesson-body .dc4-keys {
      display: grid;
      grid-template-columns: repeat(
        auto-fit,
        minmax(min(100%, 195px), 1fr)
      );
      gap: 9px;
      margin-top: 10px;
    }

    .dc4-key {
      display: grid;
      gap: 5px;
      padding: 10px;
      background: var(--surface, #191627);
      border: 1px solid var(--border, #666);
      border-radius: 10px;
      direction: ltr;
    }

    .dc4-key .clue {
      color: var(--text-secondary, #aaa);
      font-size: .82rem;
    }

    .dc4-key .meaning {
      color: var(--primary, #ab8df4);
      font-weight: 750;
      overflow-wrap: anywhere;
    }

    #lesson-body .dc4-example-steps {
      display: grid;
      gap: 8px;
      margin-top: 8px;
    }

    .dc4-example-step {
      border: 1px solid var(--border, #666);
      border-radius: 9px;
      padding: 10px 12px;
      background: var(--surface, #191627);
      text-align: start;
      unicode-bidi: plaintext;
      white-space: pre-line;
      overflow-wrap: anywhere;
    }

    .dc4-example-step:last-child {
      border-color: var(--primary, #ab8df4);
      font-weight: 750;
    }

    #lesson-body .dc4-math math {
      font-size: clamp(1.15rem, 2.2vw, 1.5rem);
      max-width: 100%;
    }

    #lesson-body .dc4-math-scroller {
      direction: ltr;
      overflow-x: auto;
      width: 100%;
      padding: 5px 0;
    }

    #lesson-body .lesson-note p {
      white-space: pre-line;
    }

    @media(max-width: 600px) {
      #lesson-body .dc4-figure {
        padding: 11px;
      }
    }
  `;

  document.head.appendChild(css);

  const H = (tag, cls = "", value = "") => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (value) node.textContent = value;
    return node;
  };

  const NS = "http://www.w3.org/2000/svg";

  const S = (tag, props = {}, value) => {
    const node = document.createElementNS(NS, tag);

    Object.entries(props).forEach(([key, val]) => {
      node.setAttribute(key, String(val));
    });

    if (value !== undefined) node.textContent = value;
    return node;
  };

  function txt(svg, x, y, value, cls = "", anchor = "start") {
    svg.appendChild(S("text", {
      x, y,
      class: cls,
      "text-anchor": anchor
    }, value));
  }

  function line(svg, x1, y1, x2, y2, cls = "axis") {
    svg.appendChild(S("line", {
      x1, y1, x2, y2,
      class: cls
    }));
  }

  function path(svg, d, cls = "wave") {
    svg.appendChild(S("path", { d, class: cls }));
  }

  function rect(svg, x, y, w, h, title, subtitle = "") {
    svg.appendChild(S("rect", {
      x, y,
      width: w,
      height: h,
      rx: 12,
      class: "panel"
    }));

    txt(svg, x + w / 2, y + h / 2 - (subtitle ? 8 : 0),
      title, "tstrong", "middle");

    if (subtitle) {
      txt(svg, x + w / 2, y + h / 2 + 18,
        subtitle, "muted", "middle");
    }
  }

  function arrow(svg, x1, y1, x2, y2) {
    line(svg, x1, y1, x2, y2, "accent");

    const sign = x2 > x1 ? 1 : -1;

    svg.appendChild(S("polygon", {
      points:
        `${x2},${y2} ` +
        `${x2 - sign * 9},${y2 - 5} ` +
        `${x2 - sign * 9},${y2 + 5}`,
      fill: "var(--primary, #a98bf0)"
    }));
  }

  function svgBase(label, width = 720, height = 265) {
    return S("svg", {
      viewBox: `0 0 ${width} ${height}`,
      role: "img",
      "aria-label": label
    });
  }

  function sine(svg, x, y, width, amplitude, cycles = 2) {
    let d = "";

    for (let i = 0; i <= 200; i++) {
      const t = i / 200;

      d += `${i ? " L" : "M"}` +
        `${(x + t * width).toFixed(1)} ` +
        `${(y - amplitude * Math.sin(
          2 * Math.PI * cycles * t
        )).toFixed(1)}`;
    }

    path(svg, d);
  }

  function figureShell(id, title, caption) {
    const section = H("section", "lesson-section dc4-figure");
    section.dataset.dc4Figure = id;

    section.appendChild(H("h3", "", title));

    return {
      section,
      caption: H("p", "dc4-caption", caption)
    };
  }

  function staticFigure(id, title, caption, svg) {
    const f = figureShell(id, title, caption);
    const viewport = H("div", "dc4-viewport");

    viewport.appendChild(svg);
    f.section.append(viewport, f.caption);

    return f.section;
  }

  /* ===============================
     1. INTERACTIVE LINE CODING
     =============================== */

  const schemes = {
    unipolar: "Unipolar NRZ",
    "nrz-l": "Polar NRZ-L",
    "nrz-i": "Polar NRZ-I",
    rz: "Polar RZ",
    manchester: "Manchester",
    "diff-manchester": "Differential Manchester",
    ami: "Bipolar AMI",
    pseudo: "Pseudoternary"
  };

  function getLevels(bits, scheme) {
    const result = [];
    let previous = -1;
    let polarity = -1;

    for (const bit of bits) {
      let a = 0;
      let b = 0;

      switch (scheme) {
        case "unipolar":
          a = b = bit === "1" ? 1 : 0;
          break;

        case "nrz-l":
          a = b = bit === "1" ? 1 : -1;
          break;

        case "nrz-i":
          if (bit === "1") previous = -previous;
          a = b = previous;
          break;

        case "rz":
          a = bit === "1" ? 1 : -1;
          b = 0;
          break;

        case "manchester":
          a = bit === "1" ? -1 : 1;
          b = -a;
          break;

        case "diff-manchester":
          if (bit === "0") previous = -previous;
          a = previous;
          b = -previous;
          previous = b;
          break;

        case "ami":
          if (bit === "1") polarity = -polarity;
          a = b = bit === "1" ? polarity : 0;
          break;

        case "pseudo":
          if (bit === "0") polarity = -polarity;
          a = b = bit === "0" ? polarity : 0;
          break;
      }

      result.push(a, b);
    }

    return result;
  }

  function lineCodingSVG(bits, scheme) {
    const half = 31;
    const left = 75;
    const width = left + bits.length * 2 * half + 30;
    const svg = svgBase(
      "Line coding waveform",
      Math.max(640, width),
      281
    );

    [
      ["+V", 73],
      ["0", 152],
      ["−V", 231]
    ].forEach(([name, y]) => {
      line(svg, left, y, width - 25, y, "grid");
      txt(svg, 17, y + 5, name, "muted");
    });

    bits.split("").forEach((bit, i) => {
      const x = left + (i * 2 + 1) * half;

      txt(svg, x, 27, bit, "tstrong", "middle");

      line(
        svg,
        left + i * 2 * half,
        50,
        left + i * 2 * half,
        252,
        "grid"
      );
    });

    const values = getLevels(bits, scheme);
    const toY = v => 152 - 79 * v;

    let d = `M${left} ${toY(values[0])}`;

    for (let i = 0; i < values.length; i++) {
      const x = left + (i + 1) * half;
      d += ` H${x}`;

      if (
        i + 1 < values.length &&
        values[i + 1] !== values[i]
      ) {
        d += ` V${toY(values[i + 1])}`;
      }
    }

    path(svg, d);

    return svg;
  }

  function lineCodingFigure() {
    const f = figureShell(
      "line-coding",
      "Interactive Line Coding",
      "غيّري الـBits أو اختاري Scheme مختلفة. Initial Level = −V. قواعد Manchester وDifferential Manchester طبقًا للمحاضرة."
    );

    const controls = H("div", "dc4-controls");

    const bitsLabel = H("label");
    bitsLabel.appendChild(H("span", "", "Bits (0 / 1)"));

    const bits = H("input");
    bits.type = "text";
    bits.value = "10110010";
    bits.maxLength = 12;
    bits.spellcheck = false;
    bitsLabel.appendChild(bits);

    const schemeLabel = H("label");
    schemeLabel.appendChild(H("span", "", "Line Coding"));

    const select = H("select");

    Object.entries(schemes).forEach(([id, title]) => {
      const option = H("option", "", title);
      option.value = id;
      select.appendChild(option);
    });

    schemeLabel.appendChild(select);
    controls.append(bitsLabel, schemeLabel);

    const viewport = H("div", "dc4-viewport");
    const result = H("div", "dc4-result");

    function redraw() {
      const value = bits.value
        .replace(/[^01]/g, "")
        .slice(0, 12);

      bits.value = value;
      viewport.replaceChildren();

      if (!value) {
        result.textContent = "Enter 0 and 1";
        return;
      }

      viewport.appendChild(
        lineCodingSVG(value, select.value)
      );

      result.textContent =
        `${schemes[select.value]} | Input: ${value}`;
    }

    bits.addEventListener("input", redraw);
    select.addEventListener("change", redraw);

    f.section.append(controls, viewport, result, f.caption);
    redraw();

    return f.section;
  }

  /* ===============================
     2. INTERACTIVE 4B/5B
     =============================== */

  const map4b5b = {
    "0000": "11110",
    "0001": "01001",
    "0010": "10100",
    "0011": "10101",
    "0100": "01010",
    "0101": "01011",
    "0110": "01110",
    "0111": "01111",
    "1000": "10010",
    "1001": "10011",
    "1010": "10110",
    "1011": "10111",
    "1100": "11010",
    "1101": "11011",
    "1110": "11100",
    "1111": "11101"
  };

  function blockCodingFigure() {
    const f = figureShell(
      "4b5b",
      "Interactive 4B/5B Encoder",
      "كل 4 Data Bits بتتحول إلى 5 Code Bits باستخدام الـMapping القياسي."
    );

    const controls = H("div", "dc4-controls");
    const label = H("label");

    label.appendChild(H("span", "", "4 Data Bits"));

    const input = H("input");
    input.type = "text";
    input.maxLength = 4;
    input.value = "1010";
    label.appendChild(input);

    controls.appendChild(label);

    const svg = svgBase("4B/5B Encoder", 720, 150);

    rect(svg, 28, 30, 230, 82, "4B Input");
    arrow(svg, 265, 72, 445, 72);
    rect(svg, 451, 30, 235, 82, "5B Output");

    const inputText = S("text", {
      x: 145,
      y: 99,
      "text-anchor": "middle",
      class: "tstrong"
    });

    const outputText = S("text", {
      x: 569,
      y: 99,
      "text-anchor": "middle",
      class: "tstrong"
    });

    svg.append(inputText, outputText);

    const viewport = H("div", "dc4-viewport");
    viewport.appendChild(svg);

    const result = H("div", "dc4-result");

    function redraw() {
      const value = input.value
        .replace(/[^01]/g, "")
        .slice(0, 4);

      input.value = value;

      const output =
        value.length === 4
          ? map4b5b[value]
          : "Enter four bits";

      inputText.textContent = value || "____";
      outputText.textContent =
        value.length === 4 ? map4b5b[value] : "_____";

      result.textContent = `${value || "____"} → ${output}`;
    }

    input.addEventListener("input", redraw);

    f.section.append(controls, viewport, result, f.caption);
    redraw();

    return f.section;
  }

  /* ===============================
     3. B8ZS
     =============================== */

  function b8zsFigure() {
    const svg = svgBase("B8ZS 000VB0VB", 720, 250);

    txt(svg, 24, 30, "8 ZEROS → 000VB0VB", "tstrong");

    const labels = ["0", "0", "0", "V", "B", "0", "V", "B"];
    const pulses = [0, 0, 0, 1, -1, 0, -1, 1];

    labels.forEach((label, i) => {
      const x = 45 + i * 80;

      line(svg, x, 149, x + 70, 149);

      svg.appendChild(S("rect", {
        x,
        y: 50,
        width: 68,
        height: 39,
        rx: 8,
        class: "panel"
      }));

      txt(svg, x + 34, 76, label, "tstrong", "middle");

      if (pulses[i] !== 0) {
        line(
          svg,
          x + 34,
          149,
          x + 34,
          149 - 55 * pulses[i],
          label === "V" ? "other" : "accent"
        );
      }

      const polarity =
        pulses[i] === 0
          ? "0V"
          : pulses[i] > 0 ? "+V" : "−V";

      txt(svg, x + 34, 210, polarity, "muted", "middle");
    });

    txt(
      svg,
      360,
      242,
      "Example: preceding AMI pulse = +V",
      "muted",
      "middle"
    );

    return staticFigure(
      "b8zs",
      "B8ZS: 8-Zero Substitution",
      "00000000 → 000VB0VB. القيم الموجبة والسالبة هنا مثال توضيحي بيعتمد على قطبية آخر نبضة AMI.",
      svg
    );
  }

  /* ===============================
     4. PCM FLOW
     =============================== */

  function pcmFlowFigure() {
    const svg = svgBase("PCM Conversion", 850, 235);

    const stages = [
      ["Analog", "signal"],
      ["Low-pass", "filter"],
      ["Sampling", "samples"],
      ["Quantization", "levels"],
      ["Binary", "encoding"]
    ];

    stages.forEach(([title, subtitle], i) => {
      const x = 18 + i * 169;

      rect(svg, x, 75, 144, 83, title, subtitle);

      if (i < 4) {
        arrow(svg, x + 145, 117, x + 165, 117);
      }
    });

    txt(
      svg,
      425,
      44,
      "PCM: SAMPLING → QUANTIZATION → ENCODING",
      "tstrong",
      "middle"
    );

    txt(
      svg,
      425,
      209,
      "Filter before sampling reduces aliasing",
      "muted",
      "middle"
    );

    return staticFigure(
      "pcm-flow",
      "PCM Signal Path",
      "الـFilter بتيجي قبل Sampling، وبعدها Quantization وأخيرًا Binary Encoding.",
      svg
    );
  }

  /* ===============================
     5. SAMPLING
     =============================== */

  function samplingFigure() {
    const svg = svgBase("Analog Signal Sampling", 720, 270);

    txt(svg, 19, 33, "SAMPLING", "tstrong");

    line(svg, 67, 149, 681, 149);
    line(svg, 67, 63, 67, 237);

    sine(svg, 77, 149, 584, 65, 2);

    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      const x = 77 + t * 584;
      const y =
        149 - 65 * Math.sin(2 * Math.PI * 2 * t);

      line(svg, x, 149, x, y, "grid");

      svg.appendChild(S("circle", {
        cx: x,
        cy: y,
        r: 5.5,
        fill: "#39a4bd",
        stroke: "var(--surface, #191627)",
        "stroke-width": 2
      }));
    }

    txt(
      svg,
      363,
      250,
      "Regular time intervals — example",
      "muted",
      "middle"
    );

    return staticFigure(
      "sampling",
      "Sampling an Analog Signal",
      "النقط بتمثل Samples مأخوذة على فترات منتظمة. عدد العينات في الرسم مجرد مثال.",
      svg
    );
  }

  /* ===============================
     6. INTERACTIVE QUANTIZATION
     =============================== */

  function quantizationFigure() {
    const f = figureShell(
      "quantization",
      "Interactive Uniform Quantization",
      "البنفسجي = Analog Signal. البرتقالي = Quantized Signal. مستويات L اللي هتختاريها للتوضيح مش أرقام ثابتة."
    );

    const controls = H("div", "dc4-controls");

    const label = H("label");
    label.appendChild(
      H("span", "", "Quantization Levels (L)")
    );

    const select = H("select");

    [4, 8, 16].forEach(n => {
      const option = H("option", "", String(n));
      option.value = String(n);
      select.appendChild(option);
    });

    select.value = "8";
    label.appendChild(select);
    controls.appendChild(label);

    const viewport = H("div", "dc4-viewport");
    const result = H("div", "dc4-result");

    function redraw() {
      const L = Number(select.value);
      const step = 2 / L;

      const svg = svgBase(
        "Uniform Quantization",
        720,
        290
      );

      line(svg, 65, 154, 678, 154);
      line(svg, 65, 54, 65, 257);

      for (let i = 0; i <= L; i++) {
        const level = -1 + 2 * i / L;
        const y = 154 - 95 * level;

        line(svg, 65, y, 675, y, "grid");
      }

      sine(svg, 75, 154, 592, 93, 1.7);

      const samples = 24;
      let d = "";

      for (let i = 0; i < samples; i++) {
        const t = i / samples;
        const value =
          Math.sin(2 * Math.PI * 1.7 * t);

        const index = Math.max(
          0,
          Math.min(
            L - 1,
            Math.floor((value + 1) / step)
          )
        );

        const quantized =
          -1 + (index + 0.5) * step;

        const x = 75 + t * 592;
        const y = 154 - 95 * quantized;

        const xNext =
          75 + (i + 1) / samples * 592;

        d += `${i ? " L" : "M"}` +
          `${x.toFixed(1)} ${y.toFixed(1)} ` +
          `L${xNext.toFixed(1)} ${y.toFixed(1)} `;
      }

      path(svg, d, "third");

      txt(
        svg,
        338,
        274,
        `L = ${L} | Δ = ${step.toFixed(4)}`,
        "muted",
        "middle"
      );

      viewport.replaceChildren(svg);

      result.textContent =
        `L = ${L} | Step Δ = ${step.toFixed(4)} ` +
        `| Max |error| ≤ ${(step / 2).toFixed(4)}`;
    }

    select.addEventListener("change", redraw);

    f.section.append(
      controls,
      viewport,
      result,
      f.caption
    );

    redraw();

    return f.section;
  }

  /* ===============================
     7. DELTA MODULATION
     =============================== */

  function deltaFigure() {
    const svg = svgBase("Delta Modulation", 720, 270);

    txt(svg, 20, 30, "DELTA MODULATION", "tstrong");

    line(svg, 55, 150, 681, 150);
    line(svg, 55, 60, 55, 234);

    sine(svg, 67, 150, 590, 69, 1.2);

    const samples = 22;
    const step = 15;
    const values = [];

    let track = 0;

    for (let i = 0; i < samples; i++) {
      const value =
        69 * Math.sin(2 * Math.PI * 1.2 * i / samples);

      track += value > track ? step : -step;
      values.push(track);
    }

    let d = `M67 ${150 - values[0]}`;

    for (let i = 0; i < values.length; i++) {
      const x = 67 + (i + 1) * 590 / samples;

      d += ` H${x}`;

      if (i + 1 < values.length) {
        d += ` V${150 - values[i + 1]}`;
      }
    }

    path(svg, d, "third");

    txt(
      svg,
      360,
      250,
      "Step-by-step approximation — illustrative",
      "muted",
      "middle"
    );

    return staticFigure(
      "delta",
      "Delta Modulation — Step Tracking",
      "البرتقالي تقريب تدريجي للإشارة الأصلية. الـStep Size لو مش مناسب ممكن يسبب Slope Overload أو Granular Noise.",
      svg
    );
  }

  /* ===============================
     8. PARALLEL VS SERIAL
     =============================== */

  function parallelSerialFigure() {
    const svg = svgBase("Parallel vs Serial", 720, 282);

    rect(svg, 15, 58, 130, 69, "Sender");
    rect(svg, 575, 58, 130, 69, "Receiver");

    txt(
      svg,
      360,
      32,
      "PARALLEL",
      "tstrong",
      "middle"
    );

    for (let i = 0; i < 5; i++) {
      const y = 80 + i * 23;

      line(
        svg,
        155,
        y,
        564,
        y,
        i % 2 ? "grid" : "accent"
      );
    }

    txt(
      svg,
      360,
      199,
      "Several bits / several paths",
      "muted",
      "middle"
    );

    line(svg, 155, 233, 564, 233, "accent");

    for (let i = 0; i < 9; i++) {
      txt(
        svg,
        196 + i * 36,
        226,
        i % 2 ? "1" : "0",
        "tstrong",
        "middle"
      );
    }

    txt(
      svg,
      360,
      267,
      "SERIAL: one bit after another",
      "tstrong",
      "middle"
    );

    return staticFigure(
      "parallel-serial",
      "Parallel vs Serial",
      "Parallel بينقل عدة Bits على مسارات منفصلة، وSerial بينقل الـBits واحدة ورا التانية.",
      svg
    );
  }

  /* ===============================
     9. ASYNCHRONOUS FRAME
     =============================== */

  function asyncFrameFigure() {
    const svg = svgBase("Asynchronous Frame", 850, 217);

    const bits = [
      "0", "1", "0", "1", "1",
      "0", "0", "1", "0", "1"
    ];

    const labels = [
      "Start", "D0", "D1", "D2", "D3",
      "D4", "D5", "D6", "D7", "Stop"
    ];

    bits.forEach((bit, i) => {
      const x = 18 + i * 81;

      svg.appendChild(S("rect", {
        x,
        y: 65,
        width: 75,
        height: 84,
        rx: 8,
        fill: "var(--surface, #191627)",
        stroke:
          i === 0 || i === 9
            ? "var(--primary, #ab8df4)"
            : "var(--border, #666)",
        "stroke-width": 1.5
      }));

      txt(
        svg,
        x + 37,
        100,
        labels[i],
        "muted",
        "middle"
      );

      txt(
        svg,
        x + 37,
        134,
        bit,
        "tstrong",
        "middle"
      );
    });

    txt(
      svg,
      425,
      36,
      "Example: 8 data bits + 1 start + 1 stop",
      "tstrong",
      "middle"
    );

    txt(
      svg,
      425,
      186,
      "10 transmitted bits for 8 data bits",
      "muted",
      "middle"
    );

    return staticFigure(
      "async-frame",
      "Asynchronous Character Frame",
      "Start وStop Bits إضافية، مش جزء من الـ8 Data Bits. الـBits المعروضة مثال افتراضي.",
      svg
    );
  }

  /* ===============================
     10. TRANSMISSION MODES
     =============================== */

  function transmissionModesFigure() {
    const svg = svgBase("Serial Transmission Modes", 850, 267);

    const modes = [
      [
        "ASYNCHRONOUS",
        "Start / Data / Stop",
        "Gaps can occur"
      ],
      [
        "SYNCHRONOUS",
        "Continuous frames",
        "No per-byte start/stop"
      ],
      [
        "ISOCHRONOUS",
        "Regular time slots",
        "Timing-sensitive delivery"
      ]
    ];

    modes.forEach(([title, a, b], i) => {
      const x = 15 + i * 278;

      rect(svg, x, 54, 262, 159, title);

      txt(
        svg,
        x + 131,
        130,
        a,
        "muted",
        "middle"
      );

      txt(
        svg,
        x + 131,
        155,
        b,
        "muted",
        "middle"
      );

      if (i === 0) {
        for (let k = 0; k < 3; k++) {
          line(
            svg,
            x + 31 + 75 * k,
            190,
            x + 64 + 75 * k,
            190,
            "accent"
          );
        }
      } else if (i === 1) {
        line(
          svg,
          x + 30,
          190,
          x + 232,
          190,
          "accent"
        );
      } else {
        for (let k = 0; k < 5; k++) {
          svg.appendChild(S("circle", {
            cx: x + 40 + k * 43,
            cy: 190,
            r: 5,
            fill: "var(--primary, #ab8df4)"
          }));
        }
      }
    });

    return staticFigure(
      "transmission-modes",
      "Serial Transmission Modes",
      "Asynchronous لتحديد كل Character، وSynchronous لـFrames مستمرة، وIsochronous للحفاظ على التوقيت المنتظم.",
      svg
    );
  }

  /* ===============================
     DIAGRAM ROUTER
     =============================== */

  const diagrams = {
    "line-coding": lineCodingFigure,
    "4b5b": blockCodingFigure,
    "b8zs": b8zsFigure,
    "pcm-flow": pcmFlowFigure,
    "sampling": samplingFigure,
    "quantization": quantizationFigure,
    "delta": deltaFigure,
    "parallel-serial": parallelSerialFigure,
    "async-frame": asyncFrameFigure,
    "transmission-modes": transmissionModesFigure
  };

  /* ===============================
     UNIFIED MATHML FORMULAS
     =============================== */

  const tag = (name, content) =>
    `<${name}>${content}</${name}>`;

  const mi = x => tag("mi", x);
  const mn = x => tag("mn", x);
  const mo = x => tag("mo", x);
  const mt = x => tag("mtext", x);

  const row = (...items) =>
    tag("mrow", items.join(""));

  const frac = (a, b) =>
    tag("mfrac", a + b);

  const sub = (a, b) =>
    tag("msub", a + b);

  const sup = (a, b) =>
    tag("msup", a + b);

  const eq = (a, b) =>
    row(a, mo("="), b);

  const multiply = mo("×");

  const fs = sub(mi("f"), mi("s"));
  const ts = sub(mi("T"), mi("s"));
  const nb = sub(mi("n"), mi("b"));
  const delta = mi("Δ");

  const formulas = {
    "Signal Rate":
      eq(
        mi("S"),
        frac(row(mi("c"), mi("N")), mi("r"))
      ),

    "4B/5B Output Bits":
      eq(
        mi("O"),
        frac(
          row(mt("Input Bits"), multiply, mn(5)),
          mn(4)
        )
      ),

    "4B/5B Overhead":
      eq(
        mi("OH"),
        row(
          frac(
            row(mn(5), mo("−"), mn(4)),
            mn(4)
          ),
          multiply,
          mn(100),
          mo("%")
        )
      ),

    "Sampling Frequency":
      eq(fs, frac(mn(1), ts)),

    "Nyquist Sampling":
      row(
        fs,
        mo("≥"),
        mn(2),
        sub(mi("f"), mi("max"))
      ),

    "Quantization Step":
      eq(
        delta,
        frac(
          row(
            sub(mi("V"), mi("max")),
            mo("−"),
            sub(mi("V"), mi("min"))
          ),
          mi("L")
        )
      ),

    "Quantization Error":
      eq(
        mi("e"),
        row(
          mt("Original"),
          mo("−"),
          mt("Quantized")
        )
      ),

    "Maximum Quantization Error":
      row(
        sub(
          row(mo("|"), mi("e"), mo("|")),
          mi("max")
        ),
        mo("≤"),
        frac(delta, mn(2))
      ),

    "Bits per Sample":
      eq(
        nb,
        row(
          mo("⌈"),
          sub(mi("log"), mn(2)),
          mi("L"),
          mo("⌉")
        )
      ),

    "PCM Bit Rate":
      eq(
        mi("N"),
        row(fs, multiply, nb)
      ),

    "PCM Approx. Bandwidth":
      row(
        sub(mi("B"), mi("PCM")),
        mo("≈"),
        nb,
        multiply,
        sub(mi("B"), mi("analog"))
      ),

    "Async Bits per Character":
      eq(
        mi("T"),
        row(
          mt("Data"),
          mo("+"),
          mt("Start"),
          mo("+"),
          mt("Stop")
        )
      ),

    "Async Overhead":
      eq(
        mi("OH"),
        row(
          frac(
            mt("Extra Bits"),
            mt("Data Bits")
          ),
          multiply,
          mn(100),
          mo("%")
        )
      )
  };

  function polishFormulas() {
    const cards = body.querySelectorAll(
      ".formula-card:not([data-dc4-ready])"
    );

    for (const card of cards) {
      const title =
        card.querySelector("h3")?.textContent.trim();

      if (!title || !formulas[title]) continue;

      const oldMath = card.querySelector("math");
      if (!oldMath) continue;

      const source =
        '<math xmlns="http://www.w3.org/1998/Math/MathML" display="block">' +
        formulas[title] +
        "</math>";

      const parsed = new DOMParser().parseFromString(
        source,
        "application/xml"
      );

      if (parsed.querySelector("parsererror")) continue;

      const wrapper = H("div", "dc4-math-scroller");

      wrapper.appendChild(
        document.importNode(
          parsed.documentElement,
          true
        )
      );

      oldMath.replaceWith(wrapper);

      card.classList.add("dc4-math");
      card.dataset.dc4Ready = "1";
    }
  }

  /* ===============================
     EXAM KEYWORDS CARDS
     =============================== */

  function polishKeywords() {
    for (
      const note of body.querySelectorAll(
        ".lesson-note:not([data-dc4-key-ready])"
      )
    ) {
      const title =
        note.querySelector("strong")?.textContent.trim() || "";

      if (!title.startsWith("🎯")) continue;

      const p = note.querySelector("p");
      if (!p) continue;

      const grid = H("div", "dc4-keys");

      p.textContent
        .split("\n")
        .map(x => x.trim())
        .filter(Boolean)
        .forEach(entry => {
          const index = entry.lastIndexOf("→");

          const item = H("div", "dc4-key");

          const clue =
            index < 0
              ? entry
              : entry.slice(0, index).trim();

          const meaning =
            index < 0
              ? ""
              : entry.slice(index + 1).trim();

          item.append(
            H("span", "clue", clue),
            H("span", "meaning", meaning)
          );

          grid.appendChild(item);
        });

      p.replaceWith(grid);
      note.dataset.dc4KeyReady = "1";
    }
  }

  /* ===============================
     SOLVED EXAMPLE STEPS
     =============================== */

  function polishExamples() {
    const examples = body.querySelectorAll(
      ".example-box > p"
    );

    for (const p of examples) {
      const wrapper = H(
        "div",
        "dc4-example-steps"
      );

      p.textContent
        .split("\n")
        .map(x => x.trim())
        .filter(Boolean)
        .forEach(lineText => {
          wrapper.appendChild(
            H(
              "div",
              "dc4-example-step",
              lineText
            )
          );
        });

      p.replaceWith(wrapper);
    }
  }

  /* ===============================
     MOUNT CHAPTER 4
     =============================== */

  function mount() {
    if (
      root.hidden ||
      !body.querySelector(".lesson-section > h2")
    ) return false;

    const codeBlocks = [
      ...body.querySelectorAll(
        "pre.code-block code"
      )
    ];

    for (const code of codeBlocks) {
      const match = /^\[DC4-DIAGRAM:([a-z0-9-]+)\]$/
        .exec(code.textContent.trim());

      if (!match) continue;

      const render = diagrams[match[1]];
      const section = code.closest(".lesson-section");

      if (render && section) {
        section.replaceWith(render());
      }
    }

    polishFormulas();
    polishKeywords();
    polishExamples();

    return true;
  }

  if (!mount()) {
    const observer = new MutationObserver(() => {
      if (mount()) observer.disconnect();
    });

    observer.observe(root, {
      attributes: true,
      attributeFilter: ["hidden"]
    });
  }
})();


/* Fix: SVG diagrams clipping in RTL pages */
(() => {
  "use strict";

  const params = new URLSearchParams(location.search);

  if (
    document.body.dataset.page !== "lesson" ||
    params.get("course") !== "data-communication"
  ) return;

  const style = document.createElement("style");
  style.id = "dc-diagram-direction-fix";

  style.textContent = `
    #lesson-body .dc3-viewport,
    #lesson-body .dc4-viewport {
      direction: ltr !important;
      overflow-x: auto;
      overflow-y: hidden;
      max-width: 100%;
    }

    #lesson-body .dc3-figure svg,
    #lesson-body .dc4-figure svg,
    #lesson-body .dc3-figure svg text,
    #lesson-body .dc4-figure svg text {
      direction: ltr !important;
      unicode-bidi: isolate;
    }
  `;

  if (!document.getElementById(style.id)) {
    document.head.appendChild(style);
  }
})();


/* =========================================================
   TechAtlas — Chapter 7: Transmission Media
   Add this ONCE at the END of dc-interactive.js.
   Affects LEC 7-1, 7-2, 7-3 ONLY.
   ========================================================= */
(() => {
  "use strict";

  const params = new URLSearchParams(location.search);

  if (
    document.body.dataset.page !== "lesson" ||
    params.get("course") !== "data-communication" ||
    !["lec-7-1", "lec-7-2", "lec-7-3"].includes(
      params.get("lesson")
    )
  ) return;

  const body = document.getElementById("lesson-body");
  const root = document.getElementById("lesson-layout");

  if (!body || !root) return;

  const styles = document.createElement("style");
  styles.id = "dc7-diagram-styles";

  styles.textContent = `
    #lesson-body .dc7-figure {
      box-sizing: border-box;
      width: 100%;
      min-width: 0;
      margin: 12px 0 20px;
      padding: 16px;
      border: 1px solid var(--border, #655e75);
      border-radius: 16px;
      background: var(--surface-secondary, #252035);
    }

    #lesson-body .dc7-figure h3 {
      font-size: 1.03rem;
      color: var(--primary, #ab8df4);
      margin: 0 0 13px;
    }

    #lesson-body .dc7-viewport {
      display: block;
      width: 100%;
      max-width: 100%;
      min-width: 0;
      box-sizing: border-box;
      overflow-x: auto;
      overflow-y: hidden;
      direction: ltr !important;
      border: 1px solid var(--border, #655e75);
      border-radius: 12px;
      background: var(--surface, #191627);
      scrollbar-width: thin;
    }

    #lesson-body .dc7-viewport svg {
      display: block;
      width: 100%;
      min-width: 650px;
      height: auto;
      direction: ltr !important;
      color: var(--text, #eee);
    }

    #lesson-body .dc7-viewport svg text {
      font: 14px system-ui, Arial, sans-serif;
      direction: ltr !important;
      unicode-bidi: isolate;
      fill: var(--text, #eee);
    }

    #lesson-body .dc7-viewport svg .dc7-title {
      fill: var(--primary, #ab8df4);
      font-weight: 750;
      font-size: 16px;
    }

    #lesson-body .dc7-viewport svg .dc7-muted {
      fill: var(--text-secondary, #aaa);
      font-size: 13px;
    }

    #lesson-body .dc7-viewport svg .dc7-panel {
      fill: var(--surface-secondary, #252035);
      stroke: var(--border, #655e75);
      stroke-width: 1.5;
    }

    #lesson-body .dc7-viewport svg .dc7-line {
      fill: none;
      stroke: var(--primary, #ab8df4);
      stroke-width: 3;
      stroke-linecap: round;
      stroke-linejoin: round;
    }

    #lesson-body .dc7-viewport svg .dc7-second {
      fill: none;
      stroke: #42a7bd;
      stroke-width: 3;
      stroke-linecap: round;
      stroke-linejoin: round;
    }

    #lesson-body .dc7-viewport svg .dc7-guide {
      fill: none;
      stroke: var(--text-secondary, #aaa);
      stroke-width: 1.5;
      stroke-dasharray: 5 5;
    }

    #lesson-body .dc7-caption {
      color: var(--text-secondary, #aaa);
      direction: rtl;
      text-align: start;
      line-height: 1.8;
      font-size: .88rem;
      margin: 12px 0 0;
    }

    #lesson-body .lesson-note p {
      white-space: pre-line;
    }

    @media (max-width: 600px) {
      #lesson-body .dc7-figure {
        padding: 10px;
      }
      #lesson-body .dc7-viewport svg {
        min-width: 650px;
      }
    }
  `;

  if (!document.getElementById(styles.id)) {
    document.head.appendChild(styles);
  }

  const NS = "http://www.w3.org/2000/svg";

  function node(tag, attrs = {}, content) {
    const el = document.createElementNS(NS, tag);

    Object.entries(attrs).forEach(([key, value]) => {
      el.setAttribute(key, String(value));
    });

    if (content !== undefined) {
      el.textContent = content;
    }

    return el;
  }

  function canvas(label, width = 840, height = 300) {
    const s = node("svg", {
      viewBox: `0 0 ${width} ${height}`,
      role: "img",
      "aria-label": label,
      direction: "ltr",
      preserveAspectRatio: "xMidYMid meet"
    });

    s.style.direction = "ltr";
    return s;
  }

  function text(s, x, y, value, cls = "", anchor = "start") {
    s.appendChild(node("text", {
      x, y,
      class: cls,
      "text-anchor": anchor
    }, value));
  }

  function line(s, x1, y1, x2, y2, cls = "dc7-line") {
    s.appendChild(node("line", {
      x1, y1, x2, y2,
      class: cls
    }));
  }

  function path(s, d, cls = "dc7-line") {
    s.appendChild(node("path", {
      d,
      class: cls
    }));
  }

  function rect(s, x, y, w, h, cls = "dc7-panel") {
    s.appendChild(node("rect", {
      x, y,
      width: w,
      height: h,
      rx: 12,
      class: cls
    }));
  }

  function circle(s, x, y, radius, fill) {
    s.appendChild(node("circle", {
      cx: x,
      cy: y,
      r: radius,
      fill
    }));
  }

  function wave(x, centerY, width, amplitude, cycles, phase = 0) {
    const points = [];

    for (let i = 0; i <= 180; i++) {
      const t = i / 180;
      const px = x + t * width;
      const py =
        centerY -
        amplitude * Math.sin(2 * Math.PI * cycles * t + phase);

      points.push(
        `${i === 0 ? "M" : "L"}` +
        `${px.toFixed(2)},${py.toFixed(2)}`
      );
    }

    return points.join(" ");
  }

  /* 1 — Transmission Media Classes */

  function mediaClasses() {
    const s = canvas("Classes of transmission media", 840, 290);

    rect(s, 295, 18, 250, 65);
    text(s, 420, 56, "Transmission Media", "dc7-title", "middle");

    line(s, 420, 83, 420, 121);
    line(s, 220, 121, 620, 121);
    line(s, 220, 121, 220, 144);
    line(s, 620, 121, 620, 144);

    rect(s, 45, 145, 350, 102);
    rect(s, 445, 145, 350, 102);

    text(s, 220, 181, "GUIDED", "dc7-title", "middle");
    text(s, 220, 207, "Copper cables / Fiber", "dc7-muted", "middle");
    text(s, 220, 228, "Physical guiding medium", "dc7-muted", "middle");

    text(s, 620, 181, "UNGUIDED", "dc7-title", "middle");
    text(s, 620, 207, "Radio / Microwave / Infrared", "dc7-muted", "middle");
    text(s, 620, 228, "Electromagnetic waves", "dc7-muted", "middle");

    return s;
  }

  /* 2 — Twisted Pair */

  function twistedPair() {
    const s = canvas("UTP and STP twisted pair cable", 840, 270);

    rect(s, 15, 12, 394, 242);
    rect(s, 431, 12, 394, 242);

    text(s, 212, 43, "UTP", "dc7-title", "middle");
    text(s, 628, 43, "STP", "dc7-title", "middle");

    path(s, wave(57, 125, 310, 27, 4.5), "dc7-line");
    path(s, wave(57, 125, 310, 27, 4.5, Math.PI), "dc7-second");

    rect(s, 473, 76, 310, 98);

    path(s, wave(483, 125, 290, 27, 4.5), "dc7-line");
    path(s, wave(483, 125, 290, 27, 4.5, Math.PI), "dc7-second");

    text(s, 212, 215, "No metallic shield", "dc7-muted", "middle");
    text(s, 628, 215, "Additional metallic shield", "dc7-muted", "middle");

    return s;
  }

  /* 3 — Coaxial Structure */

  function coaxial() {
    const s = canvas("Coaxial cable cross section", 840, 300);

    text(s, 220, 35, "Coaxial Cross-section", "dc7-title", "middle");

    circle(s, 225, 158, 107, "#8c79b1");
    circle(s, 225, 158, 89, "#d6a45a");
    circle(s, 225, 158, 66, "#31384f");
    circle(s, 225, 158, 24, "#df916e");

    const parts = [
      ["Outer Jacket", "#8c79b1", 67],
      ["Metallic Shield", "#d6a45a", 122],
      ["Insulator", "#31384f", 177],
      ["Central Conductor", "#df916e", 232]
    ];

    parts.forEach(([label, color, y]) => {
      circle(s, 473, y - 5, 10, color);
      text(s, 496, y, label, "dc7-title");
    });

    text(
      s,
      225,
      289,
      "Inside → Outside: Core / Insulator / Shield / Jacket",
      "dc7-muted",
      "middle"
    );

    return s;
  }

  /* 4 — Fiber Propagation Modes */

  function fiberModes() {
    const s = canvas("Optical fiber propagation modes", 840, 345);

    const rows = [
      [55, "Step Index", "Multimode"],
      [150, "Graded Index", "Multimode"],
      [245, "Single Mode", "One mode"]
    ];

    rows.forEach(([y, title, subtitle]) => {
      text(s, 30, y + 18, title, "dc7-title");
      text(s, 30, y + 39, subtitle, "dc7-muted");
      rect(s, 255, y - 10, 540, 67);
    });

    path(
      s,
      "M275 86 L365 51 L455 110 L545 51 L635 110 L775 86",
      "dc7-line"
    );

    path(
      s,
      "M275 181 Q340 143 405 181 T535 181 T665 181 T775 181",
      "dc7-second"
    );

    line(s, 275, 278, 775, 278, "dc7-line");

    text(
      s,
      525,
      337,
      "Different optical paths affect modal dispersion",
      "dc7-muted",
      "middle"
    );

    return s;
  }

  /* 5 — Wireless Propagation Methods */

  function propagation() {
    const s = canvas("Ground, Sky and Line of Sight propagation", 900, 320);

    const panels = [
      [15, "GROUND"],
      [315, "SKY"],
      [615, "LINE OF SIGHT"]
    ];

    panels.forEach(([x, title]) => {
      rect(s, x, 14, 270, 280);

      text(s, x + 135, 47, title, "dc7-title", "middle");

      line(s, x + 20, 232, x + 250, 232, "dc7-second");

      line(s, x + 36, 232, x + 36, 181);
      line(s, x + 230, 232, x + 230, 181);

      circle(s, x + 36, 181, 5, "#ab8df4");
      circle(s, x + 230, 181, 5, "#42a7bd");

      text(s, x + 36, 258, "TX", "dc7-muted", "middle");
      text(s, x + 230, 258, "RX", "dc7-muted", "middle");
    });

    path(
      s,
      "M51 181 Q125 252 245 181",
      "dc7-line"
    );

    path(
      s,
      "M351 181 Q450 44 545 181",
      "dc7-line"
    );

    line(s, 651, 181, 845, 181);

    line(s, 350, 83, 550, 83, "dc7-guide");

    text(s, 450, 74, "Ionosphere", "dc7-muted", "middle");
    text(s, 150, 285, "Earth surface", "dc7-muted", "middle");
    text(s, 750, 285, "Direct path", "dc7-muted", "middle");

    return s;
  }

  /* 6 — Radio, Microwave and Infrared */

  function wirelessWaves() {
    const s = canvas("Radio, Microwave and Infrared transmission", 900, 305);

    const columns = [
      [15, "RADIO WAVES"],
      [315, "MICROWAVES"],
      [615, "INFRARED"]
    ];

    columns.forEach(([x, label]) => {
      rect(s, x, 12, 270, 280);
      text(s, x + 135, 42, label, "dc7-title", "middle");
    });

    circle(s, 110, 157, 7, "#ab8df4");

    [27, 52, 79].forEach(radius => {
      s.appendChild(node("circle", {
        cx: 110,
        cy: 157,
        r: radius,
        fill: "none",
        stroke: "#42a7bd",
        "stroke-width": 2
      }));
    });

    text(s, 150, 255, "Omnidirectional", "dc7-muted", "middle");

    circle(s, 362, 156, 8, "#ab8df4");

    s.appendChild(node("polygon", {
      points: "370,156 532,99 532,213",
      fill: "#42a7bd",
      opacity: 0.18
    }));

    line(s, 370, 156, 532, 156);
    line(s, 370, 156, 532, 99, "dc7-second");
    line(s, 370, 156, 532, 213, "dc7-second");

    text(s, 450, 255, "Directional / LOS", "dc7-muted", "middle");

    circle(s, 663, 156, 8, "#ab8df4");

    s.appendChild(node("polygon", {
      points: "673,156 785,123 785,189",
      fill: "#df916e",
      opacity: 0.3
    }));

    line(s, 787, 93, 787, 220, "dc7-line");

    text(s, 750, 255, "Short range", "dc7-muted", "middle");
    text(s, 800, 87, "Wall", "dc7-muted", "middle");

    return s;
  }

  /* Diagram Registry */

  const diagrams = {
    "media-classes": [
      "Transmission Media Categories",
      "الفرق الأساسي: هل فيه وسط مادي بيحدد مسار الإشارة ولا الإشارة بتنتقل عبر Free Space؟",
      mediaClasses
    ],
    "twisted-pair": [
      "UTP vs STP",
      "اللف بيقلل التداخل، وSTP بتضيف Shielding معدني. الرسم تخطيطي.",
      twistedPair
    ],
    "coaxial": [
      "Coaxial Cable Structure",
      "طبقات الكابل من الداخل للخارج. الألوان للتوضيح وليست ألوانًا قياسية للكابلات.",
      coaxial
    ],
    "fiber-modes": [
      "Optical Fiber Propagation Modes",
      "Step Index: مسارات مختلفة. Graded Index: انحناءات أقل تشتتًا. Single Mode: نمط واحد.",
      fiberModes
    ],
    "propagation": [
      "Wireless Propagation Methods",
      "Ground بالقرب من الأرض؛ Sky عبر الـIonosphere؛ Line of Sight مسار مباشر بين الهوائيات.",
      propagation
    ],
    "wireless-waves": [
      "Radio vs Microwave vs Infrared",
      "الرسم مقارنة مفاهيمية لاتجاه الانتشار، مش رسمًا دقيقًا لجميع خصائص الموجات.",
      wirelessWaves
    ]
  };

  function createFigure(id) {
    const entry = diagrams[id];
    if (!entry) return null;

    const [title, caption, draw] = entry;

    const section = document.createElement("section");
    section.className = "lesson-section dc7-figure";

    const heading = document.createElement("h3");
    heading.textContent = title;

    const viewport = document.createElement("div");
    viewport.className = "dc7-viewport";
    viewport.dir = "ltr";
    viewport.appendChild(draw());

    const description = document.createElement("p");
    description.className = "dc7-caption";
    description.textContent = caption;

    section.append(heading, viewport, description);

    return section;
  }

  function mount() {
    if (root.hidden) return false;

    const codeBlocks = [
      ...body.querySelectorAll("pre.code-block code, pre code")
    ];

    let mounted = 0;

    for (const code of codeBlocks) {
      const match = /^\[DC7-DIAGRAM:([a-z-]+)\]$/
        .exec(code.textContent.trim());

      if (!match) continue;

      const section = code.closest(".lesson-section");
      const figure = createFigure(match[1]);

      if (section && figure) {
        section.replaceWith(figure);
        mounted++;
      }
    }

    return mounted > 0;
  }

  if (!mount()) {
    const observer = new MutationObserver(() => {
      if (mount()) observer.disconnect();
    });

    observer.observe(body, {
      childList: true,
      subtree: true
    });

    observer.observe(root, {
      attributes: true,
      attributeFilter: ["hidden"]
    });
  }
})();
