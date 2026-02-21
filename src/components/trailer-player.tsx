'use client';

import {
  Dialog,
  DialogContent,
} from '@/components/ui/dialog';

interface TrailerPlayerProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  videoKey: string | null;
  title: string;
}

export function TrailerPlayer({ isOpen, onOpenChange, videoKey, title }: TrailerPlayerProps) {
  if (!videoKey) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl w-full h-auto p-0 bg-black border-0">
        <div className="aspect-video w-full">
          <iframe
            className="w-full h-full"
            src={`https://www.youtube.com/embed/${videoKey}?autoplay=1`}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            key={videoKey}
          >
            Tu navegador no soporta iframes.
          </iframe>
        </div>
      </DialogContent>
    </Dialog>
  );
}
