export default function PanelLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-[11px] uppercase tracking-[1.5px] text-text-muted mb-[13px]">
      {children}
    </div>
  )
}
