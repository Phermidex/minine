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
          <video
            className="w-full h-full"
            controls
            autoPlay
            src={url}
            // Add a key to force re-render if the URL changes while the dialog is open
            key={url} 
          >
            Tu navegador no soporta el elemento de video.
          </video>
        </div>
        <DialogHeader className="p-4 pt-2">
            <DialogTitle className="text-white">{title}</DialogTitle>
            <DialogDescription>
                Disfruta de la película.
            </DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}
