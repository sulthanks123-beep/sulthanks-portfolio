import { useEffect, useRef } from 'react'

// Flowing purple "silk" behind the lower half of the page. Plain WebGL (no three.js) on one
// quad, drawn at low resolution and scaled up by CSS: the folds are soft, so nobody sees the pixels.
// Only runs while the lower section is on screen; reduced motion gets a single still frame.
// Not tied to scroll on purpose: the page scrolls on the compositor at full refresh rate while
// the cloth drifts slowly at ~30fps, so a 144Hz scroll never waits on this canvas.

const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`

// highp where the GPU has it: phone GPUs run mediump as 16-bit floats, which overflowed and turned the cloth black
const FRAG = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 r;uniform float t;uniform vec2 m;
// sin-free hash (Dave Hoskins): stays in small numbers, so it also works at mediump
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
void main(){
  vec2 uv=gl_FragCoord.xy/r;vec2 p=(gl_FragCoord.xy-.5*r)/r.y;
  float T=t*.045;
  // the cloth bulges a little under the pointer
  vec2 mp=(m*r-.5*r)/r.y;float md=length((gl_FragCoord.xy-.5*r)/r.y-mp);
  p+=(p-mp)*.18*exp(-md*md*9.);
  vec2 q=vec2(fbm(p*1.3+T),fbm(p*1.3-T+4.1));
  float f=fbm(p*1.1+q*1.6+vec2(T*.6,-T*.4));
  // folds: thin bright ridges where the warped field crosses bands
  float band=sin((f*7.+q.x*3.)-T*2.);
  float ridge=pow(1.-abs(band),6.);
  float body=smoothstep(.25,.95,f);
  vec3 deep=vec3(.02,.008,.05);
  vec3 violet=vec3(.30,.13,.78);
  vec3 lilac=vec3(.72,.58,1.);
  vec3 c=mix(deep,violet*.55,body);
  c+=lilac*ridge*body*.48;
  // keep the middle calm for text, light the edges
  float edge=smoothstep(.15,.75,abs(uv.x-.5)*2.);
  c*=.55+.7*edge;
  c+=violet*.22*exp(-md*md*7.);
  c*=1.-.55*pow(abs(uv.y-.5)*2.,3.);
  // grain stops banding on the dark ramps
  c+=(h(gl_FragCoord.xy+fract(t))-.5)*.018;
  gl_FragColor=vec4(c,1.);
}`

export default function Silk() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const cv = ref.current
    if (!cv) return
    const gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' })
    if (!gl) return // no WebGL: the CSS gradient on .silk stays as the background
    const sh = (type: number, src: string) => {
      const o = gl.createShader(type)!
      gl.shaderSource(o, src)
      gl.compileShader(o)
      return o
    }
    const prog = gl.createProgram()!
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT))
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return
    gl.useProgram(prog)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'p')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const uR = gl.getUniformLocation(prog, 'r')
    const uT = gl.getUniformLocation(prog, 't')
    const uM = gl.getUniformLocation(prog, 'm')
    // pointer in 0..1 (GL y up), eased so the light trails the cursor; parked off screen on touch
    const mouse = { x: 2, y: 2, tx: 2, ty: 2 }

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const size = () => {
      // ~1/3 of CSS pixels is plenty for soft folds and keeps phones cool
      const k = 0.34
      cv.width = Math.max(2, Math.round(cv.clientWidth * k))
      cv.height = Math.max(2, Math.round(cv.clientHeight * k))
      gl.viewport(0, 0, cv.width, cv.height)
    }
    const draw = (ms: number) => {
      gl.uniform2f(uR, cv.width, cv.height)
      gl.uniform1f(uT, still ? 40 : ms / 1000)
      mouse.x += (mouse.tx - mouse.x) * 0.08
      mouse.y += (mouse.ty - mouse.y) * 0.08
      gl.uniform2f(uM, mouse.x, mouse.y)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    size()
    draw(0)

    let raf = 0
    let on = false
    let last = 0
    const loop = (ms: number) => {
      raf = requestAnimationFrame(loop)
      if (ms - last < 32) return // ~30fps is enough for slow cloth
      last = ms
      draw(ms)
    }
    const io = new IntersectionObserver(([e]) => {
      on = e.isIntersecting
      cancelAnimationFrame(raf)
      if (on && !still) raf = requestAnimationFrame(loop)
    })
    io.observe(cv.parentElement ?? cv)
    const onResize = () => {
      size()
      draw(performance.now())
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      if (mouse.x > 1.5) {
        mouse.x = e.clientX / innerWidth
        mouse.y = 1 - e.clientY / innerHeight
      }
      mouse.tx = e.clientX / innerWidth
      mouse.ty = 1 - e.clientY / innerHeight
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('resize', onResize)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('resize', onResize)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }, [])

  return (
    <div className="silk" aria-hidden="true">
      <canvas ref={ref} />
    </div>
  )
}
