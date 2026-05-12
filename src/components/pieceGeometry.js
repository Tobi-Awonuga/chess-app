import * as THREE from 'three'

// Returns a merged BufferGeometry for each piece type
// All pieces sit with their base at y=0

export function buildPieceGeometry(type) {
  const mergeGeos = (geos) => {
    const merged = new THREE.BufferGeometry()
    const positions = []
    const normals = []
    geos.forEach(g => {
      // Three.js primitives are indexed — must convert to non-indexed so vertex
      // order matches triangle order before reading position/normal attributes.
      const flat = g.index ? g.toNonIndexed() : g
      flat.computeVertexNormals()
      const pos = flat.attributes.position
      const nor = flat.attributes.normal
      for (let i = 0; i < pos.count; i++) {
        positions.push(pos.getX(i), pos.getY(i), pos.getZ(i))
        normals.push(nor.getX(i), nor.getY(i), nor.getZ(i))
      }
      if (flat !== g) flat.dispose()
    })
    merged.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    merged.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
    return merged
  }

  const translate = (geo, y) => {
    geo.translate(0, y, 0)
    return geo
  }

  switch (type) {
    case 'p': { // Pawn
      const base = translate(new THREE.CylinderGeometry(0.28, 0.32, 0.18, 12), 0.09)
      const stem = translate(new THREE.CylinderGeometry(0.13, 0.22, 0.35, 10), 0.355)
      const head = translate(new THREE.SphereGeometry(0.22, 12, 10), 0.73)
      return mergeGeos([base, stem, head])
    }
    case 'r': { // Rook
      const base = translate(new THREE.CylinderGeometry(0.3, 0.34, 0.2, 12), 0.1)
      const body = translate(new THREE.CylinderGeometry(0.24, 0.28, 0.55, 10), 0.475)
      const top = translate(new THREE.CylinderGeometry(0.28, 0.24, 0.18, 12), 0.89)
      const battlements = [0, 1, 2, 3].map(i => {
        const angle = (i / 4) * Math.PI * 2
        const b = new THREE.BoxGeometry(0.1, 0.16, 0.1)
        b.translate(Math.cos(angle) * 0.18, 1.04, Math.sin(angle) * 0.18)
        return b
      })
      return mergeGeos([base, body, top, ...battlements])
    }
    case 'n': { // Knight
      const base = translate(new THREE.CylinderGeometry(0.3, 0.34, 0.2, 12), 0.1)
      const neck = translate(new THREE.CylinderGeometry(0.18, 0.26, 0.45, 10), 0.425)
      const head = new THREE.BoxGeometry(0.22, 0.38, 0.32)
      head.translate(0.08, 0.88, 0)
      const snout = new THREE.BoxGeometry(0.16, 0.18, 0.28)
      snout.translate(0.22, 0.72, 0)
      return mergeGeos([base, neck, head, snout])
    }
    case 'b': { // Bishop
      const base = translate(new THREE.CylinderGeometry(0.3, 0.34, 0.2, 12), 0.1)
      const body = translate(new THREE.CylinderGeometry(0.16, 0.26, 0.55, 10), 0.475)
      const ball = translate(new THREE.SphereGeometry(0.2, 10, 8), 0.87)
      const tip = translate(new THREE.ConeGeometry(0.07, 0.22, 8), 1.18)
      return mergeGeos([base, body, ball, tip])
    }
    case 'q': { // Queen
      const base = translate(new THREE.CylinderGeometry(0.32, 0.36, 0.2, 12), 0.1)
      const body = translate(new THREE.CylinderGeometry(0.18, 0.28, 0.6, 10), 0.5)
      const waist = translate(new THREE.SphereGeometry(0.21, 10, 8), 0.87)
      const upper = translate(new THREE.CylinderGeometry(0.22, 0.18, 0.28, 10), 1.08)
      const crown = [0, 1, 2, 3, 4].map(i => {
        const angle = (i / 5) * Math.PI * 2
        const spike = new THREE.ConeGeometry(0.06, 0.2, 6)
        spike.translate(Math.cos(angle) * 0.16, 1.38, Math.sin(angle) * 0.16)
        return spike
      })
      const ball = translate(new THREE.SphereGeometry(0.1, 8, 6), 1.5)
      return mergeGeos([base, body, waist, upper, ...crown, ball])
    }
    case 'k': { // King
      const base = translate(new THREE.CylinderGeometry(0.32, 0.36, 0.2, 12), 0.1)
      const body = translate(new THREE.CylinderGeometry(0.18, 0.28, 0.6, 10), 0.5)
      const waist = translate(new THREE.SphereGeometry(0.21, 10, 8), 0.87)
      const upper = translate(new THREE.CylinderGeometry(0.22, 0.18, 0.28, 10), 1.08)
      const crossV = new THREE.BoxGeometry(0.1, 0.42, 0.1)
      crossV.translate(0, 1.43, 0)
      const crossH = new THREE.BoxGeometry(0.32, 0.1, 0.1)
      crossH.translate(0, 1.52, 0)
      return mergeGeos([base, body, waist, upper, crossV, crossH])
    }
    default:
      return new THREE.SphereGeometry(0.2, 8, 6)
  }
}
