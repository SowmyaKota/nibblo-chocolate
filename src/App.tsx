import { useLayoutEffect, useRef } from 'react'
import Scene3D from './components/Scene3D'
import { Loader, Cursor, Nav, Hero, Story, Showcase, Ingredients, Why, Lifestyle, CTA } from './components/Sections'
import { useSmoothScroll } from './hooks/useSmoothScroll'
import { initAnimations } from './animations'

export default function App() {
  const root = useRef<HTMLDivElement>(null)
  useSmoothScroll()
  useLayoutEffect(() => initAnimations(root.current!), [])
  return (
    <div ref={root}>
      <Loader /><Cursor /><Nav />
      <Scene3D />
      <main><Hero /><Story /><Showcase /><Ingredients /><Why /><Lifestyle /><CTA /></main>
    </div>
  )
}
