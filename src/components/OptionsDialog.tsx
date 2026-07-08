interface Option {
  label: string
  danger?: boolean
  bold?: boolean
  onClick: () => void
}

interface Props {
  options: Option[]
  onClose: () => void
}

/** Instagram-style centered action sheet used for the post "…" menu. */
export default function OptionsDialog({ options, onClose }: Props) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <div
        className="w-full max-w-sm animate-modal-in overflow-hidden rounded-2xl bg-white"
        onClick={(e) => e.stopPropagation()}
      >
        {options.map((opt, i) => (
          <button
            key={i}
            onClick={() => {
              opt.onClick()
            }}
            className={`block w-full border-b border-ig-border px-4 py-3.5 text-sm last:border-0 hover:bg-[#fafafa] ${
              opt.danger ? 'font-bold text-ig-red' : opt.bold ? 'font-semibold' : ''
            }`}
          >
            {opt.label}
          </button>
        ))}
        <button
          onClick={onClose}
          className="block w-full px-4 py-3.5 text-sm hover:bg-[#fafafa]"
        >
          Cancel
        </button>
      </div>
    </div>
  )
}
