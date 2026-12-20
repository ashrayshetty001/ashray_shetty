import * as T from "three";

// Procedural studio reflections keep the orbit independent of external HDR files.
export function createOrbit(canvas, context) {
  const renderer = new T.WebGLRenderer({
    canvas,
    context,
    alpha: true,
    antialias: true,
  });
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-2.42, 2.42, 2.42, -2.42, 0.1, 20);
  camera.position.z = 7;
  const group = new T.Group();
  scene.add(group);
  const metal = new T.ShaderMaterial({
    vertexShader: `
varying vec3 n;
void main(){ n=normalMatrix*normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `
varying vec3 n;
void main(){
vec3 normal=normalize(n);
vec3 r=reflect(vec3(0.,0.,-1.),normal);
float h=r.y+.19*r.x+.14*sin(4.*r.z+2.*r.x);
vec3 blue=vec3(.15,.41,.95);
vec3 c=vec3(.018,.038,.09);
c+=smoothstep(.03,.42,h)*vec3(.66,.75,.88);
c+=vec3(.56,.64,.76)*exp(-10.*abs(h-.35));
c+=blue*exp(-4.*abs(h+.74));
c+=vec3(.76,.86,1.)*exp(-45.*abs(h+.77));
c+=blue*.65*exp(-12.*abs(h-.03));
c+=vec3(.8,.91,1.)*smoothstep(.91,.985,dot(r,normalize(vec3(-.8,.15,.6))));
c+=vec3(.54,.75,1.)*pow(1.-abs(normal.z),3.);
gl_FragColor=vec4(c,1.);
}`,
  });
  const sphere = new T.SphereGeometry(1, 96, 64);
  function ball(parent, r) {
    const mesh = new T.Mesh(sphere, metal);
    mesh.scale.setScalar(r);
    parent.add(mesh);
    return mesh;
  }
  const core = ball(group, 0.89);
  const base = sphere.attributes.position.array.slice();
  const fluid = sphere.clone();
  core.geometry = fluid;
  const tracks = [1.32, 1.68, 2.03].map((radius, i) => {
    const track = new T.Group();
    group.add(track);
    const ring = new T.Mesh(
      new T.TorusGeometry(radius, [0.12, 0.075, 0.042][i], 40, 192),
      metal,
    );
    track.add(ring);
    const bead = ball(track, [0.19, 0.24, 0.125][i]);
    return { track, bead, radius, ring };
  });
  return {
    draw(t, angle) {
      group.rotation.z = angle;
      const pos = fluid.attributes.position;
      for (let i = 0; i < base.length; i += 3) {
        const x = base[i],
          y = base[i + 1],
          z = base[i + 2];
        const r =
          1 +
          0.105 * Math.sin(3 * x + t) * Math.cos(3 * y - t) +
          0.082 * Math.sin(4 * z + 2 * y + t);
        pos.setXYZ(i / 3, x * r, y * r, z * r);
      }
      pos.needsUpdate = true;
      fluid.computeVertexNormals();
      tracks.forEach(({ track, bead, radius }, i) => {
        track.rotation.order = "ZXY";
        track.rotation.z = i * 1.08 + 0.14 * Math.sin(t + i);
        track.rotation.x = 0.96 + 0.19 * Math.sin(i + 1.4 * t);
        const a = t * (i % 2 ? -1 : 1) + i * 2.3;
        bead.position.set(Math.cos(a) * radius, Math.sin(a) * radius, 0);
      });
      renderer.render(scene, camera);
    },
    dispose() {
      tracks.forEach(({ ring }) => ring.geometry.dispose());
      sphere.dispose();
      fluid.dispose();
      metal.dispose();
      renderer.dispose();
    },
  };
}
