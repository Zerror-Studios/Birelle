// Shaders live in TS strings so they work with both webpack and Turbopack builds.

// Vertices arrive already projected to screen pixels (x, y-down) plus a small
// local depth. Every garment owns its own slice of the depth buffer (uLayer),
// so a later / picked-up garment always sits on top while its own folds still
// sort correctly against each other. aShade is the light level the cloth
// sim works out from each node's normal (1 = the artwork as photographed).
export const garmentVertex = /* glsl */ `
  uniform vec2 uViewport;
  uniform float uLayer;
  uniform float uLayers;

  attribute float aShade;

  varying vec2 vUv;
  varying float vShade;

  void main() {
    vUv = uv;
    vShade = aShade;
    float slice = 2.0 / (uLayers + 1.0);
    float depth = 1.0 - (uLayer + 1.0) * slice + clamp(position.z, -0.45, 0.45) * slice;
    gl_Position = vec4(
      position.x / uViewport.x * 2.0 - 1.0,
      1.0 - position.y / uViewport.y * 2.0,
      depth,
      1.0
    );
  }
`;

// The artwork, lit by its folds: soft shadow where the cloth turns away, a little sheen where it
// turns into the light. Faces square to the viewer stay as photographed.
export const garmentFragment = /* glsl */ `
  uniform sampler2D uMap;
  varying vec2 vUv;
  varying float vShade;

  void main() {
    vec4 color = texture2D(uMap, vUv);
    // The cut-outs carry a faint light halo from their studio background: invisible against the page,
    // but a white hairline wherever a garment folds over itself. Easing the soft edge out removes it.
    float alpha = smoothstep(0.45, 0.95, color.a);
    if (alpha < 0.02) discard;
    vec3 rgb = color.rgb / max(color.a, 0.001) * vShade;
    // premultiplied out
    gl_FragColor = vec4(min(rgb, vec3(1.0)) * alpha, alpha);
    #include <colorspace_fragment>
  }
`;
