// One rounded plate, instanced along a closed curve. Every channel shares
// the same topology, so even interrupted transitions keep the edges continuous.
const plates = 80;
const pitch = (Math.PI * 2) / plates;
// The camera roll differs by channel. Align the first sector with the top-left
// of each shape, then follow the plates clockwise in four equal sections.
const firstPlate = [27, 35, 22];
const origin = (weights) =>
  pitch * firstPlate.reduce((sum, n, i) => sum + n * weights[i], 0);
const vertex = `#version 300 es
layout(location=0) in vec4 corner; // corner signs and normal on the rounded outline
layout(location=1) in vec4 profile; // radius, side, sin/cos of the bevel
layout(location=2) in float openness;

uniform vec3 blend;
uniform float time;
uniform mat3 rotation;
uniform vec2 scale;
uniform float pitch;
uniform vec4 route; // active arc centre, light angle, strength, start angle
flat out float sector;

centroid out vec3 N, P;
centroid out float ao, signal, bevel, activeArc;

void main() {
  float t = float(gl_InstanceID) * pitch;
  float wave = sin(2.0*t - time*.55);
  sector = mod(floor((route.w-t)/1.57079633+.5),4.);
  activeArc = route.z*smoothstep(.64,.81,cos(t-route.x));
  float peak = .5+.5*cos(t-route.y);
  float crest = pow(peak,26.);
  signal = pow(peak,110.);
  vec3 radii = vec3(
    .996+.10*sin(2.0*t+.2),
    1.0+.225*cos(3.0*t),
    .99+.068*cos(4.0*t)
  );
  vec3 heights = vec3(.28*cos(2.0*t+.9), .31*sin(3.0*t), .45*cos(2.0*t));
  vec3 twists = vec3(.77+.21*cos(2.*t-.45), .15+.4*sin(3.0*t), .08+.8*sin(t));
  vec3 widths = vec3(.54,.373,.49);
  vec3 thicknesses = vec3(.306,.37,.295);
  vec3 corners = vec3(.122,.36,.076);
  float radius = dot(blend, radii);
  float height = dot(blend, heights) + .042*wave;
  float twist = .5*t + dot(blend, twists) + .19*sin(time*.54) + .112*wave;
  vec2 section = vec2(dot(blend,widths), dot(blend,thicknesses));
  float rounding = dot(blend,corners);
  section *= .973 + .038*crest + .035*activeArc;
  // Rounding spans both the corners of a plate and the thickness of its lip.
  float fillet = .011;
  vec2 uv = (corner.xy*(section-rounding) +
    corner.zw*(rounding-fillet+fillet*profile.z))*profile.x;
  vec2 sc = vec2(cos(twist),sin(twist));
  mat2 spin = mat2(sc, -sc.y,sc.x);
  vec2 crossSection = spin*uv;
  float r = radius+crossSection.x;
  // A recessed hub connects the fins. Their exposed rims stay separate.
  float depth = pitch*r*mix(.56,.37,smoothstep(.62,.75,profile.x));
  float d = (depth - min(fillet, .95*depth)*(1.-profile.w))*profile.y;
  vec3 radial = vec3(cos(t),sin(t),0.);
  vec3 tangent = vec3(-radial.y,radial.x,0.);
  vec3 point = radial*r + tangent*d + vec3(0.,0.,height+crossSection.y);
  vec2 rim = spin * (corner.zw*profile.z + uv*.075);
  vec3 normal = radial*(rim.x-pitch*.37*profile.w)
    + vec3(0.,0.,rim.y) + tangent*(profile.y*profile.w);
  N = rotation * normal;
  P = rotation * point;
  ao = openness;
  bevel = profile.z;
  gl_Position = vec4(P.xy*scale,-P.z*.27,1.-.058*P.z);
}`;

const fragment = `#version 300 es
precision highp float;
centroid in vec3 N, P;
centroid in float ao, signal, bevel, activeArc;
out vec4 colour;
flat in float sector;
uniform bool picking;

float panel(vec3 r, vec3 axis, float exponent) {
  return pow(max(0., dot(r, normalize(axis))),exponent);
}
float strip(float x, float width, float feather) {
  return 1.-smoothstep(width,width+feather,abs(x));
}
void main() {
  if (picking) {
    colour=vec4(sector*.25,0.,0.,1.);
    return;
  }
  vec3 n=normalize(N);
  vec3 eye=normalize(vec3(-P.xy*.058,1.-.058*P.z));
  vec3 r=reflect(-eye,n);
  float edge = 1.-clamp(abs(dot(n,eye)),0.,1.);
  float fresnel = edge*edge*edge;
  float key = .5+.5*dot(n,normalize(vec3(-.72,.92,.44)));
  float exposure = clamp(.75+.162*P.y+.137*P.z-.072*P.x,.31,1.);
  // Cobalt enamel with a dark core and a cool, reflective clear coat.
  vec3 base = mix(vec3(.005,.012,.123),vec3(.069,.165,.98),smoothstep(.12,.84,key));
  base += vec3(.055,.105,.34)*panel(r,vec3(-.85,.22,.46),5.);
  base += vec3(.12,.22,.52)*panel(r,vec3(.8,.3,-.24),6.);
  base += vec3(.035,.045,.24)*(.55+.45*sin(5.*r.x+3.1*r.y+P.x));
  vec3 light = vec3(.86,.95,1.)*panel(r,vec3(-.58,.85,.39),15.);
  light += vec3(.62,.72,1.)*panel(r,vec3(.33,.51,.76),44.);
  light += vec3(.41,.54,1.)*panel(r,vec3(.58,-.8,-.25),23.);
  light += vec3(.45,.55,.88)*panel(r,vec3(-.49,-.65,.35),22.);
  // Reflections of the long overhead softbox and a narrow rim light.
  light += vec3(.92,.98,1.)*strip(dot(r,vec3(.92,.32,.32))-.22,.026,.13)
    * smoothstep(-.28,.6,r.y);
  light += vec3(.36,.42,.78)*strip(r.y+.4*r.x+.32,.012,.09)*smoothstep(.12,.8,r.x);
  // Subpixel highlights on a tight bevel would alias. Broaden the lobe
  // where the normal sweeps across several studio lights in a single pixel.
  float scatter = smoothstep(.16, .95, length(fwidth(n)));
  light = mix(light,vec3(.13,.21,.38)*(.62+.38*key),scatter);
  light += vec3(.23,.36,.62)*fresnel;
  light += vec3(.62,.72,.91)*signal*(.26+.74*bevel);
  light += vec3(.28,.39,.63)*smoothstep(.76,1.,r.y);
  light += vec3(.16,.29,.45)*strip(r.y-.11+.1*r.z,.06,.22)*smoothstep(-.45,.65,-r.x);

  float shade = mix(.55,1.,smoothstep(.16,1.25,length(P.xy)));
  vec3 c = (base + light * (.38+.62*bevel)) * exposure * shade;
  // Keep the shadows between the fins visible in the selected section.
  vec3 ice = vec3(.34,.55,.88) * exposure + .65*light + .28*base;
  c = mix(c,ice,activeArc*.92);
  c *= .27+.73*ao;
  c = mix(c,vec3(1.),.29*smoothstep(.68,1.2,c.g));
  c += vec3(.029,.032,.12)*smoothstep(.43,1.15,P.x-P.y);
  colour = vec4(c+vec3(.006,.012,.053),1.);
}`;

function buildPlate() {
  const vertices = [],
    indices = [];
  const steps = 10,
    ring = 4 * (steps + 1);
  const layers = [];
  for (const sign of [-1, 1]) {
    const face = [
      [0, 0],
      [0.62, 0.025],
      [0.75, 0.15],
      [0.93, 0.48],
      [1, 0.78],
    ].map(([f, o]) => [f, sign, 0, 1, o]);
    for (let k = 1; k <= 5; k++) {
      const a = (Math.PI * 0.5 * k) / 5;
      face.push([1, sign, Math.sin(a), Math.cos(a), 0.78 + 0.22 * Math.sin(a)]);
    }
    layers.push(...(sign < 0 ? face : face.reverse()));
  }
  for (const [j, layer] of layers.entries()) {
    for (let k = 0; k < ring; k++) {
      const quad = Math.floor(k / (steps + 1));
      const a = ((quad + (k % (steps + 1)) / steps) * Math.PI) / 2;
      vertices.push(
        quad === 0 || quad === 3 ? 1 : -1,
        quad < 2 ? 1 : -1,
        Math.cos(a),
        Math.sin(a),
        ...layer,
      );
      if (j > 0) {
        const x = (j - 1) * ring + k,
          y = (j - 1) * ring + ((k + 1) % ring);
        indices.push(x, x + ring, y, y, x + ring, y + ring);
      }
    }
  }
  return {
    vertices: new Float32Array(vertices),
    indices: new Uint16Array(indices),
  };
}

const views = [
  [-0.64, 0.21, 0.255, 0.555],
  [-0.5, 0.14, -0.29, 0.575],
  [-0.68, -0.22, 0.55, 0.565],
];
function transform(x, y, z) {
  const a = Math.cos(x),
    b = Math.sin(x),
    c = Math.cos(y),
    d = Math.sin(y),
    e = Math.cos(z),
    f = Math.sin(z);
  return [
    e * c,
    f * c,
    d,
    -e * d * b - f * a,
    -f * d * b + e * a,
    c * b,
    -e * d * a + f * b,
    -f * d * a - e * b,
    c * a,
  ];
}
function product(a, b) {
  return a.map((_, i) => {
    const row = i % 3,
      k = i - row;
    return a[row] * b[k] + a[row + 3] * b[k + 1] + a[row + 6] * b[k + 2];
  });
}
// Project points on the same centreline as the vertex shader. Returning
// square coordinates keeps leaders aligned at every pixel density and aspect.
function markers(weights, phase, matrix, size, angle) {
  return [0, 1, 2, 3].map((step) => {
    const t = angle - (step * Math.PI) / 2;
    const r =
      weights[0] * (0.996 + 0.1 * Math.sin(2 * t + 0.2)) +
      weights[1] * (1 + 0.225 * Math.cos(3 * t)) +
      weights[2] * (0.99 + 0.068 * Math.cos(4 * t));
    const x = r * Math.cos(t),
      y = r * Math.sin(t);
    const z =
      weights[0] * 0.28 * Math.cos(2 * t + 0.9) +
      weights[1] * 0.31 * Math.sin(3 * t) +
      weights[2] * 0.45 * Math.cos(2 * t) +
      0.042 * Math.sin(2 * t - phase * 0.55);
    const axis = (j) => matrix[j] * x + matrix[j + 3] * y + matrix[j + 6] * z;
    const scale = size / (1 - 0.058 * axis(2));
    return [axis(0) * scale, -axis(1) * scale];
  });
}
export function posterMarkers(index) {
  const [x, y, z, size] = views[index];
  const weights = firstPlate.map((_, i) => Number(i === index));
  return markers(weights, 0, transform(x, y, z), size, origin(weights));
}

function compile(gl, program, type, src) {
  const shader = gl.createShader(type);
  if (!shader) throw Error("WebGL shader unavailable");
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  gl.attachShader(program, shader);
  gl.deleteShader(shader);
}

export function createSculpture(gl) {
  const program = gl.createProgram();
  const vb = gl.createBuffer(),
    ib = gl.createBuffer();
  function dispose() {
    gl.deleteBuffer(vb);
    gl.deleteBuffer(ib);
    gl.deleteProgram(program);
  }
  try {
    compile(gl, program, gl.VERTEX_SHADER, vertex);
    compile(gl, program, gl.FRAGMENT_SHADER, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      const log = gl
        .getAttachedShaders(program)
        .map((s) => gl.getShaderInfoLog(s));
      throw Error([gl.getProgramInfoLog(program), ...log].join(" "));
    }
    gl.useProgram(program);
    const { vertices, indices } = buildPlate();
    gl.bindBuffer(gl.ARRAY_BUFFER, vb);
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
    for (const [a, size, offset] of [
      [0, 4, 0],
      [1, 4, 4],
      [2, 1, 8],
    ]) {
      gl.enableVertexAttribArray(a);
      gl.vertexAttribPointer(a, size, gl.FLOAT, false, 36, offset * 4);
    }
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    const uniform = (name) => gl.getUniformLocation(program, name);
    const rotation = uniform("rotation"),
      scale = uniform("scale"),
      time = uniform("time"),
      blend = uniform("blend"),
      route = uniform("route"),
      picking = uniform("picking");
    gl.uniform1f(uniform("pitch"), pitch);
    function draw() {
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.drawElementsInstanced(
        gl.TRIANGLES,
        indices.length,
        gl.UNSIGNED_SHORT,
        0,
        plates,
      );
    }
    const pixel = new Uint8Array(4);
    return {
      // Only taps trigger a one-pixel ID pass. The depth test picks the
      // visible plate, even when the ring has been turned over or magnified.
      pick(u, v) {
        const px = Math.floor(u * gl.drawingBufferWidth);
        const py = Math.floor((1 - v) * gl.drawingBufferHeight);
        gl.enable(gl.SCISSOR_TEST);
        gl.scissor(px, py, 1, 1);
        gl.uniform1i(picking, 1);
        draw();
        gl.readPixels(px, py, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
        gl.uniform1i(picking, 0);
        gl.disable(gl.SCISSOR_TEST);
        draw();
        return pixel[3]
          ? Math.min(3, Math.round((4 * pixel[0]) / pixel[3]))
          : -1;
      },
      render(
        weights,
        {
          phase = 0,
          x = 0,
          y = 0,
          z = 0,
          zoom = 1,
          step = 0,
          sweep = 0,
          highlight = true,
        } = {},
      ) {
        const [tilt, pan, roll, size] = views[0].map((_, i) =>
          views.reduce((sum, v, j) => sum + weights[j] * v[i], 0),
        );
        const base = transform(
          tilt + 0.13 * Math.sin(phase * 0.47),
          pan + 0.16 * Math.sin(phase * 0.36),
          roll + 0.11 * Math.sin(phase * 0.33),
        );
        const matrix = product(transform(x, -y, z), base);
        const width = gl.drawingBufferWidth,
          height = gl.drawingBufferHeight;
        const diameter = size * zoom * Math.min(width, height);
        gl.viewport(0, 0, width, height);
        gl.uniformMatrix3fv(rotation, false, matrix);
        gl.uniform3fv(blend, weights);
        gl.uniform2f(scale, diameter / width, diameter / height);
        gl.uniform1f(time, phase);
        const start = origin(weights);
        const focus = start - (step * Math.PI) / 2;
        gl.uniform4f(
          route,
          focus,
          focus - (sweep * Math.PI) / 4,
          Number(highlight),
          start,
        );
        draw();
        return markers(weights, phase, matrix, size * zoom, start);
      },
      dispose,
    };
  } catch (error) {
    dispose();
    throw error;
  }
}
