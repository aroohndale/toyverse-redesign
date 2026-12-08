import { useEffect, useRef } from 'react';
import { reduceMotion } from '../motion';

// Ported from the original TOYVERSE site (js/fx.js): the brand star built from thousands of
// glowing WebGL points. It assembles on load, turns after the mouse and scatters on scroll.

const VERT = `
attribute vec3 aPos;
attribute vec3 aStart;
attribute vec4 aMeta; // x: random 0..1, y: size, z: kind (0 star, 1 ring, 2 dust), w: phase
uniform float uTime, uIntro, uScatter, uAspect, uScale, uPix;
uniform vec2 uRot;
varying float vAlpha;
varying float vWarm;
mat3 rotY(float a){ float c=cos(a), s=sin(a); return mat3(c,0.,-s, 0.,1.,0., s,0.,c); }
mat3 rotX(float a){ float c=cos(a), s=sin(a); return mat3(1.,0.,0., 0.,c,s, 0.,-s,c); }
void main(){
  float r = aMeta.x;
  float t = clamp((uIntro - r * 0.45) / 0.55, 0., 1.);
  t = 1. - pow(1. - t, 3.);
  vec3 p = mix(aStart, aPos, t);
  if (aMeta.z > 0.5 && aMeta.z < 1.5) {
    float a = uTime * (0.10 + r * 0.12);
    p = vec3(p.x * cos(a) - p.z * sin(a), p.y, p.x * sin(a) + p.z * cos(a));
    p = rotX(1.15) * p;
  }
  if (aMeta.z > 1.5) {
    p.y += mod(uTime * 0.04 * (0.4 + r), 6.) - 3.;
    p.y = mod(p.y + 3., 6.) - 3.;
  }
  p += 0.012 * vec3(sin(uTime * 1.3 + aMeta.w * 6.), cos(uTime * 1.1 + aMeta.w * 5.), sin(uTime * 0.9 + aMeta.w * 7.));
  vec3 dir = normalize(p + vec3(0.0001));
  p += dir * uScatter * (0.5 + r * 2.4) + vec3(0., uScatter * (r - 0.5) * 1.6, 0.);
  p = rotX(uRot.x) * rotY(uRot.y) * p;
  float z = p.z + 3.4;
  vec2 proj = p.xy / z * uScale;
  proj.x /= uAspect;
  gl_Position = vec4(proj, 0., 1.);
  gl_PointSize = max(1., aMeta.y * uPix * (3.4 / z));
  float tw = 0.7 + 0.3 * sin(uTime * 2.2 + aMeta.w * 40.);
  float depthFade = smoothstep(6.5, 2.4, z);
  vAlpha = tw * t * depthFade * (1. - clamp(uScatter * 0.7, 0., 0.9));
  vWarm = step(0.94, fract(aMeta.w * 7.31));
}`;

const FRAG = `
precision mediump float;
varying float vAlpha;
varying float vWarm;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  float d = dot(c, c);
  float a = (exp(-d * 18.) + 0.35 * exp(-d * 60.)) * vAlpha;
  vec3 col = mix(vec3(0.86, 0.9, 1.0), vec3(1.0, 0.86, 0.62), vWarm);
  gl_FragColor = vec4(col * a, a);
}`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader');
  return s;
}

// Four rays with concave sides, the TOYVERSE logo shape
function starPoint(theta: number, s: number) {
  const c = Math.cos(theta);
  const n = Math.sin(theta);
  const p = 3.4;
  return [Math.sign(c) * Math.abs(c) ** p * s, Math.sign(n) * Math.abs(n) ** p * s];
}

function buildParticles(count: number) {
  const pos = new Float32Array(count * 3);
  const start = new Float32Array(count * 3);
  const meta = new Float32Array(count * 4);
  const R = 1.2;
  const rnd = Math.random;
  const sphere = (rMin: number, rMax: number) => {
    const u = rnd() * 2 - 1;
    const th = rnd() * Math.PI * 2;
    const rr = rMin + rnd() * (rMax - rMin);
    const q = Math.sqrt(1 - u * u);
    return [q * Math.cos(th) * rr, u * rr, q * Math.sin(th) * rr];
  };
  for (let i = 0; i < count; i++) {
    const f = i / count;
    let p: number[];
    let kind: number;
    let size: number;
    if (f < 0.24) {
      // crisp outline
      kind = 0;
      const [x, y] = starPoint(rnd() * Math.PI * 2, R * (0.985 + rnd() * 0.03));
      p = [x, y, (rnd() * 2 - 1) * 0.02];
      size = 1.6 + rnd() * 1.2;
    } else if (f < 0.64) {
      // lens-shaped volume
      kind = 0;
      const s = Math.pow(rnd(), 0.7);
      const [x, y] = starPoint(rnd() * Math.PI * 2, R * s);
      const th = 0.3 * Math.pow(1 - s, 0.8) + 0.015;
      p = [x, y, (rnd() * 2 - 1) * th];
      size = 1.2 + rnd() * 1.4;
    } else if (f < 0.86) {
      // orbit ring
      kind = 1;
      const a = rnd() * Math.PI * 2;
      const rr = 1.65 + rnd() * 0.35 + (rnd() < 0.15 ? rnd() * 0.4 : 0);
      p = [Math.cos(a) * rr, (rnd() * 2 - 1) * 0.035, Math.sin(a) * rr];
      size = 0.9 + rnd() * 1.3;
    } else {
      // dust around it
      kind = 2;
      p = sphere(2.2, 3.6);
      size = 0.7 + rnd() * 1.1;
    }
    pos.set(p, i * 3);
    start.set(kind === 2 ? p : sphere(4.5, 8), i * 3);
    meta.set([rnd(), size, kind, rnd()], i * 4);
  }
  return { pos, start, meta };
}

export default function StarParticles({ className = '', scrollTarget }: { className?: string; scrollTarget: React.RefObject<HTMLElement | null> }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' });
    if (!gl) return;

    let prog: WebGLProgram;
    try {
      prog = gl.createProgram()!;
      gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? 'link');
    } catch (e) {
      console.warn('[star] WebGL unavailable:', (e as Error).message);
      return;
    }
    gl.useProgram(prog);

    const small = Math.min(window.innerWidth, window.innerHeight) < 700;
    const count = small ? 3200 : 7000;
    const data = buildParticles(count);
    const attr = (name: string, arr: Float32Array, size: number) => {
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, name);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
      return buf;
    };
    const bufs = [attr('aPos', data.pos, 3), attr('aStart', data.start, 3), attr('aMeta', data.meta, 4)];
    const U = (n: string) => gl.getUniformLocation(prog, n);
    const u = { time: U('uTime'), intro: U('uIntro'), scatter: U('uScatter'), aspect: U('uAspect'), scale: U('uScale'), pix: U('uPix'), rot: U('uRot') };

    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.clearColor(0, 0, 0, 0);

    let w = 0;
    let h = 0;
    let dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, canvas.clientWidth);
      h = Math.max(1, canvas.clientHeight);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    // Mouse is eased toward its target every frame
    let mx = 0;
    let my = 0;
    let tx = 0;
    let ty = 0;
    const onMove = (e: PointerEvent) => {
      tx = (e.clientX / window.innerWidth) * 2 - 1;
      ty = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    const scrollProgress = () => {
      const hero = scrollTarget.current;
      if (!hero) return 0;
      const rect = hero.getBoundingClientRect();
      return Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height * 0.9)));
    };

    const still = reduceMotion();
    const t0 = performance.now();
    let raf = 0;
    let running = false;

    const frame = (now: number) => {
      const time = (now - t0) / 1000;
      const intro = still ? 1 : Math.min(1, time / 2.6);
      mx += (tx - mx) * 0.05;
      my += (ty - my) * 0.05;
      const scatter = still ? 0 : scrollProgress() * 1.6;
      const spin = still ? 0.35 : Math.sin(time * 0.32) * 0.75 + mx * 0.45 + (1 - intro) * 1.4;
      const tilt = -0.18 + my * 0.25;
      const aspect = w / h;
      // keep the star inside both wide and narrow boxes
      const scale = 2.15 * Math.min(1, aspect / 0.95);

      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(u.time, still ? 4 : time);
      gl.uniform1f(u.intro, intro);
      gl.uniform1f(u.scatter, scatter);
      gl.uniform1f(u.aspect, aspect);
      gl.uniform1f(u.scale, scale);
      gl.uniform1f(u.pix, dpr * Math.max(0.8, Math.min(1.6, h / 640)));
      gl.uniform2f(u.rot, tilt, spin);
      gl.drawArrays(gl.POINTS, 0, count);
      if (running && !still) raf = requestAnimationFrame(frame);
    };

    // Pause while off screen or in a hidden tab
    let inView = false;
    const setRunning = (on: boolean) => {
      if (on === running) return;
      running = on;
      cancelAnimationFrame(raf);
      if (on) raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      setRunning(inView && !document.hidden);
    });
    io.observe(canvas);
    const onVis = () => setRunning(inView && !document.hidden);
    document.addEventListener('visibilitychange', onVis);
    if (still) frame(performance.now());

    return () => {
      setRunning(false);
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      ro.disconnect();
      window.removeEventListener('pointermove', onMove);
      bufs.forEach(b => gl.deleteBuffer(b));
      gl.deleteProgram(prog);
    };
  }, [scrollTarget]);

  return <canvas ref={ref} aria-hidden className={className} />;
}
