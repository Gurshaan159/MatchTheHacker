'use client'

import { useState, useRef, useEffect } from 'react'

interface MultiSelectAutocompleteProps {
  id: string
  label: string
  placeholder: string
  selectedItems: string[]
  onChange: (items: string[]) => void
  options: string[]
  className?: string
}

export default function MultiSelectAutocomplete({
  id,
  label,
  placeholder,
  selectedItems,
  onChange,
  options,
  className = ''
}: MultiSelectAutocompleteProps) {
  const [inputValue, setInputValue] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [filteredOptions, setFilteredOptions] = useState<string[]>([])
  const inputRef = useRef<HTMLInputElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (inputValue) {
      const filtered = options.filter(option =>
        option.toLowerCase().includes(inputValue.toLowerCase()) &&
        !selectedItems.includes(option)
      )
      setFilteredOptions(filtered.slice(0, 10))
    } else {
      const unselected = options.filter(option => !selectedItems.includes(option))
      setFilteredOptions(unselected.slice(0, 10))
    }
  }, [inputValue, options, selectedItems])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value
    setInputValue(newValue)
    setIsOpen(true)
  }

  const handleOptionClick = (option: string) => {
    console.log('Option clicked:', option)
    if (!selectedItems.includes(option)) {
      onChange([...selectedItems, option])
    }
    setInputValue('')
    setIsOpen(false)
    inputRef.current?.focus()
  }

  const handleRemoveItem = (itemToRemove: string) => {
    onChange(selectedItems.filter(item => item !== itemToRemove))
  }

  const handleInputFocus = () => {
    setIsOpen(true)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setIsOpen(false)
      inputRef.current?.blur()
    } else if (e.key === 'Enter' && inputValue && !selectedItems.includes(inputValue)) {
      e.preventDefault()
      // Allow custom entries if they type something not in the list
      console.log('Adding custom entry:', inputValue)
      onChange([...selectedItems, inputValue])
      setInputValue('')
      setIsOpen(false)
    }
  }

  return (
    <div className={`relative ${className}`}>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>
      
      {/* Selected Items */}
      {selectedItems.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-2">
          {selectedItems.map((item, index) => (
            <span
              key={index}
              className="bg-primary-100 text-primary-800 px-3 py-1 rounded-full text-sm flex items-center space-x-2"
            >
              <span>{item}</span>
              <button
                type="button"
                onClick={() => handleRemoveItem(item)}
                className="text-primary-600 hover:text-primary-800 font-bold"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}
      
      {/* Input Field */}
      <input
        ref={inputRef}
        type="text"
        id={id}
        value={inputValue}
        onChange={handleInputChange}
        onFocus={handleInputFocus}
        onKeyDown={handleKeyDown}
        className="input-field"
        placeholder={placeholder}
        autoComplete="off"
      />
      
      {/* Dropdown */}
      {isOpen && (
        <div
          ref={dropdownRef}
          className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto"
        >
          {filteredOptions.map((option, index) => (
            <button
              key={index}
              type="button"
              className="w-full text-left px-4 py-2 hover:bg-gray-100 focus:bg-gray-100 focus:outline-none first:rounded-t-lg last:rounded-b-lg"
              onClick={() => handleOptionClick(option)}
            >
              {option}
            </button>
          ))}
          
          {/* Add custom option if no matches and user has typed something */}
          {filteredOptions.length === 0 && inputValue && (
            <button
              type="button"
              className="w-full text-left px-4 py-2 hover:bg-primary-50 focus:bg-primary-50 focus:outline-none rounded-lg text-primary-600 font-medium border-t border-gray-100"
              onClick={() => handleOptionClick(inputValue)}
            >
              + Add "{inputValue}" as new hackathon
            </button>
          )}
        </div>
      )}
      
      {inputValue && !options.some(option => option.toLowerCase().includes(inputValue.toLowerCase())) && (
        <div className="mt-1">
          <p className="text-xs text-primary-600 font-medium bg-primary-50 p-2 rounded border">
            ✨ Press Enter to add "{inputValue}" as a new hackathon
          </p>
        </div>
      )}
      
      {/* Debug info */}
      <div className="text-xs text-gray-400 mt-1">
        Input: "{inputValue}" | Dropdown open: {isOpen ? 'Yes' : 'No'} | Filtered options: {filteredOptions.length}
      </div>
    </div>
  )
}
