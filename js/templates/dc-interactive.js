// CH4_ARCHIVED_AS_COMMENTS
// Chapter 4 legacy code is preserved below.
// Remove the leading // when revisiting Chapter 4.
// LEC 2 code after this section remains active.
// 
// /* TechAtlas — Chapter 4 Interactive Diagrams */
// /* SVG + JavaScript, no external images or CSS files */
// 
// (() => {
//   "use strict";
// 
//   const params = new URLSearchParams(location.search);
// 
//   if (
//     document.body.dataset.page !== "lesson" ||
//     params.get("course") !== "data-communication"
//   ) {
//     return;
//   }
// 
//   const map4b5b = {
//     "0000": "11110",
//     "0001": "01001",
//     "0010": "10100",
//     "0011": "10101",
//     "0100": "01010",
//     "0101": "01011",
//     "0110": "01110",
//     "0111": "01111",
//     "1000": "10010",
//     "1001": "10011",
//     "1010": "10110",
//     "1011": "10111",
//     "1100": "11010",
//     "1101": "11011",
//     "1110": "11100",
//     "1111": "11101"
//   };
// 
//   const schemes = {
//     "nrz-l": [
//       "Polar NRZ-L",
//       "1 = +V, 0 = −V"
//     ],
//     "unipolar": [
//       "Unipolar NRZ",
//       "1 = +V, 0 = 0V"
//     ],
//     "nrz-i": [
//       "Polar NRZ-I",
//       "1 flips the level; 0 keeps it. Initial level = −V"
//     ],
//     "rz": [
//       "Polar RZ",
//       "1: +V → 0V; 0: −V → 0V"
//     ],
//     "manchester": [
//       "Manchester",
//       "1: −V → +V; 0: +V → −V"
//     ],
//     "differential": [
//       "Differential Manchester",
//       "0 flips at start; 1 does not. Always flips at middle"
//     ],
//     "ami": [
//       "Bipolar AMI",
//       "1 = alternating +V/−V pulses; 0 = 0V"
//     ],
//     "pseudo": [
//       "Pseudoternary",
//       "0 = alternating +V/−V pulses; 1 = 0V"
//     ]
//   };
// 
//   const styles = `
//     .dc-sim {
//       border: 1px solid var(--border, #d6d5e2);
//       border-radius: 16px;
//       padding: 16px;
//       margin: 20px 0;
//       background: var(--surface, #fff);
//       color: var(--text, #1c1b26);
//       direction: rtl;
//     }
// 
//     .dc-sim h3 {
//       margin: 0 0 10px;
//       font-size: 1.05rem;
//     }
// 
//     .dc-sim .dc-controls {
//       display: flex;
//       flex-wrap: wrap;
//       align-items: end;
//       gap: 12px;
//       margin-bottom: 12px;
//     }
// 
//     .dc-sim label {
//       display: flex;
//       flex-direction: column;
//       gap: 6px;
//       font-size: .88rem;
//       font-weight: 600;
//     }
// 
//     .dc-sim input,
//     .dc-sim select {
//       border: 1px solid var(--border, #aaa);
//       border-radius: 9px;
//       background: var(--surface, #fff);
//       color: var(--text, #222);
//       padding: 9px 11px;
//       font: inherit;
//       min-height: 40px;
//     }
// 
//     .dc-sim input[type=text] {
//       direction: ltr;
//       letter-spacing: .14em;
//       width: min(290px, 90%);
//     }
// 
//     .dc-sim input[type=range] {
//       width: 200px;
//       min-height: 25px;
//     }
// 
//     .dc-sim .dc-svg-wrap {
//       overflow-x: auto;
//       border-radius: 12px;
//       background: var(--surface-secondary, #f6f3fd);
//       border: 1px solid var(--border, #ddd);
//     }
// 
//     .dc-sim svg {
//       display: block;
//       min-width: 490px;
//       width: 100%;
//       height: auto;
//       max-height: 300px;
//       color: var(--text, #222);
//     }
// 
//     .dc-sim .dc-axis {
//       stroke: currentColor;
//       opacity: .20;
//       stroke-dasharray: 4 5;
//     }
// 
//     .dc-sim .dc-grid {
//       stroke: currentColor;
//       opacity: .11;
//     }
// 
//     .dc-sim .dc-wave {
//       stroke: #8056d9;
//       stroke-width: 3.7;
//       stroke-linejoin: round;
//       fill: none;
//     }
// 
//     .dc-sim .dc-analog {
//       stroke: #8056d9;
//       stroke-width: 3;
//       fill: none;
//     }
// 
//     .dc-sim .dc-quant {
//       stroke: #d06635;
//       stroke-width: 2.8;
//       fill: none;
//     }
// 
//     .dc-sim .dc-dot {
//       fill: #8056d9;
//       stroke: var(--surface, #fff);
//       stroke-width: 1.7;
//     }
// 
//     .dc-sim .dc-text {
//       font: 13px sans-serif;
//       fill: currentColor;
//     }
// 
//     .dc-sim .dc-bits {
//       display: flex;
//       flex-wrap: wrap;
//       gap: 6px;
//       direction: ltr;
//       margin: 8px 0;
//     }
// 
//     .dc-sim .dc-bit {
//       border: 1px solid var(--border, #ccc);
//       color: var(--text, #222);
//       border-radius: 8px;
//       padding: 7px 11px;
//       background: var(--surface-secondary, #f4f1fb);
//       cursor: pointer;
//       font: 700 15px monospace;
//     }
// 
//     .dc-sim .dc-bit:focus-visible,
//     .dc-sim input:focus-visible,
//     .dc-sim select:focus-visible {
//       outline: 3px solid #8056d9;
//       outline-offset: 2px;
//     }
// 
//     .dc-sim .dc-hint {
//       font-size: .86rem;
//       line-height: 1.7;
//       margin: 10px 0 0;
//       color: var(--text-secondary, var(--text, #333));
//     }
// 
//     .dc-sim .dc-output {
//       font: 700 1rem monospace;
//       direction: ltr;
//       text-align: left;
//       overflow-wrap: anywhere;
//       padding: 14px;
//       border-radius: 9px;
//       background: var(--surface-secondary, #f6f3fd);
//     }
// 
//     @media (max-width: 580px) {
//       .dc-sim {
//         padding: 11px;
//       }
// 
//       .dc-sim svg {
//         min-width: 490px;
//       }
// 
//       .dc-sim .dc-controls {
//         align-items: stretch;
//       }
//     }
//   `;
// 
//   const style = document.createElement("style");
//   style.id = "dc-interactive-css";
//   style.textContent = styles;
//   document.head.appendChild(style);
// 
//   function el(tag, className = "", text = "") {
//     const node = document.createElement(tag);
// 
//     if (className) {
//       node.className = className;
//     }
// 
//     if (text) {
//       node.textContent = text;
//     }
// 
//     return node;
//   }
// 
//   const SVG_NS = "http://www.w3.org/2000/svg";
// 
//   function svgEl(tag, props = {}) {
//     const node = document.createElementNS(SVG_NS, tag);
// 
//     for (const [key, value] of Object.entries(props)) {
//       node.setAttribute(key, String(value));
//     }
// 
//     return node;
//   }
// 
//   function svgText(svg, x, y, value, anchor = "middle") {
//     const node = svgEl("text", {
//       x,
//       y,
//       "text-anchor": anchor,
//       class: "dc-text"
//     });
// 
//     node.textContent = value;
//     svg.appendChild(node);
//   }
// 
//   function createShell(title) {
//     const section = el("section", "dc-sim");
//     section.appendChild(el("h3", "", title));
//     return section;
//   }
// 
//   function createControl(labelText, tag = "input", props = {}) {
//     const label = el("label");
//     label.appendChild(el("span", "", labelText));
// 
//     const input = el(tag);
// 
//     for (const [key, value] of Object.entries(props)) {
//       input[key] = value;
//     }
// 
//     label.appendChild(input);
// 
//     return { label, input };
//   }
// 
//   function getWaveLevels(bits, scheme) {
//     const result = [];
// 
//     let level = -1;
//     let pulse = -1;
// 
//     for (const bit of bits) {
//       switch (scheme) {
//         case "unipolar":
//           result.push(
//             bit === "1" ? 1 : 0,
//             bit === "1" ? 1 : 0
//           );
//           break;
// 
//         case "nrz-l":
//           // Dr's convention:
//           // 1 = positive, 0 = negative
//           result.push(
//             bit === "1" ? 1 : -1,
//             bit === "1" ? 1 : -1
//           );
//           break;
// 
//         case "nrz-i":
//           if (bit === "1") {
//             level = -level;
//           }
// 
//           result.push(level, level);
//           break;
// 
//         case "rz":
//           result.push(
//             bit === "1" ? 1 : -1,
//             0
//           );
//           break;
// 
//         case "manchester":
//           result.push(
//             bit === "1" ? -1 : 1,
//             bit === "1" ? 1 : -1
//           );
//           break;
// 
//         case "differential":
//           if (bit === "0") {
//             level = -level;
//           }
// 
//           result.push(level, -level);
//           level = -level;
//           break;
// 
//         case "ami":
//           if (bit === "1") {
//             pulse = -pulse;
//             result.push(pulse, pulse);
//           } else {
//             result.push(0, 0);
//           }
//           break;
// 
//         case "pseudo":
//           if (bit === "0") {
//             pulse = -pulse;
//             result.push(pulse, pulse);
//           } else {
//             result.push(0, 0);
//           }
//           break;
//       }
//     }
// 
//     return result;
//   }
// 
//   function createWaveGraph(bits, levels) {
//     const halfWidth = 27;
//     const xStart = 58;
//     const xEnd = xStart + levels.length * halfWidth;
//     const width = xEnd + 26;
// 
//     const svg = svgEl("svg", {
//       viewBox: `0 0 ${width} 178`,
//       role: "img",
//       "aria-label": "Voltage waveform for the selected bits"
//     });
// 
//     const axes = [
//       ["+V", 56],
//       ["0V", 99],
//       ["−V", 142]
//     ];
// 
//     for (const [label, y] of axes) {
//       svg.appendChild(svgEl("line", {
//         x1: xStart,
//         y1: y,
//         x2: xEnd,
//         y2: y,
//         class: "dc-axis"
//       }));
// 
//       svgText(svg, 26, y + 4, label);
//     }
// 
//     for (let i = 0; i <= bits.length; i++) {
//       const x = xStart + 2 * i * halfWidth;
// 
//       svg.appendChild(svgEl("line", {
//         x1: x,
//         y1: 27,
//         x2: x,
//         y2: 156,
//         class: "dc-grid"
//       }));
//     }
// 
//     for (let i = 0; i < bits.length; i++) {
//       svgText(
//         svg,
//         xStart + (2 * i + 1) * halfWidth,
//         19,
//         bits[i]
//       );
//     }
// 
//     const toY = (value) => 99 - 43 * value;
// 
//     if (levels.length) {
//       let d = `M ${xStart} ${toY(levels[0])}`;
// 
//       for (let i = 0; i < levels.length; i++) {
//         const x = xStart + (i + 1) * halfWidth;
// 
//         d += ` H ${x}`;
// 
//         if (
//           i + 1 < levels.length &&
//           levels[i + 1] !== levels[i]
//         ) {
//           d += ` V ${toY(levels[i + 1])}`;
//         }
//       }
// 
//       svg.appendChild(svgEl("path", {
//         d,
//         class: "dc-wave"
//       }));
//     }
// 
//     return svg;
//   }
// 
//   function lineCodingSimulator() {
//     const section = createShell("Interactive Line Coding");
//     const controls = el("div", "dc-controls");
// 
//     const bits = createControl("Bits (0 / 1)", "input", {
//       type: "text",
//       value: "10110010",
//       maxLength: 20,
//       spellcheck: false
//     });
// 
//     const scheme = createControl("Line Coding", "select");
// 
//     for (const [id, [name]] of Object.entries(schemes)) {
//       const option = el("option", "", name);
//       option.value = id;
//       scheme.input.appendChild(option);
//     }
// 
//     controls.append(bits.label, scheme.label);
// 
//     const buttons = el("div", "dc-bits");
//     const graph = el("div", "dc-svg-wrap");
//     const hint = el("p", "dc-hint");
// 
//     section.append(controls, buttons, graph, hint);
// 
//     function redraw() {
//       const value = bits.input.value
//         .replace(/[^01]/g, "")
//         .slice(0, 20);
// 
//       bits.input.value = value;
// 
//       buttons.replaceChildren();
//       graph.replaceChildren();
// 
//       [...value].forEach((digit, index) => {
//         const button = el("button", "dc-bit", digit);
// 
//         button.type = "button";
//         button.title = `Flip bit ${index + 1}`;
// 
//         button.setAttribute(
//           "aria-label",
//           `Bit ${index + 1}: ${digit}. Click to toggle`
//         );
// 
//         button.addEventListener("click", () => {
//           const array = [...bits.input.value];
// 
//           array[index] = array[index] === "1" ? "0" : "1";
// 
//           bits.input.value = array.join("");
//           redraw();
//         });
// 
//         buttons.appendChild(button);
//       });
// 
//       if (value) {
//         const levels = getWaveLevels(
//           value,
//           scheme.input.value
//         );
// 
//         graph.appendChild(
//           createWaveGraph(value, levels)
//         );
// 
//         hint.textContent =
//           schemes[scheme.input.value][1] +
//           ". اضغطي على أي Bit فوق لتغييرها، والرسمة هتتحدث فورًا.";
//       } else {
//         hint.textContent =
//           "اكتبي Bits من 0 و1 عشان يظهر الرسم.";
//       }
//     }
// 
//     bits.input.addEventListener("input", redraw);
//     scheme.input.addEventListener("change", redraw);
// 
//     redraw();
// 
//     return section;
//   }
// 
//   function blockCodingSimulator() {
//     const section = createShell("Interactive 4B/5B Encoder");
// 
//     const controls = el("div", "dc-controls");
// 
//     const bits = createControl("4-bit Input", "input", {
//       type: "text",
//       value: "1010",
//       maxLength: 4,
//       spellcheck: false
//     });
// 
//     controls.appendChild(bits.label);
// 
//     const output = el("div", "dc-output");
//     const hint = el("p", "dc-hint");
// 
//     section.append(controls, output, hint);
// 
//     function redraw() {
//       const value = bits.input.value
//         .replace(/[^01]/g, "")
//         .slice(0, 4);
// 
//       bits.input.value = value;
// 
//       output.textContent =
//         value.length === 4
//           ? `${value} → ${map4b5b[value]}`
//           : "Enter exactly 4 bits";
// 
//       hint.textContent =
//         "كل 4 Data Bits تتحول إلى 5 Bits، وبعدها تُستخدم Line Coding لنقلها.";
//     }
// 
//     bits.input.addEventListener("input", redraw);
// 
//     redraw();
// 
//     return section;
//   }
// 
//   function b8zsSimulator() {
//     const section = createShell("Interactive B8ZS / AMI");
// 
//     const controls = el("div", "dc-controls");
// 
//     const bits = createControl("Bits", "input", {
//       type: "text",
//       value: "1000000001",
//       maxLength: 20,
//       spellcheck: false
//     });
// 
//     controls.appendChild(bits.label);
// 
//     const graph = el("div", "dc-svg-wrap");
//     const hint = el("p", "dc-hint");
// 
//     section.append(controls, graph, hint);
// 
//     function redraw() {
//       const value = bits.input.value
//         .replace(/[^01]/g, "")
//         .slice(0, 20);
// 
//       bits.input.value = value;
// 
//       const levels = [];
//       const marked = [];
// 
//       let previousPulse = -1;
//       let substitutions = 0;
// 
//       for (let i = 0; i < value.length;) {
//         if (value.slice(i, i + 8) === "00000000") {
//           // B8ZS = 000VB0VB
//           // The first V has the same polarity
//           // as the preceding non-zero AMI pulse.
// 
//           const pattern = [
//             0,
//             0,
//             0,
//             previousPulse,
//             -previousPulse,
//             0,
//             -previousPulse,
//             previousPulse
//           ];
// 
//           for (let j = 0; j < 8; j++) {
//             levels.push(pattern[j], pattern[j]);
// 
//             const label =
//               j === 3 || j === 6
//                 ? "V"
//                 : j === 4 || j === 7
//                   ? "B"
//                   : "";
// 
//             marked.push([i + j, label]);
//           }
// 
//           substitutions++;
//           i += 8;
//         } else {
//           if (value[i] === "1") {
//             previousPulse = -previousPulse;
//           }
// 
//           const level =
//             value[i] === "1" ? previousPulse : 0;
// 
//           levels.push(level, level);
//           i++;
//         }
//       }
// 
//       graph.replaceChildren();
// 
//       if (value) {
//         const svg = createWaveGraph(value, levels);
// 
//         for (const [index, label] of marked) {
//           if (!label) continue;
// 
//           const x = 58 + (2 * index + 1) * 27;
// 
//           svgText(svg, x, 168, label);
//         }
// 
//         graph.appendChild(svg);
//       }
// 
//       hint.textContent =
//         `8-zero substitutions: ${substitutions}. ` +
//         "V = intentional AMI violation; B = normal bipolar pulse. " +
//         "مستوى النبضة السابقة بيحدد اتجاه النبضات.";
//     }
// 
//     bits.input.addEventListener("input", redraw);
// 
//     redraw();
// 
//     return section;
//   }
// 
//   function pcmSimulator() {
//     const section = createShell(
//       "Interactive PCM: Sampling & Quantization"
//     );
// 
//     const controls = el("div", "dc-controls");
// 
//     const samples = createControl(
//       "Samples / cycle",
//       "input",
//       {
//         type: "range",
//         min: "2",
//         max: "20",
//         step: "1",
//         value: "8"
//       }
//     );
// 
//     const levels = createControl(
//       "Quantization Levels",
//       "select"
//     );
// 
//     for (const value of [4, 8, 16]) {
//       const option = el("option", "", String(value));
//       option.value = String(value);
//       levels.input.appendChild(option);
//     }
// 
//     levels.input.value = "8";
// 
//     controls.append(samples.label, levels.label);
// 
//     const graph = el("div", "dc-svg-wrap");
//     const hint = el("p", "dc-hint");
// 
//     section.append(controls, graph, hint);
// 
//     function redraw() {
//       const count = Number(samples.input.value);
//       const L = Number(levels.input.value);
//       const width = 680;
// 
//       const toX = (t) => 45 + t * 600;
//       const toY = (value) => 115 - value * 76;
// 
//       const svg = svgEl("svg", {
//         viewBox: `0 0 ${width} 235`,
//         role: "img",
//         "aria-label":
//           "Analog sine wave with editable sampling and quantization"
//       });
// 
//       svg.appendChild(svgEl("line", {
//         x1: 45,
//         y1: 115,
//         x2: 645,
//         y2: 115,
//         class: "dc-axis"
//       }));
// 
//       let analogPath = "";
// 
//       for (let i = 0; i <= 260; i++) {
//         const t = i / 260;
//         const amplitude = Math.sin(2 * Math.PI * t);
// 
//         analogPath +=
//           `${i ? "L" : "M"}` +
//           `${toX(t).toFixed(1)} ` +
//           `${toY(amplitude).toFixed(1)} `;
//       }
// 
//       svg.appendChild(svgEl("path", {
//         d: analogPath,
//         class: "dc-analog"
//       }));
// 
//       let quantizedPath = "";
//       const codes = [];
// 
//       for (let i = 0; i < count; i++) {
//         const t = i / count;
//         const amplitude = Math.sin(2 * Math.PI * t);
// 
//         const index = Math.min(
//           L - 1,
//           Math.max(
//             0,
//             Math.floor((amplitude + 1) * L / 2)
//           )
//         );
// 
//         const quantized = -1 + (index + 0.5) * 2 / L;
// 
//         const x0 = toX(t);
//         const x1 = toX((i + 1) / count);
//         const y = toY(quantized).toFixed(1);
// 
//         quantizedPath +=
//           `${i ? "L" : "M"}` +
//           `${x0.toFixed(1)} ${y} ` +
//           `L${x1.toFixed(1)} ${y} `;
// 
//         svg.appendChild(svgEl("circle", {
//           cx: x0,
//           cy: toY(amplitude),
//           r: 4.8,
//           class: "dc-dot"
//         }));
// 
//         codes.push(
//           index
//             .toString(2)
//             .padStart(Math.log2(L), "0")
//         );
//       }
// 
//       svg.appendChild(svgEl("path", {
//         d: quantizedPath,
//         class: "dc-quant"
//       }));
// 
//       svgText(svg, 345, 220, "One signal cycle →");
// 
//       graph.replaceChildren(svg);
// 
//       hint.textContent =
//         `${count} Samples / cycle × ` +
//         `${Math.log2(L)} bits / sample = ` +
//         `${count * Math.log2(L)} bits. ` +
//         `Binary codes: ${codes.join(" ")}. ` +
//         "النقاط = Samples؛ الخط البرتقالي = Quantization.";
//     }
// 
//     samples.input.addEventListener("input", redraw);
//     levels.input.addEventListener("change", redraw);
// 
//     redraw();
// 
//     return section;
//   }
// 
// 
// /* =========================================
//    Chapter 1 — Static SVG Diagrams
//    ========================================= */
// 
// function makeDiagram(title, width, height, aria) {
//   const section = createShell(title);
//   section.classList.add("dc-diagram");
// 
//   const wrap = el("div", "dc-svg-wrap");
// 
//   const svg = svgEl("svg", {
//     viewBox: `0 0 ${width} ${height}`,
//     role: "img",
//     "aria-label": aria || title
//   });
// 
//   wrap.appendChild(svg);
//   section.appendChild(wrap);
// 
//   return { section, svg };
// }
// 
// function diagramText(svg, x, y, value, options = {}) {
//   const node = svgEl("text", {
//     x,
//     y,
//     "text-anchor": options.anchor || "middle",
//     "dominant-baseline": "middle",
//     "font-size": options.size || 13,
//     "font-weight": options.weight || 500,
//     fill: options.fill || "currentColor"
//   });
// 
//   node.textContent = value;
//   svg.appendChild(node);
// 
//   return node;
// }
// 
// function diagramBox(svg, x, y, w, h, title, subtitle = "") {
//   svg.appendChild(svgEl("rect", {
//     x, y,
//     width: w,
//     height: h,
//     rx: 11,
//     fill: "var(--surface, #fff)",
//     stroke: "var(--border, #aaa)",
//     "stroke-width": 1.5
//   }));
// 
//   if (subtitle) {
//     diagramText(svg, x + w / 2, y + h / 2 - 9, title, {
//       size: 14,
//       weight: 700
//     });
// 
//     diagramText(svg, x + w / 2, y + h / 2 + 13, subtitle, {
//       size: 11
//     });
//   } else {
//     diagramText(svg, x + w / 2, y + h / 2, title, {
//       size: 14,
//       weight: 700
//     });
//   }
// }
// 
// function diagramLine(svg, x1, y1, x2, y2, options = {}) {
//   const props = {
//     x1, y1, x2, y2,
//     stroke: options.stroke || "var(--text-secondary, #888)",
//     "stroke-width": options.width || 2
//   };
// 
//   if (options.dash) {
//     props["stroke-dasharray"] = "5 5";
//   }
// 
//   svg.appendChild(svgEl("line", props));
// }
// 
// function diagramArrow(svg, x1, y1, x2, y2, options = {}) {
//   const dx = x2 - x1;
//   const dy = y2 - y1;
//   const length = Math.hypot(dx, dy);
// 
//   if (!length) return;
// 
//   const ux = dx / length;
//   const uy = dy / length;
//   const size = options.size || 9;
//   const color = options.color || "#8056d9";
// 
//   const bx = x2 - ux * size;
//   const by = y2 - uy * size;
// 
//   diagramLine(svg, x1, y1, bx, by, {
//     stroke: color,
//     width: options.width || 2.5
//   });
// 
//   const px = -uy;
//   const py = ux;
// 
//   svg.appendChild(svgEl("polygon", {
//     points:
//       `${x2},${y2} ` +
//       `${bx + px * size * .6},${by + py * size * .6} ` +
//       `${bx - px * size * .6},${by - py * size * .6}`,
//     fill: color
//   }));
// }
// 
// function diagramNode(svg, x, y, label, caption = "") {
//   svg.appendChild(svgEl("circle", {
//     cx: x,
//     cy: y,
//     r: 17,
//     fill: "#8056d9"
//   }));
// 
//   diagramText(svg, x, y, label, {
//     size: 11,
//     weight: 700,
//     fill: "#fff"
//   });
// 
//   if (caption) {
//     diagramText(svg, x, y + 28, caption, {
//       size: 11
//     });
//   }
// }
// 
// function diagramPanel(svg, x, y, w, h, title) {
//   svg.appendChild(svgEl("rect", {
//     x, y,
//     width: w,
//     height: h,
//     rx: 13,
//     fill: "var(--surface-secondary, #f6f3fd)",
//     stroke: "var(--border, #ddd)"
//   }));
// 
//   diagramText(svg, x + w / 2, y + 23, title, {
//     size: 15,
//     weight: 700
//   });
// }
// 
// 
// /* =========================================
//    1. Data Communication Model
//    ========================================= */
// 
// function communicationDiagram() {
//   const { section, svg } = makeDiagram(
//     "Data Communication Model",
//     820,
//     245
//   );
// 
//   diagramBox(svg, 25, 95, 150, 75,
//     "Sender", "Source device");
// 
//   diagramBox(svg, 645, 95, 150, 75,
//     "Receiver", "Destination device");
// 
//   diagramBox(svg, 310, 95, 200, 75,
//     "Message", "Content to be sent");
// 
//   diagramBox(svg, 310, 18, 200, 44,
//     "Protocol: shared rules");
// 
//   diagramLine(svg, 355, 62, 100, 95, { dash: true });
//   diagramLine(svg, 465, 62, 720, 95, { dash: true });
// 
//   diagramArrow(svg, 175, 132, 310, 132);
//   diagramArrow(svg, 510, 132, 645, 132);
// 
//   diagramText(svg, 242, 110, "Signal", {
//     size: 11
//   });
// 
//   diagramText(svg, 575, 110, "Signal", {
//     size: 11
//   });
// 
//   diagramBox(svg, 220, 190, 380, 38,
//     "Transmission Medium — Wired / Wireless");
// 
//   return section;
// }
// 
// 
// /* =========================================
//    2. Data Flow Modes
//    ========================================= */
// 
// function dataFlowDiagram() {
//   const { section, svg } = makeDiagram(
//     "Simplex, Half-Duplex & Full-Duplex",
//     780,
//     235
//   );
// 
//   const panels = [
//     { x: 10, title: "Simplex" },
//     { x: 270, title: "Half-Duplex" },
//     { x: 530, title: "Full-Duplex" }
//   ];
// 
//   panels.forEach(({ x, title }) => {
//     diagramPanel(svg, x, 12, 240, 210, title);
// 
//     diagramBox(svg, x + 20, 75, 65, 40, "A");
//     diagramBox(svg, x + 155, 75, 65, 40, "B");
//   });
// 
//   // Simplex
//   diagramArrow(svg, 95, 135, 165, 135);
// 
//   diagramText(svg, 130, 175, "One direction only");
// 
//   // Half Duplex
//   diagramArrow(svg, 355, 135, 425, 135);
//   diagramArrow(svg, 425, 165, 355, 165);
// 
//   diagramText(svg, 390, 195, "One direction at a time", {
//     size: 11
//   });
// 
//   // Full Duplex
//   diagramArrow(svg, 615, 135, 685, 135);
//   diagramArrow(svg, 685, 165, 615, 165);
// 
//   diagramText(svg, 650, 195, "Both directions together", {
//     size: 11
//   });
// 
//   return section;
// }
// 
// 
// /* =========================================
//    3. Network, Nodes & Links
//    ========================================= */
// 
// function networkDiagram() {
//   const { section, svg } = makeDiagram(
//     "Network: Nodes & Links",
//     800,
//     245
//   );
// 
//   // Connections first
//   diagramLine(svg, 170, 70, 325, 115);
//   diagramLine(svg, 170, 180, 325, 140);
//   diagramLine(svg, 475, 115, 630, 70);
//   diagramLine(svg, 475, 140, 630, 180);
// 
//   // Devices
//   diagramBox(svg, 35, 42, 135, 55, "PC A", "Node");
//   diagramBox(svg, 35, 152, 135, 55, "PC B", "Node");
// 
//   diagramBox(svg, 325, 90, 150, 75,
//     "Switch", "Network node");
// 
//   diagramBox(svg, 630, 42, 135, 55, "Printer", "Node");
//   diagramBox(svg, 630, 152, 135, 55, "Laptop", "Node");
// 
//   diagramText(svg, 400, 220,
//     "Nodes = connected devices     |     Links = connections", {
//       size: 12
//     }
//   );
// 
//   return section;
// }
// 
// 
// /* =========================================
//    4. Point-to-Point & Multipoint
//    ========================================= */
// 
// function connectionsDiagram() {
//   const { section, svg } = makeDiagram(
//     "Point-to-Point vs Multipoint",
//     800,
//     230
//   );
// 
//   diagramPanel(svg, 12, 12, 375, 205, "Point-to-Point");
//   diagramPanel(svg, 412, 12, 375, 205, "Multipoint");
// 
//   // Point-to-Point
//   diagramBox(svg, 50, 90, 95, 55, "Node A");
//   diagramBox(svg, 250, 90, 95, 55, "Node B");
// 
//   diagramLine(svg, 145, 117, 250, 117, {
//     stroke: "#8056d9",
//     width: 3
//   });
// 
//   diagramText(svg, 197, 83, "Dedicated Link", {
//     size: 11
//   });
// 
//   // Multipoint
//   diagramLine(svg, 465, 145, 745, 145, {
//     stroke: "#8056d9",
//     width: 4
//   });
// 
//   [485, 580, 675, 735].forEach((x, i) => {
//     diagramLine(svg, x, 100, x, 145);
//     diagramNode(svg, x, 82, String.fromCharCode(65 + i));
//   });
// 
//   diagramText(svg, 605, 177, "Shared Medium", {
//     size: 12,
//     weight: 700
//   });
// 
//   return section;
// }
// 
// 
// /* =========================================
//    5. Network Topologies
//    ========================================= */
// 
// function topologiesDiagram() {
//   const { section, svg } = makeDiagram(
//     "Network Topologies",
//     850,
//     410
//   );
// 
//   const cards = [
//     { x: 10, y: 10, title: "Mesh" },
//     { x: 295, y: 10, title: "Star" },
//     { x: 580, y: 10, title: "Bus" },
//     { x: 150, y: 215, title: "Ring" },
//     { x: 435, y: 215, title: "Hybrid" }
//   ];
// 
//   cards.forEach(p =>
//     diagramPanel(svg, p.x, p.y, 260, 180, p.title)
//   );
// 
//   // Mesh: every pair is connected
//   {
//     const x = 10, y = 10;
// 
//     const points = [
//       [x + 75, y + 82],
//       [x + 185, y + 82],
//       [x + 75, y + 145],
//       [x + 185, y + 145]
//     ];
// 
//     for (let i = 0; i < points.length; i++) {
//       for (let j = i + 1; j < points.length; j++) {
//         diagramLine(
//           svg,
//           points[i][0], points[i][1],
//           points[j][0], points[j][1]
//         );
//       }
//     }
// 
//     points.forEach((p, i) =>
//       diagramNode(svg, p[0], p[1], String.fromCharCode(65 + i))
//     );
//   }
// 
//   // Star: one central node
//   {
//     const x = 295, y = 10;
//     const center = [x + 130, y + 118];
// 
//     const leaves = [
//       [x + 65, y + 78],
//       [x + 195, y + 78],
//       [x + 65, y + 155],
//       [x + 195, y + 155]
//     ];
// 
//     leaves.forEach(p =>
//       diagramLine(svg, center[0], center[1], p[0], p[1])
//     );
// 
//     leaves.forEach((p, i) =>
//       diagramNode(svg, p[0], p[1], String.fromCharCode(65 + i))
//     );
// 
//     diagramNode(svg, center[0], center[1], "SW");
//   }
// 
//   // Bus: shared backbone
//   {
//     const x = 580, y = 10;
// 
//     diagramLine(svg, x + 40, y + 130, x + 220, y + 130, {
//       stroke: "#8056d9",
//       width: 3
//     });
// 
//     [x + 70, x + 130, x + 190].forEach((cx, i) => {
//       diagramLine(svg, cx, y + 82, cx, y + 130);
//       diagramNode(svg, cx, y + 68, String.fromCharCode(65 + i));
//     });
// 
//     diagramText(svg, x + 130, y + 155, "Shared Backbone", {
//       size: 11
//     });
//   }
// 
//   // Ring: closed loop
//   {
//     const x = 150, y = 215;
// 
//     const points = [
//       [x + 75, y + 82],
//       [x + 185, y + 82],
//       [x + 185, y + 145],
//       [x + 75, y + 145]
//     ];
// 
//     for (let i = 0; i < points.length; i++) {
//       const next = points[(i + 1) % points.length];
// 
//       diagramLine(
//         svg,
//         points[i][0], points[i][1],
//         next[0], next[1]
//       );
//     }
// 
//     points.forEach((p, i) =>
//       diagramNode(svg, p[0], p[1], String.fromCharCode(65 + i))
//     );
//   }
// 
//   // Hybrid: two star groups joined together
//   {
//     const x = 435, y = 215;
// 
//     const left = [x + 85, y + 115];
//     const right = [x + 175, y + 115];
// 
//     const leaves = [
//       [x + 55, y + 75],
//       [x + 55, y + 155],
//       [x + 205, y + 75],
//       [x + 205, y + 155]
//     ];
// 
//     diagramLine(svg, left[0], left[1], right[0], right[1], {
//       stroke: "#8056d9",
//       width: 3
//     });
// 
//     diagramLine(svg, left[0], left[1], leaves[0][0], leaves[0][1]);
//     diagramLine(svg, left[0], left[1], leaves[1][0], leaves[1][1]);
// 
//     diagramLine(svg, right[0], right[1], leaves[2][0], leaves[2][1]);
//     diagramLine(svg, right[0], right[1], leaves[3][0], leaves[3][1]);
// 
//     diagramNode(svg, left[0], left[1], "SW");
//     diagramNode(svg, right[0], right[1], "SW");
// 
//     leaves.forEach((p, i) =>
//       diagramNode(svg, p[0], p[1], String.fromCharCode(65 + i))
//     );
//   }
// 
//   return section;
// }
// 
// 
// /* =========================================
//    6. LAN, MAN & WAN
//    ========================================= */
// 
// function scopesDiagram() {
//   const { section, svg } = makeDiagram(
//     "LAN, MAN & WAN",
//     780,
//     230
//   );
// 
//   diagramPanel(svg, 10, 12, 240, 205, "LAN");
//   diagramPanel(svg, 270, 12, 240, 205, "MAN");
//   diagramPanel(svg, 530, 12, 240, 205, "WAN");
// 
//   // LAN
//   svg.appendChild(svgEl("rect", {
//     x: 38, y: 75, width: 185, height: 105,
//     rx: 12,
//     fill: "none",
//     stroke: "#8056d9",
//     "stroke-width": 2
//   }));
// 
//   diagramText(svg, 130, 94, "Office / Building", {
//     size: 12
//   });
// 
//   diagramNode(svg, 80, 145, "A");
//   diagramNode(svg, 130, 145, "B");
//   diagramNode(svg, 180, 145, "C");
// 
//   // MAN
//   svg.appendChild(svgEl("ellipse", {
//     cx: 390, cy: 137, rx: 95, ry: 65,
//     fill: "none",
//     stroke: "#8056d9",
//     "stroke-width": 2
//   }));
// 
//   diagramText(svg, 390, 82, "City Area", { size: 12 });
// 
//   diagramLine(svg, 330, 140, 390, 115);
//   diagramLine(svg, 390, 115, 450, 140);
// 
//   diagramNode(svg, 330, 145, "A");
//   diagramNode(svg, 390, 115, "B");
//   diagramNode(svg, 450, 145, "C");
// 
//   // WAN
//   svg.appendChild(svgEl("ellipse", {
//     cx: 650, cy: 132, rx: 100, ry: 65,
//     fill: "none",
//     stroke: "#8056d9",
//     "stroke-width": 2
//   }));
// 
//   diagramLine(svg, 590, 135, 710, 135, {
//     dash: true,
//     width: 2.5,
//     stroke: "#8056d9"
//   });
// 
//   diagramNode(svg, 590, 135, "A", "City A");
//   diagramNode(svg, 710, 135, "B", "City B");
// 
//   return section;
// }
// 
// 
// /* =========================================
//    7. Internet & ISP
//    ========================================= */
// 
// function internetDiagram() {
//   const { section, svg } = makeDiagram(
//     "Internet & ISP Connectivity",
//     850,
//     230
//   );
// 
//   const nodes = [
//     { x: 10, title: "User Device" },
//     { x: 175, title: "Home Router" },
//     { x: 340, title: "ISP Network" },
//     { x: 505, title: "Other Networks" },
//     { x: 670, title: "Web Server" }
//   ];
// 
//   nodes.forEach(n =>
//     diagramBox(svg, n.x, 78, 140, 72, n.title)
//   );
// 
//   for (let i = 0; i < nodes.length - 1; i++) {
//     const start = nodes[i].x + 140;
//     const end = nodes[i + 1].x;
// 
//     diagramArrow(svg, start + 2, 105, end - 2, 105);
// 
//     diagramArrow(svg, end - 2, 132, start + 2, 132);
//   }
// 
//   diagramText(svg, 425, 35, "Request  →", {
//     size: 13,
//     weight: 700
//   });
// 
//   diagramText(svg, 425, 190, "←  Response", {
//     size: 13,
//     weight: 700
//   });
// 
//   return section;
// }
// 
// 
// /* =========================================
//    8. Protocol Components
//    ========================================= */
// 
// function protocolDiagram() {
//   const { section, svg } = makeDiagram(
//     "Protocol: Syntax, Semantics & Timing",
//     780,
//     230
//   );
// 
//   diagramPanel(svg, 10, 12, 240, 205, "Syntax");
//   diagramPanel(svg, 270, 12, 240, 205, "Semantics");
//   diagramPanel(svg, 530, 12, 240, 205, "Timing");
// 
//   // Syntax: message structure
//   diagramBox(svg, 25, 95, 60, 45, "TYPE");
//   diagramBox(svg, 95, 95, 60, 45, "LENGTH");
//   diagramBox(svg, 165, 95, 70, 45, "DATA");
// 
//   diagramText(svg, 130, 165, "Field order & format", {
//     size: 11
//   });
// 
//   // Semantics: meaning
//   diagramBox(svg, 290, 80, 55, 40, "01");
//   diagramArrow(svg, 350, 100, 390, 100);
//   diagramBox(svg, 395, 80, 95, 40, "START");
// 
//   diagramBox(svg, 290, 140, 55, 40, "10");
//   diagramArrow(svg, 350, 160, 390, 160);
//   diagramBox(svg, 395, 140, 95, 40, "STOP");
// 
//   // Timing: clock / signal rhythm
//   diagramLine(svg, 550, 155, 750, 155);
// 
//   const wave = svgEl("path", {
//     d: "M550 155 H575 V105 H605 V155 H635 V105 H665 V155 H695 V105 H725 V155",
//     fill: "none",
//     stroke: "#8056d9",
//     "stroke-width": 3,
//     "stroke-linejoin": "round"
//   });
// 
//   svg.appendChild(wave);
// 
//   diagramText(svg, 650, 185, "Agreed timing & rate", {
//     size: 11
//   });
// 
//   return section;
// }
// 
// 
//   /* =========================================
//     9. Network Design Review
//     ========================================= */
// 
//   function labDiagram() {
//     const { section, svg } = makeDiagram(
//       "Network Design: Training Lab",
//       850,
//       245
//     );
// 
//     // Links behind devices
//     diagramLine(svg, 105, 65, 270, 120);
//     diagramLine(svg, 105, 122, 270, 120);
//     diagramLine(svg, 105, 180, 270, 120);
//     diagramLine(svg, 215, 122, 270, 120);
// 
//     diagramLine(svg, 380, 120, 430, 120);
//     diagramLine(svg, 540, 120, 590, 120);
//     diagramLine(svg, 695, 120, 735, 120);
// 
//     // Lab devices
//     diagramBox(svg, 15, 45, 90, 40, "PC 1");
//     diagramBox(svg, 15, 102, 90, 40, "PC 2");
//     diagramBox(svg, 15, 160, 90, 40, "PC 3");
//     diagramBox(svg, 125, 102, 90, 40, "Printer");
// 
//     diagramBox(svg, 270, 88, 110, 65, "Switch");
//     diagramBox(svg, 430, 88, 110, 65, "Router");
//     diagramBox(svg, 590, 88, 105, 65, "ISP");
//     diagramBox(svg, 735, 88, 100, 65, "Internet");
// 
//     diagramText(svg, 325, 190, "LAN", {
//       size: 12,
//       weight: 700
//     });
// 
//     diagramText(svg, 650, 190, "WAN / Internet Access", {
//       size: 12
//     });
// 
//     return section;
//   }
// 
//   
//   const simulators = {
//     LINE: lineCodingSimulator,
//     "4B5B": blockCodingSimulator,
//     B8ZS: b8zsSimulator,
//     PCM: pcmSimulator
//   };
// 
//   // Replace special markers with interactive SVG diagrams.
//   const lessonBody = document.getElementById("lesson-body");
// 
//   if (!lessonBody) return;
// 
//   const diagrams = {
//     COMMUNICATION: communicationDiagram,
//     DATAFLOW: dataFlowDiagram,
//     NETWORK: networkDiagram,
//     CONNECTIONS: connectionsDiagram,
//     TOPOLOGIES: topologiesDiagram,
//     SCOPES: scopesDiagram,
//     INTERNET: internetDiagram,
//     PROTOCOL: protocolDiagram,
//     LAB: labDiagram
//   };
// 
//   function mountSimulators() {
//     const codeBlocks = lessonBody.querySelectorAll(
//       "pre.code-block code"
//     );
// 
//     for (const code of codeBlocks) {
//       const marker = code.textContent.trim();
// 
//       const simMatch =
//         /^\[DC-SIM:(LINE|4B5B|B8ZS|PCM)\]$/.exec(marker);
// 
//       const diagramMatch =
//         /^\[DC-DIAGRAM:(COMMUNICATION|DATAFLOW|NETWORK|CONNECTIONS|TOPOLOGIES|SCOPES|INTERNET|PROTOCOL|LAB)\]$/.exec(marker);
// 
//       let replacement = null;
// 
//       if (simMatch) {
//         replacement = simulators[simMatch[1]]();
//       } else if (diagramMatch) {
//         replacement = diagrams[diagramMatch[1]]();
//       }
// 
//       if (!replacement) continue;
// 
//       const section = code.closest(
//         "section.lesson-section"
//       );
// 
//       if (section) {
//         section.replaceWith(replacement);
//       }
//     }
//   }
// 
//   const observer = new MutationObserver(mountSimulators);
// 
//   observer.observe(lessonBody, {
//     childList: true,
//     subtree: true
//   });
// 
//   mountSimulators();
// 
// })();
// 
// 
// 
// 

/* ==========================================
   TechAtlas — LEC 2 Visual Diagrams
   OSI, Encapsulation, TCP/IP, Router
   ========================================== */

(() => {
  "use strict";

  const params = new URLSearchParams(location.search);

  if (
    params.get("course") !== "data-communication" ||
    params.get("lesson") !== "lec-2"
  ) return;

  const body = document.getElementById("lesson-body");
  const layout = document.getElementById("lesson-layout");

  if (!body || !layout) return;

  /* Visual styles — scoped to LEC 2 diagrams */

  const style = document.createElement("style");

  style.textContent = `
    .dc2-visual {
      width: 100%;
      min-width: 0;
      margin: 8px 0 20px;
      padding: 18px;
      border: 1px solid var(--border);
      border-radius: 18px;
      background: var(--surface-secondary);
      box-sizing: border-box;
    }

    .dc2-visual h3 {
      margin: 0 0 14px;
      color: var(--primary);
      font-size: 1.05rem;
    }

    .dc2-stack {
      display: grid;
      gap: 7px;
    }

    .dc2-layer {
      display: grid;
      grid-template-columns:
        36px minmax(110px, 160px) minmax(0, 1fr);
      align-items: center;
      gap: 10px;
      padding: 10px;
      border: 1px solid var(--border);
      border-radius: 12px;
      background: var(--surface);
      direction: ltr;
    }

    .dc2-layer b {
      display: grid;
      place-items: center;
      width: 32px;
      height: 32px;
      border-radius: 9px;
      background: var(--surface-secondary);
      color: var(--primary);
    }

    .dc2-layer span {
      font-weight: 700;
      color: var(--text);
    }

    .dc2-layer small {
      font-size: .84rem;
      color: var(--text-secondary);
    }

    /* Encapsulation */

    .dc2-encap {
      display: grid;
      gap: 4px;
      direction: ltr;
    }

    .dc2-stage {
      display: grid;
      grid-template-columns:
        minmax(90px, 120px) minmax(0, 1fr);
      align-items: center;
      gap: 10px;
      padding: 8px 0;
    }

    .dc2-stage > strong {
      font-size: .87rem;
    }

    .dc2-pieces {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
    }

    .dc2-piece {
      padding: 8px 10px;
      border: 1px solid var(--border);
      background: var(--surface);
      border-radius: 8px;
      color: var(--text);
      font-size: .82rem;
      font-weight: 700;
    }

    .dc2-piece.header {
      border-color: var(--primary);
      color: var(--primary);
    }

    .dc2-down {
      color: var(--primary);
      padding-left: 133px;
      line-height: 1;
      font-size: 1rem;
    }

    .dc2-caption {
      margin: 12px 0 0;
      color: var(--text-secondary);
      font-size: .88rem;
      line-height: 1.7;
    }

    /* OSI versus TCP/IP */

    .dc2-compare {
      display: grid;
      grid-template-columns:
        repeat(2, minmax(0, 1fr));
      grid-template-rows: repeat(7, 44px);
      gap: 6px 12px;
      direction: ltr;
    }

    .dc2-model-labels {
      display: grid;
      grid-template-columns: 1fr 1fr;
      direction: ltr;
      gap: 12px;
      margin-bottom: 10px;
      text-align: center;
      font-weight: 700;
      color: var(--primary);
    }

    .dc2-model {
      display: grid;
      place-items: center;
      min-width: 0;
      padding: 5px;
      border: 1px solid var(--border);
      border-radius: 9px;
      background: var(--surface);
      text-align: center;
      font-size: .87rem;
      font-weight: 650;
    }

    .dc2-model.tcp {
      background: var(--surface-secondary);
      border-color: var(--primary);
    }

    /* Router and addressing */

    .dc2-route {
      display: flex;
      align-items: stretch;
      justify-content: center;
      gap: 9px;
      direction: ltr;
    }

    .dc2-device {
      flex: 1 1 0;
      min-width: 0;
      display: grid;
      place-content: center;
      gap: 6px;
      padding: 16px 10px;
      border: 1px solid var(--primary);
      border-radius: 13px;
      background: var(--surface);
      text-align: center;
    }

    .dc2-device strong {
      color: var(--text);
    }

    .dc2-device small {
      color: var(--text-secondary);
      white-space: pre-line;
    }

    .dc2-hop {
      flex: 0 1 130px;
      display: grid;
      place-items: center;
      gap: 4px;
      text-align: center;
      color: var(--primary);
      font-weight: 700;
    }

    .dc2-hop span {
      font-size: 1.6rem;
    }

    .dc2-hop small {
      color: var(--text-secondary);
      font-size: .8rem;
    }

    .dc2-ip {
      margin-top: 15px;
      padding: 12px;
      text-align: center;
      background: var(--surface);
      border-radius: 10px;
      direction: ltr;
      font-weight: 700;
    }

    /* Mobile responsiveness */

    @media (max-width: 650px) {
      .dc2-layer {
        grid-template-columns: 34px minmax(0, 1fr);
      }

      .dc2-layer small {
        grid-column: 2;
      }

      .dc2-route {
        flex-direction: column;
      }

      .dc2-hop {
        flex-basis: auto;
      }

      .dc2-hop span {
        transform: rotate(90deg);
      }

      .dc2-stage {
        grid-template-columns: 1fr;
        gap: 5px;
      }

      .dc2-down {
        padding-left: 0;
        text-align: center;
      }

      .dc2-visual {
        padding: 12px;
      }
    }
  `;

  document.head.appendChild(style);

  /* ==========================================
     Helpers
     ========================================== */

  function element(tag, className = "", label = "") {
    const el = document.createElement(tag);

    el.className = className;
    el.textContent = label;

    return el;
  }

  function panel(id, title) {
    const section = element(
      "section",
      "lesson-section dc2-visual"
    );

    section.id = id;

    section.appendChild(
      element("h3", "", title)
    );

    return section;
  }

  /* ==========================================
     1. OSI Seven-Layer Diagram
     ========================================== */

  function osiDiagram() {
    const section = panel(
      "dc2-osi",
      "OSI — Seven Layers"
    );

    const stack = element("div", "dc2-stack");

    const layers = [
      ["7", "Application", "Network services"],
      ["6", "Presentation", "Translation · Encryption · Compression"],
      ["5", "Session", "Dialog control · Session synchronization"],
      ["4", "Transport", "Process-to-process · Ports"],
      ["3", "Network", "Routing · IP · Packets"],
      ["2", "Data Link", "Framing · MAC"],
      ["1", "Physical", "Bits · Signals"]
    ];

    layers.forEach(([number, name, task]) => {
      const row = element("div", "dc2-layer");

      row.append(
        element("b", "", number),
        element("span", "", name),
        element("small", "", task)
      );

      stack.appendChild(row);
    });

    section.appendChild(stack);

    return section;
  }

  /* ==========================================
     2. Encapsulation Diagram
     ========================================== */

  function encapDiagram() {
    const section = panel(
      "dc2-encapsulation",
      "Encapsulation — Sender ↓"
    );

    const stack = element("div", "dc2-encap");

    const stages = [
      ["Data", ["DATA"]],
      ["Segment", ["TH", "DATA"]],
      ["Packet", ["NH", "TH", "DATA"]],
      ["Frame", ["DH", "NH", "TH", "DATA", "Trailer"]],
      ["Bits", ["0 1 1 0 1 0 0 1 ..."]]
    ];

    stages.forEach(([name, parts], index) => {
      const row = element("div", "dc2-stage");

      const pieces = element(
        "div",
        "dc2-pieces"
      );

      row.appendChild(
        element("strong", "", name)
      );

      parts.forEach((item) => {
        const isHeader = [
          "TH",
          "NH",
          "DH",
          "Trailer"
        ].includes(item);

        pieces.appendChild(
          element(
            "span",
            "dc2-piece" +
              (isHeader ? " header" : ""),
            item
          )
        );
      });

      row.appendChild(pieces);
      stack.appendChild(row);

      if (index < stages.length - 1) {
        stack.appendChild(
          element("div", "dc2-down", "↓")
        );
      }
    });


    const legend = element("div");

    legend.style.cssText = `
      display: grid;
      grid-template-columns: repeat(
        auto-fit,
        minmax(min(100%, 155px), 1fr)
      );
      gap: 10px;
      margin-top: 16px;
      direction: ltr;
    `;

    [
      ["TH", "Transport Header"],
      ["NH", "Network Header"],
      ["DH", "Data Link Header"]
    ].forEach(([shortName, fullName]) => {
      const card = element("div");

      card.style.cssText = `
        padding: 14px 10px;
        border: 1px solid var(--border);
        border-radius: 12px;
        background: var(--surface);
        text-align: center;
      `;

      const title = element("strong", "", shortName);

      title.style.cssText = `
        display: block;
        color: var(--primary);
        font-size: 1.1rem;
      `;

      const description = element("small", "", fullName);

      description.style.cssText = `
        display: block;
        margin-top: 6px;
        color: var(--text-secondary);
        line-height: 1.5;
      `;

      card.append(title, description);
      legend.appendChild(card);
    });

    const explanation = element(
      "p",
      "dc2-caption",
      "عند الاستقبال بنعمل Decapsulation: كل طبقة بتزيل معلومات التغليف الخاصة بيها."
    );

    explanation.dir = "rtl";
    explanation.style.textAlign = "right";

    section.append(stack, legend, explanation);


    return section;
  }

  /* ==========================================
     3. OSI versus TCP/IP Mapping
     ========================================== */

  function modelsDiagram() {
    const section = panel(
      "dc2-models",
      "OSI vs TCP/IP — Layer Mapping"
    );

    const labels = element(
      "div",
      "dc2-model-labels"
    );

    labels.append(
      element("span", "", "OSI (7)"),
      element("span", "", "TCP/IP (5)")
    );

    const grid = element(
      "div",
      "dc2-compare"
    );

    const osi = [
      "Application",
      "Presentation",
      "Session",
      "Transport",
      "Network",
      "Data Link",
      "Physical"
    ];

    osi.forEach((name, i) => {
      const row = element(
        "div",
        "dc2-model",
        name
      );

      row.style.gridColumn = "1";
      row.style.gridRow = String(i + 1);

      grid.appendChild(row);
    });

    [
      ["Application", "1 / span 3"],
      ["Transport", "4"],
      ["Network", "5"],
      ["Data Link", "6"],
      ["Physical", "7"]
    ].forEach(([name, gridRow]) => {
      const row = element(
        "div",
        "dc2-model tcp",
        name
      );

      row.style.gridColumn = "2";
      row.style.gridRow = gridRow;

      grid.appendChild(row);
    });

    section.append(labels, grid);

    return section;
  }

  /* ==========================================
     4. Router / MAC versus IP Diagram
     ========================================== */

  function routerDiagram() {
    const section = panel(
      "dc2-router",
      "Router — MAC Changes, IP Stays"
    );

    const flow = element(
      "div",
      "dc2-route"
    );

    function device(name, mac) {
      const box = element(
        "div",
        "dc2-device"
      );

      box.append(
        element("strong", "", name),
        element("small", "", mac)
      );

      return box;
    }

    function hop(text) {
      const box = element(
        "div",
        "dc2-hop"
      );

      box.append(
        element("span", "", "→"),
        element("small", "", text)
      );

      return box;
    }

    flow.append(
      device("Computer A", "MAC 40"),
      hop("Hop 1: 40 → 42"),
      device(
        "Router",
        "LAN 1: MAC 42\nLAN 2: MAC 82"
      ),
      hop("Hop 2: 82 → 80"),
      device("Computer D", "MAC 80")
    );

    section.append(
      flow,
      element(
        "div",
        "dc2-ip",
        "Source IP = A → Destination IP = D (unchanged)"
      )
    );

    return section;
  }

  /* ==========================================
     Insert Diagram After Its Section
     ========================================== */

  function insertAfterSection(
    title,
    diagram,
    tableNumber
  ) {
    const heading = [
      ...body.querySelectorAll(
        ".lesson-section > h2"
      )
    ].find(
      (h) => h.textContent.trim() === title
    );

    if (
      !heading ||
      document.getElementById(diagram.id)
    ) return;

    let cursor = heading.closest(
      ".lesson-section"
    );

    let lastTable = null;
    let found = 0;

    while (
      (cursor = cursor.nextElementSibling)
    ) {
      if (cursor.querySelector(":scope > h2")) {
        break;
      }

      if (cursor.querySelector(".lesson-table")) {
        lastTable = cursor;
        found++;

        if (found === tableNumber) {
          break;
        }
      }
    }

    (
      lastTable ||
      heading.closest(".lesson-section")
    ).insertAdjacentElement(
      "afterend",
      diagram
    );
  }

  /* ==========================================
     Run Only After Lesson Has Loaded
     ========================================== */

  function mount() {
    if (
      layout.hidden ||
      !body.querySelector(".lesson-section > h2")
    ) return;

    insertAfterSection(
      "OSI Model — 7 Layers",
      osiDiagram(),
      1
    );

    insertAfterSection(
      "Encapsulation & Decapsulation",
      encapDiagram(),
      2
    );

    insertAfterSection(
      "OSI vs TCP/IP",
      modelsDiagram(),
      1
    );

    insertAfterSection(
      "MAC vs IP Through a Router",
      routerDiagram(),
      3
    );

    watcher.disconnect();
  }

  const watcher = new MutationObserver(mount);

  watcher.observe(layout, {
    attributes: true,
    attributeFilter: ["hidden"]
  });

  mount();

})();
