import{a as e,n as t,t as n}from"./jsx-runtime-Wy9s6hX0.js";import{$ as r,Bt as i,Gt as a,Ht as o,Ot as s,Vt as c,_ as l,a as u,i as d,s as f,t as p}from"./react-three-fiber.esm-Dgaqh1Ha.js";var m=parseInt(`186`.replace(/\D+/g,``)),h=e(t()),g=class extends s{constructor(){super({uniforms:{time:{value:0},pixelRatio:{value:1}},vertexShader:`
        uniform float pixelRatio;
        uniform float time;
        attribute float size;  
        attribute float speed;  
        attribute float opacity;
        attribute vec3 noise;
        attribute vec3 color;
        varying vec3 vColor;
        varying float vOpacity;

        void main() {
          vec4 modelPosition = modelMatrix * vec4(position, 1.0);
          modelPosition.y += sin(time * speed + modelPosition.x * noise.x * 100.0) * 0.2;
          modelPosition.z += cos(time * speed + modelPosition.x * noise.y * 100.0) * 0.2;
          modelPosition.x += cos(time * speed + modelPosition.x * noise.z * 100.0) * 0.2;
          vec4 viewPosition = viewMatrix * modelPosition;
          vec4 projectionPostion = projectionMatrix * viewPosition;
          gl_Position = projectionPostion;
          gl_PointSize = size * 25. * pixelRatio;
          gl_PointSize *= (1.0 / - viewPosition.z);
          vColor = color;
          vOpacity = opacity;
        }
      `,fragmentShader:`
        varying vec3 vColor;
        varying float vOpacity;
        void main() {
          float distanceToCenter = distance(gl_PointCoord, vec2(0.5));
          float strength = 0.05 / distanceToCenter - 0.1;
          gl_FragColor = vec4(vColor, strength * vOpacity);
          #include <tonemapping_fragment>
          #include <${m>=154?`colorspace_fragment`:`encodings_fragment`}>
        }
      `})}get time(){return this.uniforms.time.value}set time(e){this.uniforms.time.value=e}get pixelRatio(){return this.uniforms.pixelRatio.value}set pixelRatio(e){this.uniforms.pixelRatio.value=e}},_=e=>e&&e.constructor===Float32Array,v=e=>[e.r,e.g,e.b],y=e=>e instanceof i||e instanceof c||e instanceof o,b=e=>Array.isArray(e)?e:y(e)?e.toArray():[e,e,e];function x(e,t,n){return h.useMemo(()=>{if(t!==void 0){if(_(t))return t;if(t instanceof l){let n=Array.from({length:e*3},()=>v(t)).flat();return Float32Array.from(n)}if(y(t)||Array.isArray(t)){let n=Array.from({length:e*3},()=>b(t)).flat();return Float32Array.from(n)}return Float32Array.from({length:e},()=>t)}return Float32Array.from({length:e},n)},[t])}var S=h.forwardRef(({noise:e=1,count:t=100,speed:n=1,opacity:i=1,scale:o=1,size:s,color:c,children:p,...m},v)=>{h.useMemo(()=>d({SparklesImplMaterial:g}),[]);let y=h.useRef(null),S=f(e=>e.viewport.dpr),C=b(o),w=h.useMemo(()=>Float32Array.from(Array.from({length:t},()=>C.map(r.randFloatSpread)).flat()),[t,...C]),T=x(t,s,Math.random),E=x(t,i),D=x(t,n),O=x(t*3,e),k=x(c===void 0?t*3:t,_(c)?c:new l(c),()=>1);return u(e=>{y.current&&y.current.material&&(y.current.material.time=e.clock.elapsedTime)}),h.useImperativeHandle(v,()=>y.current,[]),h.createElement(`points`,a({key:`particle-${t}-${JSON.stringify(o)}`},m,{ref:y}),h.createElement(`bufferGeometry`,null,h.createElement(`bufferAttribute`,{attach:`attributes-position`,args:[w,3]}),h.createElement(`bufferAttribute`,{attach:`attributes-size`,args:[T,1]}),h.createElement(`bufferAttribute`,{attach:`attributes-opacity`,args:[E,1]}),h.createElement(`bufferAttribute`,{attach:`attributes-speed`,args:[D,1]}),h.createElement(`bufferAttribute`,{attach:`attributes-color`,args:[k,3]}),h.createElement(`bufferAttribute`,{attach:`attributes-noise`,args:[O,3]})),p||h.createElement(`sparklesImplMaterial`,{transparent:!0,pixelRatio:S,depthWrite:!1}))}),C=n(),w={x:0,y:0};function T(){let{camera:e}=f();return u((t,n)=>{e.position.x+=(w.x*.6-e.position.x)*Math.min(1,n*2),e.position.y+=(w.y*.35-e.position.y)*Math.min(1,n*2),e.lookAt(0,0,0)}),null}function E({mobile:e,reduced:t}){return(0,h.useEffect)(()=>{let e=e=>{w.x=e.clientX/window.innerWidth*2-1,w.y=-(e.clientY/window.innerHeight*2-1)};return window.addEventListener(`pointermove`,e),()=>window.removeEventListener(`pointermove`,e)},[]),(0,C.jsxs)(p,{dpr:[1,1.5],camera:{position:[0,0,6],fov:45},gl:{alpha:!0,antialias:!1,powerPreference:`low-power`},children:[(0,C.jsx)(S,{count:e?50:140,scale:[12,7,6],size:e?2.2:3,speed:t?0:.3,opacity:.6,color:`#e6d9c3`,noise:1.4}),(0,C.jsx)(S,{count:e?10:30,scale:[10,6,2],position:[0,0,2],size:7,speed:t?0:.15,opacity:.25,color:`#ffffff`}),!t&&(0,C.jsx)(T,{})]})}export{E as default};