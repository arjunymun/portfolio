import * as THREE from "three";
import { EXRLoader } from "three/addons/loaders/EXRLoader.js";

let lighting: Promise<THREE.DataTexture> | undefined;

export async function loadStudioLighting() {
  lighting ??= new EXRLoader()
    .loadAsync("/studio/studio-environment.exr")
    .then((texture) => {
      if (
        texture.image.width !== 768 ||
        texture.image.height !== 1024 ||
        texture.type !== THREE.HalfFloatType ||
        texture.format !== THREE.RGBAFormat
      ) {
        texture.dispose();
        throw new Error(
          "The prefiltered studio lighting has an invalid format.",
        );
      }
      texture.mapping = THREE.CubeUVReflectionMapping;
      return texture;
    });
  // Share immutable decoded pixels, never a renderer's GPU texture ownership.
  const texture = (await lighting).clone();
  texture.needsUpdate = true;
  return texture;
}
