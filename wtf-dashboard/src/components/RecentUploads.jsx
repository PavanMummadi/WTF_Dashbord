import { motion, AnimatePresence } from "framer-motion";
import { FileText, CheckCircle2, Loader2, AlertCircle, Trash2 } from "lucide-react";

function formatSize(bytes) {
  if (bytes == null) return "";
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(value) {
  if (!value) return "";
  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function RecentUploads({ data, onDelete, onDeleteAll }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="card-3d p-5"
    >
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-gray-900">Recent Uploads</h2>
        {data.length > 0 && (
          <button
            onClick={onDeleteAll}
            className="text-sm text-red-500 font-medium hover:text-red-600"
          >
            Clear All
          </button>
        )}
      </div>

      {data.length === 0 ? (
        <p className="text-sm text-gray-400 py-6 text-center">
          No statements uploaded yet — try the Upload Statement button above.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <AnimatePresence initial={false}>
            {data.map((file) => {
              const isProcessing = file.status === "Processing";
              const isFailed = file.status === "Failed";
              return (
                <motion.div
                  key={file.id ?? file.name + file.uploadedAt}
                  layout
                  initial={{ opacity: 0, y: 10, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.35 }}
                  whileHover={{ y: -2 }}
                  className="group relative flex items-center gap-3 p-3 rounded-xl border border-gray-100 bg-gray-50/60"
                >
                  <div className="icon-3d w-10 h-10 flex items-center justify-center shrink-0 bg-red-50">
                    <FileText size={18} className="text-red-500" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-gray-900 truncate">{file.name}</p>
                    <p className="text-xs text-gray-400">
                      {formatDate(file.uploadedAt)}
                      {file.size ? ` · ${formatSize(file.size)}` : ""}
                      {file.transactionCount ? ` · ${file.transactionCount} txns` : ""}
                    </p>
                  </div>
                  <span
                    className={`flex items-center gap-1 text-xs font-medium shrink-0 group-hover:opacity-0 transition-opacity ${
                      isFailed
                        ? "text-red-500"
                        : isProcessing
                        ? "text-amber-500"
                        : "text-emerald-600"
                    }`}
                  >
                    {isFailed ? (
                      <AlertCircle size={14} />
                    ) : isProcessing ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <CheckCircle2 size={14} />
                    )}
                    {file.status}
                  </span>
                  {file.id != null && (
                    <button
                      onClick={() => onDelete?.(file.id)}
                      title="Delete statement"
                      className="absolute right-3 opacity-0 group-hover:opacity-100 transition-opacity text-gray-400 hover:text-red-500 shrink-0"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </motion.div>
  );
}
