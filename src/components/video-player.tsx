'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface VideoPlayerProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  urls: string[];
  title: string;
}

export function VideoPlayer({ isOpen, onOpenChange, urls, title }: VideoPlayerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  if (!urls || urls.length === 0) {
    return null;
  }

  const handleOpenChange = (open: boolean) => {
    onOpenChange(open);
    // Reset to first server when dialog is closed
    if (!open) {
      setTimeout(() => setCurrentIndex(0), 300);
    }
  };
  
  const currentUrl = urls[currentIndex];

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-4xl w-full h-auto p-0 bg-black border-0 flex flex-col">
        <div className="aspect-video w-full">
          <iframe
            className="w-full h-full"
            src={currentUrl}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            key={currentUrl} // Re-mounts iframe on URL change
          >
            Tu navegador no soporta iframes.
          </iframe>
        </div>
        <div className="p-4 pt-2">
            <DialogHeader className="mb-4">
                <DialogTitle className="text-white">{title}</DialogTitle>
                <DialogDescription>
                    Si el video no carga o está en otro idioma, prueba con otro servidor. El idioma depende del proveedor.
                </DialogDescription>
            </DialogHeader>
            <div className="flex flex-wrap gap-2">
                {urls.map((_url, index) => (
                    <Button 
                        key={index}
                        variant={currentIndex === index ? 'default' : 'outline'}
                        onClick={() => setCurrentIndex(index)}
                    >
                        Servidor {index + 1}
                    </Button>
                ))}
            </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
