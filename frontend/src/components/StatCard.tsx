
import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle: string;
  icon: LucideIcon;
  iconColor: string;
}

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  iconColor,
}: StatCardProps) {
  return (
    <div
      className="p-4 h-100"
      style={{
        backgroundColor: "#191c28",
        border: "1px solid #292d3c",
        borderRadius: "12px",
      }}
    >
      <div className="d-flex justify-content-between align-items-center mb-3">
        <span className="text-secondary">{title}</span>
        <Icon size={22} color={iconColor} />
      </div>

      <h2 className="text-white fw-bold">{value}</h2>
      <small className="text-secondary">{subtitle}</small>
    </div>
  );
}

export default StatCard;
