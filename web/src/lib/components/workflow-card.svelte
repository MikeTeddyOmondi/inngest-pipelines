<script lang="ts">
  import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '$lib/components/ui/card';

  interface Props {
    title: string;
    description: string;
    icon: any;
    children: any;
  }

  let { title, description, icon, children }: Props = $props();
</script>

<Card class="hover:shadow-lg transition-shadow">
  <CardHeader>
    <div class="flex items-center gap-3">
      <div class="p-2 rounded-lg bg-primary/10 text-primary">
        <icon class="h-5 w-5"></icon>
      </div>
      <div class="flex-1">
        <CardTitle>{title}</CardTitle>
        <CardDescription class="mt-1">{description}</CardDescription>
      </div>
    </div>
  </CardHeader>
  <CardContent>
    {@render children()}
  </CardContent>
</Card>
