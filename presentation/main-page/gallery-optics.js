const vertexSource = `
  attribute vec2 point;
  void main() {
    gl_Position = vec4(point, 0.0, 1.0);
  }
`;

const fragmentSource = `
  precision highp float;
  uniform sampler2D photo;
  uniform vec2 viewport;
  uniform vec2 frame;
  uniform vec2 centerEdges;
  uniform vec2 outerEdges;
  uniform vec2 crop;
  uniform float bend;
  uniform float shimmerPhase;
  uniform float financePhase;
  uniform float ceilingPhase;
  uniform vec3 photoBackground;

  vec3 moltenDrop(vec2 uv, float phase, vec2 origin, float travel, float size, float drift) {
    float life = fract(phase);
    vec2 center = origin + vec2(drift * life + sin(6.2831853 * life) * 0.012, -travel * life);
    float envelope = smoothstep(0.02, 0.22, life) * (1.0 - smoothstep(0.70, 1.0, life));
    vec2 p = (uv - center) / (size * (1.0 - 0.35 * life));
    p.x *= 1.17;
    p.y *= 0.86;
    float dist = length(p);
    float body = 1.0 - smoothstep(0.58, 1.05, dist);
    float core = 1.0 - smoothstep(0.17, 0.74, length(p + vec2(0.20, 0.16)));
    float halo = exp(-dist * dist * 0.22);
    return envelope * (vec3(0.97, 0.20, 0.025) * body
      + vec3(0.61, 0.49, 0.16) * core
      + vec3(0.32, 0.047, 0.005) * halo);
  }

  float ceilingPanel(vec2 uv, vec2 vertical, vec2 topEdges, vec2 bottomEdges) {
    vec2 edges = mix(topEdges, bottomEdges, clamp((uv.y - vertical.x) / (vertical.y - vertical.x), 0.0, 1.0));
    const float feather = 0.0025;
    return smoothstep(edges.x - feather, edges.x + feather, uv.x)
      * (1.0 - smoothstep(edges.y - feather, edges.y + feather, uv.x))
      * smoothstep(vertical.x - feather, vertical.x + feather, uv.y)
      * (1.0 - smoothstep(vertical.y - feather, vertical.y + feather, uv.y));
  }

  float lampDip(float t, float start, float length) {
    float local = fract(t - start) / length;
    return smoothstep(0.0, 0.38, local) * (1.0 - smoothstep(0.40, 1.0, local));
  }

  vec3 samplePhoto(vec2 uv) {
    vec4 pixel = texture2D(photo, clamp(uv, 0.0, 1.0));
    return mix(photoBackground, pixel.rgb, pixel.a);
  }

  void main() {
    float y = viewport.y - gl_FragCoord.y;
    float edge = 1.0 - clamp(min(y, viewport.y - y) / bend, 0.0, 1.0);
    vec2 sides = mix(centerEdges, outerEdges, pow(edge, 3.2));
    float x = gl_FragCoord.x;
    if (x < sides.x || x > sides.y) discard;

    float u = (x - sides.x) / (sides.y - sides.x);
    float v = (y - frame.x) / frame.y;
    float lens = pow(edge, 1.8);
    vec2 uv = (vec2(u, v) - 0.5) * crop + 0.5;
    float horizontal = u - 0.5;
    uv.x += horizontal * (1.0 - abs(horizontal) * 2.0) * lens * 0.16;

    vec3 color = samplePhoto(uv);
    if (lens > 0.001) {
      vec2 spread = lens * vec2(0.009, 0.018) * crop;
      vec3 soft = (
        samplePhoto(uv - spread) + samplePhoto(uv + spread) +
        samplePhoto(uv - vec2(spread.x, -spread.y)) +
        samplePhoto(uv + vec2(spread.x, -spread.y))
      ) * 0.25;
      color = mix(color, soft, lens * 0.8);
      float fringe = lens * (0.25 + abs(horizontal)) * 0.019;
      float vertical = y < viewport.y * 0.5 ? -1.0 : 1.0;
      vec2 shift = fringe * vec2(horizontal, vertical * 0.55) * crop;
      color.r = mix(color.r, samplePhoto(uv + shift).r, lens * 0.8);
      color.b = mix(color.b, samplePhoto(uv - shift).b, lens * 0.8);
    }

    if (shimmerPhase >= 0.0) {
      // These contours isolate the ring in the source photograph.
      float xRing = abs(uv.x - 0.5);
      float a = xRing / 0.51;
      float b = xRing / 0.50;
      float outer = 0.627 + 0.53 * (1.0 - sqrt(max(0.0, 1.0 - a*a)));
      float inner = 0.780 + 0.87 * (1.0 - sqrt(max(0.0, 1.0 - b*b)));
      float ring = smoothstep(outer + 0.012, outer + 0.041, uv.y)
        * (1.0 - smoothstep(inner - 0.012, inner + 0.012, uv.y));
      float phase = shimmerPhase * 6.2831853;
      float band = ((uv.x - mix(0.06, 0.92, shimmerPhase)) + (uv.y - 0.79) * 0.58) / 0.063;
      float light = dot(color, vec3(0.2126, 0.7152, 0.0722));
      float envelope = sin(phase * 0.5);
      float strength = ring * exp(-band * band) * envelope * envelope;
      vec3 shifted = samplePhoto(uv + vec2(0.0, 0.005 * sin(phase) * strength));
      color = mix(color, shifted, strength * 0.44) + vec3(0.20, 0.20, 0.21) * strength * smoothstep(0.17, 0.58, light);
      float warmth = ring * (exp(-abs(uv.y - 0.94) / 0.16))
        * (0.50 + 0.22 * sin(phase + uv.x * 8.0));
      color += vec3(0.24, 0.047, 0.008) * warmth;
      color += moltenDrop(uv, shimmerPhase + 0.02, vec2(0.10, 1.02), 0.27, 0.017, 0.006);
      color += moltenDrop(uv, shimmerPhase + 0.37, vec2(0.24, 1.01), 0.23, 0.011, -0.035);
      color += moltenDrop(uv, shimmerPhase + 0.67, vec2(0.34, 1.05), 0.23, 0.010, -0.045);
      color += moltenDrop(uv, shimmerPhase + 0.79, vec2(0.57, 1.04), 0.18, 0.012, 0.040);
      color += moltenDrop(uv, shimmerPhase + 0.49, vec2(0.73, 1.01), 0.23, 0.016, 0.029);
      color += moltenDrop(uv, shimmerPhase + 0.21, vec2(0.88, 1.03), 0.37, 0.021, 0.020);
      color += moltenDrop(uv, shimmerPhase + 0.60, vec2(0.93, 1.02), 0.26, 0.010, 0.013);
    }

    if (financePhase >= 0.0) {
      // Work only over the red-lit cable bundle in the original Finance photo.
      vec2 local = (uv - vec2(0.340, 0.969)) / vec2(0.062, 0.037);
      float region = 1.0 - smoothstep(0.72, 1.14, length(local));
      float phase = financePhase * 6.2831853;
      float center = 0.345 + 0.028 * sin(phase);
      float band = (uv.x - center + 0.20 * (uv.y - 0.97)) / 0.019;
      float pulse = 0.46 + 0.54 * (0.5 + 0.5 * cos(phase * 2.0 - 0.8));
      float strength = exp(-band * band) * region * pulse;
      float red = max(0.0, color.r - max(color.g, color.b));
      float weave = smoothstep(0.014, 0.105, dot(color, vec3(0.25, 0.5, 0.25)));
      color -= vec3(red * 0.22 * region, 0.0, 0.0);
      color += vec3(0.52, 0.065, 0.038) * strength * weave;
    }

    if (ceilingPhase >= 0.0) {
      // Coordinates match the four fixtures in the uncropped VTB cover.
      float frontLeft = ceilingPanel(uv, vec2(.035,.082), vec2(.118,.435), vec2(.146,.439));
      float frontRight = ceilingPanel(uv, vec2(.035,.082), vec2(.602,.918), vec2(.594,.886));
      float rearLeft = ceilingPanel(uv, vec2(.164,.195), vec2(.201,.447), vec2(.218,.451));
      float rearRight = ceilingPanel(uv, vec2(.164,.195), vec2(.579,.826), vec2(.574,.808));
      float dip = .32 * frontLeft * lampDip(ceilingPhase,.12,.17)
        + .27 * rearRight * lampDip(ceilingPhase,.29,.15)
        + .30 * frontRight * lampDip(ceilingPhase,.53,.20)
        + .24 * rearLeft * lampDip(ceilingPhase,.74,.15);
      color *= 1.0 - dip;
    }

    float outline = smoothstep(0.0, 1.5, min(x - sides.x, sides.y - x));
    gl_FragColor = vec4(color, outline);
  }
`;

export function createGalleryOptics(windowElement, track, images, videos, repaint) {
  const canvas = document.createElement('canvas');
  canvas.className = 'gallery-optics';
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: false });
  if (!gl) return null;

  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertexSource], [gl.FRAGMENT_SHADER, fragmentSource]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const uniforms = Object.fromEntries(
    ['viewport', 'frame', 'centerEdges', 'outerEdges', 'crop', 'bend', 'photoBackground', 'shimmerPhase', 'financePhase', 'ceilingPhase']
      .map(name => [name, gl.getUniformLocation(program, name)]),
  );
  const point = gl.getAttribLocation(program, 'point');
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(point);
  gl.vertexAttribPointer(point, 2, gl.FLOAT, false, 0, 0);

  const textures = images.map(() => gl.createTexture());
  const videoTextures = videos.map(video => video && gl.createTexture());
  const videoFrames = new Map();
  const backgrounds = images.map(image => {
    const color = parseInt(image.dataset.background.slice(1), 16);
    return [(color >> 16) & 255, (color >> 8) & 255, color & 255].map(channel => channel / 255);
  });
  const ready = new Set();
  let ratio;
  let imageWidth;
  let lost = false;
  let enabled = false;
  let shimmerFrame = 0;

  function setTexture(source, texture) {
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    return gl.getError() === gl.NO_ERROR;
  }

  function upload(image, i) {
    if (lost || !image.naturalWidth) return;
    if (setTexture(image, textures[i])) ready.add(i);
    repaint();
  }

  images.forEach((image, i) => {
    if (image.complete) queueMicrotask(() => upload(image, i));
    else image.addEventListener('load', () => upload(image, i), { once: true });
  });
  canvas.addEventListener('webglcontextlost', () => {
    lost = true;
    windowElement.classList.remove('has-gallery-optics');
  });
  windowElement.append(canvas);

  return {
    resize(step) {
      if (lost) return;
      ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(windowElement.clientWidth * ratio);
      canvas.height = Math.round(windowElement.clientHeight * ratio);
      const trackStyle = getComputedStyle(track);
      imageWidth = parseFloat(trackStyle.width);
      const left = parseFloat(trackStyle.left) - imageWidth / 2;
      const right = left + imageWidth;
      const style = getComputedStyle(windowElement);
      const edge = name => parseFloat(style.getPropertyValue(name)) * canvas.width / 100;
      const flare = parseFloat(style.getPropertyValue('--gallery-flare')) * imageWidth;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uniforms.viewport, canvas.width, canvas.height);
      gl.uniform2f(uniforms.centerEdges, left * ratio, right * ratio);
      gl.uniform2f(uniforms.outerEdges,
        flare ? (left - flare) * ratio : edge('--gallery-outer-left'),
        flare ? (right + flare) * ratio : edge('--gallery-outer-right'));
      gl.uniform1f(uniforms.bend, Math.max(canvas.height * .12, Math.min(canvas.height * .36, (canvas.height - step * ratio) / 2)));
    },
    draw(frames, reducedMotion, shimmerIndex = -1, financePulseIndex = -1, ceilingLightsIndex = -1) {
      if (lost) return;
      const visible = frames.filter(({ top, bottom }) => bottom > 0 && top * ratio < canvas.height);
      const nextEnabled = !reducedMotion && visible.every(({ index }) => ready.has(index));
      if (enabled !== nextEnabled) {
        enabled = nextEnabled;
        windowElement.classList.toggle('has-gallery-optics', enabled);
      }
      const animating = enabled && (shimmerIndex >= 0 || financePulseIndex >= 0 || ceilingLightsIndex >= 0);
      if (!animating && shimmerFrame) {
        cancelAnimationFrame(shimmerFrame);
        shimmerFrame = 0;
      }
      if (!enabled) return;
      const now = performance.now();
      const shimmerPhase = now % 6500 / 6500;
      const financePhase = now % 3100 / 3100;
      const ceilingPhase = now % 5800 / 5800;
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.SCISSOR_TEST);
      for (const { index, top, bottom } of visible) {
        const height = bottom - top;
        const image = images[index];
        const video = videos[index];
        const aspect = (image.naturalWidth / image.naturalHeight) / (imageWidth / height);
        const from = Math.round(top * ratio);
        const to = Math.round(bottom * ratio);
        gl.scissor(0, canvas.height - to, canvas.width, to - from);
        let texture = textures[index];
        if (video && !video.hidden && video.readyState >= 2) {
          if (videoFrames.get(video) !== video.currentTime && setTexture(video, videoTextures[index])) {
            videoFrames.set(video, video.currentTime);
          }
          if (videoFrames.has(video)) texture = videoTextures[index];
        }
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.uniform3fv(uniforms.photoBackground, backgrounds[index]);
        gl.uniform2f(uniforms.frame, from, to - from);
        gl.uniform2f(uniforms.crop, Math.min(1, 1 / aspect), Math.min(1, aspect));
        gl.uniform1f(uniforms.shimmerPhase, index === shimmerIndex ? shimmerPhase : -1);
        gl.uniform1f(uniforms.financePhase, index === financePulseIndex ? financePhase : -1);
        gl.uniform1f(uniforms.ceilingPhase, index === ceilingLightsIndex ? ceilingPhase : -1);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      gl.disable(gl.SCISSOR_TEST);
      if (animating && !shimmerFrame) {
        shimmerFrame = requestAnimationFrame(() => {
          shimmerFrame = 0;
          repaint();
        });
      }
    },
  };
}
