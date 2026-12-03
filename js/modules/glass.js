/* =========================================================
   glass.js · objeto de vidro experimental (WebGL + GLSL)
   Uma fita de vidro torcida (quase uma Möbius) atravessada por
   duas gotas líquidas que se fundem a ela. Renderizado por
   raymarching num único fragment shader, com refração e
   dispersão cromática de um "estúdio" procedural.

   Coreografia: cada seção declara onde o objeto deve ficar,
     data-glass="x y escala opacidade"    (frações da tela)
     data-glass-m="..."                   (opcional, celular)
   e o objeto desliza entre esses pontos conforme a rolagem,
   sempre buscando a área vazia da composição.

   - Mouse inclina o objeto; a velocidade da rolagem o gira.
   - Só pixels perto do objeto fazem raymarching (o resto sai
     no primeiro teste), em resolução reduzida.
   - Pausa com a aba oculta. Redução de movimento: um quadro
     estático, sem deslocamento pela rolagem (só opacidade).
   - Sem WebGL: html.no-webgl e o canvas some.
   ========================================================= */
(function (P) {
  var VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';

  var FRAG = [
    '#ifdef GL_FRAGMENT_PRECISION_HIGH',
    'precision highp float;',
    '#else',
    'precision mediump float;',
    '#endif',
    'uniform vec2 uCenter;uniform float uRadius;uniform float uTime;uniform float uSpin;',
    'uniform vec2 uTilt;uniform vec3 uBg;uniform vec3 uInk;uniform vec3 uAccent;',
    'uniform float uDark;uniform float uAlpha;',

    'mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}',
    'float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}',

    /* forma: fita elíptica torcida 1,5 volta + duas gotas em órbita */
    'float map(vec3 p){',
    ' p.yz*=rot(.42+uTilt.y*.45);',
    ' p.xz*=rot(uTime*.06+uSpin+uTilt.x*.55);',
    ' p.xy*=rot(-.18);',
    ' float a=atan(p.z,p.x);',
    ' vec2 cs=vec2(length(p.xz)-.6,p.y);',
    ' cs*=rot(a*1.5+uTime*.12);',
    ' float ring=(length(cs/vec2(.34,.085))-1.)*.085;',
    ' vec3 b1=vec3(sin(uTime*.21)*.6,cos(uTime*.16)*.28,cos(uTime*.21)*.6);',
    ' vec3 b2=vec3(cos(uTime*.17+2.)*.55,sin(uTime*.27)*.34,sin(uTime*.17+1.)*.55);',
    ' float d=smin(ring,length(p-b1)-.2,.17);',
    ' return smin(d,length(p-b2)-.12,.14);',
    '}',

    'vec3 normal(vec3 p){vec2 e=vec2(.0016,-.0016);',
    ' return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));}',

    /* estúdio procedural: gradiente do fundo da página, chão escuro,
       duas softboxes, uma faixa de luz e um toque da cor de destaque */
    'vec3 env(vec3 d){',
    ' vec3 base=mix(uBg*mix(.8,.55,uDark),uBg*mix(1.05,1.9,uDark)+.015,smoothstep(-.5,.8,d.y));',
    ' base=mix(base,mix(uInk*.92+uBg*.08,uBg*.35,uDark),smoothstep(-.12,-.7,d.y)*mix(.62,1.,uDark));',
    ' float k1=smoothstep(.84,.97,dot(d,normalize(vec3(-.55,.62,.55))));',
    ' float k2=exp(-pow((d.x-.5)*5.,2.))*smoothstep(-.1,.55,d.y)*.55;',
    ' float k3=exp(-pow((d.y-.26)*8.,2.))*.22;',
    ' float k4=smoothstep(.72,1.,dot(d,normalize(vec3(.6,-.35,.7))));',
    ' float k5=exp(-pow((d.x+.42)*7.,2.))*smoothstep(0.,.6,d.y)*.4;',
    ' return base+vec3(k1*1.1+k2+k3+k5)*mix(.7,1.05,uDark)+uAccent*k4*mix(.18,.3,uDark);',
    '}',

    'void main(){',
    ' vec2 q=(gl_FragCoord.xy-uCenter)/uRadius;',
    ' if(dot(q,q)>1.7){gl_FragColor=vec4(0.);return;}',      /* fora do objeto: sai já */
    ' vec3 ro=vec3(0.,0.,4.);vec3 rd=normalize(vec3(q,-4.));',
    ' float t=2.8,minD=9.,d;bool hit=false;',
    ' for(int i=0;i<64;i++){',
    '  d=map(ro+rd*t);minD=min(minD,d);',
    '  if(d<.0015){hit=true;break;}',
    '  t+=d*.75;if(t>5.3)break;',
    ' }',
    ' vec3 col;float a;',
    ' if(hit){',
    '  vec3 pos=ro+rd*t;vec3 n=normal(pos);',
    '  float ci=max(dot(n,-rd),0.);',
    '  float fres=.04+.96*pow(1.-ci,4.);',
    '  vec3 refr;',                                          /* dispersão: um IOR por canal */
    '  refr.r=env(refract(rd,n,1./1.16)).r;',
    '  refr.g=env(refract(rd,n,1./1.21)).g;',
    '  refr.b=env(refract(rd,n,1./1.27)).b;',
    '  refr*=mix(vec3(1.),uAccent*.35+.65,.14);',           /* leve absorção esverdeada */
    '  col=mix(refr,env(reflect(rd,n)),fres);',
    '  col+=pow(max(dot(reflect(rd,n),normalize(vec3(-.5,.7,.5))),0.),90.)*.75;',
    '  a=1.;',
    ' }else{',                                                /* borda suave + halo discreto */
    '  float px=2.4/uRadius;',
    '  a=1.-smoothstep(0.,px,minD);',
    '  col=env(normalize(rd+vec3(q,0.)*.7));',               /* cor de borda rasante, sem contorno */
    '  float halo=exp(-minD*8.)*.09*uDark*smoothstep(1.7,.8,dot(q,q));',
    '  col=(col*a+(uAccent*.5+.3)*halo)/max(a+halo,1e-4);a=max(a,halo);',
    ' }',
    ' a*=uAlpha;',
    ' gl_FragColor=vec4(col*a,a);',
    '}'
  ].join('\n');

  function hexToRgb(color) {
    var c = (color || '#000').replace('#', '').trim();
    if (c.length === 3) c = c.split('').map(function (x) { return x + x; }).join('');
    var n = parseInt(c, 16);
    return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
  }
  function compile(gl, type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  function smooth(t) { return t * t * (3 - 2 * t); }

  P.register('glass', function () {
    var canvas = document.querySelector('[data-glass-canvas]');
    if (!canvas) return;
    var gl = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: true, alpha: true, powerPreference: 'low-power' });
    if (!gl) { document.documentElement.classList.add('no-webgl'); canvas.remove(); return; }

    var prog = gl.createProgram();
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var U = {};
    ['uCenter', 'uRadius', 'uTime', 'uSpin', 'uTilt', 'uBg', 'uInk', 'uAccent', 'uDark', 'uAlpha'].forEach(function (n) {
      U[n] = gl.getUniformLocation(prog, n);
    });

    /* ---------- tamanho: resolução reduzida, o vidro é suave ---------- */
    var res = 1, cw = 0, ch = 0, mobile = false;
    function resize() {
      mobile = innerWidth < 720;
      res = Math.min(window.devicePixelRatio || 1, 2) * (mobile ? .65 : .75);
      cw = Math.round(innerWidth * res); ch = Math.round(innerHeight * res);
      canvas.width = cw; canvas.height = ch;
      gl.viewport(0, 0, cw, ch);
      readAnchors();
      requestDraw();
    }

    function setColors() {
      var dark = document.documentElement.getAttribute('data-theme') === 'dark';
      gl.uniform3fv(U.uBg, hexToRgb(P.cssVar('--bg')));
      gl.uniform3fv(U.uInk, hexToRgb(P.cssVar('--ink')));
      gl.uniform3fv(U.uAccent, hexToRgb(P.cssVar('--accent')));
      gl.uniform1f(U.uDark, dark ? 1 : 0);
    }

    /* ---------- coreografia por seção ---------- */
    var anchors = [];
    function readAnchors() {
      anchors = Array.prototype.map.call(document.querySelectorAll('[data-glass]'), function (el) {
        var attr = (mobile && el.getAttribute('data-glass-m')) || el.getAttribute('data-glass');
        var v = attr.trim().split(/\s+/).map(parseFloat);
        return { el: el, x: v[0], y: v[1], s: v[2], o: v[3] };
      });
    }
    function targetAt(scroll) {
      if (!anchors.length) return { x: .8, y: .4, s: 1, o: 1 };
      var max = document.documentElement.scrollHeight - innerHeight;
      var keys = anchors.map(function (a, i) {
        if (i === 0) return 0;
        if (i === anchors.length - 1) return Math.max(max, 1);
        /* posição absoluta na página (offsetTop é relativo ao pai posicionado) */
        var top = a.el.getBoundingClientRect().top + scrollY;
        return P.clamp(top - innerHeight * .3, 0, max);
      });
      if (scroll <= keys[0]) return anchors[0];
      for (var i = 0; i < anchors.length - 1; i++) {
        if (scroll < keys[i + 1]) {
          var t = smooth(P.clamp((scroll - keys[i]) / Math.max(keys[i + 1] - keys[i], 1), 0, 1));
          var A = anchors[i], B = anchors[i + 1];
          return { x: P.lerp(A.x, B.x, t), y: P.lerp(A.y, B.y, t), s: P.lerp(A.s, B.s, t), o: P.lerp(A.o, B.o, t) };
        }
      }
      return anchors[anchors.length - 1];
    }

    /* ---------- estado animado ---------- */
    var cur = null, tilt = { x: 0, y: 0 }, tiltT = { x: 0, y: 0 };
    var spin = 0, spinV = 0, lastScroll = scrollY;
    var start = performance.now(), raf = 0;

    function draw(now) {
      var reduce = P.reducedMotion();
      var tgt = targetAt(scrollY);
      if (reduce) {
        /* parado na posição do topo; ao sair do hero ele só esmaece,
           para não ficar atrás do texto das outras seções */
        var home = anchors[0] || tgt;
        cur = { x: home.x, y: home.y, s: home.s, o: home.o * P.clamp(1 - scrollY / (innerHeight * .8), 0, 1) };
      } else if (!cur) {
        cur = { x: tgt.x, y: tgt.y, s: tgt.s, o: tgt.o };
      } else {
        var k = .045;
        cur.x = P.lerp(cur.x, tgt.x, k); cur.y = P.lerp(cur.y, tgt.y, k);
        cur.s = P.lerp(cur.s, tgt.s, k); cur.o = P.lerp(cur.o, tgt.o, k * 1.3);
        tilt.x = P.lerp(tilt.x, tiltT.x, .035); tilt.y = P.lerp(tilt.y, tiltT.y, .035);
        /* a rolagem dá um impulso de giro que se dissipa */
        spinV += (scrollY - lastScroll) * .00045;
        spinV *= .94; spin += spinV;
      }
      lastScroll = scrollY;

      var base = Math.min(innerHeight, innerWidth * (mobile ? 1 : .75)) * (mobile ? .36 : .31);
      var radius = base * cur.s * res;
      gl.uniform2f(U.uCenter, cur.x * cw, ch - cur.y * ch);
      gl.uniform1f(U.uRadius, radius);
      gl.uniform1f(U.uTime, reduce ? 18 : (now - start) / 1000);
      gl.uniform1f(U.uSpin, spin);
      gl.uniform2f(U.uTilt, tilt.x, tilt.y);
      gl.uniform1f(U.uAlpha, cur.o);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    function frame(now) {
      raf = requestAnimationFrame(frame);
      draw(now);
    }
    function startLoop() {
      if (raf || P.reducedMotion() || document.hidden) return;
      raf = requestAnimationFrame(frame);
    }
    function stopLoop() { cancelAnimationFrame(raf); raf = 0; }
    /* fora do loop (redução de movimento): redesenha sob demanda */
    var pending = false;
    function requestDraw() {
      if (raf || pending) return;      /* o loop já desenha */
      pending = true;
      requestAnimationFrame(function (now) { pending = false; draw(now); });
    }

    if (P.canHover()) {
      window.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        tiltT.x = (e.clientX / innerWidth * 2 - 1);
        tiltT.y = (e.clientY / innerHeight * 2 - 1);
      }, { passive: true });
      document.documentElement.addEventListener('pointerleave', function () { tiltT.x = 0; tiltT.y = 0; });
    }
    window.addEventListener('resize', P.debounce(resize, 120));
    window.addEventListener('scroll', function () { requestDraw(); }, { passive: true });
    document.addEventListener('visibilitychange', function () { document.hidden ? stopLoop() : startLoop(); });
    P.on('themechange', function () { setColors(); requestDraw(); });
    P.on('typechange', function () { requestAnimationFrame(readAnchors); });
    P.onReducedMotionChange(function () { stopLoop(); startLoop(); requestDraw(); });

    setColors();
    resize();
    draw(performance.now());
    canvas.classList.add('is-ready');
    startLoop();
  });
})(window.Portfolio);
