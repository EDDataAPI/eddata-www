import { useRef } from 'react'
import notification from 'lib/notification'

export default function CopyOnClick({
  children,
  prepend,
  append,
  copyValue = undefined
}) {
  const selectableText = useRef()
  function copyText(e) {
    try {
      e.preventDefault()
      e.stopPropagation()
      const text =
        copyValue !== undefined
          ? String(copyValue)
          : selectableText.current?.innerText ||
            selectableText.current?.innerHTML ||
            ''
      if (!text) {
        return
      }
      if (navigator?.clipboard?.writeText) {
        navigator.clipboard.writeText(text)
      } else {
        document.execCommand('copy')
      }
      notification(() => (
        <p>
          <span className='muted'>Copied text</span>
          <br />
          <span className='text-no-transform'>{`"${text}"`}</span>
        </p>
      ))
      window.getSelection?.()?.removeAllRanges?.()
    } catch {
      /* don't care */
    }
  }

  if (copyValue !== undefined) {
    return (
      <button
        type='button'
        className='ed-copy-btn'
        onClick={copyText}
        title={`Copy "${copyValue}"`}
        aria-label={`Copy ${copyValue}`}
      >
        <i className='icon icarus-terminal-copy' />
      </button>
    )
  }

  return (
    <span
      className='selectable selectable-wrapper'
      onClick={copyText}
      title='Click to copy text'
    >
      {prepend}
      <span ref={selectableText} className='selectable'>
        {children}
      </span>
      {append}
    </span>
  )
}
