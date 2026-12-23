import { MODULES } from '@/data/curriculum';
import { ModuleScreen } from '~/shell/screens';

/** Every module is pre-rendered, so the whole course works offline once installed. */
export function generateStaticParams() {
  return MODULES.map((m) => ({ id: m.id }));
}

export default function Page() {
  return <ModuleScreen />;
}
