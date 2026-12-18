import {
  LIVING_COSMOS_ASSET_ROOT,
  livingCosmosAtlasPath,
  type LivingCosmosTier,
} from "@/lib/living-cosmos-assets";

const ASSET_ROOT = "/assets/contact/beyond-the-horizon";
const POSE_IDS = ["00", "01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11"] as const;
const INITIAL_REST_SECONDS = 2;
const REPEAT_REST_SECONDS = 12;
const FULL_ROTATION_SECONDS = (Math.PI * 2) / 0.0038;

const WAVE_SEQUENCE = [
  ["06", 120], ["01", 110], ["07", 100], ["02", 150], ["08", 90], ["09", 90],
  ["03", 120], ["09", 90], ["08", 90], ["02", 100], ["10", 90], ["04", 120],
  ["10", 90], ["02", 100], ["08", 90], ["09", 90], ["03", 120], ["09", 90],
  ["08", 90], ["02", 100], ["10", 90], ["04", 120], ["10", 90], ["02", 110],
  ["05", 110], ["11", 100], ["06", 120], ["00", 200],
] as const;

const WAVE_DURATION_SECONDS = WAVE_SEQUENCE.reduce((sum, [, duration]) => sum + duration, 0) / 1_000;

const VERTEX_SHADER = `#version 300 es
const vec2 positions[3] = vec2[3](vec2(-1.0,-1.0),vec2(3.0,-1.0),vec2(-1.0,3.0));
void main(){gl_Position=vec4(positions[gl_VertexID],0.0,1.0);}`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;
out vec4 frag;
uniform vec2 uResolution;
uniform float uTime;
uniform float uMotionRamp;
uniform sampler2D uAtmosphere;
uniform sampler2D uTransmittance;
uniform sampler2D uAtlas;
uniform sampler2D uPose;
uniform sampler2D uReflection;
const float PI=3.14159265358979323846;
const float ASPECT=1670.0/941.0;
const float HORIZON=657.0/941.0;
const float FOCAL=.86;
const vec3 CELESTIAL_POLE=vec3(.33882046,.39519173,.85382909);
const float ANGULAR_RATE=.0038;
float sat(float x){return clamp(x,0.0,1.0);}
float hash(float x){return fract(sin(x*127.1)*43758.5453);}
vec3 linearToSrgb(vec3 c){
  vec3 low=c*12.92;
  vec3 high=1.055*pow(max(c,vec3(0.0)),vec3(1.0/2.4))-.055;
  return mix(high,low,lessThanEqual(c,vec3(.0031308)));
}
vec2 textureUv(vec2 topLeftUv){return vec2(topLeftUv.x,1.0-topLeftUv.y);}
vec3 sampleAtmosphere(vec2 uv){return texture(uAtmosphere,textureUv(clamp(uv,vec2(0.0),vec2(1.0)))).rgb;}
float sampleMask(vec2 uv){return texture(uTransmittance,textureUv(clamp(uv,vec2(0.0),vec2(1.0)))).r;}
vec3 celestialRay(vec2 uv){return normalize(vec3((uv.x-.5)*ASPECT*FOCAL,(HORIZON-uv.y)*FOCAL,1.0));}
vec3 rotateCelestial(vec3 ray){
  float theta=mod(ANGULAR_RATE*uTime,2.0*PI),c=cos(theta),s=sin(theta);
  return normalize(ray*c+cross(CELESTIAL_POLE,ray)*s+CELESTIAL_POLE*dot(CELESTIAL_POLE,ray)*(1.0-c));
}
vec2 skyAtlasUv(vec3 d){return vec2(.5+atan(d.x,d.z)/(2.0*PI),.5-asin(clamp(d.y,-1.0,1.0))/PI);}
vec3 sampleAtlasDirection(vec3 d){
  vec2 uv=skyAtlasUv(d);
  vec2 dx=dFdx(uv),dy=dFdy(uv);
  dx.x-=round(dx.x);dy.x-=round(dy.x);
  return textureGrad(uAtlas,textureUv(uv),vec2(dx.x,-dx.y),vec2(dy.x,-dy.y)).rgb;
}
float auroraGate(float time){
  float cycle=mod(time,67.0);
  float arrival=smoothstep(9.0,19.0,cycle);
  float prototypeFade=1.0-.65*smoothstep(31.0,40.0,cycle);
  return arrival*prototypeFade*(1.0-smoothstep(45.0,61.0,cycle));
}
vec3 aurora(vec2 uv){
  float x=uv.x,y=uv.y,gate=auroraGate(uTime);vec3 col=vec3(0.0);
  for(int j=0;j<2;j++){
    float k=float(j),phase=x*(13.4+4.1*k)+uTime*(.14+.042*k)+k*2.1;
    float window=j==0?smoothstep(.28,.51,x)*(1.0-smoothstep(.94,1.05,x)):smoothstep(.64,.78,x)*(1.0-smoothstep(.96,1.04,x));
    float fold=.022*sin(phase)+.010*sin(phase*2.41+uTime*.22)+.006*sin(phase*4.2-uTime*.15);
    float base=(j==0?.46:.285)+.045*sin(x*(5.8+2.0*k)+.7+k*2.1)+fold;
    float height=(j==0?.165:.095)+.031*sin(phase*1.03)+.019*sin(x*31.0+uTime*.11);
    float q=(base-y)/height;
    float turbulence=sin(x*193.0+5.0*sin(phase)+uTime*.38)+.55*sin(x*341.0+3.0*sin(phase*2.13)-uTime*.51);
    float rays=.52+.22*turbulence+.14*sin(x*75.0+uTime*.45);
    float body=exp(-2.22*max(q,0.0))*smoothstep(-.065,.06,q)*(1.0-smoothstep(.68,1.45,q));
    float rim=exp(-pow((y-base)/(.0065+.001*k),2.0))*.19;
    float pulse=.62+.25*sin(phase*.69+uTime*.17)+.13*sin(x*28.0-uTime*.22);
    float density=window*gate*pulse*(body*rays+rim);
    col+=density*mix(vec3(.025,.45,.30),vec3(.14,.075,.28),smoothstep(.12,.80,q))*(j==0?.84:.49);
  }
  return col;
}
vec3 meteor(vec2 uv){
  vec3 color=vec3(0.0);
  float cycle=mod(uTime,73.0);
  for(int i=0;i<3;i++){
    float start=i==0?6.1:i==1?22.7:35.9;
    float age=cycle-start;
    if(age<0.0||age>1.2)continue;
    vec2 begin=i==0?vec2(.82,.075):i==1?vec2(.41,.085):vec2(.94,.20);
    vec2 dir=normalize(i==1?vec2(.81,.47):vec2(-.87,.32));
    vec2 p=vec2(uv.x*ASPECT,uv.y),head=vec2(begin.x*ASPECT,begin.y)+dir*.36*age,v=p-head;
    float trail=-dot(v,dir),crossDistance=abs(v.x*dir.y-v.y*dir.x);
    float length=.12+.05*sin(sat(age)*PI),env=smoothstep(0.0,.10,age)*(1.0-smoothstep(.64,1.2,age));
    float tail=exp(-crossDistance*crossDistance/(.00072*.00072))*exp(-trail*15.0)*smoothstep(-.001,.005,trail)*(1.0-smoothstep(length*.7,length,trail));
    float core=exp(-dot(v,v)/.0000045),glow=exp(-dot(v,v)/.000043);
    color+=env*(tail*.77+core*.85+glow*.12)*vec3(.78,.91,1.0);
  }
  return color;
}
vec3 composeSky(vec2 uv){
  float cloudBand=exp(-pow((uv.y-.598)/.055,2.0));
  vec2 atmosphereUv=uv+vec2(.013*sin(uTime*.115)*cloudBand,0.0);
  vec3 base=sampleAtmosphere(atmosphereUv);
  float mask=sampleMask(uv);
  vec3 celestial=sampleAtlasDirection(rotateCelestial(celestialRay(uv)));
  return clamp(base+celestial*mask+aurora(uv)+meteor(uv),0.0,1.0);
}
vec3 wave(vec2 p,float detail){
  vec3 value=vec3(0.0);
  for(int i=0;i<10;i++){
    float k=float(i);
    float angle=i==0?1.23:i==1?1.94:i==2?.70:i==3?2.35:1.11+2.3*hash(k+51.0);
    vec2 direction=vec2(cos(angle),sin(angle));
    float frequency=.90*pow(1.52,k),amplitude=.091*pow(.56,k);
    float fade=1.0-smoothstep(0.0,1.0,detail*frequency*.12);
    float phase=dot(p,direction)*frequency+sqrt(frequency)*.84*uTime+hash(k+23.0)*2.0*PI;
    value.x+=amplitude*cos(phase)*fade;
    value.yz-=amplitude*frequency*sin(phase)*direction*fade;
  }
  return value;
}
vec4 sprite(sampler2D tex,vec2 uv,vec4 rect){
  vec2 local=(uv-rect.xy)/rect.zw;
  if(min(local.x,local.y)<0.0||max(local.x,local.y)>1.0)return vec4(0.0);
  return texture(tex,textureUv(local));
}
void main(){
  vec2 screen=vec2(gl_FragCoord.x,uResolution.y-gl_FragCoord.y);
  float cover=max(uResolution.x/1670.0,uResolution.y/941.0);
  vec2 drawn=vec2(1670.0,941.0)*cover,offset=(uResolution-drawn)*.5;
  vec2 uv=(screen-offset)/drawn;
  vec3 color=composeSky(uv);
  vec2 waveShift=vec2(0.0);
  vec2 waterPosition=vec2(0.0);
  if(uv.y>HORIZON){
    float depth=uv.y-HORIZON;
    vec3 ray=normalize(vec3((uv.x-.5)*ASPECT*FOCAL,-depth*FOCAL,1.0));
    vec2 position=ray.xz/max(-ray.y,.0001);
    float detail=smoothstep(12.0,65.0,position.y);
    vec3 w=wave(position,detail);
    position*=1.0-w.x*.75*uMotionRamp;
    w=wave(position,detail);
    position=ray.xz/max(-ray.y,.0001)*(1.0-w.x*.8*uMotionRamp);
    w=wave(position,detail);
    waterPosition=position;
    float farMask=smoothstep(.002,.045,depth);
    vec2 wakePoint=vec2((uv.x-.287)*ASPECT,(uv.y-.755)*2.0);
    float radius=length(wakePoint);
    float wake=sin(radius*93.0-uTime*2.0)*exp(-radius*18.0)*smoothstep(0.0,.018,radius);
    vec3 normal=normalize(vec3(-w.y*1.13-wake*.12,1.0,-w.z*1.13+wake*.10));
    vec3 reflected=reflect(ray,normal);
    vec3 environment=sampleAtlasDirection(rotateCelestial(normalize(vec3(reflected.x,max(reflected.y,.004),max(reflected.z,.2)))));
    float fresnel=pow(1.0-sat(dot(-ray,normal)),3.0);
    waveShift=vec2(w.y*.015+.006*sin(position.y*1.3+uTime*.72),w.x*depth*.97+w.z*.020)*farMask*uMotionRamp;
    waveShift+=vec2(wake*.0025,wake*.0016)*farMask*uMotionRamp;
    vec3 art=sampleAtmosphere(vec2(uv.x+waveShift.x,clamp(uv.y+waveShift.y,HORIZON+.0004,.999)));
    vec3 deep=vec3(.012,.031,.060);
    float crest=smoothstep(.004,.128,w.x);
    vec3 water=deep+environment*vec3(.32,.43,.55)*(.35+.65*fresnel);
    water+=vec3(.021,.041,.076)*crest*(.5+.5*max(normal.z,0.0));
    vec3 sun=normalize(vec3((.758-.5)*ASPECT*FOCAL,.022,1.0));
    float specular=sat(dot(reflected,sun));
    float warm=(pow(specular,95.0)*.45+pow(specular,380.0)*1.35)*exp(-pow((uv.x-.758)/(.055+.20*depth),2.0))*farMask;
    water+=vec3(1.0,.52,.19)*warm;
    vec3 dynamicWater=mix(art,water,.45+.28*smoothstep(0.0,.11,depth));
    dynamicWater=mix(sampleAtmosphere(uv),dynamicWater,farMask);
    dynamicWater+=aurora(vec2(uv.x,HORIZON-(uv.y-HORIZON)*1.4))*.09*farMask;
    color=mix(sampleAtmosphere(uv),dynamicWater,uMotionRamp);
  }
  float contact=709.0/941.0;
  float reflectionFade=smoothstep(contact,contact+.046,uv.y);
  vec2 reflectionUv=uv+vec2(waveShift.x*.72,waveShift.y*.50)*reflectionFade;
  vec4 reflection=sprite(uReflection,reflectionUv,vec4(292.0/1670.0,contact,360.0/1670.0,222.0/941.0));
  reflection.rgb*=mix(1.0,.93+.07*sin(waterPosition.y*2.1+uTime*.8),uMotionRamp);
  color=mix(color,reflection.rgb,reflection.a);
  vec4 astronaut=sprite(uPose,uv,vec4(292.0/1670.0,399.0/941.0,360.0/1670.0,310.0/941.0));
  color=mix(color,astronaut.rgb+astronaut.rgb*aurora(vec2(.49,.37))*.12,astronaut.a);
  frag=vec4(linearToSrgb(clamp(color,0.0,1.0)),1.0);
}`;

type LivingCosmosOptions = {
  canvas: HTMLCanvasElement;
  tier: LivingCosmosTier;
  initialTime?: number;
  onReady?: (tier: LivingCosmosTier) => void;
  onError?: (error: Error) => void;
};

export type LivingCosmosController = {
  setPaused(paused: boolean): void;
  dispose(): void;
  getActiveTime(): number;
};

function loadImage(source: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.decoding = "async";
    image.onload = () => image.decode().catch(() => undefined).finally(() => resolve(image));
    image.onerror = () => reject(new Error(`Unable to load ${source}`));
    image.src = source;
  });
}

function compileShader(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("Unable to allocate Living Cosmos shader");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader) ?? "Unknown shader compilation error";
    gl.deleteShader(shader);
    throw new Error(message);
  }
  return shader;
}

function createTexture(
  gl: WebGL2RenderingContext,
  image: HTMLImageElement,
  { color = true, repeatX = false }: { color?: boolean; repeatX?: boolean } = {},
) {
  const texture = gl.createTexture();
  if (!texture) throw new Error("Unable to allocate Living Cosmos texture");
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, repeatX ? gl.REPEAT : gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    color ? gl.SRGB8_ALPHA8 : gl.RGBA8,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    image,
  );
  gl.generateMipmap(gl.TEXTURE_2D);
  return texture;
}

function getPoseId(time: number) {
  if (time < INITIAL_REST_SECONDS) return "00";
  const cycle = (time - INITIAL_REST_SECONDS) % (WAVE_DURATION_SECONDS + REPEAT_REST_SECONDS);
  if (cycle >= WAVE_DURATION_SECONDS) return "00";
  let cursor = cycle;
  for (const [id, milliseconds] of WAVE_SEQUENCE) {
    const duration = milliseconds / 1_000;
    if (cursor < duration) return id;
    cursor -= duration;
  }
  return "00";
}

function percentile(values: number[], amount: number) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * amount))];
}

export async function createLivingCosmosRenderer({
  canvas,
  tier,
  initialTime = 0,
  onReady,
  onError,
}: LivingCosmosOptions): Promise<LivingCosmosController> {
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    depth: false,
    powerPreference: "high-performance",
    premultipliedAlpha: false,
  });
  if (!gl) throw new Error("WebGL2 is unavailable");

  const maximumTextureSize = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number;
  const requestedWidth = Number(tier);
  const resolvedTier: LivingCosmosTier = maximumTextureSize >= requestedWidth
    ? tier
    : maximumTextureSize >= 4_096
      ? "4096"
      : "2048";

  const vertex = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  const program = gl.createProgram();
  if (!program) throw new Error("Unable to allocate Living Cosmos program");
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) ?? "Unable to link Living Cosmos program");
  }

  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.useProgram(program);

  const sources = [
    `${LIVING_COSMOS_ASSET_ROOT}/atmosphere-base.png`,
    `${LIVING_COSMOS_ASSET_ROOT}/sky-transmittance.png`,
    livingCosmosAtlasPath(resolvedTier),
    ...POSE_IDS.map((id) => `${ASSET_ROOT}/frames/pose-${id}.webp`),
    ...POSE_IDS.map((id) => `${ASSET_ROOT}/reflections/reflection-${id}.webp`),
  ];
  const images = await Promise.all(sources.map(loadImage));
  const textures = [
    createTexture(gl, images[0]),
    createTexture(gl, images[1], { color: false }),
    createTexture(gl, images[2], { repeatX: true }),
    ...images.slice(3).map((image) => createTexture(gl, image)),
  ];
  const poseTextures = textures.slice(3, 15);
  const reflectionTextures = textures.slice(15, 27);

  const resolutionLocation = gl.getUniformLocation(program, "uResolution");
  const timeLocation = gl.getUniformLocation(program, "uTime");
  const rampLocation = gl.getUniformLocation(program, "uMotionRamp");
  ["uAtmosphere", "uTransmittance", "uAtlas", "uPose", "uReflection"].forEach((name, index) => {
    gl.uniform1i(gl.getUniformLocation(program, name), index);
  });

  let activeTime = Math.max(0, initialTime);
  let paused = true;
  let disposed = false;
  let frame = 0;
  let lastNow = 0;
  let frameCount = 0;
  let renderScale = 1;
  let sizeDirty = true;
  let lastPoseId = "";
  const frameIntervals: number[] = [];
  const dprCap = resolvedTier === "6144" ? 1.5 : resolvedTier === "4096" ? 1.3 : 1;

  const resize = () => {
    const width = Math.max(1, canvas.clientWidth);
    const height = Math.max(1, canvas.clientHeight);
    const ratio = Math.min(window.devicePixelRatio || 1, dprCap) * renderScale;
    const nextWidth = Math.max(1, Math.round(width * ratio));
    const nextHeight = Math.max(1, Math.round(height * ratio));
    if (canvas.width !== nextWidth || canvas.height !== nextHeight) {
      canvas.width = nextWidth;
      canvas.height = nextHeight;
      gl.viewport(0, 0, nextWidth, nextHeight);
    }
    gl.uniform2f(resolutionLocation, canvas.width, canvas.height);
    canvas.dataset.cosmosResolution = `${canvas.width}x${canvas.height}`;
    canvas.dataset.cosmosRenderScale = renderScale.toFixed(3);
    sizeDirty = false;
  };

  const bindTexture = (unit: number, texture: WebGLTexture) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
  };

  const draw = (now: number, advance: boolean) => {
    if (disposed || gl.isContextLost()) return;
    if (sizeDirty) resize();
    if (advance && lastNow) {
      const delta = Math.min(.1, Math.max(0, (now - lastNow) / 1_000));
      activeTime += delta;
      frameIntervals.push(delta * 1_000);
      if (frameIntervals.length > 300) frameIntervals.shift();
    }
    lastNow = now;

    const poseId = getPoseId(activeTime);
    const poseIndex = Math.max(0, POSE_IDS.indexOf(poseId as (typeof POSE_IDS)[number]));
    bindTexture(0, textures[0]);
    bindTexture(1, textures[1]);
    bindTexture(2, textures[2]);
    bindTexture(3, poseTextures[poseIndex]);
    bindTexture(4, reflectionTextures[poseIndex]);
    gl.uniform1f(timeLocation, activeTime % FULL_ROTATION_SECONDS);
    gl.uniform1f(rampLocation, initialTime > 0 ? 1 : Math.min(1, activeTime / 1.8));
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    frameCount += 1;
    if (frameCount === 1 || frameCount % 15 === 0) {
      canvas.dataset.cosmosTime = activeTime.toFixed(3);
    }
    if (poseId !== lastPoseId) {
      canvas.dataset.cosmosPose = poseId;
      canvas.dataset.cosmosReflection = poseId;
      lastPoseId = poseId;
    }
    if (frameCount % 60 === 0) {
      const p95 = percentile(frameIntervals, .95);
      canvas.dataset.cosmosFrameP95 = p95.toFixed(2);
      if (p95 > 26 && renderScale > .7) {
        renderScale = Math.max(.7, renderScale - .1);
        sizeDirty = true;
      }
    }
  };

  const tick = (now: number) => {
    frame = 0;
    if (paused || disposed) return;
    draw(now, true);
    frame = window.requestAnimationFrame(tick);
  };

  const handleContextLost = (event: Event) => {
    event.preventDefault();
    paused = true;
    if (frame) window.cancelAnimationFrame(frame);
    canvas.dataset.cosmosState = "context-lost";
    onError?.(new Error("Living Cosmos WebGL context lost"));
  };
  canvas.addEventListener("webglcontextlost", handleContextLost);

  const resizeObserver = new ResizeObserver(() => {
    sizeDirty = true;
    if (paused && !disposed) draw(performance.now(), false);
  });
  resizeObserver.observe(canvas);

  draw(performance.now(), false);
  canvas.dataset.cosmosState = "ready";
  canvas.dataset.cosmosTier = resolvedTier;
  canvas.dataset.cosmosMaximumTextureSize = String(maximumTextureSize);
  onReady?.(resolvedTier);

  return {
    setPaused(nextPaused) {
      if (disposed || paused === nextPaused) return;
      paused = nextPaused;
      canvas.dataset.cosmosPaused = String(paused);
      lastNow = 0;
      if (paused) {
        if (frame) window.cancelAnimationFrame(frame);
        frame = 0;
      } else if (!frame) {
        frame = window.requestAnimationFrame(tick);
      }
    },
    getActiveTime() {
      return activeTime;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      if (frame) window.cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      textures.forEach((texture) => gl.deleteTexture(texture));
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
      canvas.dataset.cosmosState = "disposed";
    },
  };
}
