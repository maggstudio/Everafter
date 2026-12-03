'use client';
import VendorAccountGate from './VendorAccountGate';
import SettingsRouteShell from '../components/SettingsRouteShell';
import LegalGate from '../components/LegalGate';
import SmartHomeLogo from '../components/SmartHomeLogo';
import EventsContent from './EventsContent';
export default function EventsPage(){return <VendorAccountGate><LegalGate><SettingsRouteShell><main className="shell"><SmartHomeLogo/><EventsContent/></main></SettingsRouteShell></LegalGate></VendorAccountGate>}
