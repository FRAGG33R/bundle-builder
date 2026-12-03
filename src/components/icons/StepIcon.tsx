import type { Step } from '../../domain/catalog';
import { CameraIcon } from './CameraIcon';
import { PlanIcon } from './PlanIcon';
import { ProtectionIcon } from './ProtectionIcon';
import { SensorsIcon } from './SensorsIcon';

const ICONS = {
  camera: CameraIcon,
  plan: PlanIcon,
  sensors: SensorsIcon,
  protection: ProtectionIcon,
} satisfies Record<Step['icon'], unknown>;

export function StepIcon({ name, className }: { name: Step['icon']; className?: string }) {
  const Icon = ICONS[name];
  return <Icon className={className} />;
}
