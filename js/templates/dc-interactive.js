
/* TechAtlas — Chapter 4 Interactive Diagrams */
/* SVG + JavaScript, no external images or CSS files */

(() => {
  "use strict";

  const params = new URLSearchParams(location.search);

  if (
    document.body.dataset.page !== "lesson" ||
    params.get("course") !== "data-communication"
  ) {
    return;
  }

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

  const schemes = {
    "nrz-l": [
      "Polar NRZ-L",
      "1 = +V, 0 = −V"
    ],
    "unipolar": [
      "Unipolar NRZ",
      "1 = +V, 0 = 0V"
    ],
    "nrz-i": [
      "Polar NRZ-I",
      "1 flips the level; 0 keeps it. Initial level = −V"
    ],
    "rz": [
      "Polar RZ",
      "1: +V → 0V; 0: −V → 0V"
    ],
    "manchester": [
      "Manchester",
      "1: −V → +V; 0: +V → −V"
    ],
    "differential": [
      "Differential Manchester",
      "0 flips at start; 1 does not. Always flips at middle"
    ],
    "ami": [
      "Bipolar AMI",
      "1 = alternating +V/−V pulses; 0 = 0V"
    ],
    "pseudo": [
      "Pseudoternary",
      "0 = alternating +V/−V pulses; 1 = 0V"
    ]
  };

  const styles = `
    .dc-sim {
      border: 1px solid var(--border, #d6d5e2);
      border-radius: 16px;
      padding: 16px;
      margin: 20px 0;
      background: var(--surface, #fff);
      color: var(--text, #1c1b26);
      direction: rtl;
    }

    .dc-sim h3 {
      margin: 0 0 10px;
      font-size: 1.05rem;
    }

    .dc-sim .dc-controls {
      display: flex;
      flex-wrap: wrap;
      align-items: end;
      gap: 12px;
      margin-bottom: 12px;
    }

    .dc-sim label {
      display: flex;
      flex-direction: column;
      gap: 6px;
      font-size: .88rem;
      font-weight: 600;
    }

    .dc-sim input,
    .dc-sim select {
      border: 1px solid var(--border, #aaa);
      border-radius: 9px;
      background: var(--surface, #fff);
      color: var(--text, #222);
      padding: 9px 11px;
      font: inherit;
      min-height: 40px;
    }

    .dc-sim input[type=text] {
      direction: ltr;
      letter-spacing: .14em;
      width: min(290px, 90%);
    }

    .dc-sim input[type=range] {
      width: 200px;
      min-height: 25px;
    }

    .dc-sim .dc-svg-wrap {
      overflow-x: auto;
      border-radius: 12px;
      background: var(--surface-secondary, #f6f3fd);
      border: 1px solid var(--border, #ddd);
    }

    .dc-sim svg {
      display: block;
      min-width: 490px;
      width: 100%;
      height: auto;
      max-height: 300px;
      color: var(--text, #222);
    }

    .dc-sim .dc-axis {
      stroke: currentColor;
      opacity: .20;
      stroke-dasharray: 4 5;
    }

    .dc-sim .dc-grid {
      stroke: currentColor;
      opacity: .11;
    }

    .dc-sim .dc-wave {
      stroke: #8056d9;
      stroke-width: 3.7;
      stroke-linejoin: round;
      fill: none;
    }

    .dc-sim .dc-analog {
      stroke: #8056d9;
      stroke-width: 3;
      fill: none;
    }

    .dc-sim .dc-quant {
      stroke: #d06635;
      stroke-width: 2.8;
      fill: none;
    }

    .dc-sim .dc-dot {
      fill: #8056d9;
      stroke: var(--surface, #fff);
      stroke-width: 1.7;
    }

    .dc-sim .dc-text {
      font: 13px sans-serif;
      fill: currentColor;
    }

    .dc-sim .dc-bits {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      direction: ltr;
      margin: 8px 0;
    }

    .dc-sim .dc-bit {
      border: 1px solid var(--border, #ccc);
      color: var(--text, #222);
      border-radius: 8px;
      padding: 7px 11px;
      background: var(--surface-secondary, #f4f1fb);
      cursor: pointer;
      font: 700 15px monospace;
    }

    .dc-sim .dc-bit:focus-visible,
    .dc-sim input:focus-visible,
    .dc-sim select:focus-visible {
      outline: 3px solid #8056d9;
      outline-offset: 2px;
    }

    .dc-sim .dc-hint {
      font-size: .86rem;
      line-height: 1.7;
      margin: 10px 0 0;
      color: var(--text-secondary, var(--text, #333));
    }

    .dc-sim .dc-output {
      font: 700 1rem monospace;
      direction: ltr;
      text-align: left;
      overflow-wrap: anywhere;
      padding: 14px;
      border-radius: 9px;
      background: var(--surface-secondary, #f6f3fd);
    }

    @media (max-width: 580px) {
      .dc-sim {
        padding: 11px;
      }

      .dc-sim svg {
        min-width: 490px;
      }

      .dc-sim .dc-controls {
        align-items: stretch;
      }
    }
  `;

  const style = document.createElement("style");
  style.id = "dc-interactive-css";
  style.textContent = styles;
  document.head.appendChild(style);

  function el(tag, className = "", text = "") {
    const node = document.createElement(tag);

    if (className) {
      node.className = className;
    }

    if (text) {
      node.textContent = text;
    }

    return node;
  }

  const SVG_NS = "http://www.w3.org/2000/svg";

  function svgEl(tag, props = {}) {
    const node = document.createElementNS(SVG_NS, tag);

    for (const [key, value] of Object.entries(props)) {
      node.setAttribute(key, String(value));
    }

    return node;
  }

  function svgText(svg, x, y, value, anchor = "middle") {
    const node = svgEl("text", {
      x,
      y,
      "text-anchor": anchor,
      class: "dc-text"
    });

    node.textContent = value;
    svg.appendChild(node);
  }

  function createShell(title) {
    const section = el("section", "dc-sim");
    section.appendChild(el("h3", "", title));
    return section;
  }

  function createControl(labelText, tag = "input", props = {}) {
    const label = el("label");
    label.appendChild(el("span", "", labelText));

    const input = el(tag);

    for (const [key, value] of Object.entries(props)) {
      input[key] = value;
    }

    label.appendChild(input);

    return { label, input };
  }

  function getWaveLevels(bits, scheme) {
    const result = [];

    let level = -1;
    let pulse = -1;

    for (const bit of bits) {
      switch (scheme) {
        case "unipolar":
          result.push(
            bit === "1" ? 1 : 0,
            bit === "1" ? 1 : 0
          );
          break;

        case "nrz-l":
          // Dr's convention:
          // 1 = positive, 0 = negative
          result.push(
            bit === "1" ? 1 : -1,
            bit === "1" ? 1 : -1
          );
          break;

        case "nrz-i":
          if (bit === "1") {
            level = -level;
          }

          result.push(level, level);
          break;

        case "rz":
          result.push(
            bit === "1" ? 1 : -1,
            0
          );
          break;

        case "manchester":
          result.push(
            bit === "1" ? -1 : 1,
            bit === "1" ? 1 : -1
          );
          break;

        case "differential":
          if (bit === "0") {
            level = -level;
          }

          result.push(level, -level);
          level = -level;
          break;

        case "ami":
          if (bit === "1") {
            pulse = -pulse;
            result.push(pulse, pulse);
          } else {
            result.push(0, 0);
          }
          break;

        case "pseudo":
          if (bit === "0") {
            pulse = -pulse;
            result.push(pulse, pulse);
          } else {
            result.push(0, 0);
          }
          break;
      }
    }

    return result;
  }

  function createWaveGraph(bits, levels) {
    const halfWidth = 27;
    const xStart = 58;
    const xEnd = xStart + levels.length * halfWidth;
    const width = xEnd + 26;

    const svg = svgEl("svg", {
      viewBox: `0 0 ${width} 178`,
      role: "img",
      "aria-label": "Voltage waveform for the selected bits"
    });

    const axes = [
      ["+V", 56],
      ["0V", 99],
      ["−V", 142]
    ];

    for (const [label, y] of axes) {
      svg.appendChild(svgEl("line", {
        x1: xStart,
        y1: y,
        x2: xEnd,
        y2: y,
        class: "dc-axis"
      }));

      svgText(svg, 26, y + 4, label);
    }

    for (let i = 0; i <= bits.length; i++) {
      const x = xStart + 2 * i * halfWidth;

      svg.appendChild(svgEl("line", {
        x1: x,
        y1: 27,
        x2: x,
        y2: 156,
        class: "dc-grid"
      }));
    }

    for (let i = 0; i < bits.length; i++) {
      svgText(
        svg,
        xStart + (2 * i + 1) * halfWidth,
        19,
        bits[i]
      );
    }

    const toY = (value) => 99 - 43 * value;

    if (levels.length) {
      let d = `M ${xStart} ${toY(levels[0])}`;

      for (let i = 0; i < levels.length; i++) {
        const x = xStart + (i + 1) * halfWidth;

        d += ` H ${x}`;

        if (
          i + 1 < levels.length &&
          levels[i + 1] !== levels[i]
        ) {
          d += ` V ${toY(levels[i + 1])}`;
        }
      }

      svg.appendChild(svgEl("path", {
        d,
        class: "dc-wave"
      }));
    }

    return svg;
  }

  function lineCodingSimulator() {
    const section = createShell("Interactive Line Coding");
    const controls = el("div", "dc-controls");

    const bits = createControl("Bits (0 / 1)", "input", {
      type: "text",
      value: "10110010",
      maxLength: 20,
      spellcheck: false
    });

    const scheme = createControl("Line Coding", "select");

    for (const [id, [name]] of Object.entries(schemes)) {
      const option = el("option", "", name);
      option.value = id;
      scheme.input.appendChild(option);
    }

    controls.append(bits.label, scheme.label);

    const buttons = el("div", "dc-bits");
    const graph = el("div", "dc-svg-wrap");
    const hint = el("p", "dc-hint");

    section.append(controls, buttons, graph, hint);

    function redraw() {
      const value = bits.input.value
        .replace(/[^01]/g, "")
        .slice(0, 20);

      bits.input.value = value;

      buttons.replaceChildren();
      graph.replaceChildren();

      [...value].forEach((digit, index) => {
        const button = el("button", "dc-bit", digit);

        button.type = "button";
        button.title = `Flip bit ${index + 1}`;

        button.setAttribute(
          "aria-label",
          `Bit ${index + 1}: ${digit}. Click to toggle`
        );

        button.addEventListener("click", () => {
          const array = [...bits.input.value];

          array[index] = array[index] === "1" ? "0" : "1";

          bits.input.value = array.join("");
          redraw();
        });

        buttons.appendChild(button);
      });

      if (value) {
        const levels = getWaveLevels(
          value,
          scheme.input.value
        );

        graph.appendChild(
          createWaveGraph(value, levels)
        );

        hint.textContent =
          schemes[scheme.input.value][1] +
          ". اضغطي على أي Bit فوق لتغييرها، والرسمة هتتحدث فورًا.";
      } else {
        hint.textContent =
          "اكتبي Bits من 0 و1 عشان يظهر الرسم.";
      }
    }

    bits.input.addEventListener("input", redraw);
    scheme.input.addEventListener("change", redraw);

    redraw();

    return section;
  }

  function blockCodingSimulator() {
    const section = createShell("Interactive 4B/5B Encoder");

    const controls = el("div", "dc-controls");

    const bits = createControl("4-bit Input", "input", {
      type: "text",
      value: "1010",
      maxLength: 4,
      spellcheck: false
    });

    controls.appendChild(bits.label);

    const output = el("div", "dc-output");
    const hint = el("p", "dc-hint");

    section.append(controls, output, hint);

    function redraw() {
      const value = bits.input.value
        .replace(/[^01]/g, "")
        .slice(0, 4);

      bits.input.value = value;

      output.textContent =
        value.length === 4
          ? `${value} → ${map4b5b[value]}`
          : "Enter exactly 4 bits";

      hint.textContent =
        "كل 4 Data Bits تتحول إلى 5 Bits، وبعدها تُستخدم Line Coding لنقلها.";
    }

    bits.input.addEventListener("input", redraw);

    redraw();

    return section;
  }

  function b8zsSimulator() {
    const section = createShell("Interactive B8ZS / AMI");

    const controls = el("div", "dc-controls");

    const bits = createControl("Bits", "input", {
      type: "text",
      value: "1000000001",
      maxLength: 20,
      spellcheck: false
    });

    controls.appendChild(bits.label);

    const graph = el("div", "dc-svg-wrap");
    const hint = el("p", "dc-hint");

    section.append(controls, graph, hint);

    function redraw() {
      const value = bits.input.value
        .replace(/[^01]/g, "")
        .slice(0, 20);

      bits.input.value = value;

      const levels = [];
      const marked = [];

      let previousPulse = -1;
      let substitutions = 0;

      for (let i = 0; i < value.length;) {
        if (value.slice(i, i + 8) === "00000000") {
          // B8ZS = 000VB0VB
          // The first V has the same polarity
          // as the preceding non-zero AMI pulse.

          const pattern = [
            0,
            0,
            0,
            previousPulse,
            -previousPulse,
            0,
            -previousPulse,
            previousPulse
          ];

          for (let j = 0; j < 8; j++) {
            levels.push(pattern[j], pattern[j]);

            const label =
              j === 3 || j === 6
                ? "V"
                : j === 4 || j === 7
                  ? "B"
                  : "";

            marked.push([i + j, label]);
          }

          substitutions++;
          i += 8;
        } else {
          if (value[i] === "1") {
            previousPulse = -previousPulse;
          }

          const level =
            value[i] === "1" ? previousPulse : 0;

          levels.push(level, level);
          i++;
        }
      }

      graph.replaceChildren();

      if (value) {
        const svg = createWaveGraph(value, levels);

        for (const [index, label] of marked) {
          if (!label) continue;

          const x = 58 + (2 * index + 1) * 27;

          svgText(svg, x, 168, label);
        }

        graph.appendChild(svg);
      }

      hint.textContent =
        `8-zero substitutions: ${substitutions}. ` +
        "V = intentional AMI violation; B = normal bipolar pulse. " +
        "مستوى النبضة السابقة بيحدد اتجاه النبضات.";
    }

    bits.input.addEventListener("input", redraw);

    redraw();

    return section;
  }

  function pcmSimulator() {
    const section = createShell(
      "Interactive PCM: Sampling & Quantization"
    );

    const controls = el("div", "dc-controls");

    const samples = createControl(
      "Samples / cycle",
      "input",
      {
        type: "range",
        min: "2",
        max: "20",
        step: "1",
        value: "8"
      }
    );

    const levels = createControl(
      "Quantization Levels",
      "select"
    );

    for (const value of [4, 8, 16]) {
      const option = el("option", "", String(value));
      option.value = String(value);
      levels.input.appendChild(option);
    }

    levels.input.value = "8";

    controls.append(samples.label, levels.label);

    const graph = el("div", "dc-svg-wrap");
    const hint = el("p", "dc-hint");

    section.append(controls, graph, hint);

    function redraw() {
      const count = Number(samples.input.value);
      const L = Number(levels.input.value);
      const width = 680;

      const toX = (t) => 45 + t * 600;
      const toY = (value) => 115 - value * 76;

      const svg = svgEl("svg", {
        viewBox: `0 0 ${width} 235`,
        role: "img",
        "aria-label":
          "Analog sine wave with editable sampling and quantization"
      });

      svg.appendChild(svgEl("line", {
        x1: 45,
        y1: 115,
        x2: 645,
        y2: 115,
        class: "dc-axis"
      }));

      let analogPath = "";

      for (let i = 0; i <= 260; i++) {
        const t = i / 260;
        const amplitude = Math.sin(2 * Math.PI * t);

        analogPath +=
          `${i ? "L" : "M"}` +
          `${toX(t).toFixed(1)} ` +
          `${toY(amplitude).toFixed(1)} `;
      }

      svg.appendChild(svgEl("path", {
        d: analogPath,
        class: "dc-analog"
      }));

      let quantizedPath = "";
      const codes = [];

      for (let i = 0; i < count; i++) {
        const t = i / count;
        const amplitude = Math.sin(2 * Math.PI * t);

        const index = Math.min(
          L - 1,
          Math.max(
            0,
            Math.floor((amplitude + 1) * L / 2)
          )
        );

        const quantized = -1 + (index + 0.5) * 2 / L;

        const x0 = toX(t);
        const x1 = toX((i + 1) / count);
        const y = toY(quantized).toFixed(1);

        quantizedPath +=
          `${i ? "L" : "M"}` +
          `${x0.toFixed(1)} ${y} ` +
          `L${x1.toFixed(1)} ${y} `;

        svg.appendChild(svgEl("circle", {
          cx: x0,
          cy: toY(amplitude),
          r: 4.8,
          class: "dc-dot"
        }));

        codes.push(
          index
            .toString(2)
            .padStart(Math.log2(L), "0")
        );
      }

      svg.appendChild(svgEl("path", {
        d: quantizedPath,
        class: "dc-quant"
      }));

      svgText(svg, 345, 220, "One signal cycle →");

      graph.replaceChildren(svg);

      hint.textContent =
        `${count} Samples / cycle × ` +
        `${Math.log2(L)} bits / sample = ` +
        `${count * Math.log2(L)} bits. ` +
        `Binary codes: ${codes.join(" ")}. ` +
        "النقاط = Samples؛ الخط البرتقالي = Quantization.";
    }

    samples.input.addEventListener("input", redraw);
    levels.input.addEventListener("change", redraw);

    redraw();

    return section;
  }

  const simulators = {
    LINE: lineCodingSimulator,
    "4B5B": blockCodingSimulator,
    B8ZS: b8zsSimulator,
    PCM: pcmSimulator
  };

  // The existing learning.js already renders "code" blocks.
  // We replace special markers with interactive SVGs.
  const lessonBody = document.getElementById("lesson-body");

  if (!lessonBody) return;

  function mountSimulators() {
    const codeBlocks = lessonBody.querySelectorAll(
      "pre.code-block code"
    );

    for (const code of codeBlocks) {
      const match = /^\[DC-SIM:(LINE|4B5B|B8ZS|PCM)\]$/
        .exec(code.textContent.trim());

      if (!match) continue;

      const section = code.closest(
        "section.lesson-section"
      );

      if (section) {
        section.replaceWith(
          simulators[match[1]]()
        );
      }
    }
  }

  const observer = new MutationObserver(mountSimulators);

  observer.observe(lessonBody, {
    childList: true,
    subtree: true
  });

  mountSimulators();
})();
