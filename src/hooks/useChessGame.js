import { useState, useCallback } from 'react'
import { Chess } from 'chess.js'

function buildPieceMap(chess) {
  const map = {}
  const board = chess.board()
  board.forEach((row, r) => {
    row.forEach((cell, c) => {
      if (cell) {
        const sq = cell.square
        map[sq] = { type: cell.type, color: cell.color, square: sq }
      }
    })
  })
  return map
}

export function useChessGame() {
  const [chess] = useState(() => new Chess())
  const [pieceMap, setPieceMap] = useState(() => buildPieceMap(new Chess()))
  const [selected, setSelected] = useState(null)
  const [legalMoves, setLegalMoves] = useState([])
  const [status, setStatus] = useState('white')
  const [lastMove, setLastMove] = useState(null)

  const refresh = useCallback(() => {
    setPieceMap(buildPieceMap(chess))
    if (chess.isCheckmate()) setStatus('checkmate')
    else if (chess.isDraw()) setStatus('draw')
    else if (chess.inCheck()) setStatus(chess.turn() === 'w' ? 'white-check' : 'black-check')
    else setStatus(chess.turn() === 'w' ? 'white' : 'black')
  }, [chess])

  const selectSquare = useCallback((square) => {
    if (selected) {
      const move = legalMoves.find(m => m.to === square)
      if (move) {
        chess.move(move)
        setLastMove({ from: selected, to: square })
        setSelected(null)
        setLegalMoves([])
        refresh()
        return { moved: true, from: selected, to: square }
      }
      if (pieceMap[square] && pieceMap[square].color === (chess.turn() === 'w' ? 'w' : 'b')) {
        const moves = chess.moves({ square, verbose: true })
        setSelected(square)
        setLegalMoves(moves)
        return { moved: false }
      }
      setSelected(null)
      setLegalMoves([])
      return { moved: false }
    }

    const piece = pieceMap[square]
    if (!piece) return { moved: false }
    if (piece.color !== (chess.turn() === 'w' ? 'w' : 'b')) return { moved: false }

    const moves = chess.moves({ square, verbose: true })
    setSelected(square)
    setLegalMoves(moves)
    return { moved: false }
  }, [chess, selected, legalMoves, pieceMap, refresh])

  const reset = useCallback(() => {
    chess.reset()
    setSelected(null)
    setLegalMoves([])
    setLastMove(null)
    refresh()
  }, [chess, refresh])

  return { pieceMap, selected, legalMoves, status, lastMove, selectSquare, reset }
}
