  // Conservative broad phase for the camera's exact ray tests. Large merged meshes and
  // widely spread instances have loose bounding spheres; testing their world boxes first
  // avoids visiting their triangles/instances when the ray cannot possibly hit them.
  // Bounds follow geometry edits, instance edits/counts, and parent/world transforms.
  // Keep Three.js's raycast as the final test (materials, sides, layers, near/far, hit order).
  function ent_makeRaycast() {
    const geometryBounds = new WeakMap(), objectBounds = new WeakMap();
    const instanceMatrix = new Matrix4(), instanceBox = new Box3();
    const version = (a) => a && (a.isInterleavedBufferAttribute ? a.data.version : a.version);
    const finite = (b) => Number.isFinite(b.min.x + b.min.y + b.min.z + b.max.x + b.max.y + b.max.z);
    // BOUNDS_HOLD_483 (the walker's step, measured in the City of David: of the 3.2 ms of his frame 2.5 went on this function - twenty
    // rays a step, each asking again whether every one of the 850 solids of his list has moved since the ray before it): while a
    // caller holds the boxes (ent_intersect.hold(true) ... hold(false), round a burst of rays in which nothing moves), a box found in
    // the burst is given again as it is. Outside a hold nothing changes.
    let heldAt = 0, holdN = 0;
    const bounds = (o) => {
      if (heldAt) { const h = o.__tmB; if (h && h.held === heldAt) return h.heldBox; }   // (the record kept on the mesh itself: a plain field, not the map's search - 850 of them a ray)
      const g = o.geometry, p = g && g.attributes && g.attributes.position;
      // A custom/deformed raycast may hit outside the ordinary vertex box. Let it run.
      if (!o.isMesh || o.isSkinnedMesh || o.isBatchedMesh || !p || p.isGLBufferAttribute ||
          o.getVertexPosition !== Mesh.prototype.getVertexPosition ||
          (g.morphAttributes.position && g.morphAttributes.position.length) ||
          o.raycast !== (o.isInstancedMesh ? InstancedMesh.prototype.raycast : Mesh.prototype.raycast)) return null;
      let gb = geometryBounds.get(g);
      if (!gb) { gb = { box: new Box3(), position: null, version: -1, revision: 0 }; geometryBounds.set(g, gb); }
      const pv = version(p);
      if (gb.position !== p || gb.version !== pv) {
        gb.box.setFromBufferAttribute(p);
        gb.position = p;
        gb.version = pv;
        gb.revision++;
      }
      if (!finite(gb.box)) return null;
      let b = objectBounds.get(o);
      if (!b) {
        b = { local: new Box3(), world: new Box3(), matrix: new Float64Array(16), geometry: null,
          revision: -1, instances: null, version: -1, count: -1, rev: 0, grid: null, gridRev: -1 };
        objectBounds.set(o, b);
      }
      const im = o.isInstancedMesh ? o.instanceMatrix : null, iv = version(im), count = im ? o.count : 0;
      let dirty = b.geometry !== g || b.revision !== gb.revision || b.instances !== im || b.version !== iv || b.count !== count;
      if (dirty) {
        if (im) {
          b.local.makeEmpty();
          for (let i = 0; i < count; i++) {
            o.getMatrixAt(i, instanceMatrix);
            b.local.union(instanceBox.copy(gb.box).applyMatrix4(instanceMatrix));
          }
        } else b.local.copy(gb.box);
        b.geometry = g;
        b.rev++;   // (INST_GRID_483: the instances' grid is of this state of them)
        b.revision = gb.revision;
        b.instances = im;
        b.version = iv;
        b.count = count;
      }
      const e = o.matrixWorld.elements;
      for (let i = 0; i < 16; i++) if (b.matrix[i] !== e[i]) { b.matrix[i] = e[i]; dirty = true; }
      if (dirty) b.world.copy(b.local).applyMatrix4(o.matrixWorld).expandByScalar(1e-7);
      const out = finite(b.world) ? b.world : null;
      if (heldAt) { b.held = heldAt; b.heldBox = out; o.__tmB = b; }
      return out;
    };
    // INST_GRID_483 (the City of David in walk mode: its houses, roofs, terraces, steps and yards are instanced meshes of hundreds of
    // boxes spread over the whole city, and every ray of the walker that entered the city's box was tested against each of them - 1,500
    // instances a ray, twenty rays a step): a mesh of GRID_MIN instances or more keeps a flat grid of its own (in its own frame, over x
    // and z; each instance in the cells its box covers), built once and anew when its instances or its geometry change. A ray is then
    // tested only against the instances in the cells its own length covers - exactly the test InstancedMesh.raycast makes of each
    // instance, and the same hits; a ray that covers half the grid or more goes the ordinary way. For "first" (the walker, the floors,
    // the zoom); ent_intersect.grid = false turns it off (the headless comparison).
    const GRID_MIN = 48, gridMesh = new Mesh(), gridInv = new Matrix4(), gridLocal = new Matrix4(), gridWorld = new Matrix4();
    const gridA = new Vector3(), gridB = new Vector3(), gridHits = [], gridBox = new Box3(), gridSphere = new Sphere();
    const instGrid = (o) => {
      if (!o.isInstancedMesh || o.count < GRID_MIN || o.raycast !== InstancedMesh.prototype.raycast) return null;
      const b = objectBounds.get(o), gb = geometryBounds.get(o.geometry);
      if (!b || !gb || b.geometry !== o.geometry || b.instances !== o.instanceMatrix || b.count !== o.count) return null;   // (bounds(o) first)
      if (b.gridRev === b.rev) return b.grid;
      b.gridRev = b.rev;
      b.grid = null;
      const L = b.local, n = o.count;
      if (!finite(L)) return null;
      const w = L.max.x - L.min.x, d = L.max.z - L.min.z;
      let cs = Math.max(2, 2 * Math.sqrt(Math.max(1e-6, w * d) / n));
      while ((Math.floor(w / cs) + 1) * (Math.floor(d / cs) + 1) > 4096) cs *= 2;
      const nx = Math.floor(w / cs) + 1, nz = Math.floor(d / cs) + 1;
      if (nx * nz < 4) return null;   // (all in one place: nothing to gain)
      const cells = new Array(nx * nz).fill(null);
      let refs = 0;
      for (let i = 0; i < n; i++) {
        o.getMatrixAt(i, gridLocal);
        gridBox.copy(gb.box).applyMatrix4(gridLocal);
        if (!finite(gridBox)) return null;
        const i0 = Math.max(0, Math.floor((gridBox.min.x - L.min.x) / cs)), i1 = Math.min(nx - 1, Math.floor((gridBox.max.x - L.min.x) / cs));
        const j0 = Math.max(0, Math.floor((gridBox.min.z - L.min.z) / cs)), j1 = Math.min(nz - 1, Math.floor((gridBox.max.z - L.min.z) / cs));
        for (let a = i0; a <= i1; a++) for (let c = j0; c <= j1; c++) { (cells[a * nz + c] || (cells[a * nz + c] = [])).push(i); refs++; }
      }
      if (refs > n * 6) return null;   // (instances as large as the grid: nothing to gain)
      return b.grid = { x0: L.min.x, z0: L.min.z, cs, nx, nz, cells, seen: new Uint32Array(n), stamp: 0 };
    };
    const instCast = (o, G, ray, hits) => {   // as Raycaster.intersectObject(o, false, hits) - the instances near the ray only
      if (!o.layers.test(ray.layers)) return true;
      if (o.material === undefined) return true;
      // (InstancedMesh.raycast's own first test, as it makes it - its sphere, kept by the mesh from its first ray on)
      if (o.boundingSphere === null) o.computeBoundingSphere();
      gridSphere.copy(o.boundingSphere).applyMatrix4(o.matrixWorld);
      if (ray.ray.intersectsSphere(gridSphere) === false) return true;
      const far = Math.min(ray.far, 1e6), near = Math.max(0, Math.min(ray.near, far));
      gridInv.copy(o.matrixWorld).invert();
      gridA.copy(ray.ray.direction).multiplyScalar(near).add(ray.ray.origin).applyMatrix4(gridInv);
      gridB.copy(ray.ray.direction).multiplyScalar(far).add(ray.ray.origin).applyMatrix4(gridInv);
      if (!Number.isFinite(gridA.x + gridA.z + gridB.x + gridB.z)) return false;
      const pad = 1e-3 + G.cs * 1e-6;
      const i0 = Math.max(0, Math.floor((Math.min(gridA.x, gridB.x) - pad - G.x0) / G.cs)), i1 = Math.min(G.nx - 1, Math.floor((Math.max(gridA.x, gridB.x) + pad - G.x0) / G.cs));
      const j0 = Math.max(0, Math.floor((Math.min(gridA.z, gridB.z) - pad - G.z0) / G.cs)), j1 = Math.min(G.nz - 1, Math.floor((Math.max(gridA.z, gridB.z) + pad - G.z0) / G.cs));
      if (i1 < i0 || j1 < j0) return true;   // beside all of them
      if ((i1 - i0 + 1) * (j1 - j0 + 1) * 2 > G.nx * G.nz) return false;   // half the grid: the ordinary way
      if (++G.stamp > 4e9) { G.seen.fill(0); G.stamp = 1; }
      gridMesh.geometry = o.geometry;
      gridMesh.material = o.material;
      const mw = o.matrixWorld, n0 = hits.length;
      for (let a = i0; a <= i1; a++) for (let c = j0; c <= j1; c++) {
        const list = G.cells[a * G.nz + c];
        if (!list) continue;
        for (let k = 0; k < list.length; k++) {
          const id = list[k];
          if (G.seen[id] === G.stamp) continue;
          G.seen[id] = G.stamp;
          o.getMatrixAt(id, gridLocal);
          gridWorld.multiplyMatrices(mw, gridLocal);
          gridMesh.matrixWorld = gridWorld;
          gridMesh.raycast(ray, gridHits);
          for (let q = 0; q < gridHits.length; q++) { const h = gridHits[q]; h.instanceId = id; h.object = o; hits.push(h); }
          gridHits.length = 0;
        }
      }
      if (hits.length - n0 > 1) hits.sort((p, q) => p.distance - q.distance || (p.object === o && q.object === o ? p.instanceId - q.instanceId : 0));   // (ties as InstancedMesh.raycast leaves them: by the instance)
      return true;
    };
    const intersect = (ray, objects, hits = []) => {
      const candidates = [];
      for (const o of objects) {
        const box = bounds(o);
        if (!box || ray.ray.intersectsBox(box)) candidates.push(o);
      }
      return ray.intersectObjects(candidates, false, hits);
    };
    // WALK_SHARE_441 (issue #2, R6): the objects of a list whose box meets a box (or that have no box) - for many rays within that box (the
    // walk's floor samples, cam_walkFloor); a ray inside it meets nothing that this leaves out
    intersect.near = (objects, box) => {
      const out = [];
      for (let i = 0; i < objects.length; i++) { const b = bounds(objects[i]); if (!b || b.intersectsBox(box)) out.push(objects[i]); }
      return out;
    };
    // RAYS_MANY_441: many rays against one list at one moment (the fades' 10 to 15 rays every 140 ms) - the boxes are taken once for
    // all of them, not once a ray; the same hits, in the same order
    intersect.many = (objects) => {
      const boxes = new Array(objects.length);
      for (let i = 0; i < objects.length; i++) boxes[i] = bounds(objects[i]);
      const candidates = [];
      return (ray, hits = []) => {
        candidates.length = 0;
        for (let i = 0; i < objects.length; i++) { const box = boxes[i]; if (!box || ray.ray.intersectsBox(box)) candidates.push(objects[i]); }
        return ray.intersectObjects(candidates, false, hits);
      };
    };
    // Floor/roof/zoom queries need only the nearest hit. A floor should not pay for
    // the 96,800 terrain triangles underneath it. Visit boxes near-to-far and stop
    // only once their conservative entry distance exceeds the nearest exact hit.
    // Tied hits retain the input object's order, exactly as Raycaster's stable sort.
    const entry = new Vector3();
    const first = (ray, objects, accept, recursive) => {
      const candidates = [];
      for (let i = 0; i < objects.length; i++) {
        const o = objects[i], descend = !!(recursive && recursive.has(o)), box = descend ? null : bounds(o);
        let distance = -Infinity;   // no conservative bound: this object must be tested
        if (box) {
          if (box.containsPoint(ray.ray.origin)) distance = 0;
          else {
            if (!ray.ray.intersectBox(box, entry)) continue;
            distance = ray.ray.origin.distanceTo(entry);
            if (distance > ray.far) continue;
          }
        }
        candidates.push({ o, distance, order: i, descend });
      }
      candidates.sort((a, b) => a.distance - b.distance || a.order - b.order);
      let best = null, order = Infinity;
      const hits = [];
      for (const c of candidates) {
        if (best && c.distance > best.distance) break;
        const G = intersect.grid !== false && !c.descend && c.o.isInstancedMesh ? instGrid(c.o) : null;   // INST_GRID_483
        if (!G || !instCast(c.o, G, ray, hits)) ray.intersectObject(c.o, c.descend, hits);
        // A clipped face or a transparent material can precede another usable face
        // of the same mesh. Keep looking within that mesh before choosing the hit.
        const h = accept ? hits.find(accept) : hits[0];
        if (h && (!best || h.distance < best.distance || h.distance === best.distance && c.order < order)) {
          best = h;
          order = c.order;
        }
        hits.length = 0;
      }
      return best;
    };
    intersect.first = (ray, objects, accept) => first(ray, objects, accept);
    intersect.hold = (on) => { heldAt = on ? ++holdN : 0; };   // BOUNDS_HOLD_483
    // UI picks used to raycast the entire model, including hidden demonstrations,
    // before rejecting their hits. Preserve their per-face filters and depth-first
    // tie order, but visit only visible candidates. Custom raycasts keep their own
    // recursive traversal: returning false must still suppress their children.
    intersect.firstVisible = (ray, root, accept) => {
      const objects = [], recursive = new Set();
      for (let p = root; p; p = p.parent) if (!p.visible) return null;
      const visit = (o) => {
        if (!o.visible) return;
        const cast = o.raycast;
        const ordinary = cast === Object3D.prototype.raycast || cast === Mesh.prototype.raycast ||
          cast === InstancedMesh.prototype.raycast || cast === Line.prototype.raycast ||
          cast === Points.prototype.raycast || cast === Sprite.prototype.raycast;
        if (!ordinary && o.layers.test(ray.layers)) {
          objects.push(o);
          recursive.add(o);
          return;
        }
        if (o.isMesh && !o.userData.noPick) objects.push(o);
        for (const child of o.children) visit(child);
      };
      for (const child of root.children) visit(child);
      return first(ray, objects, accept, recursive);
    };
    return intersect;
  }
  var ent_intersect = ent_makeRaycast();

  // Match the zoom anchor's original post-hit filter, in the same depth-first order.
  // Prune whole hidden/label subtrees before their thousands of detail meshes are tested.
  function ent_pickable(root) {
    const out = [];
    const visit = (o) => {
      if (!o.visible || o.name === "labels") return;
      if (o.isMesh && !o.isSprite && !(o.userData && o.userData.noPick)) {
        const m = Array.isArray(o.material) ? o.material[0] : o.material;
        if (m && !(m.uniforms && m.uniforms.sunPosition) && !(m.transparent && m.opacity < 0.5) && m.visible !== false) out.push(o);
      }
      for (const c of o.children) visit(c);
    };
    visit(root);
    return out;
  }
