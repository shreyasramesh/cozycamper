import * as T from 'three'
import { V } from './art'
import { clamp, mix } from './land'
const scenes = [
  // zenith, horizon, sun tint, fog, ambient, ground, key, fill, sun azimuth, elevation, fog density
  ['#328dcc', '#ffcf91', '#fff0bc', '#ffc199', '#fff1fe', '#f9aa95', 2.26, 1.56, -0.39, 0.28, 0.0047],
  ['#82568d', '#ff9858', '#ffbf71', '#f89b77', '#ffc8e1', '#ad6378', 1.56, 1.04, -0.61, 0.1, 0.0051],
  ['#081130', '#535792', '#c0d8ff', '#343961', '#6e87dc', '#454270', 0.46, 0.54, -0.5, 0.46, 0.006],
  ['#5385b0', '#ffb583', '#ffe39c', '#fdb192', '#ffe0ee', '#e7a197', 1.92, 1.38, 2.96, 0.198, 0.0049],
] as const
export function sky(scene: T.Scene, small: boolean) {
  const sun = new T.DirectionalLight(),
    rim = new T.DirectionalLight(0xffefda, 0.936),
    hemi = new T.HemisphereLight(),
    fog = new T.FogExp2(0)
  rim.position.set(60, 40, 17)
  scene.add(rim, sun, hemi, sun.target)
  scene.fog = fog
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(small ? 1024 : 2048)
  Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 160 })
  sun.shadow.normalBias = 0.034
  sun.shadow.bias = -0.00024
  sun.shadow.radius = 3
  const u = {
    topColor: { value: new T.Color() },
    bottomColor: { value: new T.Color() },
    sunDir: { value: V() },
    clock: { value: 0 },
    night: { value: 0 },
  }
  const mat = new T.ShaderMaterial({
    uniforms: u,
    side: T.BackSide,
    depthWrite: false,
    depthTest: true,
    vertexShader: `varying vec3 ray;
    void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w;}`,
    fragmentShader: `varying vec3 ray;
    uniform vec3 topColor,bottomColor,sunDir;
    uniform float clock,night;
    float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    float noise(vec2 p){vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
    return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+1.),b.x),b.y);}
    void main(){
      vec3 d=normalize(ray);
      float h=max(d.y,0.),a=length(d-sunDir);
      vec3 color=mix(bottomColor,topColor,smoothstep(-.035,.58,h));
      vec3 light=mix(vec3(1.,.58,.20),vec3(.55,.7,1.),night);
      color+=light*(1.-.67*night)*(.66*exp(-3.5*a)+.59*exp(-11.*a));
      vec2 p=d.xz/max(.045,h+.025)*vec2(.85,2.35)+clock*.004;
      float n=.6*noise(p)+.26*noise(p*2.65)+.14*noise(p*5.4);
      float cloud=smoothstep(.55,.595,n)*smoothstep(.04,.18,h);
      color=mix(color,mix(vec3(1.,.79,.6),vec3(.10,.12,.23),night)+.25*smoothstep(.58,.7,n),cloud*(.77-.45*night));
      if(night>.02){
        vec2 st=vec2(atan(d.z,d.x),asin(d.y))*245.;
        float star=hash(floor(st));
        float milky=pow(max(0.,1.-abs(d.x*.68+d.z*.62+d.y*.32)),7.);
        color+=night*smoothstep(.02,.20,h)*((.12*milky*noise(st*.038))*vec3(.75,.73,1.)+
           step(.981-milky*.035,star)*(1.-smoothstep(0.,.3,length(fract(st)-.5)))*(.65+.25*sin(clock+star*313.)));
      }
      color=mix(color,mix(vec3(1.,.96,.68),vec3(.95,.98,1.),night),1.-smoothstep(.048,.050,a));
      gl_FragColor=vec4(color,1.);
      #include <colorspace_fragment>
    }`,
  })
  const dome = new T.Mesh(new T.SphereGeometry(700, 32, 16), mat)
  dome.frustumCulled = false
  dome.renderOrder = 10
  scene.add(dome)
  const tmp = new T.Color()
  function update(camera: T.Camera, focus: T.Vector3, t: number, phase: number) {
    const k = Math.min(2, Math.floor(phase)),
      a = scenes[k],
      b = scenes[k + 1],
      w = clamp(phase - k)
    function color(out: T.Color, i: 0 | 1 | 2 | 3 | 4 | 5) {
      out.set(a[i]).lerp(tmp.set(b[i]), w)
    }
    function f(i: 6 | 7 | 8 | 9 | 10) {
      return mix(a[i], b[i], w)
    }
    color(u.topColor.value, 0)
    color(u.bottomColor.value, 1)
    color(sun.color, 2)
    color(fog.color, 3)
    color(hemi.color, 4)
    color(hemi.groundColor, 5)
    rim.intensity = f(6) * 0.51
    sun.intensity = f(6)
    hemi.intensity = f(7)
    fog.density = f(10)
    u.clock.value = t
    u.night.value = clamp(1 - Math.abs(phase - 2))
    const dir = u.sunDir.value.set(Math.sin(f(8)), f(9), -Math.cos(f(8))).normalize()
    dome.position.copy(camera.position)
    sun.target.position.copy(focus)
    sun.position.copy(focus).addScaledVector(dir, 86)
    sun.position.y += phase > 1.75 && phase < 2.25 ? 19 : 14
  }
  return update
}
