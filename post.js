// Renders the world small, then plays it back like a worn VHS tape.
import * as THREE from './vendor/three.module.min.js';
// Cheaper lighting for the same picture: a lamp that is off, or too far away, is skipped for that pixel, and the torch shadow takes 9 samples instead of 17.
// Shadows are switched with a number (shadow.intensity), because switching castShadow would rebuild every shader in the middle of the game.
{
  const C = THREE.ShaderChunk, cut = (k, a, b) => { if (!C[k].includes(a)) console.warn('light patch did not fit', k); C[k] = C[k].replace(a, b); }, RE = 'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );', f = 'lights_fragment_begin';
  cut(f, RE, 'if ( directLight.visible ) { ' + RE + ' }'); // the first one is the point lights
  cut('lights_pars_begin', 'vec3 lVector = pointLight.position - geometryPosition;', 'vec3 lVector = pointLight.position - geometryPosition;\n\t\tif ( pointLight.color == vec3( 0.0 ) || dot( lVector, lVector ) > pointLight.distance * pointLight.distance ) { light.color = vec3( 0.0 ); light.direction = vec3( 0.0, 1.0, 0.0 ); light.visible = false; return; }');
  cut(f, 'getSpotLightInfo( spotLight, geometryPosition, directLight );', 'if ( spotLight.color != vec3( 0.0 ) ) {\n\t\tgetSpotLightInfo( spotLight, geometryPosition, directLight );');
  const i = C[f].indexOf('getSpotLightInfo('), j = C[f].indexOf(RE, i); C[f] = C[f].slice(0, j) + 'if ( directLight.visible ) { ' + RE + ' } }' + C[f].slice(j + RE.length);
  cut(f, 'directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap', 'if ( directLight.visible && receiveShadow && spotLightShadow.shadowIntensity > 0.0 ) directLight.color *= true ? getShadow( spotShadowMap');
  const t = 'shadowmap_pars_fragment', a = C[t].indexOf('texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 )'), b = C[t].indexOf('* ( 1.0 / 17.0 )', a); if (a > 0 && b > 0) C[t] = C[t].slice(0, a) + [['dx0', 'dy0'], ['0.0', 'dy0'], ['dx1', 'dy0'], ['dx0', '0.0'], ['0.0', '0.0'], ['dx1', '0.0'], ['dx0', 'dy1'], ['0.0', 'dy1'], ['dx1', 'dy1']].map(([x, y]) => `texture2DCompare( shadowMap, shadowCoord.xy + vec2( ${x}, ${y} ) * .8, shadowCoord.z )`).join(' + ') + ' ) * ( 1.0 / 9.0 )' + C[t].slice(b + 16);
}
export const SIZES = { tiny: [384, 216], low: [480, 270], normal: [640, 360], high: [960, 540] };
// Quality steps, worst to best: size of the 3D picture, width the tape effect is drawn at (the browser stretches it), short version of the effect, torch shadows.
// The tape effect costs the most on a machine without a graphics card, so its width matters more than the 3D size.
export const LEVELS = [{ s: [320, 180], o: 400, lite: 1, sh: 0 }, { s: [384, 216], o: 512, lite: 1, sh: 0 }, { s: [480, 270], o: 640, lite: 0, sh: 0 }, { s: [640, 360], o: 854, lite: 0, sh: 1 }, { s: [640, 360], o: 1280, lite: 0, sh: 1 }, { s: [960, 540], o: 1280, lite: 0, sh: 1 }];
export function makePost(renderer) {
  const u = { t: { value: null }, time: { value: 0 }, fear: { value: 0 }, glitch: { value: 0 }, fade: { value: 0 }, flash: { value: 0 }, night: { value: 0 }, lid: { value: 0 }, red: { value: 0 }, res: { value: new THREE.Vector2(640, 360) }, dawn: { value: 0 }, vhs: { value: 1 }, bright: { value: 1 }, old: { value: 0 }, t2: { value: null } };
  // Two passes. The first does all the heavy work (smear, glow, colour, noise, dither) once per pixel of the SMALL picture; the second only bends and tears that picture while stretching it to the screen.
  const shader = (fragmentShader, defines = {}) => new THREE.ShaderMaterial({ defines, uniforms: u, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader });
  const H = 'varying vec2 v;uniform float time,fear,glitch,fade,flash,night,lid,red,dawn,vhs,bright,old;uniform vec2 res;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}';
  const mk = lite => shader(H + `
uniform sampler2D t;
vec3 tone(vec3 c){c*=1.7*bright;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}
float bayer(vec2 p){vec2 q=mod(floor(p),4.);float a=mod(q.x+q.y*2.,4.);float b=mod(q.x*3.+q.y,4.);return (a*4.+b)/16.-.47;}
void main(){
 vec2 px=v,u=v,pc=v-.5;float r2=dot(pc,pc);r2*=1.-.2*r2;
 float ft=floor(time*24.),line=floor(u.y*res.y);
 float band=smoothstep(.06,.0,abs(fract(u.y+time*.07)-.5))*vhs;
 float ca=(.0014+.004*fear+.01*glitch)*vhs+r2*.004;
 vec3 c;c.r=texture2D(t,px+vec2(ca,0.)).r;c.g=texture2D(t,px).g;c.b=texture2D(t,px-vec2(ca,0.)).b;
#ifndef LITE
 vec3 sm=(texture2D(t,px+vec2(3./res.x,0.)).rgb+texture2D(t,px+vec2(6./res.x,0.)).rgb+texture2D(t,px-vec2(4./res.x,0.)).rgb)/3.;
 c=mix(c,c*.75+sm*.35,.45*vhs);vec3 bl=(texture2D(t,px+vec2(8./res.x,5./res.y)).rgb+texture2D(t,px-vec2(8./res.x,5./res.y)).rgb+texture2D(t,px+vec2(-8./res.x,5./res.y)).rgb+texture2D(t,px+vec2(8./res.x,-5./res.y)).rgb)*.25;c+=max(bl-.35,0.)*.45;
#endif
 c=tone(c);
 float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,.86-.3*fear);c*=mix(vec3(1.),vec3(1.04,1.,.86),.6);c+=vec3(.006,.012,.012);
 c=mix(c,vec3(l*l*1.4+l*.4,l*.5,l*.45),red);
 if(night>.01){float n=pow(l,.55)*1.25;vec3 nv=vec3(.16,.95,.34)*n+vec3(.0,.03,.01);nv*=.75+.25*sin(u.y*res.y*3.14);c=mix(c,nv,night);}
 if(old>.01){float lo=dot(c,vec3(.3,.59,.11));c=mix(c,vec3(lo*1.12+.03,lo*.94+.015,lo*.68),old*.72);c+=(h(px*res*.2+ft)-.5)*.05*old;c*=1.-.25*old*step(.985,h(vec2(floor(px.x*140.),ft)));}
 c+=dawn*vec3(.10,.10,.11);
 float n=h(px*res*.37+ft*1.7)-.5;c+=n*(.05+.1*fear+.09*night+.25*glitch)*(1.-l*.4);
 c+=band*(.03+.05*h(vec2(line,ft)));if(u.y<.02*vhs)c+=h(vec2(px.x*90.,ft+line))*.35;
 c=floor(c*30.+bayer(px*res)+.5)/30.;
 gl_FragColor=vec4(c,1.);}`, lite ? { LITE: 1 } : {});
  const out = shader(H + `
uniform sampler2D t2;
void main(){
 vec2 p=v-.5;float r2=dot(p,p);p*=1.+r2*(.1+.1*fear);vec2 u=p+.5;
 float ft=floor(time*24.),line=floor(u.y*res.y);
 float wob=(h(vec2(line*.37,ft))-.5)*.0016*vhs*(1.+fear*4.)+sin(u.y*9.+time*2.)*.0007*vhs;
 float band=smoothstep(.06,.0,abs(fract(u.y+time*.07)-.5))*vhs;if(band>0.)wob+=band*(h(vec2(line,ft))-.5)*(.006+.02*fear);
 if(glitch>0.){float q=floor(u.y*17.);wob+=step(1.-glitch*.55,h(vec2(q,ft)))*(h(vec2(ft,q))-.5)*.28*glitch;}
 u.x+=wob;
 vec3 c=texture2D(t2,u).rgb;
 c*=1.-.09*vhs*step(.5,fract(v.y*res.y));
 c*=1.-smoothstep(.12,.62,r2*(1.25+fear*.9));
 c=mix(c,vec3(1.),flash);
 if(lid>0.)c*=smoothstep(lid*1.1-.03,lid*1.1,1.-v.y);
 c*=1.-fade;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)c*=0.;
 gl_FragColor=vec4(c,1.);}`);
  const m = mk(0), mLite = mk(1); let grade = m; const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m), sc = new THREE.Scene(), cam = new THREE.Camera(); q.frustumCulled = false; sc.add(q); let rt, rt2;
  const passes = () => { q.material = grade; renderer.setRenderTarget(rt2); renderer.render(sc, cam); q.material = out; renderer.setRenderTarget(null); renderer.render(sc, cam); };
  const gx = renderer.getContext(), half = !!(gx.getExtension('EXT_color_buffer_float') || gx.getExtension('EXT_color_buffer_half_float')); let last = 'normal', asp = 16 / 9;
  const P = { u, half, warm() { const g = grade; for (const x of [m, mLite]) { grade = x; passes(); } grade = g; }, lite(v) { grade = v ? mLite : m; }, setAspect(a) { a = Math.max(.45, Math.min(2.4, a || 1)); if (Math.abs(a - asp) > .02) { asp = a; P.setSize(last); } }, setSize(k) { last = k; const [w0, h0] = Array.isArray(k) ? k : SIZES[k] || SIZES.normal, A = w0 * h0, h = Math.round(Math.sqrt(A / asp) / 2) * 2, w = Math.round(h * asp / 2) * 2; if (rt && rt.width === w && rt.height === h) return; rt && rt.dispose(); rt2 && rt2.dispose(); rt2 = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); u.t2.value = rt2.texture; rt = new THREE.WebGLRenderTarget(w, h, { type: half ? THREE.HalfFloatType : THREE.UnsignedByteType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); u.res.value.set(w, h); u.t.value = rt.texture; }, render(scene, camera) { renderer.setRenderTarget(rt); renderer.render(scene, camera); passes(); } };
  P.setSize('normal'); return P;
}
