"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { FieldError } from "@/components/common/FieldError";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ApiError } from "@/lib/api";
import { SPORT_LABELS } from "@/lib/format";
import { turfFormSchema, type TurfFormValues } from "@/lib/validators/turf";

type Props = {
  defaultValues?: TurfFormValues;
  submitLabel: string;
  onSubmit: (values: TurfFormValues) => Promise<void>;
};

const EMPTY: TurfFormValues = {
  name: "",
  description: "",
  area: "",
  address: "",
  sport: "FOOTBALL",
  pricePerHour: 1500,
  openHour: 6,
  closeHour: 23,
  images: [],
};

// Used by both "Add turf" and "Edit turf".
export function TurfForm({ defaultValues = EMPTY, submitLabel, onSubmit }: Props) {
  const form = useForm<TurfFormValues>({ resolver: zodResolver(turfFormSchema), defaultValues });
  const { errors, isSubmitting } = form.formState;

  const handleSubmit = async (values: TurfFormValues) => {
    try {
      await onSubmit(values);
    } catch (error) {
      // Show server validation errors under the matching inputs.
      if (error instanceof ApiError && error.errors) {
        for (const [field, messages] of Object.entries(error.errors)) {
          form.setError(field as keyof TurfFormValues, { message: messages?.[0] });
        }
      }
    }
  };

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="grid gap-4 md:grid-cols-2" noValidate>
      <div className="space-y-2 md:col-span-2">
        <Label htmlFor="name">Turf name</Label>
        <Input id="name" {...form.register("name")} />
        <FieldError message={errors.name?.message} />
      </div>

      <div className="space-y-2">
        <Label>Sport</Label>
        <Controller
          control={form.control}
          name="sport"
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger className="w-full" aria-label="Sport">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(SPORT_LABELS).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="pricePerHour">Price per hour (BDT)</Label>
        <Input id="pricePerHour" type="number" min={500} {...form.register("pricePerHour", { valueAsNumber: true })} />
        <FieldError message={errors.pricePerHour?.message} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="area">Area</Label>
        <Input id="area" placeholder="e.g. Mirpur" {...form.register("area")} />
        <FieldError message={errors.area?.message} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="address">Full address</Label>
        <Input id="address" {...form.register("address")} />
        <FieldError message={errors.address?.message} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="openHour">Opens at (0-23)</Label>
        <Input id="openHour" type="number" min={0} max={23} {...form.register("openHour", { valueAsNumber: true })} />
        <FieldError message={errors.openHour?.message} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="closeHour">Closes at (1-24)</Label>
        <Input id="closeHour" type="number" min={1} max={24} {...form.register("closeHour", { valueAsNumber: true })} />
        <FieldError message={errors.closeHour?.message} />
      </div>

      <div className="space-y-2 md:col-span-2">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" rows={4} {...form.register("description")} />
        <FieldError message={errors.description?.message} />
      </div>

      <div className="space-y-2 md:col-span-2">
        <Label htmlFor="images">Image URLs (one per line, up to 5)</Label>
        {/* The form keeps images as an array; the textarea shows it as lines. */}
        <Controller
          control={form.control}
          name="images"
          render={({ field }) => (
            <Textarea
              id="images"
              rows={3}
              placeholder="https://images.unsplash.com/..."
              defaultValue={field.value.join("\n")}
              onChange={(event) =>
                field.onChange(
                  event.target.value
                    .split("\n")
                    .map((line) => line.trim())
                    .filter(Boolean),
                )
              }
              onBlur={field.onBlur}
            />
          )}
        />
        <FieldError message={errors.images?.message ?? errors.images?.[0]?.message} />
      </div>

      <div className="md:col-span-2">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : submitLabel}
        </Button>
      </div>
    </form>
  );
}
