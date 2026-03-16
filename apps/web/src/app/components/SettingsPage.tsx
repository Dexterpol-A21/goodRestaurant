'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
    IconArrowLeft,
    IconClock,
    IconBell,
    IconPalette,
    IconDeviceFloppy,
    IconAlertTriangle,
    IconReceipt,
    IconCreditCard,
    IconDeviceMobile,
} from '@tabler/icons-react';
import clsx from 'clsx';
import { Slider } from '@/components/ui/slider';

interface UrgencySettings {
    level2Min: number;
    level3Min: number;
    level4Min: number;
}

interface SettingsPageProps {
    onBack: () => void;
    urgencySettings: UrgencySettings;
    onSaveUrgencySettings: (settings: UrgencySettings) => void;
    includeIVA: boolean;
    onIncludeIVAChange: (include: boolean) => void;
    cardCommission: number;
    onCardCommissionChange: (commission: number) => void;
    transferInstructions: string;
    onTransferInstructionsChange: (instructions: string) => void;
}

export default function SettingsPage({
    onBack,
    urgencySettings,
    onSaveUrgencySettings,
    includeIVA,
    onIncludeIVAChange,
    cardCommission,
    onCardCommissionChange,
    transferInstructions,
    onTransferInstructionsChange,
}: SettingsPageProps) {
    const [settings, setSettings] = useState<UrgencySettings>(urgencySettings);
    const [activeTab, setActiveTab] = useState<'urgency' | 'billing' | 'notifications' | 'appearance'>('urgency');
    const [hasChanges, setHasChanges] = useState(false);

    const handleSettingChange = (key: keyof UrgencySettings, value: number) => {
        setSettings(prev => ({ ...prev, [key]: value }));
        setHasChanges(true);
    };

    const handleSave = () => {
        onSaveUrgencySettings(settings);
        setHasChanges(false);
    };

    const tabs = [
        { id: 'urgency', label: 'Tiempos', icon: IconClock },
        { id: 'billing', label: 'Facturación', icon: IconReceipt },
        { id: 'notifications', label: 'Notificaciones', icon: IconBell },
        { id: 'appearance', label: 'Apariencia', icon: IconPalette },
    ] as const;

    const urgencyLevels = [
        { key: 'level2Min' as const, label: 'Nivel 1 - Moderado', desc: 'Ámbar (1 onda)', color: 'bg-amber-500', textColor: 'text-amber-500', min: 10, max: 45 },
        { key: 'level3Min' as const, label: 'Nivel 2 - Alto', desc: 'Naranja (2 ondas)', color: 'bg-orange-500', textColor: 'text-orange-500', min: 20, max: 60 },
        { key: 'level4Min' as const, label: 'Nivel 3 - Crítico', desc: 'Rojo (3 ondas)', color: 'bg-red-500', textColor: 'text-red-500', min: 30, max: 90 },
    ];

    return (
        <div className="flex-1 flex flex-col bg-[#121214] h-screen overflow-hidden">
            {/* Header - Fixed */}
            <header className="flex-shrink-0 bg-zinc-900/80 backdrop-blur-md border-b border-zinc-800 z-10">
                <div className="max-w-4xl mx-auto px-4 md:px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <button
                                onClick={onBack}
                                className="p-2 hover:bg-zinc-800 rounded-lg transition-colors"
                            >
                                <IconArrowLeft size={20} />
                            </button>
                            <div>
                                <h1 className="text-xl font-semibold text-white">Configuración</h1>
                                <p className="text-sm text-zinc-500">Ajusta el comportamiento del sistema</p>
                            </div>
                        </div>
                        {hasChanges && (
                            <motion.button
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                onClick={handleSave}
                                className="flex items-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-medium transition-colors"
                            >
                                <IconDeviceFloppy size={18} />
                                <span className="hidden md:inline">Guardar Cambios</span>
                            </motion.button>
                        )}
                    </div>

                    {/* Tabs */}
                    <div className="flex gap-1 mt-4 -mb-px">
                        {tabs.map(tab => {
                            const Icon = tab.icon;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={clsx(
                                        "flex items-center gap-2 px-4 py-2 rounded-t-lg text-sm font-medium transition-colors",
                                        activeTab === tab.id
                                            ? "bg-zinc-800 text-white border-b-2 border-red-500"
                                            : "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50"
                                    )}
                                >
                                    <Icon size={16} />
                                    <span className="hidden md:inline">{tab.label}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </header>

            {/* Content - Scrollable */}
            <main className="flex-1 overflow-y-auto">
                <div className="max-w-4xl mx-auto px-4 md:px-6 py-6">
                    {activeTab === 'urgency' && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="space-y-6"
                        >
                            {/* Info Card */}
                            <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 flex gap-3">
                                <IconAlertTriangle className="text-amber-500 flex-shrink-0" size={20} />
                                <div>
                                    <h3 className="text-amber-400 font-medium text-sm">Niveles de Urgencia</h3>
                                    <p className="text-zinc-400 text-sm mt-1">
                                        Configura después de cuántos minutos se activa cada nivel de alerta para mesas esperando comida.
                                    </p>
                                </div>
                            </div>

                            {/* Urgency Levels */}
                            <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
                                <div className="px-4 py-3 border-b border-zinc-800">
                                    <h2 className="text-white font-medium">Intervalos de Tiempo (minutos)</h2>
                                </div>

                                <div className="divide-y divide-zinc-800">
                                    {urgencyLevels.map((level) => (
                                        <div key={level.key} className="p-4">
                                            <div className="flex items-center justify-between mb-4">
                                                <div className="flex items-center gap-3">
                                                    <div className={clsx("w-3 h-3 rounded-full", level.color)} />
                                                    <div>
                                                        <span className="text-white font-medium">{level.label}</span>
                                                        <p className="text-xs text-zinc-500">{level.desc}</p>
                                                    </div>
                                                </div>
                                                <span className={clsx("text-2xl font-bold tabular-nums", level.textColor)}>
                                                    {settings[level.key]}
                                                </span>
                                            </div>
                                            <Slider
                                                value={[settings[level.key]]}
                                                min={level.min}
                                                max={level.max}
                                                step={1}
                                                onValueChange={(value) => handleSettingChange(level.key, value[0])}
                                                className="w-full"
                                            />
                                            <div className="flex justify-between text-xs text-zinc-600 mt-2">
                                                <span>{level.min} min</span>
                                                <span>{level.max} min</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Preview with animations */}
                            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
                                <h3 className="text-white font-medium mb-4">Vista Previa con Animación</h3>
                                <div className="flex flex-wrap gap-6 justify-center py-4">
                                    {urgencyLevels.map((level, idx) => {
                                        const waveConfig = {
                                            0: { waves: 1, duration: 3.0, opacity: 0.3, scale: 1.15 },
                                            1: { waves: 2, duration: 2.4, opacity: 0.4, scale: 1.25 },
                                            2: { waves: 3, duration: 1.8, opacity: 0.5, scale: 1.35 },
                                            3: { waves: 3, duration: 1.2, opacity: 0.6, scale: 1.45 },
                                        }[idx]!;

                                        return (
                                            <div key={idx} className="flex flex-col items-center gap-2">
                                                <div className="relative">
                                                    {/* Wave animations */}
                                                    {Array.from({ length: waveConfig.waves }).map((_, i) => (
                                                        <motion.div
                                                            key={i}
                                                            className={clsx(
                                                                "absolute inset-0 rounded-xl border-2",
                                                                level.color.replace('bg-', 'border-')
                                                            )}
                                                            initial={{ opacity: 0, scale: 1 }}
                                                            animate={{
                                                                opacity: [0, waveConfig.opacity, 0],
                                                                scale: [1, waveConfig.scale * 0.8, waveConfig.scale],
                                                            }}
                                                            transition={{
                                                                duration: waveConfig.duration,
                                                                repeat: Infinity,
                                                                ease: 'easeOut',
                                                                delay: i * (waveConfig.duration / waveConfig.waves),
                                                                times: [0, 0.2, 1]
                                                            }}
                                                        />
                                                    ))}
                                                    {/* Table preview */}
                                                    <div className={clsx(
                                                        "relative w-16 h-16 rounded-xl flex items-center justify-center text-white font-bold border-2",
                                                        level.color,
                                                        level.color.replace('bg-', 'border-')
                                                    )}>
                                                        L{idx + 1}
                                                    </div>
                                                </div>
                                                <span className="text-xs text-zinc-400">{settings[level.key]}+ min</span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {activeTab === 'billing' && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="space-y-6"
                        >
                            {/* IVA Toggle */}
                            <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
                                <div className="px-4 py-3 border-b border-zinc-800">
                                    <h2 className="text-white font-medium">Impuestos</h2>
                                </div>
                                <div className="p-4">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-white font-medium">Incluir IVA (16%)</p>
                                            <p className="text-sm text-zinc-500 mt-0.5">
                                                {includeIVA
                                                    ? 'El IVA se suma al subtotal de cada orden'
                                                    : 'Los precios ya incluyen IVA (no se muestra por separado)'
                                                }
                                            </p>
                                        </div>
                                        <button
                                            onClick={() => onIncludeIVAChange(!includeIVA)}
                                            className={clsx(
                                                "relative w-12 h-6 rounded-full transition-colors",
                                                includeIVA ? "bg-red-500" : "bg-zinc-700"
                                            )}
                                        >
                                            <motion.div
                                                className="absolute w-5 h-5 bg-white rounded-full top-0.5 shadow-md"
                                                animate={{ left: includeIVA ? '26px' : '2px' }}
                                                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                                            />
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Card Commission */}
                            <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
                                <div className="px-4 py-3 border-b border-zinc-800 flex items-center gap-2">
                                    <IconCreditCard size={18} className="text-blue-400" />
                                    <h2 className="text-white font-medium">Comisión por Tarjeta</h2>
                                </div>
                                <div className="p-4">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-white font-medium">Porcentaje de comisión</p>
                                            <p className="text-sm text-zinc-500 mt-0.5">
                                                Se aplicará al total cuando el cliente pague con tarjeta
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <input
                                                type="number"
                                                value={cardCommission}
                                                onChange={(e) => onCardCommissionChange(parseFloat(e.target.value) || 0)}
                                                min="0"
                                                max="10"
                                                step="0.5"
                                                className="w-20 bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-white text-center font-bold focus:outline-none focus:border-blue-500 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                            />
                                            <span className="text-zinc-400">%</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Transfer Instructions */}
                            <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
                                <div className="px-4 py-3 border-b border-zinc-800 flex items-center gap-2">
                                    <IconDeviceMobile size={18} className="text-purple-400" />
                                    <h2 className="text-white font-medium">Instrucciones de Transferencia</h2>
                                </div>
                                <div className="p-4">
                                    <p className="text-sm text-zinc-500 mb-3">
                                        Esta información se mostrará al cliente cuando elija pagar por transferencia
                                    </p>
                                    <textarea
                                        value={transferInstructions}
                                        onChange={(e) => onTransferInstructionsChange(e.target.value)}
                                        placeholder="CLABE: 012180001234567890&#10;Banco: BBVA&#10;Beneficiario: Restaurante SA de CV&#10;Referencia: Número de mesa"
                                        rows={5}
                                        className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 text-white placeholder:text-zinc-600 focus:outline-none focus:border-purple-500 resize-none"
                                    />
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {activeTab === 'notifications' && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-zinc-900 border border-zinc-800 rounded-xl p-6"
                        >
                            <div className="text-center text-zinc-500 py-12">
                                <IconBell size={48} className="mx-auto mb-4 opacity-50" />
                                <p>Configuración de notificaciones próximamente</p>
                            </div>
                        </motion.div>
                    )}

                    {activeTab === 'appearance' && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-zinc-900 border border-zinc-800 rounded-xl p-6"
                        >
                            <div className="text-center text-zinc-500 py-12">
                                <IconPalette size={48} className="mx-auto mb-4 opacity-50" />
                                <p>Configuración de apariencia próximamente</p>
                            </div>
                        </motion.div>
                    )}
                </div>
            </main>
        </div>
    );
}
