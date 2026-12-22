// Prints the 3D figure as a drawing: flat colour, one shadow tone, fine pen contours, aged paper.
import { THREE } from './geo.js';
import { MATS } from './samurai.js';

const quadV = 'varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}';
const noise3 = `float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
  float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
const lin = c => new THREE.Color().setHex(c, THREE.LinearSRGBColorSpace);

export class InkView {
  constructor(canvas, figure) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, alpha: true, preserveDrawingBuffer: true });
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.setClearColor(0, 0); r.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(50, 1, .1, 20);
    const key = new THREE.DirectionalLight(0xffffff, 2.7); key.position.set(2.2, 3.4, 2.8); key.castShadow = true; key.shadow.mapSize.set(4096, 4096);
    Object.assign(key.shadow.camera, { left: -1.7, right: 1.7, top: 1.8, bottom: -1.5, near: .5, far: 9 }); key.shadow.bias = -.0006; key.shadow.normalBias = .005; key.target.position.set(0, 1, 0);
    const back = new THREE.DirectionalLight(0xffffff, .45); back.position.set(-3, 1.2, .8); this.key = key; this.fill = back; this.scene.add(key, key.target, back, new THREE.AmbientLight(0xffffff, .3));
    this.sets = {}; let id = 0;
    const vs = 'varying vec3 o,n;varying float d;void main(){o=position;n=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.);d=-p.z;gl_Position=projectionMatrix*p;}';
    for (const [k, [col, sh]] of Object.entries(MATS)) {
      const soft = /cloth|rag|wrap|suit|cord/.test(k), i = ++id / 20;
      const flat = (c, wear) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { c: { value: lin(c) }, id: { value: i }, wear: { value: wear } }, vertexShader: vs, fragmentShader: noise3 + `
        varying vec3 o;uniform vec3 c;uniform float id,wear;void main(){vec3 k=c;k*=.95+.1*n3(o*70.);
          if(wear>.5){float chip=smoothstep(.8,.82,n3(o*vec3(70.,190.,70.)+n3(o*26.)*4.))*smoothstep(.5,.62,n3(o*24.));k=mix(k,k*.52,chip);k=mix(k,vec3(.94,.88,.76),smoothstep(.87,.89,n3(o*vec3(240.,60.,240.)))*smoothstep(.55,.65,n3(o*20.+9.))*.8);}
          gl_FragColor=vec4(k,id);}` });
      this.sets[k] = [new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide, emissive: k === 'glow' || k === 'neon' ? 0xffffff : 0 }), flat(col, soft || k === 'glow' || k === 'neon' ? 0 : 1), flat(sh, 0),
        new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: vs, fragmentShader: 'varying vec3 n;varying float d;void main(){vec3 m=normalize(n);if(!gl_FrontFacing)m=-m;gl_FragColor=vec4(m*.5+.5,d);}' })];
    }
    this.glow = (Object.keys(MATS).indexOf('glow') + 1) / 20;
    this.show(figure);
    const tgt = type => new THREE.WebGLRenderTarget(4, 4, { type, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    this.t = [0, 1, 2, 3].map(() => tgt(THREE.HalfFloatType)); this.t.forEach((t, i) => { if (i) t.texture.minFilter = t.texture.magFilter = THREE.NearestFilter; }); this.t.push(tgt(THREE.UnsignedByteType));
    this.oc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.qs = new THREE.Scene(); this.qs.add(this.q);
    const U = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { value: v }]));
    this.ink = new THREE.ShaderMaterial({ depthTest: false, blending: THREE.NoBlending, uniforms: U({ L: null, A: null, B: null, N: null, px: new THREE.Vector2(), s: 1, glow: this.glow, neon: (Object.keys(MATS).indexOf('neon') + 1) / 20 }), vertexShader: quadV, fragmentShader: `
      varying vec2 uv0;uniform sampler2D L,A,B,N;uniform vec2 px;uniform float s,glow,neon;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      // x: outline against depth or background, y: change of plane or material
      vec2 edge(vec2 u,float r){vec4 a=texture2D(N,u);float ia=texture2D(A,u).a;vec2 e=vec2(0.);
        for(int i=0;i<8;i++){float t=float(i)*.7854;vec2 q=u+vec2(cos(t),sin(t))*px*r;vec4 b=texture2D(N,q);float ib=texture2D(A,q).a;
          if(ib<.01||ia<.01){if(abs(ib-ia)>.01)e.x+=1.;continue;}
          float face=max(.18,min(a.z,b.z)*2.-1.);e.x+=smoothstep(.012,.03,abs(b.w-a.w)*face);e.y+=smoothstep(.36,.62,distance(a.xyz,b.xyz))*.6+step(.01,abs(ia-ib))*.7;}
        return e;}
      // valley lines: where neighbouring normals lean in on each other, an artist draws a fold
      float valley(vec2 u,float r){vec4 a=texture2D(N,u);float ia=texture2D(A,u).a,d=0.;for(int i=0;i<8;i++){float t=float(i)*.7854;vec2 k=vec2(cos(t),sin(t)),q=u+k*px*r;vec4 b=texture2D(N,q);if(abs(texture2D(A,q).a-ia)>.01||abs(b.w-a.w)>.03)continue;d+=dot(b.xy-a.xy,k);}return -d;}
      float hatch(vec2 p,float g,float w){float c=.78,k=.626;float v=(p.x*c+p.y*k)/g+n2(p/50./s)*1.2;float u=p.y*c-p.x*k;w*=.5+.9*n2(vec2(floor(v)*3.1,u/30./s));return smoothstep(1.-w-.16,1.-w+.16,abs(fract(v)-.5)*2.);}
      void main(){vec2 u=uv0,p=uv0/px;vec4 a=texture2D(A,u);vec2 jit=(vec2(n2(p/11./s),n2(p/11./s+40.))-.5)*px*1.1*s;u+=jit;a=texture2D(A,u);float wob=.45+1.25*n2(p/34./s);
        vec2 thick=edge(u,3.5*s*wob),fine=edge(u,(.75+.8*n2(p/19./s+7.))*s);
        vec3 ink=vec3(.075,.045,.07);
        if(a.a<.01){gl_FragColor=vec4(ink,1.)*step(.5,thick.x);return;}
        vec3 m=texture2D(N,u).xyz*2.-1.,c=a.rgb,sh=texture2D(B,u).rgb;float l=dot(texture2D(L,u).rgb,vec3(.3333));
        l+=(n2(p/9./s)-.5)*.018;
        float lit=smoothstep(.335,.365,l);
        vec3 o=mix(sh,c,lit);                                   // two flat tones with a drawn border
        o=mix(o,mix(sh,c,.55),smoothstep(.55,.52,l)*lit*.65);   // a narrow half tone
        o=mix(o,sh*.6,smoothstep(.1,.07,l));                   // pooled ink in the deepest folds
        o=mix(o,ink,hatch(p,5.4*s,clamp((.3-l)*1.5,0.,.3))*step(l,.3)*.35);
          o=mix(o,ink,hatch(p,4.2*s,.17*smoothstep(.56,.37,l))*step(l,.54)*step(.345,l)*.85); // pen strokes feathering out of every shadow
        float dry=n2(vec2(dot(p,vec2(.8,.6))/2.4,dot(p,vec2(-.6,.8))/46.)/s);o=mix(o,ink,smoothstep(.62,.7,dry)*smoothstep(.31,.2,l)*.45);o=mix(o,sh,smoothstep(.66,.72,dry)*smoothstep(.52,.4,l)*lit*.9);
        bool soft=a.a>.38&&a.a<.52||abs(a.a-.25)<.01;
        if(soft){float f1=valley(u,5.*s),f2=valley(u,2.2*s);o=mix(o,sh,smoothstep(.10,.16,f1)*.8);o=mix(o,ink,smoothstep(.17+.1*n2(p/30./s),.34,max(f1,f2*1.3))*.95);o=mix(o,ink,smoothstep(.17,.145,l)*.85);}
        o=mix(o,min(c*1.22+.07,1.),smoothstep(.83,.86,l));
        o=mix(o,vec3(.62,.93,1.),(1.-step(.01,texture2D(A,u+vec2(-.85,.53)*px*s*(5.+7.*n2(p/60./s))).a))*.95);  // cold rim light down his back
          o=mix(o,vec3(1.,.42,.22),smoothstep(.7,.76,1.-m.z)*smoothstep(.4,.6,m.x)*(1.-lit)*.35*step(.01,abs(a.a-.65)));  // red bounce from the page
        if(abs(a.a-glow)<.01){gl_FragColor=vec4(1.,.86,.6,1.);return;}
        if(abs(a.a-neon)<.01){gl_FragColor=vec4(vec3(.13,.93,1.),1.);return;}
        o=mix(o,ink,clamp(smoothstep(1.4,2.6,thick.x)+smoothstep(.8,1.7,fine.x+fine.y)*.92,0.,1.));
        o*=.965+.07*h(floor(p/s));o=mix(o,o*vec3(1.02,.97,.88)+.012,.6);
        gl_FragColor=vec4(o,1.);}` });
    this.out = new THREE.ShaderMaterial({ depthTest: false, blending: THREE.NoBlending, uniforms: U({ T: null, px: new THREE.Vector2(), s: 1 }), vertexShader: quadV, fragmentShader: `
      varying vec2 uv0;uniform sampler2D T;uniform vec2 px;uniform float s;
      vec4 g(vec2 u){vec4 c=vec4(0.);for(int i=0;i<4;i++)c+=texture2D(T,u+(vec2(mod(float(i),2.),floor(float(i)/2.))-.5)*px);return c/4.;}
      void main(){float o=0.;vec4 r=g(uv0-vec2(o,0.)*px),c=g(uv0),b=g(uv0+vec2(o,0.)*px);
        gl_FragColor=vec4(mix(c.r,r.r,.6*r.a*c.a),c.g,mix(c.b,b.b,.6*b.a*c.a),c.a);}` });
  }
  show(figure) { if (this.fig) this.scene.remove(this.fig); this.fig = figure; this.scene.add(figure); this.meshes = []; figure.traverse(m => m.isMesh && this.meshes.push(m)); }
  size(w, h, dpr = 1) {
    this.r.setPixelRatio(dpr); this.r.setSize(w, h, false); const W = Math.round(w * dpr * 2), H = Math.round(h * dpr * 2);
    this.t.forEach(t => t.setSize(W, H)); this.s = dpr * 2 * Math.max(.45, Math.min(1.3, h / 900)) * .62; this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.px = [1 / W, 1 / H];
  }
  pass(mat, to) { this.q.material = mat; this.r.setRenderTarget(to); this.r.render(this.qs, this.oc); }
  render() {
    const { r, t } = this;
    for (let i = 0; i < 4; i++) { for (const m of this.meshes) m.material = this.sets[m.userData.mat][i]; r.shadowMap.autoUpdate = i === 0; r.setRenderTarget(t[i]); r.clear(); r.render(this.scene, this.cam); }
    const a = this.ink.uniforms, b = this.out.uniforms;
    a.L.value = t[0].texture; a.A.value = t[1].texture; a.B.value = t[2].texture; a.N.value = t[3].texture; b.T.value = t[4].texture;
    for (const u of [a, b]) { u.px.value.set(...this.px); u.s.value = this.s; }
    this.pass(this.ink, t[4]); this.pass(this.out, null);
  }
}
