import { useEffect, useRef, useState } from 'react';
import { useIngredientesCatalogo } from '../hooks/useIngredientesCatalogo';
import '../styles/IngredientAutocomplete.css';

/**
 * Input de texto com sugestões de autocomplete vindas do catálogo de
 * ingredientes. Uso: <IngredientAutocomplete value={ing.nome}
 * onChange={(nome) => updateIngrediente(index, 'nome', nome)}
 * onSelect={(item) => ...} />
 */
function IngredientAutocomplete({
  value,
  onChange,
  onSelect,
  placeholder = 'Nome do ingrediente',
  className = '',
  id,
}) {
  const { getSuggestions } = useIngredientesCatalogo();
  const [suggestions, setSuggestions] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const wrapperRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleChange = (e) => {
    const newValue = e.target.value;
    onChange(newValue);

    if (newValue.trim().length >= 2) {
      const results = getSuggestions(newValue);
      setSuggestions(results);
      setIsOpen(results.length > 0);
      setHighlightedIndex(-1);
    } else {
      setSuggestions([]);
      setIsOpen(false);
    }
  };

  const selectSuggestion = (item) => {
    onChange(item.nome);
    if (onSelect) onSelect(item);
    setIsOpen(false);
    setSuggestions([]);
    setHighlightedIndex(-1);
  };

  const handleKeyDown = (e) => {
    if (!isOpen || suggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
    } else if (e.key === 'Enter') {
      if (highlightedIndex >= 0) {
        e.preventDefault();
        selectSuggestion(suggestions[highlightedIndex]);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  return (
    <div className="ingredient-autocomplete" ref={wrapperRef}>
      <input
        id={id}
        type="text"
        className={className}
        placeholder={placeholder}
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onFocus={() => {
          if (suggestions.length > 0) setIsOpen(true);
        }}
        autoComplete="off"
      />
      {isOpen && (
        <ul className="ingredient-autocomplete-list">
          {suggestions.map((item, index) => (
            <li
              key={item.id}
              className={
                'ingredient-autocomplete-item' +
                (index === highlightedIndex ? ' highlighted' : '')
              }
              onMouseDown={(e) => {
                e.preventDefault();
                selectSuggestion(item);
              }}
              onMouseEnter={() => setHighlightedIndex(index)}
            >
              {item.nome}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default IngredientAutocomplete;
