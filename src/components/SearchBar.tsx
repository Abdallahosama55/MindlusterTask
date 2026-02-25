import { useDeferredValue } from "react";
import { Search, X } from "lucide-react";
import { useTaskStore } from "@/store/useTaskStore";
import { Input } from "@/components/ui/input";

const SearchBar = () => {
  const searchQuery = useTaskStore((s) => s.searchQuery);
  const setSearchQuery = useTaskStore((s) => s.setSearchQuery);
  const deferredQuery = useDeferredValue(searchQuery);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const handleClear = () => {
    setSearchQuery("");
  };

  return (
    <div className="relative w-full max-w-md">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
      <Input
        placeholder="Search tasks by title or description..."
        value={searchQuery}
        onChange={handleChange}
        className={`pl-10 pr-10 bg-card border-border transition-opacity ${
          searchQuery !== deferredQuery ? "opacity-70" : "opacity-100"
        }`}
      />
      {searchQuery && (
        <button
          onClick={handleClear}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
};

export default SearchBar;