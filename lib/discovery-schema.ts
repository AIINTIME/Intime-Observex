import { z } from "zod";
import { content } from "@/lib/content";

const options = content.form.options;

const text = (min: number, max: number) => z.string().trim().min(min).max(max);
const utm = z.string().trim().max(200).optional();

/** One schema for the form and the API. */
export const discoveryRequestSchema = z.object({
  name: text(2, 100),
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  company: text(1, 120),
  role: text(1, 100),
  country: z.enum(options.country),
  useCases: z.array(z.enum(options.useCases)).min(1).max(options.useCases.length),
  siteType: z.enum(options.siteType),
  cameraRange: z.enum(options.cameraRange),
  message: z.string().trim().max(1000).optional(),
  consent: z.literal(true),
  utmSource: utm,
  utmMedium: utm,
  utmCampaign: utm,
  utmTerm: utm,
  utmContent: utm,
});

export type DiscoveryRequestInput = z.input<typeof discoveryRequestSchema>;
export type DiscoveryRequestData = z.output<typeof discoveryRequestSchema>;
export type DiscoveryFieldName = keyof typeof content.form.errors;
export type DiscoveryFieldErrors = Partial<Record<DiscoveryFieldName, string>>;

/** Map Zod issues to one message per field, taken from the content file. */
export function toFieldErrors(error: z.ZodError): DiscoveryFieldErrors {
  const errors: DiscoveryFieldErrors = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0]);
    if (field in content.form.errors && !(field in errors)) {
      const key = field as DiscoveryFieldName;
      errors[key] = content.form.errors[key];
    }
  }
  return errors;
}
