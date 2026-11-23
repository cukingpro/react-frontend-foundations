import { useEffect, useState } from 'react';

export function TableSearch({
  query,
  onSearch,
}: {
  query: string;
  onSearch: (value: string) => void;
}) {
  const [value, setValue] = useState(query);
  const [previousQuery, setPreviousQuery] = useState(query);
  if (previousQuery !== query) {
    setPreviousQuery(query);
    setValue(query);
  }
  useEffect(() => {
    const next = value.trim();
    if (next === query) return;
    const timer = window.setTimeout(() => onSearch(next), 300);
    return () => window.clearTimeout(timer);
  }, [onSearch, query, value]);
  return (
    <label>
      Tìm kiếm
      <input
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />
    </label>
  );
}
