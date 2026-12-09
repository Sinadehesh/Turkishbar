// Liquid layer behind the page.
// A small fluid simulation that the mouse stirs. Where the liquid flows, cut-outs of
// tile photos show through, lit by a loop of liquid gold that also forms the rims.
// Each section of the page has its own "ink" (data-ink="0|1|2" on the section).
// Computers: the mouse stirs it. Phones and tablets: scrolling stirs it, from where the
// finger last touched, with smaller files and a fainter wash.
// Loaded by main.js after the page has loaded (on phones, once the visitor scrolls),
// never when the visitor has asked for less motion or to save data. No libraries.
(function () {
  "use strict";
  var TOUCH = !(window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches);
  var BASE = "/liquid/";
  var SM = TOUCH ? "-sm" : "";
  var INKS = ["ink-blue" + SM + ".webp", "ink-glass" + SM + ".webp", "ink-tiles" + SM + ".webp"];
  // Size in CSS pixels at which each cut-out repeats (mirrored), so it stays sharp.
  var K = TOUCH ? 0.6 : 1;
  var TILE = [
    [1000 * K, 480 * K],
    [720 * K, 471 * K],
    [900 * K, 439 * K],
  ];
  var SIM = TOUCH ? 96 : 128;
  var DYE = TOUCH ? 448 : 640;
  var PRESSURE_STEPS = TOUCH ? 14 : 20;
  var CURL = 26;
  var VEL_FADE = 0.45;
  var DYE_FADE = 1.7;
  var FORCE = 5200;
  var RADIUS = TOUCH ? 0.004 : 0.0016;
  var ALPHA = TOUCH ? 0.8 : 1;
  var IDLE_MS = 6500;

  var canvas = document.createElement("canvas");
  canvas.className = "liquid";
  canvas.setAttribute("aria-hidden", "true");
  var gl = canvas.getContext("webgl2", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "low-power",
  });
  if (!gl) return;
  if (!gl.getExtension("EXT_color_buffer_float") && !gl.getExtension("EXT_color_buffer_half_float")) return;

  // ---------- Shaders ----------
  var VS =
    "#version 300 es\nprecision highp float;in vec2 aPos;uniform vec2 texel;out vec2 vUv,vL,vR,vT,vB;" +
    "void main(){vUv=aPos*.5+.5;vL=vUv-vec2(texel.x,0.);vR=vUv+vec2(texel.x,0.);vT=vUv+vec2(0.,texel.y);vB=vUv-vec2(0.,texel.y);gl_Position=vec4(aPos,0.,1.);}";
  var HEAD = "#version 300 es\nprecision highp float;precision highp sampler2D;in vec2 vUv,vL,vR,vT,vB;out vec4 o;";
  var FS = {
    splat:
      "uniform sampler2D uTarget;uniform float aspect,radius;uniform vec4 color;uniform vec2 point;" +
      "void main(){vec2 p=vUv-point;p.x*=aspect;o=texture(uTarget,vUv)+exp(-dot(p,p)/radius)*color;}",
    advect:
      "uniform sampler2D uVelocity,uSource;uniform vec2 simTexel;uniform float dt,fade;" +
      "void main(){vec2 c=vUv-dt*texture(uVelocity,vUv).xy*simTexel;o=texture(uSource,c)/(1.+fade*dt);}",
    curl:
      "uniform sampler2D uVelocity;void main(){float L=texture(uVelocity,vL).y,R=texture(uVelocity,vR).y,T=texture(uVelocity,vT).x,B=texture(uVelocity,vB).x;o=vec4(.5*(R-L-T+B),0.,0.,1.);}",
    vorticity:
      "uniform sampler2D uVelocity,uCurl;uniform float curl,dt;" +
      "void main(){float L=texture(uCurl,vL).x,R=texture(uCurl,vR).x,T=texture(uCurl,vT).x,B=texture(uCurl,vB).x,C=texture(uCurl,vUv).x;" +
      "vec2 f=.5*vec2(abs(T)-abs(B),abs(R)-abs(L));f/=length(f)+1e-4;f*=curl*C;f.y*=-1.;" +
      "o=vec4(clamp(texture(uVelocity,vUv).xy+f*dt,-1000.,1000.),0.,1.);}",
    divergence:
      "uniform sampler2D uVelocity;void main(){float L=texture(uVelocity,vL).x,R=texture(uVelocity,vR).x,T=texture(uVelocity,vT).y,B=texture(uVelocity,vB).y;" +
      "vec2 C=texture(uVelocity,vUv).xy;if(vL.x<0.)L=-C.x;if(vR.x>1.)R=-C.x;if(vT.y>1.)T=-C.y;if(vB.y<0.)B=-C.y;o=vec4(.5*(R-L+T-B),0.,0.,1.);}",
    scale: "uniform sampler2D uTex;uniform float value;void main(){o=value*texture(uTex,vUv);}",
    pressure:
      "uniform sampler2D uPressure,uDivergence;void main(){float L=texture(uPressure,vL).x,R=texture(uPressure,vR).x,T=texture(uPressure,vT).x,B=texture(uPressure,vB).x;" +
      "o=vec4((L+R+B+T-texture(uDivergence,vUv).x)*.25,0.,0.,1.);}",
    gradient:
      "uniform sampler2D uPressure,uVelocity;void main(){float L=texture(uPressure,vL).x,R=texture(uPressure,vR).x,T=texture(uPressure,vT).x,B=texture(uPressure,vB).x;" +
      "o=vec4(texture(uVelocity,vUv).xy-vec2(R-L,T-B),0.,1.);}",
    display:
      "uniform sampler2D uDye,uVelocity,uGold,uInk0,uInk1,uInk2;uniform vec2 tile0,tile1,tile2,goldScale,goldTexel;uniform float drift,uAlpha;" +
      "float luma(vec3 c){return dot(c,vec3(.299,.587,.114));}" +
      "void main(){vec4 dd=max(texture(uDye,vUv),0.);vec3 d=dd.rgb;float a=d.r+d.g+d.b;float m=smoothstep(.06,.55,a);" +
      "if(m<.003){o=vec4(0.);return;}" +
      "vec2 gu=(vUv-.5)*goldScale+.5;vec3 gold=texture(uGold,gu).rgb;float l=luma(gold);" +
      "vec2 refr=vec2(luma(texture(uGold,gu+vec2(goldTexel.x,0.)).rgb)-luma(texture(uGold,gu-vec2(goldTexel.x,0.)).rgb)," +
      "luma(texture(uGold,gu+vec2(0.,goldTexel.y)).rgb)-luma(texture(uGold,gu-vec2(0.,goldTexel.y)).rgb))*.006" +
      "+clamp(texture(uVelocity,vUv).xy,-120.,120.)*.00006;" +
      "vec2 uv=vUv+refr;uv.y+=drift;vec3 w=d/max(a,1e-4);" +
      "vec3 ink=w.r*texture(uInk0,uv/tile0).rgb+w.g*texture(uInk1,uv/tile1).rgb+w.b*texture(uInk2,uv/tile2).rgb;" +
      "float rim=1.-abs(2.*m-1.);float lt=clamp(dd.a/max(a,1e-4),0.,1.);" +
      "vec3 col=ink*(.85+.4*l);col=mix(col,gold*1.35,pow(rim,1.4)*.9);" +
      // On the cream sections: paler and more see-through, so the writing stays easy to read.
      "col=mix(col,vec3(.984,.961,.918),.32*lt);" +
      "float al=m*mix(.84,.58,lt)*uAlpha;o=vec4(col*al,al);}",
  };

  function compile(type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  var vs;
  var P = {};
  try {
    vs = compile(gl.VERTEX_SHADER, VS);
    Object.keys(FS).forEach(function (k) {
      var p = gl.createProgram();
      gl.attachShader(p, vs);
      gl.attachShader(p, compile(gl.FRAGMENT_SHADER, HEAD + FS[k]));
      gl.bindAttribLocation(p, 0, "aPos");
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      var u = {};
      var n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (var i = 0; i < n; i++) {
        var name = gl.getActiveUniform(p, i).name;
        u[name] = gl.getUniformLocation(p, name);
      }
      P[k] = { p: p, u: u };
    });
  } catch (e) {
    return;
  }

  // One triangle pair covering the screen.
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(0);

  // ---------- Render targets ----------
  function target(w, h) {
    var tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    var fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    var ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    return { tex: tex, fb: fb, w: w, h: h, ok: ok };
  }
  function pair(w, h) {
    var a = target(w, h);
    var b = target(w, h);
    return {
      read: a,
      write: b,
      ok: a.ok && b.ok,
      swap: function () {
        var t = this.read;
        this.read = this.write;
        this.write = t;
      },
    };
  }
  function size(res) {
    var w = gl.drawingBufferWidth;
    var h = gl.drawingBufferHeight;
    var r = w / h;
    return r >= 1 ? [Math.round(res * r), res] : [res, Math.round(res / r)];
  }

  var vel, dye, prs, div, crl;
  function free() {
    if (!vel) return;
    [vel.read, vel.write, prs.read, prs.write, div, crl, dye.read, dye.write].forEach(function (t) {
      gl.deleteTexture(t.tex);
      gl.deleteFramebuffer(t.fb);
    });
  }
  function makeTargets() {
    free();
    var s = size(SIM);
    var d = size(DYE);
    vel = pair(s[0], s[1]);
    prs = pair(s[0], s[1]);
    div = target(s[0], s[1]);
    crl = target(s[0], s[1]);
    dye = pair(d[0], d[1]);
    return vel.ok && prs.ok && div.ok && crl.ok && dye.ok;
  }

  var dpr = Math.min(window.devicePixelRatio || 1, TOUCH ? 1.5 : 2);
  function fit() {
    var w = Math.round(canvas.clientWidth * dpr);
    var h = Math.round(canvas.clientHeight * dpr);
    if (canvas.width === w && canvas.height === h) return false;
    canvas.width = w;
    canvas.height = h;
    return true;
  }
  document.body.insertBefore(canvas, document.body.firstChild);
  fit();
  if (!makeTargets()) {
    canvas.remove();
    return;
  }

  // ---------- Textures: three cut-outs and the gold video ----------
  function texture(wrap) {
    var t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    // A warm placeholder until the picture arrives.
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([176, 128, 58, 255]));
    return t;
  }
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  var inkTex = INKS.map(function (file) {
    var t = texture(gl.MIRRORED_REPEAT);
    var img = new Image();
    img.decoding = "async";
    img.onload = function () {
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    };
    img.src = BASE + file;
    return t;
  });
  var goldTex = texture(gl.CLAMP_TO_EDGE);
  var video = document.createElement("video");
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.setAttribute("muted", "");
  video.setAttribute("playsinline", "");
  video.preload = "auto";
  video.src = BASE + "gold" + SM + ".mp4";
  var videoW = 16;
  var videoH = 9;
  var lastVideoTime = -1;
  function uploadVideo() {
    if (video.readyState < 2 || video.currentTime === lastVideoTime) return;
    lastVideoTime = video.currentTime;
    videoW = video.videoWidth;
    videoH = video.videoHeight;
    gl.bindTexture(gl.TEXTURE_2D, goldTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
  }

  // ---------- Drawing helpers ----------
  function use(name) {
    gl.useProgram(P[name].p);
    return P[name].u;
  }
  var unit = 0;
  function bind(u, name, tex) {
    if (!u[name]) return;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(u[name], unit);
    unit++;
  }
  function draw(dest, u, texelOf) {
    var t = texelOf || dest;
    if (u.texel) gl.uniform2f(u.texel, 1 / t.w, 1 / t.h);
    if (dest) {
      gl.viewport(0, 0, dest.w, dest.h);
      gl.bindFramebuffer(gl.FRAMEBUFFER, dest.fb);
    } else {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
    unit = 0;
  }

  function splat(x, y, dx, dy, ink, light, strength) {
    var aspect = canvas.width / canvas.height;
    var r = RADIUS * (aspect > 1 ? aspect : 1);
    var u = use("splat");
    gl.uniform1f(u.aspect, aspect);
    gl.uniform1f(u.radius, r);
    gl.uniform2f(u.point, x, y);
    bind(u, "uTarget", vel.read.tex);
    gl.uniform4f(u.color, dx * FORCE, dy * FORCE, 0, 0);
    draw(vel.write, u);
    vel.swap();
    u = use("splat");
    bind(u, "uTarget", dye.read.tex);
    gl.uniform4f(u.color, ink === 0 ? strength : 0, ink === 1 ? strength : 0, ink === 2 ? strength : 0, light ? strength : 0);
    draw(dye.write, u);
    dye.swap();
  }

  function step(dt) {
    var u = use("curl");
    bind(u, "uVelocity", vel.read.tex);
    draw(crl, u);

    u = use("vorticity");
    bind(u, "uVelocity", vel.read.tex);
    bind(u, "uCurl", crl.tex);
    gl.uniform1f(u.curl, CURL);
    gl.uniform1f(u.dt, dt);
    draw(vel.write, u);
    vel.swap();

    u = use("divergence");
    bind(u, "uVelocity", vel.read.tex);
    draw(div, u);

    u = use("scale");
    bind(u, "uTex", prs.read.tex);
    gl.uniform1f(u.value, 0.8);
    draw(prs.write, u);
    prs.swap();

    u = use("pressure");
    for (var i = 0; i < PRESSURE_STEPS; i++) {
      bind(u, "uPressure", prs.read.tex);
      bind(u, "uDivergence", div.tex);
      draw(prs.write, u);
      prs.swap();
    }

    u = use("gradient");
    bind(u, "uPressure", prs.read.tex);
    bind(u, "uVelocity", vel.read.tex);
    draw(vel.write, u);
    vel.swap();

    u = use("advect");
    bind(u, "uVelocity", vel.read.tex);
    bind(u, "uSource", vel.read.tex);
    gl.uniform2f(u.simTexel, 1 / vel.read.w, 1 / vel.read.h);
    gl.uniform1f(u.dt, dt);
    gl.uniform1f(u.fade, VEL_FADE);
    draw(vel.write, u);
    vel.swap();

    u = use("advect");
    bind(u, "uVelocity", vel.read.tex);
    bind(u, "uSource", dye.read.tex);
    gl.uniform2f(u.simTexel, 1 / vel.read.w, 1 / vel.read.h);
    gl.uniform1f(u.dt, dt);
    gl.uniform1f(u.fade, DYE_FADE);
    draw(dye.write, u);
    dye.swap();
  }

  function render() {
    var cw = canvas.width / dpr;
    var ch = canvas.height / dpr;
    var ca = cw / ch;
    var va = videoW / videoH;
    var u = use("display");
    bind(u, "uDye", dye.read.tex);
    bind(u, "uVelocity", vel.read.tex);
    bind(u, "uGold", goldTex);
    bind(u, "uInk0", inkTex[0]);
    bind(u, "uInk1", inkTex[1]);
    bind(u, "uInk2", inkTex[2]);
    gl.uniform2f(u.tile0, TILE[0][0] / cw, TILE[0][1] / ch);
    gl.uniform2f(u.tile1, TILE[1][0] / cw, TILE[1][1] / ch);
    gl.uniform2f(u.tile2, TILE[2][0] / cw, TILE[2][1] / ch);
    // Gold video covers the screen.
    gl.uniform2f(u.goldScale, ca > va ? 1 : ca / va, ca > va ? va / ca : 1);
    gl.uniform2f(u.goldTexel, 7 / videoW, 7 / videoH);
    // The pictures drift a little when the page scrolls, as if deeper down.
    gl.uniform1f(u.drift, (window.scrollY * 0.18) / ch);
    gl.uniform1f(u.uAlpha, ALPHA);
    gl.disable(gl.BLEND);
    draw(null, u, { w: canvas.width, h: canvas.height });
  }

  function clearAll() {
    [vel.read, vel.write, dye.read, dye.write, prs.read, prs.write].forEach(function (t) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb);
      gl.viewport(0, 0, t.w, t.h);
      gl.clear(gl.COLOR_BUFFER_BIT);
    });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.clear(gl.COLOR_BUFFER_BIT);
  }

  // ---------- Pointer ----------
  var px = 0;
  var py = 0;
  var has = false;
  var mdx = 0;
  var mdy = 0;
  var moved = false;
  var ink = 0;
  var light = false;
  var lastMove = 0;
  var running = false;
  var last = 0;

  function inkAt(el) {
    var s = el && el.closest ? el.closest("[data-ink]") : null;
    if (!s) return ink;
    light = s.matches(".section--paper, .section--paper-2, .tiles");
    return Number(s.getAttribute("data-ink")) || 0;
  }
  window.addEventListener(
    "pointermove",
    function (e) {
      if (e.pointerType && e.pointerType !== "mouse") return;
      var x = e.clientX / canvas.clientWidth;
      var y = 1 - e.clientY / canvas.clientHeight;
      if (!has) {
        px = x;
        py = y;
        has = true;
        return;
      }
      mdx += x - px;
      mdy += y - py;
      px = x;
      py = y;
      ink = inkAt(e.target);
      moved = true;
      lastMove = performance.now();
      wake();
    },
    { passive: true }
  );
  // Phones: scrolling drags the liquid along with the page, from where the finger last was.
  var tx = 0.5;
  var ty = 0.4;
  var sdy = 0;
  var scrolled = false;
  var lastY = window.scrollY;
  if (TOUCH) {
    var touch = function (e) {
      var t = e.touches && e.touches[0];
      if (!t) return;
      tx = t.clientX / canvas.clientWidth;
      ty = 1 - t.clientY / canvas.clientHeight;
    };
    window.addEventListener("touchstart", touch, { passive: true });
    window.addEventListener("touchmove", touch, { passive: true });
    window.addEventListener(
      "scroll",
      function () {
        var y = window.scrollY;
        var d = y - lastY;
        lastY = y;
        if (!d) return;
        sdy += d / canvas.clientHeight;
        scrolled = true;
        lastMove = performance.now();
        wake();
      },
      { passive: true }
    );
  }
  window.addEventListener("mouseout", function (e) {
    if (!e.relatedTarget) has = false;
  });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) sleep();
  });
  var resizeTimer = 0;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      if (fit() && !makeTargets()) {
        sleep();
        running = true; // stop for good if the new size can't be made
      }
    }, 200);
  });
  canvas.addEventListener("webglcontextlost", function (e) {
    e.preventDefault();
    sleep();
    running = true; // never wake again on this page
  });

  function wake() {
    if (running) return;
    running = true;
    last = performance.now();
    var pr = video.play();
    if (pr && pr.catch) pr.catch(function () {});
    canvas.classList.add("is-on");
    document.documentElement.setAttribute("data-liquid", "running");
    requestAnimationFrame(frame);
  }
  function sleep() {
    if (!running) return;
    running = false;
    video.pause();
    clearAll();
    document.documentElement.setAttribute("data-liquid", "asleep");
  }

  function frame(now) {
    if (!running) return;
    var dt = Math.min((now - last) / 1000, 1 / 30);
    last = now;
    if (moved) {
      var dist = Math.hypot(mdx * (canvas.width / canvas.height), mdy);
      var strength = Math.min(Math.max(dist * 30, 0.3), 0.9);
      splat(px, py, mdx, mdy, ink, light, strength);
      mdx = 0;
      mdy = 0;
      moved = false;
    }
    if (scrolled) {
      // A gentle side-to-side sway so the trail flows like liquid, not a straight line.
      var sx = Math.min(Math.max(tx + Math.sin(now * 0.0021) * 0.12, 0.04), 0.96);
      var vy = Math.min(Math.max(sdy, -0.03), 0.03);
      var el = document.elementFromPoint(sx * canvas.clientWidth, (1 - ty) * canvas.clientHeight);
      ink = inkAt(el);
      splat(sx, ty, Math.cos(now * 0.0021) * 0.006, vy, ink, light, Math.min(Math.max(Math.abs(sdy) * 30, 0.35), 0.9));
      sdy = 0;
      scrolled = false;
    }
    step(dt);
    uploadVideo();
    render();
    if (now - lastMove > IDLE_MS) {
      sleep();
      return;
    }
    requestAnimationFrame(frame);
  }

  // For tests: lets a check confirm the layer started.
  document.documentElement.setAttribute("data-liquid", "ready");
})();
