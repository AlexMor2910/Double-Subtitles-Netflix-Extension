import { expect, it } from 'vitest'
import { localBox, placement } from '../src/services/popoverGeometry'

const bounds = { left: 0, top: 0, right: 900, bottom: 540 }
const line = { ...bounds, top: 400, bottom: 490 }
const word = { top: 445, bottom: 470, left: 400, right: 450 }

it('anchors to the selected line horizontally and clears both tracks vertically', () => {
  expect(placement(bounds,line,word)).toMatchObject({ above: true, x: 250, y: 390, height: 384, pointer: 175 })
})
it('flips below high captions', () => {
  expect(placement(bounds,{...line,top:0,bottom:90},{...word,top:30,bottom:50})).toMatchObject({above:false,y:100})
})
it.each([0, 425, 880])('clamps horizontal collisions at %i', left => {
  const p = placement(bounds,line,{...word,left,right:left+20})!
  expect(p.x).toBeGreaterThanOrEqual(6)
  expect(p.x+p.width).toBeLessThanOrEqual(894)
  if (left !== 425) expect(p.pointer).toBeUndefined()
})
it.each([0, 70, 140])('constrains a compact multiline player at %i', top => {
  const box = {...bounds,right:240,bottom:160}
  const p = placement(box,box,{left:20,right:60,top,bottom:top+20})!
  expect(p.width).toBe(228)
  expect(p.y-(p.above?p.height:0)).toBeGreaterThanOrEqual(6)
  expect(p.y+(p.above?0:p.height)).toBeLessThanOrEqual(154)
})
it('converts a translated and scaled layer into local CSS pixels', () => {
  expect(localBox(word,new DOMRect(200,45,800,600),400,300)).toEqual({left:100,right:125,top:200,bottom:212.5})
})
it('rejects invisible anchors', () => {
  expect(placement(bounds,line,{...word,left:960,right:990})).toBeUndefined()
  expect(placement(bounds,line,{...word,right:400})).toBeUndefined()
})
