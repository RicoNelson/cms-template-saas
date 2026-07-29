"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Can } from "@/components/shared/can";
import { RichTextEditor } from "@/components/shared/rich-text-editor";
import type { Post } from "@/lib/data/content";

const schema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  slug: z.string().regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers, and hyphens only"),
  excerpt: z.string().max(240, "Keep excerpts under 240 characters"),
  status: z.enum(["draft", "review", "published"]),
  category: z.string(),
  body: z.string(),
});

type FormValues = z.infer<typeof schema>;

export function PostEditor({ post, categories }: { post: Post; categories: string[] }) {
  const [tags, setTags] = useState(post.tags.join(", "));
  const [metaTitle, setMetaTitle] = useState(post.title);
  const [metaDescription, setMetaDescription] = useState(post.excerpt);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      status: post.status,
      category: post.category,
      body: post.body,
    },
  });

  const title = watch("title");
  const slug = watch("slug");
  const excerpt = watch("excerpt");

  function onSubmit() {
    toast.success("Post saved (demo)");
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="space-y-4">
        <Field data-invalid={!!errors.title}>
          <FieldLabel htmlFor="title" className="sr-only">
            Title
          </FieldLabel>
          <Input
            id="title"
            {...register("title")}
            aria-invalid={!!errors.title}
            placeholder="Post title"
            className="h-auto border-0 bg-transparent px-0 font-display text-3xl tracking-tight shadow-none focus-visible:ring-0"
          />
          <FieldError errors={errors.title ? [errors.title] : undefined} />
        </Field>

        <RichTextEditor content={post.body} onChange={(html) => setValue("body", html, { shouldValidate: true })} />
      </div>

      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="font-display text-lg">Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Field data-invalid={!!errors.status}>
              <FieldLabel htmlFor="status">Status</FieldLabel>
              <Controller
                name="status"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="status" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="review">In review</SelectItem>
                      <SelectItem value="published">Published</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>

            <Field data-invalid={!!errors.slug}>
              <FieldLabel htmlFor="slug">Slug</FieldLabel>
              <Input id="slug" {...register("slug")} aria-invalid={!!errors.slug} />
              <FieldError errors={errors.slug ? [errors.slug] : undefined} />
            </Field>

            <Field data-invalid={!!errors.category}>
              <FieldLabel htmlFor="category">Category</FieldLabel>
              <Controller
                name="category"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="category" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((c) => (
                        <SelectItem key={c} value={c}>
                          {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="tags">Tags</FieldLabel>
              <Input id="tags" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="freight, case-study" />
            </Field>

            <Field data-invalid={!!errors.excerpt}>
              <FieldLabel htmlFor="excerpt">Excerpt</FieldLabel>
              <Textarea id="excerpt" {...register("excerpt")} aria-invalid={!!errors.excerpt} rows={3} />
              <p className="text-xs text-muted-foreground">{excerpt?.length ?? 0}/240</p>
              <FieldError errors={errors.excerpt ? [errors.excerpt] : undefined} />
            </Field>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-display text-lg">SEO</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Field>
              <FieldLabel htmlFor="metaTitle">Meta title</FieldLabel>
              <Input id="metaTitle" value={metaTitle} onChange={(e) => setMetaTitle(e.target.value)} />
            </Field>
            <Field>
              <FieldLabel htmlFor="metaDescription">Meta description</FieldLabel>
              <Textarea id="metaDescription" value={metaDescription} onChange={(e) => setMetaDescription(e.target.value)} rows={3} />
            </Field>
            <div className="space-y-1 rounded-lg border p-3">
              <p className="truncate text-sm text-primary">{metaTitle || title}</p>
              <p className="truncate text-xs text-muted-foreground">yoursite.com/blog/{slug}</p>
              <p className="line-clamp-2 text-xs text-muted-foreground">{metaDescription || excerpt}</p>
            </div>
          </CardContent>
        </Card>

        <Can permission="content.edit">
          <Button type="submit" className="w-full">
            Save
          </Button>
        </Can>
      </div>
    </form>
  );
}
