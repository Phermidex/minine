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
import { setOverrideUrl } from '@/app/actions';
import type { ContentData } from '@/types/firebase';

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
    const result = await setOverrideUrl(content.id, url);
    setIsLoading(false);

    if (result.success) {
      toast({
        title: 'Éxito',
        description: 'La URL personalizada ha sido actualizada.',
      });
      onSuccess();
      onOpenChange(false);
    } else {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: result.error || 'No se pudo actualizar la URL.',
      });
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
