import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { Calendar, Upload, Menu, ChevronDown, Loader2 } from "lucide-react";

export default function Header({
  onMenuClick,
  onUpload,
  uploading,
  monthLabel,
  availableMonths,
  onMonthChange,
  userName,
}) {
  const fileInputRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const handleFiles = (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (files.length) onUpload?.(files[0]);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-wrap items-start justify-between gap-4 mb-6"
    >
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="lg:hidden btn-3d btn-3d-light w-10 h-10 !p-0 shrink-0"
        >
          <Menu size={18} />
        </button>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
            WTF Dashboard
          </h1>
          <p className="text-gray-500 text-sm mt-0.5">
            Welcome back{userName ? `, ${userName.split(" ")[0]}` : ""}! 👋
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 ml-auto">
        <div className="relative">
          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="btn-3d btn-3d-light text-sm px-4 py-2.5 text-gray-700"
          >
            <Calendar size={16} className="text-gray-500" />
            {monthLabel || "Select month"}
            <ChevronDown size={14} />
          </button>
          {menuOpen && (
            <div className="absolute right-0 mt-2 w-40 bg-white rounded-xl shadow-lg border border-gray-100 py-1.5 z-20 max-h-64 overflow-y-auto">
              {availableMonths?.map((m) => (
                <button
                  key={m.value}
                  onClick={() => {
                    onMonthChange?.(m.value);
                    setMenuOpen(false);
                  }}
                  className="w-full text-left text-sm px-3 py-2 hover:bg-gray-50 text-gray-700"
                >
                  {m.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,text/csv"
          className="hidden"
          onChange={handleFiles}
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="btn-3d btn-3d-primary text-sm px-4 py-2.5 disabled:opacity-70"
        >
          {uploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
          <span className="hidden sm:inline">
            {uploading ? "Processing..." : "Upload Statement"}
          </span>
          <span className="sm:hidden">{uploading ? "..." : "Upload"}</span>
        </button>
      </div>
    </motion.div>
  );
}
