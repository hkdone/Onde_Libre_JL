import {
  CheckCircle2,
  Lightbulb,
  Mic,
  Scissors,
  UserCheck,
} from "lucide-react";
import { EpisodeStatus, STATUS_META } from "@/lib/types";

interface StatusBadgeProps {
  status: EpisodeStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const meta = STATUS_META[status];

  const renderIcon = () => {
    switch (status) {
      case "idee":
        return <Lightbulb size={14} strokeWidth={2.2} aria-hidden="true" />;
      case "invite_confirme":
        return <UserCheck size={14} strokeWidth={2.2} aria-hidden="true" />;
      case "enregistre":
        return <Mic size={14} strokeWidth={2.2} aria-hidden="true" />;
      case "monte":
        return <Scissors size={14} strokeWidth={2.2} aria-hidden="true" />;
      case "publie":
        return <CheckCircle2 size={14} strokeWidth={2.2} aria-hidden="true" />;
    }
  };

  return (
    <span className={`status-badge ${meta.badgeClass}`}>
      {renderIcon()}
      <span>{meta.label}</span>
    </span>
  );
}
