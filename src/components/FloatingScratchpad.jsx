import { useState, useMemo } from 'react';
import { useDashboard } from '../context/DashboardContext';
import { 
  FileEdit, 
  X, 
  Plus, 
  Trash2, 
  Copy, 
  Check, 
  Eye, 
  Edit3, 
  Maximize2, 
  Minimize2,
  Code,
  Sparkles,
  BookOpen
} from 'lucide-react';

export default function FloatingScratchpad() {
  const { notes, setNotes } = useDashboard();
  const [isOpen, setIsOpen] = useState(false);
  const [activeNoteId, setActiveNoteId] = useState(notes[0]?.id || '1');
  const [viewMode, setViewMode] = useState('split'); // 'edit' | 'preview' | 'split'
  const [isExpanded, setIsExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const activeNote = useMemo(() => {
    return notes.find((n) => n.id === activeNoteId) || notes[0] || { id: '1', title: 'Notes', content: '' };
  }, [notes, activeNoteId]);

  const updateActiveContent = (text) => {
    setNotes((prev) =>
      prev.map((n) =>
        n.id === activeNote.id
          ? { ...n, content: text, updatedAt: new Date().toISOString() }
          : n
      )
    );
  };

  const updateActiveTitle = (title) => {
    setNotes((prev) =>
      prev.map((n) =>
        n.id === activeNote.id ? { ...n, title: title || 'Untitled' } : n
      )
    );
  };

  const handleCreateNote = () => {
    const newId = Date.now().toString();
    const newNote = {
      id: newId,
      title: `Note ${notes.length + 1}`,
      content: `# New Note\nWrite something brilliant...`,
      updatedAt: new Date().toISOString()
    };
    setNotes((prev) => [newNote, ...prev]);
    setActiveNoteId(newId);
  };

  const handleDeleteNote = (id, e) => {
    e.stopPropagation();
    if (notes.length <= 1) {
      alert('You must keep at least one note.');
      return;
    }
    const filtered = notes.filter((n) => n.id !== id);
    setNotes(filtered);
    if (activeNoteId === id) {
      setActiveNoteId(filtered[0].id);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(activeNote.content || '');
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  // Lightweight Client-Side Markdown Parser
  const renderMarkdown = (text) => {
    if (!text) return '<p class="text-gray-400 italic">Start typing in the editor...</p>';
    
    let html = text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    // Headings
    html = html.replace(/^### (.*$)/gim, '<h3 class="text-sm font-bold text-purple-300 mt-2 mb-1">$1</h3>');
    html = html.replace(/^## (.*$)/gim, '<h2 class="text-base font-bold text-sky-300 mt-3 mb-1">$1</h2>');
    html = html.replace(/^# (.*$)/gim, '<h1 class="text-lg font-black text-white mt-3 mb-1.5 pb-1 border-b border-white/10">$1</h1>');

    // Code Blocks
    html = html.replace(/```([\s\S]*?)```/gim, '<pre class="bg-black/50 p-2.5 rounded-xl font-mono text-[11px] text-emerald-300 my-2 overflow-x-auto border border-white/5">$1</pre>');
    html = html.replace(/`([^`]+)`/gim, '<code class="bg-purple-500/20 text-purple-200 px-1.5 py-0.5 rounded font-mono text-[11px] border border-purple-400/20">$1</code>');

    // Blockquote
    html = html.replace(/^> (.*$)/gim, '<blockquote class="border-l-2 border-purple-400 pl-2.5 my-1.5 text-gray-300 italic text-[11px] bg-purple-500/10 py-1 rounded-r">$1</blockquote>');

    // Checkboxes & Lists
    html = html.replace(/^- \[x\] (.*$)/gim, '<div class="flex items-center gap-1.5 text-emerald-400 my-0.5"><span class="text-xs">✓</span> <span class="line-through opacity-70 text-gray-400">$1</span></div>');
    html = html.replace(/^- \[ \] (.*$)/gim, '<div class="flex items-center gap-1.5 text-gray-300 my-0.5"><span class="text-xs">○</span> <span>$1</span></div>');
    html = html.replace(/^- (.*$)/gim, '<li class="ml-4 list-disc text-gray-300 my-0.5">$1</li>');

    // Bold & Italic
    html = html.replace(/\*\*([^*]+)\*\*/gim, '<strong class="text-white font-bold">$1</strong>');
    html = html.replace(/\*([^*]+)\*/gim, '<em class="text-purple-200 italic">$1</em>');

    // Line breaks
    html = html.replace(/\n/gim, '<br />');

    return html;
  };

  const wordCount = activeNote.content ? activeNote.content.trim().split(/\s+/).filter(Boolean).length : 0;
  const charCount = activeNote.content ? activeNote.content.length : 0;

  return (
    <>
      {/* Floating Toggle Button (Bottom-Right) */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed bottom-6 right-6 z-40 p-3.5 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white shadow-2xl hover:scale-110 active:scale-95 transition-all flex items-center justify-center cursor-pointer border border-white/20 group ${
          isOpen ? 'ring-4 ring-purple-400/30' : ''
        }`}
        title="Toggle Quick Markdown Scratchpad"
      >
        <FileEdit size={22} className="group-hover:rotate-12 transition-transform" />
      </button>

      {/* Floating Glassmorphic Modal Window */}
      {isOpen && (
        <div
          className={`fixed z-50 transition-all duration-300 flex flex-col glass-ui text-white border border-white/20 shadow-2xl backdrop-blur-2xl rounded-3xl overflow-hidden ${
            isExpanded
              ? 'inset-4 md:inset-8 w-auto h-auto'
              : 'bottom-20 right-4 md:right-6 w-[92vw] sm:w-[480px] md:w-[620px] h-[520px]'
          }`}
        >
          {/* Top Bar */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-black/20 shrink-0">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-purple-500/20 text-purple-300 border border-purple-400/30">
                <Code size={15} />
              </div>
              <input
                type="text"
                value={activeNote.title}
                onChange={(e) => updateActiveTitle(e.target.value)}
                className="bg-transparent font-bold text-xs text-white focus:outline-none border-b border-transparent focus:border-purple-400 px-1"
                placeholder="Note title..."
              />
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1.5 text-xs">
              {/* View Switchers */}
              <div className="hidden sm:flex items-center bg-black/30 rounded-xl p-0.5 border border-white/10">
                <button
                  onClick={() => setViewMode('edit')}
                  className={`p-1.5 rounded-lg transition cursor-pointer ${viewMode === 'edit' ? 'bg-purple-600 text-white' : 'text-gray-400 hover:text-white'}`}
                  title="Editor Only"
                >
                  <Edit3 size={13} />
                </button>
                <button
                  onClick={() => setViewMode('split')}
                  className={`p-1.5 rounded-lg transition cursor-pointer ${viewMode === 'split' ? 'bg-purple-600 text-white' : 'text-gray-400 hover:text-white'}`}
                  title="Split View"
                >
                  <BookOpen size={13} />
                </button>
                <button
                  onClick={() => setViewMode('preview')}
                  className={`p-1.5 rounded-lg transition cursor-pointer ${viewMode === 'preview' ? 'bg-purple-600 text-white' : 'text-gray-400 hover:text-white'}`}
                  title="Preview Only"
                >
                  <Eye size={13} />
                </button>
              </div>

              <button
                onClick={handleCopy}
                className="p-1.5 rounded-xl hover:bg-white/10 text-gray-300 hover:text-white transition cursor-pointer"
                title="Copy Markdown content"
              >
                {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
              </button>

              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="hidden md:flex p-1.5 rounded-xl hover:bg-white/10 text-gray-300 hover:text-white transition cursor-pointer"
                title={isExpanded ? 'Minimize' : 'Maximize'}
              >
                {isExpanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
              </button>

              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-xl hover:bg-white/10 text-gray-400 hover:text-white transition cursor-pointer ml-1"
                title="Close"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Notes Navigation Tabs */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 border-b border-white/5 bg-black/10 overflow-x-auto scrollbar-none shrink-0">
            {notes.map((note) => (
              <div
                key={note.id}
                onClick={() => setActiveNoteId(note.id)}
                className={`group flex items-center gap-1.5 px-3 py-1 rounded-xl text-[11px] font-semibold transition cursor-pointer shrink-0 border ${
                  activeNoteId === note.id
                    ? 'bg-purple-600/30 border-purple-400/40 text-purple-200'
                    : 'bg-black/20 border-white/5 text-gray-400 hover:text-gray-200'
                }`}
              >
                <span className="truncate max-w-[90px]">{note.title}</span>
                {notes.length > 1 && (
                  <button
                    onClick={(e) => handleDeleteNote(note.id, e)}
                    className="opacity-0 group-hover:opacity-100 hover:text-rose-400 transition"
                  >
                    <Trash2 size={10} />
                  </button>
                )}
              </div>
            ))}

            <button
              onClick={handleCreateNote}
              className="p-1 rounded-xl glass-ui hover:bg-white/20 text-gray-300 transition cursor-pointer shrink-0 ml-auto"
              title="Add New Note"
            >
              <Plus size={13} />
            </button>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 flex min-h-0 overflow-hidden">
            {/* Editor Pane */}
            {(viewMode === 'edit' || viewMode === 'split') && (
              <div className={`flex-1 flex flex-col p-3 overflow-hidden ${viewMode === 'split' ? 'border-r border-white/10' : ''}`}>
                <textarea
                  value={activeNote.content}
                  onChange={(e) => updateActiveContent(e.target.value)}
                  placeholder="Type your notes or markdown here..."
                  className="w-full h-full bg-transparent resize-none focus:outline-none text-xs font-mono text-gray-100 placeholder-gray-500 leading-relaxed overflow-y-auto"
                />
              </div>
            )}

            {/* Preview Pane */}
            {(viewMode === 'preview' || viewMode === 'split') && (
              <div className="flex-1 p-3 overflow-y-auto bg-black/25">
                <div
                  className="text-xs leading-relaxed text-gray-200 select-text"
                  dangerouslySetInnerHTML={{ __html: renderMarkdown(activeNote.content) }}
                />
              </div>
            )}
          </div>

          {/* Footer Metadata */}
          <div className="flex items-center justify-between px-4 py-2 border-t border-white/10 bg-black/30 text-[10px] text-gray-400 shrink-0">
            <div className="flex items-center gap-3">
              <span>{wordCount} words</span>
              <span>{charCount} chars</span>
              <span className="hidden sm:inline text-emerald-400">● Auto-Saved</span>
            </div>
            <div className="flex items-center gap-1 text-purple-300 font-mono">
              <Sparkles size={11} /> Markdown Supported
            </div>
          </div>
        </div>
      )}
    </>
  );
}