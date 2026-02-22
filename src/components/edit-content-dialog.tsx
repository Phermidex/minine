'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { ContentData } from '@/types/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { firestore } from '@/firebase/config';

interface EditContentDialogProps {
  content: ContentData & { id: string };
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function EditContentDialog({ content, isOpen, onOpenChange, onSuccess }: EditContentDialogProps) {
  const [url, setUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  
  useEffect(() => {
    if (content) {
        setUrl(content.overrideUrl || '');
    }
  }, [content])

  const handleSubmit = async () => {
    setIsLoading(true);
    
    if (!firestore) {
      toast({ variant: 'destructive', title: 'Error', description: 'Firestore no está inicializado' });
      setIsLoading(false);
      return;
    }

    try {
      const docRef = doc(firestore, 'content', content.id);
      await setDoc(docRef, { overrideUrl: url }, { merge: true });
      toast({
        title: 'Éxito',
        description: 'La URL personalizada ha sido actualizada.',
      });
      onSuccess();
      onOpenChange(false);
    } catch (e) {
      const message = e instanceof Error ? e.message : 'No se pudo actualizar la URL.';
      console.error('Error setting override URL:', message);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Editar Contenido: {content.title || 'Sin título'}</DialogTitle>
          <DialogDescription>
            Establece una URL de streaming personalizada. Esta URL tendrá prioridad sobre las fuentes encontradas automáticamente. Déjalo en blanco para eliminar la URL personalizada.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="url" className="text-right">
              URL
            </Label>
            <Input
              id="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="col-span-3"
              placeholder="https://servidor.com/embed/..."
            />
          </div>
        </div>
        <DialogFooter>
            <DialogClose asChild>
                <Button variant="outline">Cancelar</Button>
            </DialogClose>
            <Button onClick={handleSubmit} disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Guardar Cambios
            </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
