'use client';

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { rsvpSchema } from "@/lib/validations";

type RSVPFormValues = z.infer<typeof rsvpSchema>;

interface RSVPFormProps {
  eventId: string;
  eventTitle: string;
  onSubmit: (values: RSVPFormValues) => Promise<void>;
}

export function RSVPForm({ eventId, eventTitle, onSubmit }: RSVPFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const form = useForm<RSVPFormValues>({
    resolver: zodResolver(rsvpSchema),
    defaultValues: {
      attendeeData: {
        name: "",
        email: "",
        phone: "",
        dietaryRestrictions: "",
      },
      notes: "",
    },
  });

  const handleSubmit = async (values: RSVPFormValues) => {
    setIsSubmitting(true);
    try {
      await onSubmit(values);
      setIsSuccess(true);
      form.reset();
    } catch (error) {
      console.error("Failed to submit RSVP:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Thank You!</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center space-y-4">
            <div className="flex justify-center">
              <div className="rounded-full bg-green-100 p-3">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6 text-green-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
            </div>
            <p>Your RSVP for {eventTitle} has been submitted successfully!</p>
            <p className="text-sm text-muted-foreground">
              You will receive a confirmation email shortly.
            </p>
          </div>
        </CardContent>
        <CardFooter className="justify-center">
          <Button
            variant="outline"
            onClick={() => setIsSuccess(false)}
          >
            Submit Another RSVP
          </Button>
        </CardFooter>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>RSVP for {eventTitle}</CardTitle>
      </CardHeader>
      <form onSubmit={form.handleSubmit(handleSubmit)}>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Full Name</Label>
            <Input
              id="name"
              placeholder="Enter your full name"
              {...form.register("attendeeData.name")}
            />
            {form.formState.errors.attendeeData?.name && (
              <p className="text-sm text-red-500">
                {form.formState.errors.attendeeData.name.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email Address</Label>
            <Input
              id="email"
              type="email"
              placeholder="Enter your email"
              {...form.register("attendeeData.email")}
            />
            {form.formState.errors.attendeeData?.email && (
              <p className="text-sm text-red-500">
                {form.formState.errors.attendeeData.email.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Phone Number (Optional)</Label>
            <Input
              id="phone"
              placeholder="Enter your phone number"
              {...form.register("attendeeData.phone")}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="dietaryRestrictions">Dietary Restrictions (Optional)</Label>
            <Input
              id="dietaryRestrictions"
              placeholder="Any dietary restrictions or allergies"
              {...form.register("attendeeData.dietaryRestrictions")}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Additional Notes (Optional)</Label>
            <Textarea
              id="notes"
              placeholder="Any additional information or special requests"
              className="min-h-[80px]"
              {...form.register("notes")}
            />
          </div>
        </CardContent>
        <CardFooter className="flex justify-between">
          <Button type="button" variant="outline">
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Submit RSVP
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
