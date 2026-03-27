import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Users,
    Linkedin,
    Mail,
    Plus,
    Search,
    MessageSquare,
    Building2,
    X,
    Phone,
    Tag,
    Star,
    Trash2,
    ExternalLink,
    Send,
    Copy,
} from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import toast from 'react-hot-toast';

// ─── Types ───────────────────────────────────────────────────
interface Contact {
    id: string;
    name: string;
    role: string;
    company: string;
    email: string;
    linkedin: string;
    phone: string;
    tags: string[];
    starred: boolean;
    lastContact: string;
    notes: string;
}

const INITIAL_CONTACTS: Contact[] = [
    {
        id: '1', name: 'Sarah Chen', role: 'Staff Engineer', company: 'Linear',
        email: 'sarah.chen@linear.app', linkedin: 'https://linkedin.com/in/sarahchen',
        phone: '', tags: ['Referral', 'Engineering'], starred: true,
        lastContact: '2 days ago', notes: 'Met at SF meetup. Very helpful.'
    },
    {
        id: '2', name: 'Marcus Miller', role: 'Engineering Manager', company: 'Vercel',
        email: 'marcus@vercel.com', linkedin: 'https://linkedin.com/in/marcusmiller',
        phone: '', tags: ['EM', 'Frontend'], starred: false,
        lastContact: '5 days ago', notes: ''
    },
    {
        id: '3', name: 'Elena Rodriguez', role: 'Head of Talent', company: 'Ramp',
        email: 'elena@ramp.com', linkedin: 'https://linkedin.com/in/elenarodriguez',
        phone: '', tags: ['Recruiter', 'Fintech'], starred: false,
        lastContact: '1 week ago', notes: 'She mentioned they are hiring in Q2.'
    },
];

const EMPTY_CONTACT: Omit<Contact, 'id'> = {
    name: '', role: '', company: '', email: '',
    linkedin: '', phone: '', tags: [], starred: false,
    lastContact: 'Just now', notes: '',
};

// ─── Outreach Templates ──────────────────────────────────────
const OUTREACH_TEMPLATES = [
    {
        label: 'Cold Connection',
        generate: (c: Contact) =>
            `Hi ${c.name.split(' ')[0]},\n\nI came across your profile and was really impressed by your work at ${c.company}. I'm currently exploring opportunities in ${c.role.includes('Engineer') ? 'engineering' : 'the industry'} and would love to connect and learn from your experience.\n\nWould you be open to a quick 15-minute chat?\n\nBest regards`
    },
    {
        label: 'Referral Ask',
        generate: (c: Contact) =>
            `Hi ${c.name.split(' ')[0]},\n\nI hope you're doing well! I've been following ${c.company}'s work and I'm very excited about the direction the team is heading.\n\nI noticed there are open roles that align with my background, and I'd love to apply with a referral if you're open to it. I'd be happy to share my resume and portfolio.\n\nThanks so much!`
    },
    {
        label: 'Follow-up',
        generate: (c: Contact) =>
            `Hi ${c.name.split(' ')[0]},\n\nJust following up on our previous conversation — I wanted to reiterate my strong interest in joining ${c.company}. I've done more research and I'm even more excited about the team's mission.\n\nLooking forward to staying in touch!`
    },
];

// ─── Sub-components ──────────────────────────────────────────
const TagBadge: React.FC<{ tag: string }> = ({ tag }) => (
    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
        {tag}
    </span>
);

// ─── Main Component ──────────────────────────────────────────
const NetworkingPage: React.FC = () => {
    const [contacts, setContacts] = useState<Contact[]>(INITIAL_CONTACTS);
    const [searchQuery, setSearchQuery] = useState('');
    const [showAddModal, setShowAddModal] = useState(false);
    const [showOutreachModal, setShowOutreachModal] = useState(false);
    const [showContactModal, setShowContactModal] = useState(false);
    const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
    const [outreachText, setOutreachText] = useState('');
    const [newContact, setNewContact] = useState({ ...EMPTY_CONTACT, tags: [] as string[], tagInput: '' });

    const filtered = useMemo(() =>
        contacts.filter(c =>
            c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            c.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
            c.role.toLowerCase().includes(searchQuery.toLowerCase())
        ), [contacts, searchQuery]);

    // ── Actions ───────────────────────────────────────────────
    const addContact = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newContact.name || !newContact.company) {
            toast.error('Name and company are required.');
            return;
        }
        const contact: Contact = {
            ...newContact,
            id: Date.now().toString(),
            lastContact: 'Just now',
        };
        setContacts(prev => [contact, ...prev]);
        toast.success(`${newContact.name} added to your network!`);
        setShowAddModal(false);
        setNewContact({ ...EMPTY_CONTACT, tags: [], tagInput: '' });
    };

    const deleteContact = (id: string, name: string) => {
        if (window.confirm(`Remove ${name} from your network?`)) {
            setContacts(prev => prev.filter(c => c.id !== id));
            toast.success('Contact removed');
            if (showContactModal) setShowContactModal(false);
        }
    };

    const toggleStar = (id: string) => {
        setContacts(prev => prev.map(c => c.id === id ? { ...c, starred: !c.starred } : c));
    };

    const generateOutreach = (contact: Contact, templateIdx: number) => {
        const text = OUTREACH_TEMPLATES[templateIdx].generate(contact);
        setOutreachText(text);
    };

    const openOutreach = (contact: Contact) => {
        setSelectedContact(contact);
        setOutreachText(OUTREACH_TEMPLATES[0].generate(contact));
        setShowOutreachModal(true);
    };

    const openContact = (contact: Contact) => {
        setSelectedContact(contact);
        setShowContactModal(true);
    };

    const copyOutreach = () => {
        navigator.clipboard.writeText(outreachText);
        toast.success('Message copied to clipboard!');
    };

    const addTag = () => {
        const tag = (newContact as any).tagInput?.trim();
        if (tag && !newContact.tags.includes(tag)) {
            setNewContact(prev => ({ ...prev, tags: [...prev.tags, tag], tagInput: '' }));
        }
    };

    // ── Backend health check on mount for demo purposes
    const starred = contacts.filter(c => c.starred);

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-100 tracking-tight">Networking</h1>
                    <p className="text-slate-400 mt-1">
                        {contacts.length} contacts • {starred.length} starred
                    </p>
                </div>
                <div className="flex gap-3">
                    <Button
                        id="generate-outreach-btn"
                        variant="outline"
                        leftIcon={<Send size={16} />}
                        onClick={() => {
                            if (contacts.length === 0) { toast.error('Add a contact first.'); return; }
                            openOutreach(contacts[0]);
                        }}
                    >
                        Generate Outreach
                    </Button>
                    <Button
                        id="add-contact-btn"
                        leftIcon={<Plus size={16} />}
                        onClick={() => setShowAddModal(true)}
                    >
                        Add Contact
                    </Button>
                </div>
            </div>

            {/* Shadow Pipeline Banner */}
            <Card className="p-6 bg-gradient-to-br from-indigo-600/10 to-transparent border-indigo-500/20">
                <div className="flex flex-col md:flex-row items-center gap-6">
                    <div className="p-4 rounded-2xl bg-indigo-500/10 text-indigo-400 shrink-0">
                        <Users size={40} />
                    </div>
                    <div className="flex-1">
                        <h3 className="text-xl font-bold text-slate-100 mb-1">Build your Shadow Pipeline.</h3>
                        <p className="text-slate-400 text-sm leading-relaxed">
                            Referrals account for 70% of successful hires. Use the AI Outreach generator to draft messages that convert contacts into interviewers.
                        </p>
                    </div>
                    <Button
                        id="shadow-pipeline-btn"
                        className="shrink-0"
                        onClick={() => {
                            if (contacts.length === 0) { toast.error('Add a contact first.'); return; }
                            openOutreach(contacts[0]);
                        }}
                    >
                        Generate Outreach
                    </Button>
                </div>
            </Card>

            {/* Search */}
            <Input
                placeholder="Search contacts by name, company, or role..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                icon={<Search size={16} />}
            />

            {/* Starred */}
            {starred.length > 0 && (
                <div className="space-y-3">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                        <Star size={12} className="text-amber-400" /> Starred
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {starred.map(c => (
                            <ContactCard key={c.id} contact={c}
                                onOpen={openContact}
                                onOutreach={openOutreach}
                                onStar={toggleStar}
                                onDelete={deleteContact}
                            />
                        ))}
                    </div>
                </div>
            )}

            {/* All Contacts */}
            <div className="space-y-3">
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                    All Contacts ({filtered.length})
                </h3>
                {filtered.length === 0 ? (
                    <div className="py-20 flex flex-col items-center text-slate-600 border-2 border-dashed border-slate-800 rounded-2xl">
                        <Users size={40} className="mb-4 opacity-20" />
                        <h4 className="font-bold text-slate-400">No contacts found</h4>
                        <p className="text-sm mt-1 opacity-70">Try adjusting your search or add a new contact.</p>
                        <Button variant="outline" className="mt-6" onClick={() => setShowAddModal(true)} leftIcon={<Plus size={16} />}>
                            Add Your First Contact
                        </Button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <AnimatePresence mode="popLayout">
                            {filtered.map((c, i) => (
                                <motion.div
                                    key={c.id}
                                    layout
                                    initial={{ opacity: 0, y: 12 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    transition={{ delay: i * 0.05 }}
                                >
                                    <ContactCard
                                        contact={c}
                                        onOpen={openContact}
                                        onOutreach={openOutreach}
                                        onStar={toggleStar}
                                        onDelete={deleteContact}
                                    />
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                )}
            </div>

            {/* ── Add Contact Modal ──────────────────────────────── */}
            <AnimatePresence>
                {showAddModal && (
                    <Modal title="Add Contact" onClose={() => setShowAddModal(false)}>
                        <form onSubmit={addContact} className="space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                                <Input label="Full Name *" placeholder="Sarah Chen"
                                    value={newContact.name}
                                    onChange={e => setNewContact(p => ({ ...p, name: e.target.value }))} />
                                <Input label="Role" placeholder="Senior Engineer"
                                    value={newContact.role}
                                    onChange={e => setNewContact(p => ({ ...p, role: e.target.value }))} />
                                <Input label="Company *" placeholder="Linear"
                                    value={newContact.company}
                                    onChange={e => setNewContact(p => ({ ...p, company: e.target.value }))} />
                                <Input label="Email" type="email" placeholder="sarah@company.com"
                                    value={newContact.email}
                                    onChange={e => setNewContact(p => ({ ...p, email: e.target.value }))} />
                                <Input label="LinkedIn URL" placeholder="linkedin.com/in/..."
                                    value={newContact.linkedin}
                                    onChange={e => setNewContact(p => ({ ...p, linkedin: e.target.value }))} />
                                <Input label="Phone" placeholder="+1 (555) 000-0000"
                                    value={newContact.phone}
                                    onChange={e => setNewContact(p => ({ ...p, phone: e.target.value }))} />
                            </div>

                            {/* Tags */}
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Tags</label>
                                <div className="flex gap-2">
                                    <Input placeholder="Add tag..." value={(newContact as any).tagInput || ''}
                                        onChange={e => setNewContact(p => ({ ...p, tagInput: e.target.value } as any))}
                                        onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }}
                                    />
                                    <Button type="button" variant="outline" size="sm" onClick={addTag}>
                                        <Plus size={16} />
                                    </Button>
                                </div>
                                {newContact.tags.length > 0 && (
                                    <div className="flex flex-wrap gap-1.5 mt-1">
                                        {newContact.tags.map(t => (
                                            <button key={t} type="button"
                                                onClick={() => setNewContact(p => ({ ...p, tags: p.tags.filter(x => x !== t) }))}
                                                className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center gap-1 hover:bg-rose-500/10 hover:text-rose-400 hover:border-rose-500/20 transition-colors"
                                            >
                                                {t} <X size={10} />
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Notes */}
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Notes</label>
                                <textarea className="w-full h-20 bg-slate-900 border border-slate-700/50 rounded-lg p-3 text-sm text-slate-200 outline-none focus:border-indigo-500/50 resize-none"
                                    placeholder="Add notes about this contact..."
                                    value={newContact.notes}
                                    onChange={e => setNewContact(p => ({ ...p, notes: e.target.value }))}
                                />
                            </div>

                            <div className="flex gap-3 pt-2">
                                <Button type="button" variant="outline" className="flex-1" onClick={() => setShowAddModal(false)}>Cancel</Button>
                                <Button type="submit" className="flex-1" leftIcon={<Plus size={16} />}>Add Contact</Button>
                            </div>
                        </form>
                    </Modal>
                )}
            </AnimatePresence>

            {/* ── Outreach Modal ──────────────────────────────────── */}
            <AnimatePresence>
                {showOutreachModal && selectedContact && (
                    <Modal title={`Generate Outreach — ${selectedContact.name}`} onClose={() => setShowOutreachModal(false)} wide>
                        <div className="space-y-4">
                            <div>
                                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Template</p>
                                <div className="flex gap-2 flex-wrap">
                                    {OUTREACH_TEMPLATES.map((t, i) => (
                                        <button key={t.label}
                                            onClick={() => generateOutreach(selectedContact, i)}
                                            className="px-3 py-1.5 text-xs font-bold rounded-lg border border-slate-700 text-slate-300 hover:bg-indigo-500/10 hover:border-indigo-500/30 hover:text-indigo-400 transition-all"
                                        >
                                            {t.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Generated Message</label>
                                <textarea
                                    className="w-full h-52 bg-slate-900 border border-slate-700/50 rounded-lg p-3 text-sm text-slate-200 outline-none focus:border-indigo-500/50 resize-none font-mono leading-relaxed"
                                    value={outreachText}
                                    onChange={e => setOutreachText(e.target.value)}
                                />
                            </div>
                            <div className="flex gap-3">
                                <Button variant="outline" className="flex-1" leftIcon={<Copy size={16} />} onClick={copyOutreach}>
                                    Copy Message
                                </Button>
                                {selectedContact.email && (
                                    <Button className="flex-1" leftIcon={<Mail size={16} />}
                                        onClick={() => {
                                            window.location.href = `mailto:${selectedContact.email}?subject=Connecting from LinkedIn&body=${encodeURIComponent(outreachText)}`;
                                        }}
                                    >
                                        Open in Mail
                                    </Button>
                                )}
                            </div>
                        </div>
                    </Modal>
                )}
            </AnimatePresence>

            {/* ── Contact Detail Modal ────────────────────────────── */}
            <AnimatePresence>
                {showContactModal && selectedContact && (
                    <Modal title={selectedContact.name} onClose={() => setShowContactModal(false)}>
                        <div className="space-y-4">
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center text-2xl font-bold text-indigo-400">
                                    {selectedContact.name[0]}
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-slate-100">{selectedContact.name}</h3>
                                    <p className="text-sm text-slate-400">{selectedContact.role} @ {selectedContact.company}</p>
                                    <p className="text-xs text-slate-500 mt-0.5">Last contacted {selectedContact.lastContact}</p>
                                </div>
                            </div>
                            {selectedContact.tags.length > 0 && (
                                <div className="flex flex-wrap gap-1.5">
                                    {selectedContact.tags.map(t => <TagBadge key={t} tag={t} />)}
                                </div>
                            )}
                            <div className="space-y-2">
                                {selectedContact.email && (
                                    <a href={`mailto:${selectedContact.email}`}
                                        className="flex items-center gap-2 text-sm text-slate-400 hover:text-indigo-400 transition-colors">
                                        <Mail size={14} /> {selectedContact.email}
                                    </a>
                                )}
                                {selectedContact.linkedin && (
                                    <a href={selectedContact.linkedin} target="_blank" rel="noreferrer"
                                        className="flex items-center gap-2 text-sm text-slate-400 hover:text-blue-400 transition-colors">
                                        <Linkedin size={14} /> View LinkedIn Profile <ExternalLink size={11} />
                                    </a>
                                )}
                                {selectedContact.phone && (
                                    <div className="flex items-center gap-2 text-sm text-slate-400">
                                        <Phone size={14} /> {selectedContact.phone}
                                    </div>
                                )}
                            </div>
                            {selectedContact.notes && (
                                <div className="bg-slate-900/60 rounded-xl p-3 border border-slate-800 text-sm text-slate-400">
                                    {selectedContact.notes}
                                </div>
                            )}
                            <div className="flex gap-3 pt-2">
                                <Button variant="ghost" size="sm" className="flex-1" leftIcon={<Star size={14} className={selectedContact.starred ? 'text-amber-400 fill-amber-400' : ''} />}
                                    onClick={() => { toggleStar(selectedContact.id); setSelectedContact(prev => prev ? { ...prev, starred: !prev.starred } : prev); }}>
                                    {selectedContact.starred ? 'Unstar' : 'Star'}
                                </Button>
                                <Button variant="outline" size="sm" className="flex-1" leftIcon={<Send size={14} />}
                                    onClick={() => { setShowContactModal(false); openOutreach(selectedContact); }}>
                                    Outreach
                                </Button>
                                <Button variant="danger" size="sm" leftIcon={<Trash2 size={14} />}
                                    onClick={() => deleteContact(selectedContact.id, selectedContact.name)}>
                                    Remove
                                </Button>
                            </div>
                        </div>
                    </Modal>
                )}
            </AnimatePresence>
        </div>
    );
};

// ─── Reusable Modal wrapper ──────────────────────────────────
const Modal: React.FC<{ title: string; onClose: () => void; children: React.ReactNode; wide?: boolean }> = ({ title, onClose, children, wide }) => (
    <>
        <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50"
            onClick={onClose}
        />
        <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
            <div
                className={`bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl w-full ${wide ? 'max-w-2xl' : 'max-w-lg'}`}
                onClick={e => e.stopPropagation()}
            >
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
                    <h2 className="text-base font-bold text-slate-100">{title}</h2>
                    <button onClick={onClose} className="p-1.5 text-slate-500 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors">
                        <X size={18} />
                    </button>
                </div>
                <div className="p-6">{children}</div>
            </div>
        </motion.div>
    </>
);

// ─── Contact Card ────────────────────────────────────────────
interface ContactCardProps {
    contact: Contact;
    onOpen: (c: Contact) => void;
    onOutreach: (c: Contact) => void;
    onStar: (id: string) => void;
    onDelete: (id: string, name: string) => void;
}

const ContactCard: React.FC<ContactCardProps> = ({ contact, onOpen, onOutreach, onStar, onDelete }) => (
    <Card className="p-4 border-slate-800/80 hover:border-slate-600 transition-colors">
        <div className="flex items-start justify-between gap-3 mb-3">
            <div className="flex items-center gap-3 cursor-pointer flex-1 min-w-0" onClick={() => onOpen(contact)}>
                <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-indigo-400 shrink-0">
                    {contact.name[0]}
                </div>
                <div className="min-w-0">
                    <h4 className="font-bold text-slate-100 text-sm truncate">{contact.name}</h4>
                    <div className="flex items-center gap-1 text-xs text-slate-500 mt-0.5">
                        <Building2 size={11} />
                        <span className="truncate">{contact.role} @ {contact.company}</span>
                    </div>
                </div>
            </div>
            <button
                onClick={() => onStar(contact.id)}
                className={`p-1 transition-colors shrink-0 ${contact.starred ? 'text-amber-400' : 'text-slate-600 hover:text-amber-400'}`}
            >
                <Star size={14} fill={contact.starred ? 'currentColor' : 'none'} />
            </button>
        </div>

        {contact.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-3">
                {contact.tags.slice(0, 3).map(t => <TagBadge key={t} tag={t} />)}
            </div>
        )}

        <div className="flex items-center gap-1.5 text-[10px] text-slate-600 mb-3">
            <span>Last contact: {contact.lastContact}</span>
        </div>

        <div className="flex gap-1.5">
            <button
                onClick={() => onOutreach(contact)}
                title="Generate outreach message"
                className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 border border-slate-800 hover:border-indigo-500/30 transition-all"
            >
                <MessageSquare size={13} /> Outreach
            </button>
            {contact.email && (
                <a href={`mailto:${contact.email}`}
                    onClick={(e) => e.stopPropagation()}
                    title={`Email ${contact.name}`}
                    className="flex items-center justify-center px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-slate-800 transition-all"
                >
                    <Mail size={13} />
                </a>
            )}
            {contact.linkedin && (
                <a href={contact.linkedin} target="_blank" rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    title="Open LinkedIn"
                    className="flex items-center justify-center px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 border border-slate-800 transition-all"
                >
                    <Linkedin size={13} />
                </a>
            )}
            <button
                onClick={() => onDelete(contact.id, contact.name)}
                title="Remove contact"
                className="flex items-center justify-center px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-rose-400 hover:bg-rose-500/10 border border-slate-800 transition-all"
            >
                <Trash2 size={13} />
            </button>
        </div>
    </Card>
);

export default NetworkingPage;
