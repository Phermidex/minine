'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { addUserSubmittedUrl } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Loader2, PlusCircle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';

const formSchema = z.object({
  url: z.string().url({ message: 'Por favor, ingresa una URL válida.' }),
});

interface AddSourceFormProps {
  contentId: string;
  onSourceAdded: () => void;
}

export function AddSourceForm({ contentId, onSourceAdded }: AddSourceFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      url: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    const result = await addUserSubmittedUrl(contentId, values.url);
    setIsLoading(false);

    if (result.success) {
      toast({
        title: '¡Gracias por tu contribución!',
        description: 'La nueva fuente ha sido añadida y estará disponible para todos.',
      });
      form.reset();
      onSourceAdded();
    } else {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: result.error || 'No se pudo añadir la fuente.',
      });
    }
  }

  return (
    <Card className="bg-card/80">
      <CardHeader>
        <CardTitle>Añadir Nueva Fuente</CardTitle>
        <CardDescription>
          ¿Encontraste otro enlace para esta película? ¡Compártelo con la comunidad!
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex items-start gap-4">
            <FormField
              control={form.control}
              name="url"
              render={({ field }) => (
                <FormItem className="flex-1">
                  <FormLabel className="sr-only">URL</FormLabel>
                  <FormControl>
                    <Input placeholder="https://servidor.com/embed/..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={isLoading}>
              {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <PlusCircle className="mr-2 h-4 w-4" />}
              Añadir
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
