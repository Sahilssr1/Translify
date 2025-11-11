import { useEffect, useRef, useState } from "react";

const LanguageSelector = ({ id, value, onChange, options }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredOptions, setFilteredOptions] = useState(Object.entries(options));
  const inputRef = useRef(null);

  useEffect(() => {
    setFilteredOptions(
      Object.entries(options).filter(([, name]) =>
        name.toLowerCase().includes(searchTerm.toLowerCase())
      )
    );
  }, [searchTerm, options]);

  // Reset search term when value changes externally
  useEffect(() => {
    setSearchTerm("");
  }, [value]);

  return (
    <div className="language-selector">
      <input
        type="text"
        placeholder="Search language..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="language-search-input"
        aria-label={`Search languages for ${id}`}
        ref={inputRef}
      />
      <select id={id} value={value} onChange={onChange} className="lang-select">
        {filteredOptions.length > 0 ? (
          filteredOptions.map(([code, name]) => (
            <option key={code} value={code}>
              {name}
            </option>
          ))
        ) : (
          <option disabled>No languages found</option>
        )}
      </select>
    </div>
  );
};

export default LanguageSelector;
