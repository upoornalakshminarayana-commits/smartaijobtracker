import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    DndContext,
    DragEndEvent,
    DragOverlay,
    DragStartEvent,
    PointerSensor,
    useSensor,
    useSensors,
    useDroppable,
    useDraggable
} from '@dnd-kit/core';
import { useAppStore, ApplicationStatus } from '../store/appStore';
import { MapPin, DollarSign, Clock, MoreHorizontal } from 'lucide-react';
import Card from '../components/ui/Card';

const COLUMNS: { id: ApplicationStatus; label: string; color: string }[] = [
    { id: 'Applied', label: 'Applied', color: 'bg-blue-500' },
    { id: 'Interview', label: 'Interview', color: 'bg-amber-500' },
    { id: 'Assessment', label: 'Assessment', color: 'bg-indigo-500' },
    { id: 'Offer', label: 'Offer', color: 'bg-emerald-500' },
    { id: 'Rejected', label: 'Rejected', color: 'bg-rose-500' },
];

const DraggableCard = ({ app, isOverlay = false }: any) => {
    const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
        id: app.id,
    });

    const style = transform ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
    } : undefined;

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...listeners}
            {...attributes}
            className={`group active:cursor-grabbing ${isDragging && !isOverlay ? 'opacity-0' : 'opacity-100'}`}
        >
            <Card className={`p-4 mb-3 border-slate-800/60 hover:border-slate-700 ${isOverlay ? 'shadow-2xl ring-1 ring-indigo-500/20' : ''}`}>
                <div className="flex justify-between items-start mb-2">
                    <h4 className="text-sm font-bold text-slate-200 line-clamp-1 group-hover:text-indigo-400 transition-colors uppercase tracking-tight">{app.position}</h4>
                    <MoreHorizontal size={14} className="text-slate-600" />
                </div>
                <p className="text-xs text-slate-500 font-medium mb-4">{app.company}</p>

                <div className="flex flex-wrap gap-3">
                    {app.location && (
                        <div className="flex items-center gap-1 text-[10px] text-slate-500">
                            <MapPin size={10} /> {app.location}
                        </div>
                    )}
                    {app.salary && (
                        <div className="flex items-center gap-1 text-[10px] text-emerald-500/80">
                            <DollarSign size={10} /> {app.salary}
                        </div>
                    )}
                </div>
            </Card>
        </div>
    );
};

const DroppableColumn = ({ column, apps }: any) => {
    const { setNodeRef, isOver } = useDroppable({ id: column.id });

    return (
        <div className="flex flex-col w-[280px] shrink-0">
            <div className="flex items-center justify-between mb-4 px-1">
                <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${column.color}`} />
                    <h3 className="text-sm font-bold text-slate-300 uppercase tracking-widest">{column.label}</h3>
                </div>
                <span className="text-[10px] font-black text-slate-600 bg-slate-900 border border-slate-800 px-2 py-0.5 rounded-full">
                    {apps.length}
                </span>
            </div>

            <div
                ref={setNodeRef}
                className={`flex-1 rounded-2xl p-1 transition-colors duration-200 ${isOver ? 'bg-indigo-500/5 ring-1 ring-indigo-500/20' : 'bg-transparent'}`}
            >
                {apps.map((app: any) => (
                    <DraggableCard key={app.id} app={app} />
                ))}
                {apps.length === 0 && (
                    <div className="h-24 border border-dashed border-slate-800/60 rounded-xl flex items-center justify-center text-[10px] text-slate-700 uppercase font-black tracking-widest">
                        Drop here
                    </div>
                )}
            </div>
        </div>
    );
};

const KanbanPage: React.FC = () => {
    const { applications, updateStatus } = useAppStore();
    const [activeId, setActiveId] = useState<string | null>(null);

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
    );

    const columnApps = useMemo(() => {
        const map: any = { Applied: [], Interview: [], Assessment: [], Offer: [], Rejected: [] };
        applications.forEach(app => {
            if (map[app.status]) map[app.status].push(app);
        });
        return map;
    }, [applications]);

    const activeApp = useMemo(
        () => (activeId ? applications.find(a => a.id === activeId) : null),
        [activeId, applications]
    );

    const handleDragStart = (e: DragStartEvent) => {
        setActiveId(String(e.active.id));
    };

    const handleDragEnd = (e: DragEndEvent) => {
        const { active, over } = e;
        if (over && active.id !== over.id) {
            updateStatus(String(active.id), over.id as ApplicationStatus);
        }
        setActiveId(null);
    };

    return (
        <div className="h-[calc(100vh-140px)] flex flex-col">
            <div className="mb-10">
                <h1 className="text-3xl font-bold text-slate-100 tracking-tight">Pipeline</h1>
                <p className="text-slate-400 mt-1">Visualize and manage your application flow.</p>
            </div>

            <DndContext
                sensors={sensors}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
            >
                <div className="flex-1 flex gap-6 overflow-x-auto pb-6 scrollbar-hide">
                    {COLUMNS.map(col => (
                        <DroppableColumn key={col.id} column={col} apps={columnApps[col.id]} />
                    ))}
                </div>

                <DragOverlay>
                    {activeApp ? <DraggableCard app={activeApp} isOverlay /> : null}
                </DragOverlay>
            </DndContext>
        </div>
    );
};

export default KanbanPage;
