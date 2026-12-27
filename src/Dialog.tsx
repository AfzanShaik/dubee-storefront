import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { Icon } from './Icon'

export function Dialog({ title, subtitle, close, children, className = '' }: {
  title: string, subtitle?: string, close: () => void, children: ReactNode, className?: string
}) {
  const ref = useRef<HTMLDialogElement>(null)
  // Close before unmount so the native dialog can restore focus to its opener.
  useLayoutEffect(() => {
    const panel = ref.current!
    panel.showModal()
    return () => panel.close()
  }, [])
  return <dialog ref={ref} className={className} aria-label={title}
    onCancel={event => { event.preventDefault(); close() }}
    onClick={event => {
      if (event.target !== ref.current) return
      const box = ref.current.getBoundingClientRect()
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) close()
    }}>
    <div className="dialog-heading">
      {subtitle ? <div><h2>{title}</h2><p>{subtitle}</p></div> : <h2>{title}</h2>}
      <button className="icon-button" aria-label="Close" onClick={close}><Icon name="close" size={22}/></button></div>
    {children}
  </dialog>
}
