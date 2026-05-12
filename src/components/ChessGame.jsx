import { useRef, useEffect, useMemo } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import gsap from 'gsap'
import { buildPieceGeometry } from './pieceGeometry'
import { useChessGame } from '../hooks/useChessGame'

const SQ_LIGHT = '#f0d9b5'
const SQ_DARK  = '#b58863'
const SQ_SEL   = '#f6f669'
const SQ_LEGAL = '#cdd26a'
const SQ_LAST  = '#aaa23a'

const whiteMat = new THREE.MeshStandardMaterial({ color: '#ddd0b0', roughness: 0.55, metalness: 0.0 })
const blackMat = new THREE.MeshStandardMaterial({ color: '#1a1a1a', roughness: 0.6,  metalness: 0.0 })

const geoCache = {}
function getPieceGeo(type) {
  if (!geoCache[type]) geoCache[type] = buildPieceGeometry(type)
  return geoCache[type]
}

// square name → [x, z] world coords  (rank 1 nearest camera, file a on left)
function sqToXZ(sq) {
  return [sq.charCodeAt(0) - 97 - 3.5, 3.5 - (parseInt(sq[1]) - 1)]
}

// ─── Board ────────────────────────────────────────────────────────────────────
function Board({ selected, legalMoves, lastMove, onSquareClick }) {
  const squares = useMemo(() => {
    const arr = []
    for (let r = 0; r < 8; r++)
      for (let f = 0; f < 8; f++)
        arr.push({ sq: `${String.fromCharCode(97 + f)}${r + 1}`, f, r, light: (f + r) % 2 === 0 })
    return arr
  }, [])

  const legalSet = useMemo(() => new Set(legalMoves.map(m => m.to)), [legalMoves])

  return (
    <group>
      {/* Wooden base */}
      <mesh position={[0, -0.1, 0]}>
        <boxGeometry args={[8.6, 0.2, 8.6]} />
        <meshStandardMaterial color="#5c3310" roughness={0.85} />
      </mesh>

      {squares.map(({ sq, f, r, light }) => {
        const [x, z] = sqToXZ(sq)
        let color = light ? SQ_LIGHT : SQ_DARK
        if (sq === selected) color = SQ_SEL
        else if (legalSet.has(sq)) color = SQ_LEGAL
        else if (lastMove && (sq === lastMove.from || sq === lastMove.to)) color = SQ_LAST

        return (
          <mesh
            key={sq}
            position={[x, 0.001, z]}
            rotation={[-Math.PI / 2, 0, 0]}
              onClick={e => { e.stopPropagation(); onSquareClick(sq) }}
          >
            <planeGeometry args={[1, 1]} />
            <meshStandardMaterial color={color} roughness={0.6} />
          </mesh>
        )
      })}

      {/* Legal-move dots */}
      {legalMoves.map(m => {
        const [x, z] = sqToXZ(m.to)
        return (
          <mesh key={`dot-${m.to}`} position={[x, 0.003, z]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.15, 20]} />
            <meshStandardMaterial color="#000" opacity={0.28} transparent depthWrite={false} />
          </mesh>
        )
      })}
    </group>
  )
}

// ─── Piece ────────────────────────────────────────────────────────────────────
function Piece({ type, color, square, lastMove, isSelected, onSquareClick }) {
  const meshRef = useRef()
  const [tx, tz] = sqToXZ(square)

  // If this piece just moved here, start it at the FROM square so GSAP can tween it across
  const startPos = useMemo(() => {
    if (lastMove?.to === square) {
      const [fx, fz] = sqToXZ(lastMove.from)
      return [fx, 0, fz]
    }
    return [tx, 0, tz]
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // intentional empty deps — evaluated once on mount

  // Slide to destination (only relevant when this piece just moved here)
  useEffect(() => {
    if (!meshRef.current || !lastMove || lastMove.to !== square) return
    gsap.to(meshRef.current.position, { x: tx, y: 0, z: tz, duration: 0.42, ease: 'power2.inOut' })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // intentional empty deps — fires once on mount

  // Scale pulse when selected
  useEffect(() => {
    if (!meshRef.current) return
    gsap.to(meshRef.current.scale, {
      x: isSelected ? 1.1 : 1,
      y: isSelected ? 1.1 : 1,
      z: isSelected ? 1.1 : 1,
      duration: 0.14,
    })
  }, [isSelected])

  return (
    <mesh
      ref={meshRef}
      geometry={getPieceGeo(type)}
      material={color === 'w' ? whiteMat : blackMat}
      position={startPos}
      onClick={e => { e.stopPropagation(); onSquareClick(square) }}
    />
  )
}

// ─── Status labels ────────────────────────────────────────────────────────────
const STATUS_LABEL = {
  white:         "White's turn",
  black:         "Black's turn",
  'white-check': 'White is in check!',
  'black-check': 'Black is in check!',
  checkmate:     'Checkmate!',
  draw:          'Draw!',
}

// ─── Root ─────────────────────────────────────────────────────────────────────
export default function ChessGame() {
  const { pieceMap, selected, legalMoves, status, lastMove, selectSquare, reset } = useChessGame()
  const isCheck = status.includes('check')
  const isOver  = status === 'checkmate' || status === 'draw'

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <div className="ui-overlay">
        <span className={`status-badge${isCheck ? ' check' : ''}${isOver ? ' checkmate' : ''}`}>
          {STATUS_LABEL[status] ?? status}
        </span>
        <button className="reset-btn" onClick={reset}>New Game</button>
      </div>

      <Canvas camera={{ position: [0, 9, 8], fov: 42 }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 12, 6]} intensity={0.8} />
        <directionalLight position={[-4, 7, -3]} intensity={0.3} />

        <Board
          selected={selected}
          legalMoves={legalMoves}
          lastMove={lastMove}
          onSquareClick={selectSquare}
        />

        {Object.entries(pieceMap).map(([sq, piece]) => (
          <Piece
            key={sq}
            type={piece.type}
            color={piece.color}
            square={sq}
            lastMove={lastMove}
            isSelected={selected === sq}
            onSquareClick={selectSquare}
          />
        ))}

        <OrbitControls
          target={[0, 0, 0]}
          minPolarAngle={Math.PI / 6}
          maxPolarAngle={Math.PI / 2.1}
          enablePan={false}
        />
      </Canvas>
    </div>
  )
}
