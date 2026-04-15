import { useState } from 'react';
import { Category } from '@/types/finance';
import { Plus, Edit2, Trash2, Check, X } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface CategoryManagerProps {
  categories: Category[];
  onAdd: (name: string) => void;
  onUpdate: (id: string, name: string) => void;
  onDelete: (id: string) => void;
}

export default function CategoryManager({ categories, onAdd, onUpdate, onDelete }: CategoryManagerProps) {
  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  const handleAdd = () => {
    if (newName.trim()) {
      onAdd(newName.trim());
      setNewName('');
    }
  };

  const startEdit = (cat: Category) => {
    setEditingId(cat.id);
    setEditName(cat.name);
  };

  const saveEdit = () => {
    if (editingId && editName.trim()) {
      onUpdate(editingId, editName.trim());
      setEditingId(null);
    }
  };

  return (
    <div className="space-y-4 pb-24">
      {/* Add Category */}
      <div className="flex gap-2">
        <Input
          value={newName}
          onChange={e => setNewName(e.target.value)}
          placeholder="Nova categoria..."
          className="bg-card border-none shadow-sm"
          onKeyDown={e => e.key === 'Enter' && handleAdd()}
        />
        <Button onClick={handleAdd} size="icon" className="shrink-0 h-10 w-10">
          <Plus className="w-4 h-4" />
        </Button>
      </div>

      {/* Category List */}
      {categories.map(cat => (
        <Card key={cat.id} className="p-3 border-none shadow-sm flex items-center gap-3">
          {editingId === cat.id ? (
            <>
              <Input
                value={editName}
                onChange={e => setEditName(e.target.value)}
                className="flex-1 h-8 bg-background border-none text-sm"
                autoFocus
                onKeyDown={e => e.key === 'Enter' && saveEdit()}
              />
              <button onClick={saveEdit} className="p-1.5 rounded-md hover:bg-success/10 text-success transition-colors">
                <Check className="w-4 h-4" />
              </button>
              <button onClick={() => setEditingId(null)} className="p-1.5 rounded-md hover:bg-muted text-muted-foreground transition-colors">
                <X className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <span className="flex-1 text-sm font-medium">{cat.name}</span>
              <button onClick={() => startEdit(cat)} className="p-1.5 rounded-md hover:bg-muted text-muted-foreground transition-colors">
                <Edit2 className="w-4 h-4" />
              </button>
              <button onClick={() => onDelete(cat.id)} className="p-1.5 rounded-md hover:bg-destructive/10 text-destructive transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
            </>
          )}
        </Card>
      ))}

      {categories.length === 0 && (
        <p className="text-center text-muted-foreground text-sm py-8">
          Nenhuma categoria cadastrada
        </p>
      )}
    </div>
  );
}
