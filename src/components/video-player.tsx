'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';

interface VideoPlayerProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  url: string;
  title: string;
}

export function VideoPlayer({ isOpen, onOpenChange, url, title }: VideoPlayerProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl w-full h-auto p-0 bg-black border-0">
        <div className="aspect-video w-full">
          <iframe
            className="w-full h-full"
            src={url}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            key={url}
          >
            Tu navegador no soporta iframes.
          </iframe>
        </div>
        <DialogHeader className="p-4 pt-2">
            <DialogTitle className="text-white">{title}</DialogTitle>
            <DialogDescription>
                Disfruta de la película. Si un servidor no funciona, prueba con otro.
            </DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}
