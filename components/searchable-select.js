import { useState, useRef, useEffect, useMemo } from 'react'

/**
 * Custom dark-HUD searchable combobox component.
 * Displays human-readable labels while passing underlying API values on selection.
 */
function SearchableSelect({
  id,
  options = [],
  value = '',
  onChange,
  placeholder = 'Search...',
  emptyText = 'No matching items found',
  ariaLabel
}) {
  const containerRef = useRef(null)
  const inputRef = useRef(null)
  const [open, setOpen] = useState(false)
  const [searchText, setSearchText] = useState('')
  const [highlightedIndex, setHighlightedIndex] = useState(0)

  const selectedOption = useMemo(
    () =>
      options.find(
        opt =>
          String(opt.value).toLowerCase() === String(value || '').toLowerCase()
      ) || null,
    [options, value]
  )

  useEffect(() => {
    if (!open) {
      setSearchText(selectedOption ? selectedOption.label : '')
    }
  }, [selectedOption, open])

  useEffect(() => {
    const handleOutsideClick = e => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  const filteredOptions = useMemo(() => {
    const q = searchText.trim().toLowerCase()
    if (!q || (selectedOption && q === selectedOption.label.toLowerCase())) {
      return options.slice(0, 80)
    }
    return options
      .filter(opt => {
        const haystack =
          `${opt.label} ${opt.subLabel || ''} ${opt.value} ${opt.keywords || ''}`.toLowerCase()
        return haystack.includes(q)
      })
      .slice(0, 80)
  }, [options, searchText, selectedOption])

  useEffect(() => {
    setHighlightedIndex(0)
  }, [searchText, open])

  const selectOption = opt => {
    onChange(opt.value, opt)
    setSearchText(opt.label)
    setOpen(false)
  }

  const handleKeyDown = e => {
    if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setOpen(true)
      return
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHighlightedIndex(prev =>
        filteredOptions.length > 0 ? (prev + 1) % filteredOptions.length : 0
      )
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHighlightedIndex(prev =>
        filteredOptions.length > 0
          ? (prev - 1 + filteredOptions.length) % filteredOptions.length
          : 0
      )
    } else if (e.key === 'Enter' && open) {
      if (filteredOptions[highlightedIndex]) {
        e.preventDefault()
        selectOption(filteredOptions[highlightedIndex])
      }
    } else if (e.key === 'Escape') {
      setOpen(false)
      setSearchText(selectedOption ? selectedOption.label : '')
    }
  }

  return (
    <div ref={containerRef} className='ed-combobox'>
      <div className='ed-combobox__control'>
        <input
          ref={inputRef}
          id={id}
          type='text'
          className='ed-combobox__input'
          role='combobox'
          aria-expanded={open}
          aria-autocomplete='list'
          aria-label={ariaLabel}
          autoComplete='off'
          value={searchText}
          placeholder={placeholder}
          onFocus={() => {
            setOpen(true)
            setTimeout(() => {
              if (inputRef.current) {
                inputRef.current.select()
              }
            }, 0)
          }}
          onChange={e => {
            setSearchText(e.target.value)
            setOpen(true)
          }}
          onKeyDown={handleKeyDown}
        />
        <div className='ed-combobox__actions'>
          {searchText && (
            <button
              type='button'
              className='ed-combobox__clear'
              aria-label='Clear selection'
              onClick={() => {
                setSearchText('')
                onChange('', null)
                setOpen(true)
                inputRef.current?.focus()
              }}
            >
              ✕
            </button>
          )}
          <button
            type='button'
            className='ed-combobox__toggle'
            aria-label='Toggle list'
            onClick={() => {
              const next = !open
              setOpen(next)
              if (next) {
                inputRef.current?.focus()
              }
            }}
          >
            {open ? '▲' : '▼'}
          </button>
        </div>
      </div>

      {open && (
        <div className='ed-combobox__menu scrollable' role='listbox'>
          {filteredOptions.length === 0 ? (
            <div className='ed-combobox__empty'>{emptyText}</div>
          ) : (
            filteredOptions.map((opt, idx) => {
              const isSelected =
                String(opt.value).toLowerCase() ===
                String(value || '').toLowerCase()
              const isHighlighted = idx === highlightedIndex
              return (
                <button
                  key={opt.value}
                  type='button'
                  role='option'
                  aria-selected={isSelected}
                  className={`ed-combobox__option ${isHighlighted ? 'ed-combobox__option--highlighted' : ''} ${isSelected ? 'ed-combobox__option--selected' : ''}`}
                  onMouseEnter={() => setHighlightedIndex(idx)}
                  onMouseDown={e => {
                    e.preventDefault()
                    selectOption(opt)
                  }}
                >
                  <span className='ed-combobox__option-main'>
                    <span className='ed-combobox__option-label'>
                      {opt.label}
                    </span>
                    {opt.subLabel && (
                      <span className='ed-combobox__option-sub'>
                        {opt.subLabel}
                      </span>
                    )}
                  </span>
                  {opt.badges && opt.badges.length > 0 && (
                    <span className='ed-combobox__option-meta'>
                      {opt.badges.map((b, i) => (
                        <span
                          key={`${opt.value}-b-${i}`}
                          className={`ed-badge ${b.className || 'ed-badge--muted'}`}
                        >
                          {b.text}
                        </span>
                      ))}
                    </span>
                  )}
                </button>
              )
            })
          )}
        </div>
      )}
    </div>
  )
}

export default SearchableSelect
