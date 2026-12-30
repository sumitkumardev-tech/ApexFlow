import React, { useEffect, useRef, useState } from "react";

function fluidSimulation(canvas) {
  canvas.width = Math.max(1, canvas.clientWidth);
  canvas.height = Math.max(1, canvas.clientHeight);

  let config = {
    SIM_RESOLUTION: 200,
    DYE_RESOLUTION: 512,
    DENSITY_DISSIPATION: 0.958,
    VELOCITY_DISSIPATION: 0.96,
    PRESSURE_DISSIPATION: 0.8,
    PRESSURE_ITERATIONS: 20,
    CURL: 42,
    SPLAT_RADIUS: 0.22,
    SHADING: true,
    COLORFUL: true,
    PAUSED: false,
    BACK_COLOR: { r: 4, g: 5, b: 12 },
    TRANSPARENT: false,
    BLOOM: false,
    BLOOM_ITERATIONS: 8,
    BLOOM_RESOLUTION: 256,
    BLOOM_INTENSITY: 0.8,
    BLOOM_THRESHOLD: 0.8,
    BLOOM_SOFT_KNEE: 0.7,
  };

  function pointerPrototype() {
    this.id = -1;
    this.x = 0;
    this.y = 0;
    this.dx = 0;
    this.dy = 0;
    this.down = false;
    this.moved = false;
    this.everMoved = false;
    this.color = [30, 0, 300];
  }

  let pointers = [];
  let splatStack = [];
  pointers.push(new pointerPrototype());

  const { gl, ext } = getWebGLContext(canvas);
  if (!gl || !ext.formatRGBA) {
    return () => {};
  }

  if (isMobile()) config.SHADING = false;
  if (!ext.supportLinearFiltering) {
    config.SHADING = false;
    config.BLOOM = false;
  }

  function getWebGLContext(canvas) {
    const params = {
      alpha: true,
      depth: false,
      stencil: false,
      antialias: false,
      preserveDrawingBuffer: false,
    };

    let gl = canvas.getContext("webgl2", params);
    const isWebGL2 = !!gl;
    if (!isWebGL2) {
      gl =
        canvas.getContext("webgl", params) ||
        canvas.getContext("experimental-webgl", params);
    }
    if (!gl) {
      return { gl: null, ext: {} };
    }

    let halfFloat = null;
    let supportLinearFiltering = null;
    if (isWebGL2) {
      gl.getExtension("EXT_color_buffer_float");
      supportLinearFiltering = gl.getExtension("OES_texture_float_linear");
    } else {
      halfFloat = gl.getExtension("OES_texture_half_float");
      supportLinearFiltering = gl.getExtension("OES_texture_half_float_linear");
    }

    gl.clearColor(0.0, 0.0, 0.0, 1.0);

    const halfFloatTexType = isWebGL2
      ? gl.HALF_FLOAT
      : halfFloat?.HALF_FLOAT_OES || gl.UNSIGNED_BYTE;

    let formatRGBA;
    let formatRG;
    let formatR;

    if (isWebGL2) {
      formatRGBA = getSupportedFormat(gl, gl.RGBA16F, gl.RGBA, halfFloatTexType);
      formatRG = getSupportedFormat(gl, gl.RG16F, gl.RG, halfFloatTexType);
      formatR = getSupportedFormat(gl, gl.R16F, gl.RED, halfFloatTexType);
    } else {
      formatRGBA = getSupportedFormat(gl, gl.RGBA, gl.RGBA, halfFloatTexType);
      formatRG = getSupportedFormat(gl, gl.RGBA, gl.RGBA, halfFloatTexType);
      formatR = getSupportedFormat(gl, gl.RGBA, gl.RGBA, halfFloatTexType);
    }

    return {
      gl,
      ext: {
        formatRGBA,
        formatRG,
        formatR,
        halfFloatTexType,
        supportLinearFiltering,
      },
    };
  }

  function getSupportedFormat(gl, internalFormat, format, type) {
    if (!supportRenderTextureFormat(gl, internalFormat, format, type)) {
      switch (internalFormat) {
        case gl.R16F:
          return getSupportedFormat(gl, gl.RG16F, gl.RG, type);
        case gl.RG16F:
          return getSupportedFormat(gl, gl.RGBA16F, gl.RGBA, type);
        default:
          return null;
      }
    }

    return { internalFormat, format };
  }

  function supportRenderTextureFormat(gl, internalFormat, format, type) {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, 4, 4, 0, format, type, null);

    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      texture,
      0
    );

    const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
    gl.deleteFramebuffer(fbo);
    gl.deleteTexture(texture);
    return status === gl.FRAMEBUFFER_COMPLETE;
  }

  function isMobile() {
    return /Mobi|Android/i.test(navigator.userAgent);
  }

  class GLProgram {
    constructor(vertexShader, fragmentShader) {
      this.uniforms = {};
      this.program = gl.createProgram();

      gl.attachShader(this.program, vertexShader);
      gl.attachShader(this.program, fragmentShader);
      gl.linkProgram(this.program);

      if (!gl.getProgramParameter(this.program, gl.LINK_STATUS)) {
        throw new Error(gl.getProgramInfoLog(this.program));
      }

      const uniformCount = gl.getProgramParameter(
        this.program,
        gl.ACTIVE_UNIFORMS
      );
      for (let i = 0; i < uniformCount; i++) {
        const uniformName = gl.getActiveUniform(this.program, i).name;
        this.uniforms[uniformName] = gl.getUniformLocation(
          this.program,
          uniformName
        );
      }
    }

    bind() {
      gl.useProgram(this.program);
    }
  }

  function compileShader(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);

    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(shader));
    }

    return shader;
  }

  const baseVertexShader = compileShader(
    gl.VERTEX_SHADER,
    `
    precision highp float;
    attribute vec2 aPosition;
    varying vec2 vUv;
    varying vec2 vL;
    varying vec2 vR;
    varying vec2 vT;
    varying vec2 vB;
    uniform vec2 texelSize;
    void main () {
        vUv = aPosition * 0.5 + 0.5;
        vL = vUv - vec2(texelSize.x, 0.0);
        vR = vUv + vec2(texelSize.x, 0.0);
        vT = vUv + vec2(0.0, texelSize.y);
        vB = vUv - vec2(0.0, texelSize.y);
        gl_Position = vec4(aPosition, 0.0, 1.0);
    }
  `
  );

  const clearShader = compileShader(
    gl.FRAGMENT_SHADER,
    `
    precision mediump float;
    precision mediump sampler2D;
    varying highp vec2 vUv;
    uniform sampler2D uTexture;
    uniform float value;
    void main () {
        gl_FragColor = value * texture2D(uTexture, vUv);
    }
  `
  );

  const colorShader = compileShader(
    gl.FRAGMENT_SHADER,
    `
    precision mediump float;
    uniform vec4 color;
    void main () {
        gl_FragColor = color;
    }
  `
  );

  const backgroundShader = compileShader(
    gl.FRAGMENT_SHADER,
    `
    precision highp float;
    precision highp sampler2D;
    varying vec2 vUv;
    uniform sampler2D uTexture;
    uniform float aspectRatio;
    #define SCALE 25.0
    void main () {
        vec2 uv = floor(vUv * SCALE * vec2(aspectRatio, 1.0));
        float v = mod(uv.x + uv.y, 2.0);
        v = v * 0.1 + 0.8;
        gl_FragColor = vec4(vec3(v), 1.0);
    }
  `
  );

  const displayShader = compileShader(
    gl.FRAGMENT_SHADER,
    `
    precision highp float;
    precision highp sampler2D;
    varying vec2 vUv;
    uniform sampler2D uTexture;
    void main () {
        vec3 C = texture2D(uTexture, vUv).rgb;
        float a = max(C.r, max(C.g, C.b));
        gl_FragColor = vec4(C, a);
    }
  `
  );

  const displayShadingShader = compileShader(
    gl.FRAGMENT_SHADER,
    `
    precision highp float;
    precision highp sampler2D;
    varying vec2 vUv;
    varying vec2 vL;
    varying vec2 vR;
    varying vec2 vT;
    varying vec2 vB;
    uniform sampler2D uTexture;
    uniform vec2 texelSize;
    void main () {
        vec3 L = texture2D(uTexture, vL).rgb;
        vec3 R = texture2D(uTexture, vR).rgb;
        vec3 T = texture2D(uTexture, vT).rgb;
        vec3 B = texture2D(uTexture, vB).rgb;
        vec3 C = texture2D(uTexture, vUv).rgb;
        float dx = length(R) - length(L);
        float dy = length(T) - length(B);
        vec3 n = normalize(vec3(dx, dy, length(texelSize)));
        vec3 l = vec3(0.0, 0.0, 1.0);
        float diffuse = clamp(dot(n, l) + 0.7, 0.7, 1.0);
        C.rgb *= diffuse;
        float a = max(C.r, max(C.g, C.b));
        gl_FragColor = vec4(C, a);
    }
  `
  );

  const splatShader = compileShader(
    gl.FRAGMENT_SHADER,
    `
    precision highp float;
    precision highp sampler2D;
    varying vec2 vUv;
    uniform sampler2D uTarget;
    uniform float aspectRatio;
    uniform vec3 color;
    uniform vec2 point;
    uniform float radius;
    void main () {
        vec2 p = vUv - point.xy;
        p.x *= aspectRatio;
        vec3 splat = exp(-dot(p, p) / radius) * color;
        vec3 base = texture2D(uTarget, vUv).xyz;
        gl_FragColor = vec4(base + splat, 1.0);
    }
  `
  );

  const advectionManualFilteringShader = compileShader(
    gl.FRAGMENT_SHADER,
    `
    precision highp float;
    precision highp sampler2D;
    varying vec2 vUv;
    uniform sampler2D uVelocity;
    uniform sampler2D uSource;
    uniform vec2 texelSize;
    uniform vec2 dyeTexelSize;
    uniform float dt;
    uniform float dissipation;
    vec4 bilerp (sampler2D sam, vec2 uv, vec2 tsize) {
        vec2 st = uv / tsize - 0.5;
        vec2 iuv = floor(st);
        vec2 fuv = fract(st);
        vec4 a = texture2D(sam, (iuv + vec2(0.5, 0.5)) * tsize);
        vec4 b = texture2D(sam, (iuv + vec2(1.5, 0.5)) * tsize);
        vec4 c = texture2D(sam, (iuv + vec2(0.5, 1.5)) * tsize);
        vec4 d = texture2D(sam, (iuv + vec2(1.5, 1.5)) * tsize);
        return mix(mix(a, b, fuv.x), mix(c, d, fuv.x), fuv.y);
    }
    void main () {
        vec2 coord = vUv - dt * bilerp(uVelocity, vUv, texelSize).xy * texelSize;
        gl_FragColor = dissipation * bilerp(uSource, coord, dyeTexelSize);
        gl_FragColor.a = 1.0;
    }
  `
  );

  const advectionShader = compileShader(
    gl.FRAGMENT_SHADER,
    `
    precision highp float;
    precision highp sampler2D;
    varying vec2 vUv;
    uniform sampler2D uVelocity;
    uniform sampler2D uSource;
    uniform vec2 texelSize;
    uniform float dt;
    uniform float dissipation;
    void main () {
        vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * texelSize;
        gl_FragColor = dissipation * texture2D(uSource, coord);
        gl_FragColor.a = 1.0;
    }
  `
  );

  const divergenceShader = compileShader(
    gl.FRAGMENT_SHADER,
    `
    precision mediump float;
    precision mediump sampler2D;
    varying highp vec2 vUv;
    varying highp vec2 vL;
    varying highp vec2 vR;
    varying highp vec2 vT;
    varying highp vec2 vB;
    uniform sampler2D uVelocity;
    void main () {
        float L = texture2D(uVelocity, vL).x;
        float R = texture2D(uVelocity, vR).x;
        float T = texture2D(uVelocity, vT).y;
        float B = texture2D(uVelocity, vB).y;
        vec2 C = texture2D(uVelocity, vUv).xy;
        if (vL.x < 0.0) { L = -C.x; }
        if (vR.x > 1.0) { R = -C.x; }
        if (vT.y > 1.0) { T = -C.y; }
        if (vB.y < 0.0) { B = -C.y; }
        float div = 0.5 * (R - L + T - B);
        gl_FragColor = vec4(div, 0.0, 0.0, 1.0);
    }
  `
  );

  const curlShader = compileShader(
    gl.FRAGMENT_SHADER,
    `
    precision mediump float;
    precision mediump sampler2D;
    varying highp vec2 vUv;
    varying highp vec2 vL;
    varying highp vec2 vR;
    varying highp vec2 vT;
    varying highp vec2 vB;
    uniform sampler2D uVelocity;
    void main () {
        float L = texture2D(uVelocity, vL).y;
        float R = texture2D(uVelocity, vR).y;
        float T = texture2D(uVelocity, vT).x;
        float B = texture2D(uVelocity, vB).x;
        float vorticity = R - L - T + B;
        gl_FragColor = vec4(0.5 * vorticity, 0.0, 0.0, 1.0);
    }
  `
  );

  const vorticityShader = compileShader(
    gl.FRAGMENT_SHADER,
    `
    precision highp float;
    precision highp sampler2D;
    varying vec2 vUv;
    varying vec2 vL;
    varying vec2 vR;
    varying vec2 vT;
    varying vec2 vB;
    uniform sampler2D uVelocity;
    uniform sampler2D uCurl;
    uniform float curl;
    uniform float dt;
    void main () {
        float L = texture2D(uCurl, vL).x;
        float R = texture2D(uCurl, vR).x;
        float T = texture2D(uCurl, vT).x;
        float B = texture2D(uCurl, vB).x;
        float C = texture2D(uCurl, vUv).x;
        vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
        force /= length(force) + 0.0001;
        force *= curl * C;
        force.y *= -1.0;
        vec2 vel = texture2D(uVelocity, vUv).xy;
        gl_FragColor = vec4(vel + force * dt, 0.0, 1.0);
    }
  `
  );

  const pressureShader = compileShader(
    gl.FRAGMENT_SHADER,
    `
    precision mediump float;
    precision mediump sampler2D;
    varying highp vec2 vUv;
    varying highp vec2 vL;
    varying highp vec2 vR;
    varying highp vec2 vT;
    varying highp vec2 vB;
    uniform sampler2D uPressure;
    uniform sampler2D uDivergence;
    vec2 boundary (vec2 uv) {
        return uv;
    }
    void main () {
        float L = texture2D(uPressure, boundary(vL)).x;
        float R = texture2D(uPressure, boundary(vR)).x;
        float T = texture2D(uPressure, boundary(vT)).x;
        float B = texture2D(uPressure, boundary(vB)).x;
        float divergence = texture2D(uDivergence, vUv).x;
        float pressure = (L + R + B + T - divergence) * 0.25;
        gl_FragColor = vec4(pressure, 0.0, 0.0, 1.0);
    }
  `
  );

  const gradientSubtractShader = compileShader(
    gl.FRAGMENT_SHADER,
    `
    precision mediump float;
    precision mediump sampler2D;
    varying highp vec2 vUv;
    varying highp vec2 vL;
    varying highp vec2 vR;
    varying highp vec2 vT;
    varying highp vec2 vB;
    uniform sampler2D uPressure;
    uniform sampler2D uVelocity;
    vec2 boundary (vec2 uv) {
        return uv;
    }
    void main () {
        float L = texture2D(uPressure, boundary(vL)).x;
        float R = texture2D(uPressure, boundary(vR)).x;
        float T = texture2D(uPressure, boundary(vT)).x;
        float B = texture2D(uPressure, boundary(vB)).x;
        vec2 velocity = texture2D(uVelocity, vUv).xy;
        velocity.xy -= vec2(R - L, T - B);
        gl_FragColor = vec4(velocity, 0.0, 1.0);
    }
  `
  );

  const blit = (() => {
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]),
      gl.STATIC_DRAW
    );
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(
      gl.ELEMENT_ARRAY_BUFFER,
      new Uint16Array([0, 1, 2, 0, 2, 3]),
      gl.STATIC_DRAW
    );
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(0);

    return (destination) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, destination);
      gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
    };
  })();

  let simWidth, simHeight, dyeWidth, dyeHeight;
  let density, velocity, divergence, curl, pressure;

  const clearProgram = new GLProgram(baseVertexShader, clearShader);
  const colorProgram = new GLProgram(baseVertexShader, colorShader);
  const backgroundProgram = new GLProgram(baseVertexShader, backgroundShader);
  const displayProgram = new GLProgram(baseVertexShader, displayShader);
  const displayShadingProgram = new GLProgram(
    baseVertexShader,
    displayShadingShader
  );
  const splatProgram = new GLProgram(baseVertexShader, splatShader);
  const advectionProgram = new GLProgram(
    baseVertexShader,
    ext.supportLinearFiltering ? advectionShader : advectionManualFilteringShader
  );
  const divergenceProgram = new GLProgram(baseVertexShader, divergenceShader);
  const curlProgram = new GLProgram(baseVertexShader, curlShader);
  const vorticityProgram = new GLProgram(baseVertexShader, vorticityShader);
  const pressureProgram = new GLProgram(baseVertexShader, pressureShader);
  const gradienSubtractProgram = new GLProgram(
    baseVertexShader,
    gradientSubtractShader
  );

  function initFramebuffers() {
    const simRes = getResolution(config.SIM_RESOLUTION);
    const dyeRes = getResolution(config.DYE_RESOLUTION);

    simWidth = simRes.width;
    simHeight = simRes.height;
    dyeWidth = dyeRes.width;
    dyeHeight = dyeRes.height;

    const texType = ext.halfFloatTexType;
    const rgba = ext.formatRGBA;
    const rg = ext.formatRG || rgba;
    const r = ext.formatR || rgba;
    const filtering = ext.supportLinearFiltering ? gl.LINEAR : gl.NEAREST;

    density =
      density == null
        ? createDoubleFBO(dyeWidth, dyeHeight, rgba.internalFormat, rgba.format, texType, filtering)
        : resizeDoubleFBO(density, dyeWidth, dyeHeight, rgba.internalFormat, rgba.format, texType, filtering);

    velocity =
      velocity == null
        ? createDoubleFBO(simWidth, simHeight, rg.internalFormat, rg.format, texType, filtering)
        : resizeDoubleFBO(velocity, simWidth, simHeight, rg.internalFormat, rg.format, texType, filtering);

    divergence = createFBO(simWidth, simHeight, r.internalFormat, r.format, texType, gl.NEAREST);
    curl = createFBO(simWidth, simHeight, r.internalFormat, r.format, texType, gl.NEAREST);
    pressure = createDoubleFBO(simWidth, simHeight, r.internalFormat, r.format, texType, gl.NEAREST);
  }

  function createFBO(w, h, internalFormat, format, type, param) {
    gl.activeTexture(gl.TEXTURE0);
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, param);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, param);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, w, h, 0, format, type, null);

    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    gl.viewport(0, 0, w, h);
    gl.clear(gl.COLOR_BUFFER_BIT);

    return {
      texture,
      fbo,
      width: w,
      height: h,
      attach(id) {
        gl.activeTexture(gl.TEXTURE0 + id);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        return id;
      },
    };
  }

  function createDoubleFBO(w, h, internalFormat, format, type, param) {
    let fbo1 = createFBO(w, h, internalFormat, format, type, param);
    let fbo2 = createFBO(w, h, internalFormat, format, type, param);
    return {
      get read() {
        return fbo1;
      },
      set read(value) {
        fbo1 = value;
      },
      get write() {
        return fbo2;
      },
      set write(value) {
        fbo2 = value;
      },
      swap() {
        const temp = fbo1;
        fbo1 = fbo2;
        fbo2 = temp;
      },
    };
  }

  function resizeFBO(target, w, h, internalFormat, format, type, param) {
    const newFBO = createFBO(w, h, internalFormat, format, type, param);
    clearProgram.bind();
    gl.uniform1i(clearProgram.uniforms.uTexture, target.attach(0));
    gl.uniform1f(clearProgram.uniforms.value, 1);
    blit(newFBO.fbo);
    return newFBO;
  }

  function resizeDoubleFBO(target, w, h, internalFormat, format, type, param) {
    target.read = resizeFBO(target.read, w, h, internalFormat, format, type, param);
    target.write = createFBO(w, h, internalFormat, format, type, param);
    return target;
  }

  initFramebuffers();
  multipleSplats(34);
  for (let i = 0; i < 8; i++) {
    splatStack.push(10 + Math.floor(Math.random() * 10));
  }

  let lastColorChangeTime = Date.now();
  let virtualSeeded = false;
  let orbitAngle = 0;
  let vPrevX = 0;
  let vPrevY = 0;
  let virtualColor = null;
  let lastVColorTime = 0;
  const engineStart = Date.now();
  const ORBIT_RADIUS = 300;
  const ORBIT_SPEED = 0.026;
  const ORBIT_START_DELAY = 700;

  let rafHandle = 0;
  let destroyed = false;

  update();

  function update() {
    if (destroyed) return;
    resizeCanvas();
    driveVirtualPointer();
    input();
    if (!config.PAUSED) step(0.016);
    render(null);
    rafHandle = requestAnimationFrame(update);
  }

  function driveVirtualPointer() {
    if (Date.now() - engineStart < ORBIT_START_DELAY) return;
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const base = Math.min(ORBIT_RADIUS, canvas.width * 0.35, canvas.height * 0.35);
    const r = base * (0.72 + 0.28 * Math.sin(orbitAngle * 0.37));
    orbitAngle += ORBIT_SPEED;
    const x = cx + Math.cos(orbitAngle) * r;
    const y = cy + Math.sin(orbitAngle) * r;
    if (!virtualSeeded) {
      virtualSeeded = true;
      vPrevX = x;
      vPrevY = y;
      return;
    }
    if (!virtualColor || Date.now() - lastVColorTime > 120) {
      virtualColor = generateColor();
      virtualColor.r *= 3.2;
      virtualColor.g *= 3.2;
      virtualColor.b *= 3.2;
      lastVColorTime = Date.now();
    }
    const dx = (x - vPrevX) * 9.0;
    const dy = (y - vPrevY) * 9.0;
    vPrevX = x;
    vPrevY = y;
    splat(x, y, dx, dy, virtualColor);
  }

  function input() {
    if (splatStack.length > 0) multipleSplats(splatStack.pop());

    for (let i = 0; i < pointers.length; i++) {
      const p = pointers[i];
      if (p.moved) {
        splat(p.x, p.y, p.dx, p.dy, p.color);
        p.moved = false;
      }
    }

    if (!config.COLORFUL) return;

    if (lastColorChangeTime + 100 < Date.now()) {
      lastColorChangeTime = Date.now();
      for (let i = 0; i < pointers.length; i++) {
        pointers[i].color = generateColor();
      }
    }
  }

  function step(dt) {
    gl.disable(gl.BLEND);
    gl.viewport(0, 0, simWidth, simHeight);

    curlProgram.bind();
    gl.uniform2f(curlProgram.uniforms.texelSize, 1.0 / simWidth, 1.0 / simHeight);
    gl.uniform1i(curlProgram.uniforms.uVelocity, velocity.read.attach(0));
    blit(curl.fbo);

    vorticityProgram.bind();
    gl.uniform2f(vorticityProgram.uniforms.texelSize, 1.0 / simWidth, 1.0 / simHeight);
    gl.uniform1i(vorticityProgram.uniforms.uVelocity, velocity.read.attach(0));
    gl.uniform1i(vorticityProgram.uniforms.uCurl, curl.attach(1));
    gl.uniform1f(vorticityProgram.uniforms.curl, config.CURL);
    gl.uniform1f(vorticityProgram.uniforms.dt, dt);
    blit(velocity.write.fbo);
    velocity.swap();

    divergenceProgram.bind();
    gl.uniform2f(divergenceProgram.uniforms.texelSize, 1.0 / simWidth, 1.0 / simHeight);
    gl.uniform1i(divergenceProgram.uniforms.uVelocity, velocity.read.attach(0));
    blit(divergence.fbo);

    clearProgram.bind();
    gl.uniform1i(clearProgram.uniforms.uTexture, pressure.read.attach(0));
    gl.uniform1f(clearProgram.uniforms.value, config.PRESSURE_DISSIPATION);
    blit(pressure.write.fbo);
    pressure.swap();

    pressureProgram.bind();
    gl.uniform2f(pressureProgram.uniforms.texelSize, 1.0 / simWidth, 1.0 / simHeight);
    gl.uniform1i(pressureProgram.uniforms.uDivergence, divergence.attach(0));
    for (let i = 0; i < config.PRESSURE_ITERATIONS; i++) {
      gl.uniform1i(pressureProgram.uniforms.uPressure, pressure.read.attach(1));
      blit(pressure.write.fbo);
      pressure.swap();
    }

    gradienSubtractProgram.bind();
    gl.uniform2f(gradienSubtractProgram.uniforms.texelSize, 1.0 / simWidth, 1.0 / simHeight);
    gl.uniform1i(gradienSubtractProgram.uniforms.uPressure, pressure.read.attach(0));
    gl.uniform1i(gradienSubtractProgram.uniforms.uVelocity, velocity.read.attach(1));
    blit(velocity.write.fbo);
    velocity.swap();

    advectionProgram.bind();
    gl.uniform2f(advectionProgram.uniforms.texelSize, 1.0 / simWidth, 1.0 / simHeight);
    if (!ext.supportLinearFiltering) {
      gl.uniform2f(advectionProgram.uniforms.dyeTexelSize, 1.0 / simWidth, 1.0 / simHeight);
    }
    const velocityId = velocity.read.attach(0);
    gl.uniform1i(advectionProgram.uniforms.uVelocity, velocityId);
    gl.uniform1i(advectionProgram.uniforms.uSource, velocityId);
    gl.uniform1f(advectionProgram.uniforms.dt, dt);
    gl.uniform1f(advectionProgram.uniforms.dissipation, config.VELOCITY_DISSIPATION);
    blit(velocity.write.fbo);
    velocity.swap();

    gl.viewport(0, 0, dyeWidth, dyeHeight);

    if (!ext.supportLinearFiltering) {
      gl.uniform2f(advectionProgram.uniforms.dyeTexelSize, 1.0 / dyeWidth, 1.0 / dyeHeight);
    }
    gl.uniform1i(advectionProgram.uniforms.uVelocity, velocity.read.attach(0));
    gl.uniform1i(advectionProgram.uniforms.uSource, density.read.attach(1));
    gl.uniform1f(advectionProgram.uniforms.dissipation, config.DENSITY_DISSIPATION);
    blit(density.write.fbo);
    density.swap();
  }

  function render(target) {
    if (target == null || !config.TRANSPARENT) {
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.enable(gl.BLEND);
    } else {
      gl.disable(gl.BLEND);
    }

    const width = target == null ? gl.drawingBufferWidth : dyeWidth;
    const height = target == null ? gl.drawingBufferHeight : dyeHeight;

    gl.viewport(0, 0, width, height);

    if (!config.TRANSPARENT) {
      colorProgram.bind();
      const bc = config.BACK_COLOR;
      gl.uniform4f(colorProgram.uniforms.color, bc.r / 255, bc.g / 255, bc.b / 255, 1);
      blit(target);
    }

    if (target == null && config.TRANSPARENT) {
      backgroundProgram.bind();
      gl.uniform1f(backgroundProgram.uniforms.aspectRatio, canvas.width / Math.max(1, canvas.height));
      blit(null);
    }

    if (config.SHADING) {
      displayShadingProgram.bind();
      gl.uniform2f(displayShadingProgram.uniforms.texelSize, 1.0 / width, 1.0 / height);
      gl.uniform1i(displayShadingProgram.uniforms.uTexture, density.read.attach(0));
    } else {
      displayProgram.bind();
      gl.uniform1i(displayProgram.uniforms.uTexture, density.read.attach(0));
    }

    blit(target);
  }

  function splat(x, y, dx, dy, color) {
    gl.viewport(0, 0, simWidth, simHeight);
    splatProgram.bind();
    gl.uniform1i(splatProgram.uniforms.uTarget, velocity.read.attach(0));
    gl.uniform1f(splatProgram.uniforms.aspectRatio, canvas.width / Math.max(1, canvas.height));
    gl.uniform2f(splatProgram.uniforms.point, x / Math.max(1, canvas.width), 1.0 - y / Math.max(1, canvas.height));
    gl.uniform3f(splatProgram.uniforms.color, dx, -dy, 1.0);
    gl.uniform1f(splatProgram.uniforms.radius, config.SPLAT_RADIUS / 100.0);
    blit(velocity.write.fbo);
    velocity.swap();

    gl.viewport(0, 0, dyeWidth, dyeHeight);
    gl.uniform1i(splatProgram.uniforms.uTarget, density.read.attach(0));
    gl.uniform3f(splatProgram.uniforms.color, color.r, color.g, color.b);
    blit(density.write.fbo);
    density.swap();
  }

  function multipleSplats(amount) {
    for (let i = 0; i < amount; i++) {
      const color = generateColor();
      color.r *= 10.0;
      color.g *= 10.0;
      color.b *= 10.0;
      const x = canvas.width * Math.random();
      const y = canvas.height * Math.random();
      const dx = 1000 * (Math.random() - 0.5);
      const dy = 1000 * (Math.random() - 0.5);
      splat(x, y, dx, dy, color);
    }
  }

  function resizeCanvas() {
    const nextW = Math.max(1, canvas.clientWidth);
    const nextH = Math.max(1, canvas.clientHeight);
    if (canvas.width !== nextW || canvas.height !== nextH) {
      canvas.width = nextW;
      canvas.height = nextH;
      initFramebuffers();
    }
  }

  function pointerPos(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return { x: clientX - rect.left, y: clientY - rect.top };
  }

  const teardown = [];
  function on(target, type, handler, opts) {
    target.addEventListener(type, handler, opts);
    teardown.push(() => target.removeEventListener(type, handler, opts));
  }

  on(window, "mousemove", (e) => {
    const { x, y } = pointerPos(e.clientX, e.clientY);
    const p = pointers[0];
    if (!p.everMoved) {
      p.everMoved = true;
      p.x = x;
      p.y = y;
      p.down = true;
      return;
    }
    p.down = true;
    p.moved = true;
    p.dx = (x - p.x) * 5.0;
    p.dy = (y - p.y) * 5.0;
    p.x = x;
    p.y = y;
    p.color = generateColor();
  });

  on(
    window,
    "touchmove",
    (e) => {
      const touches = e.targetTouches;
      for (let i = 0; i < touches.length; i++) {
        if (i >= pointers.length) pointers.push(new pointerPrototype());
        const p = pointers[i];
        const { x, y } = pointerPos(touches[i].clientX, touches[i].clientY);
        p.down = true;
        p.moved = p.everMoved === true;
        p.everMoved = true;
        p.dx = (x - p.x) * 8.0;
        p.dy = (y - p.y) * 8.0;
        p.x = x;
        p.y = y;
      }
    },
    { passive: true }
  );

  on(
    window,
    "touchstart",
    (e) => {
      const touches = e.targetTouches;
      for (let i = 0; i < touches.length; i++) {
        if (i >= pointers.length) pointers.push(new pointerPrototype());
        const p = pointers[i];
        const { x, y } = pointerPos(touches[i].clientX, touches[i].clientY);
        p.id = touches[i].identifier;
        p.down = true;
        p.x = x;
        p.y = y;
        p.color = generateColor();
      }
    },
    { passive: true }
  );

  on(window, "mouseup", () => {
    pointers[0].down = false;
  });

  on(window, "touchend", (e) => {
    const touches = e.changedTouches;
    for (let i = 0; i < touches.length; i++) {
      for (let j = 0; j < pointers.length; j++) {
        if (touches[i].identifier === pointers[j].id) pointers[j].down = false;
      }
    }
  });

  function generateColor() {
    const h = 0.5 + Math.random() * 0.42;
    const c = HSVtoRGB(h, 0.95, 1.0);
    c.r *= 0.92;
    c.g *= 0.92;
    c.b *= 0.92;
    return c;
  }

  function HSVtoRGB(h, s, v) {
    let r, g, b;
    const i = Math.floor(h * 6);
    const f = h * 6 - i;
    const p = v * (1 - s);
    const q = v * (1 - f * s);
    const t = v * (1 - (1 - f) * s);

    switch (i % 6) {
      case 0: r = v; g = t; b = p; break;
      case 1: r = q; g = v; b = p; break;
      case 2: r = p; g = v; b = t; break;
      case 3: r = p; g = q; b = v; break;
      case 4: r = t; g = p; b = v; break;
      default: r = v; g = p; b = q; break;
    }
    return { r, g, b };
  }

  function getResolution(resolution) {
    let aspectRatio = gl.drawingBufferWidth / Math.max(1, gl.drawingBufferHeight);
    if (aspectRatio < 1) aspectRatio = 1.0 / aspectRatio;
    const max = Math.round(resolution * aspectRatio);
    const min = Math.round(resolution);
    return gl.drawingBufferWidth > gl.drawingBufferHeight
      ? { width: max, height: min }
      : { width: min, height: max };
  }

  return function destroy() {
    destroyed = true;
    if (rafHandle) cancelAnimationFrame(rafHandle);
    for (const off of teardown) off();
  };
}

const HEADING_WORDS = "Your AI Workspace in Perfect Flow".split(" ");
const SUBLINE_WORDS =
  "Think faster, sync smarter, and command your day from one sleek, distraction-free hub.".split(
    " "
  );

const NAV_INFO = {
  features: {
    label: "Features",
    title: "Everything You Need in One Hub",
    description:
      "ApexFlow combines your daily productivity tools into a single glass workspace with automatic cloud sync.",
    points: [
      "Todo List & Daily Planner to organize your day clearly",
      "Habits tracker, Pomodoro Timer, and Daily Goals",
      "Motivation feed & live Weather right inside the dashboard",
    ],
  },
  ai: {
    label: "Apex AI",
    title: "Real-Time AI Assistant Built In",
    description:
      "Chat with Apex AI directly inside your workspace to brainstorm, debug code, plan schedules, and get instant answers.",
    points: [
      "Smooth streaming responses with zero tab switching",
      "Context-aware conversations synced with your account",
      "Clean distraction-free chat layout",
    ],
  },
  voice: {
    label: "Voice Sync",
    title: "Personalized Voice Experience",
    description:
      "Choose your preferred profile tone during signup so Apex AI adapts to how you like to interact.",
    points: [
      "Voice tone preference saved securely to your user profile",
      "Automatically restored whenever you log in across devices",
      "Easily editable anytime from your workspace settings",
    ],
  },
  security: {
    label: "Security",
    title: "Protected by Design",
    description:
      "Your workspace, chats, and personal settings stay private and synced behind industry-standard authentication.",
    points: [
      "Bcrypt password hashing and JWT session tokens",
      "Rate-limited auth routes to prevent brute-force attempts",
      "Email OTP verification for signup and password resets",
    ],
  },
};

export default function LandingPage({ onGetStarted, onLogin }) {
  const canvasRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const [activeInfoKey, setActiveInfoKey] = useState(null);

  useEffect(() => {
    const fontId = "apex-onest-font";
    if (!document.getElementById(fontId)) {
      const link = document.createElement("link");
      link.id = fontId;
      link.rel = "stylesheet";
      link.href =
        "https://fonts.googleapis.com/css2?family=Onest:wght@400;500&display=swap";
      document.head.appendChild(link);
    }

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let destroyFluid = null;
    if (canvasRef.current && !reducedMotion) {
      try {
        destroyFluid = fluidSimulation(canvasRef.current);
      } catch (err) {
        console.warn("[FluidSim skipped]", err.message);
      }
    }

    const r1 = requestAnimationFrame(() => {
      requestAnimationFrame(() => setVisible(true));
    });

    return () => {
      cancelAnimationFrame(r1);
      if (destroyFluid) destroyFluid();
    };
  }, []);

  useEffect(() => {
    if (!activeInfoKey) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e) => {
      if (e.key === "Escape") setActiveInfoKey(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeInfoKey]);

  const activeInfo = activeInfoKey ? NAV_INFO[activeInfoKey] : null;

  return (
    <section className="af-hero">
      <style>{`
        .af-hero {
          --af-base: #04050c;
          --af-heading: #eef0f6;
          --af-muted: #b9becf;
          --af-on-media: #ffffff;
          --af-inv: #ffffff;
          --af-inv-fg: #2f2f33;
          --af-glass: rgba(255, 255, 255, 0.08);
          --af-glass-border: rgba(255, 255, 255, 0.16);
          --af-scrim: rgba(4, 5, 12, 0.46);
          --af-scrim-strong: rgba(4, 5, 12, 0.68);
          --af-scrim-soft: rgba(4, 5, 12, 0.12);
          --af-ease: cubic-bezier(0.2, 0, 0, 1);
          --af-ease-out: cubic-bezier(0.33, 1, 0.68, 1);

          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 100lvh;
          width: 100vw;
          overflow: hidden;
          background: var(--af-base);
          color: var(--af-heading);
          font-family: "Onest", sans-serif;
          text-align: center;
          padding: 0 20px;
          -webkit-font-smoothing: antialiased;
        }

        @media (min-width: 640px) {
          .af-hero { padding: 0 40px; }
        }

        .af-canvas {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          z-index: 0;
          pointer-events: none;
          display: block;
        }

        .af-scrim {
          position: absolute;
          inset: 0;
          z-index: 1;
          pointer-events: none;
          background: radial-gradient(
            115% 95% at 50% 46%,
            var(--af-scrim-strong) 0%,
            var(--af-scrim-strong) 24%,
            var(--af-scrim) 52%,
            var(--af-scrim-soft) 100%
          );
        }

        .af-pill {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          height: 44px;
          border-radius: 9999px;
          background: var(--af-inv);
          padding: 0 24px;
          font-size: 14.5px;
          font-weight: 500;
          color: var(--af-inv-fg);
          box-shadow: 0 1px 2px rgba(0,0,0,0.05);
          transition: background 150ms var(--af-ease);
          cursor: pointer;
          white-space: nowrap;
          flex-shrink: 0;
          border: none;
        }
        .af-pill:hover { background: rgba(255,255,255,0.85); }
        .af-pill:focus-visible { outline: none; box-shadow: 0 0 0 2px rgba(255,255,255,0.7); }

        .af-pill-glass {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          height: 44px;
          padding: 0 22px;
          border-radius: 9999px;
          border: 1px solid var(--af-glass-border);
          background: var(--af-glass);
          color: var(--af-heading);
          font-size: 14.5px;
          font-weight: 500;
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          cursor: pointer;
          white-space: nowrap;
          transition: background 150ms var(--af-ease), border-color 150ms var(--af-ease);
        }
        .af-pill-glass:hover {
          background: rgba(255,255,255,0.14);
          border-color: rgba(255,255,255,0.28);
        }

        .af-nav {
          position: absolute;
          inset-inline: 0;
          top: 0;
          z-index: 20;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 20px;
        }
        @media (min-width: 640px) {
          .af-nav { padding: 28px 40px; }
        }

        .af-brand {
          display: flex;
          align-items: center;
          gap: 10px;
          font-weight: 500;
          font-size: 18.5px;
          color: var(--af-on-media);
          letter-spacing: -0.01em;
          text-decoration: none;
        }
        @media (min-width: 640px) { .af-brand { font-size: 22px; } }
        .af-brand svg { width: 22px; height: 22px; flex-shrink: 0; }
        @media (min-width: 640px) { .af-brand svg { width: 24px; height: 24px; } }

        .af-nav-links {
          display: none;
          position: absolute;
          left: 50%;
          transform: translateX(-50%);
          height: 48px;
          align-items: center;
          gap: 8px;
          border-radius: 9999px;
          border: 1px solid var(--af-glass-border);
          background: var(--af-glass);
          padding: 0 10px;
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
        }
        @media (min-width: 640px) { .af-nav-links { display: flex; } }

        .af-nav-btn {
          height: 34px;
          padding: 0 16px;
          border-radius: 9999px;
          font-size: 14.5px;
          color: var(--af-muted);
          background: transparent;
          border: none;
          cursor: pointer;
          transition: color 150ms var(--af-ease), background 150ms var(--af-ease);
          white-space: nowrap;
        }
        .af-nav-btn:hover,
        .af-nav-btn.is-active {
          color: var(--af-heading);
          background: rgba(255,255,255,0.12);
        }

        .af-nav-actions {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .af-nav .af-pill,
        .af-nav .af-pill-glass {
          height: 40px;
          font-size: 13.5px;
          padding: 0 18px;
        }
        @media (min-width: 640px) {
          .af-nav .af-pill,
          .af-nav .af-pill-glass {
            height: 44px;
            font-size: 15px;
            padding: 0 22px;
          }
        }

        .af-center {
          position: relative;
          z-index: 10;
          display: flex;
          flex-direction: column;
          align-items: center;
          width: 100%;
          max-width: 360px;
        }
        @media (min-width: 640px) { .af-center { max-width: 640px; } }
        @media (min-width: 1024px) { .af-center { max-width: 832px; } }

        .af-badge {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          border-radius: 9999px;
          border: 1px solid var(--af-glass-border);
          background: var(--af-glass);
          padding: 6px 14px;
          font-size: 11.5px;
          font-weight: 500;
          color: var(--af-muted);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
        }
        @media (min-width: 640px) { .af-badge { font-size: 13px; } }

        .af-heading {
          margin-top: 20px;
          max-width: 320px;
          font-size: 32px;
          font-weight: 500;
          line-height: 1.1;
          letter-spacing: -0.02em;
          color: var(--af-heading);
          text-align: center;
        }
        @media (min-width: 640px) {
          .af-heading { margin-top: 28px; max-width: 544px; font-size: 56px; }
        }
        @media (min-width: 1024px) {
          .af-heading { max-width: 736px; font-size: 80px; }
        }

        .af-subline {
          margin-top: 16px;
          max-width: 320px;
          font-size: 16px;
          line-height: 1.5;
          color: var(--af-muted);
        }
        @media (min-width: 640px) {
          .af-subline { margin-top: 20px; max-width: 544px; font-size: 17.5px; }
        }
        @media (min-width: 1024px) {
          .af-subline { max-width: none; font-size: 19.2px; }
        }

        .af-cta-row {
          margin-top: 28px;
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: center;
          gap: 12px;
        }
        @media (min-width: 640px) { .af-cta-row { margin-top: 38px; gap: 14px; } }

        .af-footer {
          position: absolute;
          inset-inline: 0;
          bottom: 0;
          z-index: 20;
          display: flex;
          justify-content: center;
          padding: 20px;
          font-size: 11.5px;
          color: var(--af-muted);
        }
        @media (min-width: 640px) { .af-footer { padding: 24px 40px; font-size: 13px; } }

        .af-modal-backdrop {
          position: fixed;
          inset: 0;
          z-index: 50;
          background: rgba(4, 5, 12, 0.72);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          animation: afFadeIn 180ms var(--af-ease);
        }

        .af-modal-card {
          position: relative;
          width: 100%;
          max-width: 480px;
          text-align: left;
          border-radius: 24px;
          border: 1px solid var(--af-glass-border);
          background: rgba(255, 255, 255, 0.08);
          backdrop-filter: blur(24px);
          -webkit-backdrop-filter: blur(24px);
          padding: 28px;
          box-shadow: 0 28px 80px rgba(0, 0, 0, 0.85);
          animation: afPopIn 220ms var(--af-ease);
        }

        .af-modal-close {
          position: absolute;
          top: 18px;
          right: 18px;
          width: 32px;
          height: 32px;
          border-radius: 9999px;
          border: 1px solid rgba(255,255,255,0.16);
          background: rgba(255,255,255,0.08);
          color: var(--af-muted);
          font-size: 18px;
          line-height: 1;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: color 150ms, background 150ms;
        }
        .af-modal-close:hover {
          color: #ffffff;
          background: rgba(255,255,255,0.16);
        }

        .af-modal-tag {
          display: inline-block;
          font-size: 11px;
          font-weight: 500;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #67e8f9;
          margin-bottom: 10px;
        }

        .af-modal-title {
          font-size: 22px;
          font-weight: 500;
          color: var(--af-heading);
          margin-bottom: 10px;
          padding-right: 32px;
        }

        .af-modal-desc {
          font-size: 14.5px;
          line-height: 1.55;
          color: var(--af-muted);
          margin-bottom: 18px;
        }

        .af-modal-list {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 10px;
          margin-bottom: 22px;
          padding: 0;
        }

        .af-modal-list li {
          font-size: 13.5px;
          color: #eef0f6;
          display: flex;
          align-items: flex-start;
          gap: 10px;
          line-height: 1.45;
        }

        .af-modal-dot {
          width: 6px;
          height: 6px;
          border-radius: 9999px;
          background: #67e8f9;
          margin-top: 7px;
          flex-shrink: 0;
        }

        @keyframes afFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes afPopIn {
          from { opacity: 0; transform: translateY(10px) scale(0.97); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }

        .af-reveal {
          opacity: 0;
          transition: opacity 700ms var(--af-ease), transform 700ms var(--af-ease);
          will-change: opacity, transform;
        }
        .af-from-top { transform: translateY(-12px); }
        .af-from-bottom { transform: translateY(20px); }
        .af-reveal.is-in { opacity: 1; transform: translateY(0); }

        .af-word {
          display: inline-block;
          opacity: 0;
          will-change: opacity, transform;
        }
        .af-heading .af-word {
          transform: translateY(26px);
          transition: opacity 720ms var(--af-ease-out), transform 720ms var(--af-ease-out);
        }
        .af-subline .af-word {
          transform: translateY(14px);
          transition: opacity 600ms var(--af-ease-out), transform 600ms var(--af-ease-out);
        }
        .af-word.is-in { opacity: 1; transform: translateY(0); }
      `}</style>

      {/* 1. WebGL Fluid Canvas */}
      <canvas ref={canvasRef} className="af-canvas" aria-hidden="true" />

      {/* 2. Radial Scrim */}
      <div className="af-scrim" aria-hidden="true" />

      {/* 3. Top Navbar */}
      <header
        className={`af-nav af-reveal af-from-top ${visible ? "is-in" : ""}`}
        style={{ transitionDelay: "150ms" }}
      >
        <a
          href="/"
          className="af-brand"
          onClick={(e) => {
            e.preventDefault();
            setActiveInfoKey(null);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        >
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M2.5 9c2.5 0 2.5 4.2 5 4.2S10 9 12 9s2.5 4.2 5 4.2S19.5 9 21.5 9"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <path
              d="M2.5 15c2.5 0 2.5 4.2 5 4.2S10 15 12 15s2.5 4.2 5 4.2S19.5 15 21.5 15"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              opacity="0.5"
            />
          </svg>
          <span>ApexFlow</span>
        </a>

        <nav className="af-nav-links" aria-label="Primary navigation">
          {Object.entries(NAV_INFO).map(([key, item]) => (
            <button
              key={key}
              type="button"
              className={`af-nav-btn ${activeInfoKey === key ? "is-active" : ""}`}
              onClick={() => setActiveInfoKey(key)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="af-nav-actions">
          <button type="button" className="af-pill-glass" onClick={onLogin}>
            Login
          </button>
          <button
            type="button"
            className="af-pill"
            onClick={() => onGetStarted && onGetStarted("")}
          >
            Get Started
          </button>
        </div>
      </header>

      {/* 4. Center Hero Column */}
      <div className="af-center">
        <span
          className={`af-badge af-reveal af-from-top ${visible ? "is-in" : ""}`}
          style={{ transitionDelay: "300ms" }}
        >
          Flowstate Engine • Live Sync
        </span>

        <h1 className="af-heading">
          {HEADING_WORDS.map((word, i) => (
            <React.Fragment key={i}>
              <span
                className={`af-word ${visible ? "is-in" : ""}`}
                style={{ transitionDelay: `${480 + i * 85}ms` }}
              >
                {word}
              </span>
              {i < HEADING_WORDS.length - 1 ? " " : ""}
            </React.Fragment>
          ))}
        </h1>

        <p className="af-subline">
          {SUBLINE_WORDS.map((word, i) => (
            <React.Fragment key={i}>
              <span
                className={`af-word ${visible ? "is-in" : ""}`}
                style={{ transitionDelay: `${1150 + i * 22}ms` }}
              >
                {word}
              </span>
              {i < SUBLINE_WORDS.length - 1 ? " " : ""}
            </React.Fragment>
          ))}
        </p>

        <div
          className={`af-cta-row af-reveal af-from-bottom ${visible ? "is-in" : ""}`}
          style={{ transitionDelay: "1450ms" }}
        >
          <button
            type="button"
            className="af-pill"
            onClick={() => onGetStarted && onGetStarted("")}
          >
            Get Started
          </button>
          <button type="button" className="af-pill-glass" onClick={onLogin}>
            I already have an account
          </button>
        </div>
      </div>

      {/* 5. Footer */}
      <footer
        className={`af-footer af-reveal af-from-bottom ${visible ? "is-in" : ""}`}
        style={{ transitionDelay: "1650ms" }}
      >
        <p>© 2026 ApexFlow — engineered for deep work.</p>
      </footer>

      {/* Navbar Info Modal */}
      {activeInfo && (
        <div
          className="af-modal-backdrop"
          onClick={() => setActiveInfoKey(null)}
        >
          <div
            className="af-modal-card"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="af-modal-title"
          >
            <button
              type="button"
              className="af-modal-close"
              aria-label="Close"
              onClick={() => setActiveInfoKey(null)}
            >
              ×
            </button>
            <span className="af-modal-tag">{activeInfo.label}</span>
            <h2 id="af-modal-title" className="af-modal-title">
              {activeInfo.title}
            </h2>
            <p className="af-modal-desc">{activeInfo.description}</p>
            <ul className="af-modal-list">
              {activeInfo.points.map((point, idx) => (
                <li key={idx}>
                  <span className="af-modal-dot" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <button
              type="button"
              className="af-pill"
              onClick={() => {
                setActiveInfoKey(null);
                if (onGetStarted) onGetStarted("");
              }}
            >
              Get Started
            </button>
          </div>
        </div>
      )}
    </section>
  );
}